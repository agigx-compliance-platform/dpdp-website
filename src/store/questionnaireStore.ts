import { create } from 'zustand'

interface QuestionnaireStore {
  isModalOpen: boolean
  /** True when opened from the floating bubble to view a finished assessment; Start Assessment starts a new one. */
  resumeResults: boolean
  openModal: () => void
  openResults: () => void
  closeModal: () => void
}

export const useQuestionnaireStore = create<QuestionnaireStore>((set) => ({
  isModalOpen: false,
  resumeResults: false,
  openModal: () => set({ isModalOpen: true, resumeResults: false }),
  openResults: () => set({ isModalOpen: true, resumeResults: true }),
  closeModal: () => set({ isModalOpen: false, resumeResults: false }),
}))
