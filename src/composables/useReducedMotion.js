import { ref } from 'vue'

const query =
  typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null

/** Shared reactive flag for the OS "reduce motion" setting. */
export const reducedMotion = ref(query?.matches ?? false)
query?.addEventListener('change', (e) => (reducedMotion.value = e.matches))
