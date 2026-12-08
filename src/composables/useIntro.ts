import { ref } from 'vue'

export const introActive = ref(window.location.pathname === '/')
export const introPlayed = ref(false)

export function useIntro() {
  const finishIntro = () => {
    introActive.value = false
    introPlayed.value = true
  }
  return { introActive, introPlayed, finishIntro }
}
