// The 7-question tracker (brief §4, "Question counter").
import { reactive, computed } from 'vue'

export const MAX_QUESTIONS = 7

export function createCounter(max = MAX_QUESTIONS) {
  const state = reactive({ n: 1 })
  const atMax = computed(() => state.n >= max)
  return {
    state,
    max,
    atMax,
    next() {
      if (state.n < max) state.n++
      return state.n
    },
    reset() {
      state.n = 1
    },
  }
}
