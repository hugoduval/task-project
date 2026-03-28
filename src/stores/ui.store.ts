import { defineStore } from 'pinia'
import { ref } from 'vue'

export type ModalType = 'create-task' | 'edit-task' | 'view-task' | null

export const useUiStore = defineStore('ui', () => {
  const activeModal = ref<ModalType>(null)
  const activeTaskId = ref<string | null>(null)

  function openModal(type: ModalType, taskId?: string) {
    activeModal.value = type
    activeTaskId.value = taskId ?? null
  }

  function closeModal() {
    activeModal.value = null
    activeTaskId.value = null
  }

  return { activeModal, activeTaskId, openModal, closeModal }
})
