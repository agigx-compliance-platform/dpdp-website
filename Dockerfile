# syntax=docker/dockerfile:1
# dpdpconsultancy.in: Next.js static export served by nginx on Cloud Run (port 8080).
# Plan and decisions: docs/plans/GCP-HOSTING-PLAN.md. Built and pushed by dpdp-infra scripts/build-push.sh.
#
# Build arguments override .env.production. A production build stops when a URL is missing or local
# (next.config.js), when a policy is missing or unsafe (src/lib/sdk-policy.ts), or when the export
# check fails (scripts/check-export.mjs). ALLOW_MISSING_POLICY=1 is for local and test builds only.

# ---- build: node 24.23.0, pinned by digest (2026-12-03)
FROM node:24.23.0-alpine@sha256:da569d43a16b0fb87cfd57abdbf55e8bf7175a19683ebca4328bbddb68061a4c AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

COPY . .

ARG NEXT_PUBLIC_SITE_URL
ARG NEXT_PUBLIC_CONSENT_API_URL
ARG NEXT_PUBLIC_DSAR_API_URL
ARG NEXT_PUBLIC_SDK_BASE_URL
ARG NEXT_PUBLIC_CONSENT_DOMAIN
ARG NEXT_PUBLIC_GA_MEASUREMENT_ID
ARG ALLOW_MISSING_POLICY=0

# An argument that wasn't passed is an empty variable; unset it so .env.production applies instead.
RUN for v in NEXT_PUBLIC_SITE_URL NEXT_PUBLIC_CONSENT_API_URL NEXT_PUBLIC_DSAR_API_URL \
             NEXT_PUBLIC_SDK_BASE_URL NEXT_PUBLIC_CONSENT_DOMAIN NEXT_PUBLIC_GA_MEASUREMENT_ID; do \
      eval "[ -n \"\${$v}\" ] || unset $v"; \
    done \
 && npx next build \
 && node scripts/check-export.mjs out \
 && node scripts/write-nginx-headers.mjs /app/nginx/site-headers.conf

# ---- runtime: nginx 1.30.6 (stable), non-root, pinned by digest (2026-12-03)
FROM nginxinc/nginx-unprivileged:1.30.6-alpine@sha256:f5116ed4606f3eb015dd4a8e28cb9b351476dc0ad4bc6e9f93b19cec130cdf03

USER root
RUN rm -rf /usr/share/nginx/html/*
USER 101

COPY deploy/nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/nginx/site-headers.conf /etc/nginx/site-headers.conf
COPY --from=build /app/out /usr/share/nginx/html

EXPOSE 8080
