#!/usr/bin/env bash
# Builds the nginx image, runs it, and checks its answers with curl (docs/plans/GCP-HOSTING-PLAN.md,
# sections 5.2 and 5.5). Needs Docker. Prod consent has no policies until step 2 of the plan, so the
# build allows missing policies unless ALLOW_MISSING_POLICY=0 is set.
#
#   npm run test:container                 # build for this machine and test
#   PLATFORM=linux/amd64 npm run test:container   # the platform Cloud Run uses (slower on Apple silicon)
set -euo pipefail
cd "$(dirname "$0")/.."

IMAGE=${IMAGE:-dpdp-website:container-test}
PORT=${PORT:-18080}
NAME=dpdp-website-container-test-$$
BASE="http://127.0.0.1:$PORT"
failures=0

build_args=(--build-arg "ALLOW_MISSING_POLICY=${ALLOW_MISSING_POLICY:-1}")
[ -n "${PLATFORM:-}" ] && build_args+=(--platform "$PLATFORM")

if [ -z "${SKIP_BUILD:-}" ]; then
  echo "== docker build $IMAGE"
  docker build -q "${build_args[@]}" -t "$IMAGE" . >/dev/null
fi

docker run -d --rm --name "$NAME" -p "127.0.0.1:$PORT:8080" "$IMAGE" >/dev/null
trap 'docker rm -f "$NAME" >/dev/null 2>&1 || true' EXIT

for _ in $(seq 1 50); do
  curl -fsS "$BASE/healthz" >/dev/null 2>&1 && break
  sleep 0.2
done

pass() { printf '  ok    %s\n' "$1"; }
fail() { printf '  FAIL  %s\n        %s\n' "$1" "$2"; failures=$((failures + 1)); }

# head_of <path> [curl options...]: status line and headers, lower-cased names.
head_of() {
  local path=$1; shift
  curl -sS -o /dev/null -D - "$@" "$BASE$path" | tr -d '\r'
}
header() { grep -i "^$2:" <<<"$1" | head -1 | cut -d' ' -f2- || true; }
status() { head -1 <<<"$1" | awk '{print $2}'; }

expect() { # expect <name> <expected> <actual>
  if [ "$2" = "$3" ]; then pass "$1"; else fail "$1" "expected [$2], got [$3]"; fi
}
expect_match() { # expect_match <name> <regex> <actual>
  if [[ "$3" =~ $2 ]]; then pass "$1"; else fail "$1" "expected /$2/, got [$3]"; fi
}

HTML_CACHE='public, max-age=0, s-maxage=300'
ASSET_CACHE='public, max-age=3600, s-maxage=86400'

echo "== health"
h=$(head_of /healthz)
expect "/healthz 200" 200 "$(status "$h")"
expect "/healthz not cached" "no-store" "$(header "$h" cache-control)"

echo "== every sitemap page"
paths=$(curl -sS "$BASE/sitemap.xml" | grep -o '<loc>[^<]*</loc>' | sed -E 's#<loc>https?://[^/<]+##; s#</loc>##; s#^$#/#')
count=0
for p in $paths; do
  h=$(head_of "$p")
  count=$((count + 1))
  if [ "$(status "$h")" != 200 ]; then fail "$p" "status $(status "$h")"; continue; fi
  [ "$(header "$h" cache-control)" = "$HTML_CACHE" ] || fail "$p cache" "$(header "$h" cache-control)"
  [[ "$(header "$h" content-type)" == text/html* ]] || fail "$p type" "$(header "$h" content-type)"
  [ -n "$(header "$h" content-security-policy)" ] || fail "$p CSP" "missing"
done
expect_match "sitemap lists pages" '^[1-9][0-9]+$' "$count"
pass "$count sitemap pages checked for 200, HTML cache and CSP"

echo "== headers on a page"
h=$(head_of /about)
csp=$(header "$h" content-security-policy)
expect_match "CSP names the API host" "connect-src 'self' https://api\.dpdpconsultancy\.in" "$csp"
if [[ "$csp" =~ (^|[[:space:]])https:([[:space:];]|$) ]]; then fail "CSP has no bare https:" "$csp"; else pass "CSP has no bare https:"; fi
expect "one CSP header" 1 "$(grep -ci '^content-security-policy:' <<<"$h")"
expect "one Cache-Control header" 1 "$(grep -ci '^cache-control:' <<<"$h")"
expect_match "Permissions-Policy" "camera=\(\)" "$(header "$h" permissions-policy)"
expect "no nginx version" "nginx" "$(header "$h" server)"
expect "no X-Robots-Tag on the apex" "" "$(header "$(head_of /about -H 'Host: dpdpconsultancy.in')" x-robots-tag)"
expect "noindex on the web. test host" "noindex, nofollow" "$(header "$(head_of /about -H 'Host: web.dpdpconsultancy.in')" x-robots-tag)"

echo "== redirects"
h=$(head_of /about/)
expect "/about/ 308" 308 "$(status "$h")"
expect "/about/ -> /about" "/about" "$(header "$h" location)"
expect "redirect not cached" "no-store" "$(header "$h" cache-control)"
expect "/about/?x=1 keeps the query" "/about?x=1" "$(header "$(head_of '/about/?x=1')" location)"
expect "//evil.example/ stays on this site" "/evil.example" "$(header "$(head_of //evil.example/ --path-as-is)" location)"
loc=$(header "$(head_of /%2F%2Fevil.example/ --path-as-is)" location)
if [[ "$loc" == //* || "$loc" == *://* ]]; then fail "/%2F%2Fevil.example/ stays on this site" "$loc"; else pass "/%2F%2Fevil.example/ stays on this site ($loc)"; fi
for p in '/\evil.example/' '/%5Cevil.example/' '/%5C%5Cevil.example/' '/.evil.example/'; do
  h=$(head_of "$p" --path-as-is)
  loc=$(header "$h" location)
  if [[ "$loc" == *\\* || "$loc" == //* || "$loc" == *://* ]]; then fail "$p stays on this site" "$loc"; else pass "$p stays on this site ($(status "$h") ${loc:-no redirect})"; fi
done

echo "== not found"
h=$(head_of /does-not-exist)
expect "unknown path 404" 404 "$(status "$h")"
expect "404 cached briefly" "public, max-age=0, s-maxage=60" "$(header "$h" cache-control)"
[ -n "$(header "$h" content-security-policy)" ] && pass "404 has CSP" || fail "404 has CSP" "missing"
expect_match "404 page body" "<html" "$(curl -sS "$BASE/does-not-exist" | head -c 300)"
for p in /about.html /index.html /404.html /privacy-pitstop /api/health /api/config /images /_next /_next/static; do
  expect "$p 404" 404 "$(status "$(head_of "$p")")"
done
for p in /images/ /_next/static/; do
  expect "$p is not a listing (after redirects)" 404 "$(curl -sS -o /dev/null -L -w '%{http_code}' "$BASE$p")"
done

echo "== methods"
expect "POST 405" 405 "$(status "$(head_of / -X POST)")"
expect "HEAD 200" 200 "$(status "$(head_of / -I)")"

echo "== files"
h=$(head_of /opengraph-image)
expect "share image type" "image/png" "$(header "$h" content-type)"
expect "share image cache" "$ASSET_CACHE" "$(header "$h" cache-control)"
expect "page share image" "image/png" "$(header "$(head_of /products/opengraph-image)" content-type)"
chunk=$(curl -sS "$BASE/" | grep -o '/_next/static/[^"]*\.js' | head -1)
expect "hashed files cached a year" "public, max-age=31536000, immutable" "$(header "$(head_of "$chunk")" cache-control)"
img=$(curl -sS "$BASE/" | grep -o '/images/[^"?]*\.\(png\|svg\)' | head -1)
expect "image cache ($img)" "$ASSET_CACHE" "$(header "$(head_of "$img")" cache-control)"
expect_match "robots.txt" "^text/plain" "$(header "$(head_of /robots.txt)" content-type)"
expect_match "sitemap.xml" "xml" "$(header "$(head_of /sitemap.xml)" content-type)"
expect "llms.txt" 200 "$(status "$(head_of /llms.txt)")"
expect "BingSiteAuth.xml" 200 "$(status "$(head_of /BingSiteAuth.xml)")"
expect "page data for navigation" 200 "$(status "$(head_of '/about.txt?_rsc=abc')")"

echo "== video"
h=$(head_of /videos/consent-cockpit-demo.mp4 -H 'Range: bytes=0-99')
expect "range request 206" 206 "$(status "$h")"
expect_match "content range" "^bytes 0-99/[0-9]+$" "$(header "$h" content-range)"
expect "video type" "video/mp4" "$(header "$h" content-type)"

echo "== compression through the load balancer"
h=$(head_of /about -H 'Accept-Encoding: gzip' -H 'Via: 1.1 google')
expect "gzip with a Via header" "gzip" "$(header "$h" content-encoding)"
expect_match "Vary: Accept-Encoding only" "^Accept-Encoding$" "$(header "$h" vary)"

echo
if [ "$failures" -gt 0 ]; then
  echo "$failures check(s) failed."
  exit 1
fi
echo "All container checks passed."
