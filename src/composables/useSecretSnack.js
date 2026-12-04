// The optional secret snack (brief §4, "Secret snack").
//
// result kinds:
//   correct  locked in the secret snack
//   wrong    locked in a different snack
//   vended   vended the secret snack by accident
//   gaveup   asked to see the answer

import { reactive, computed } from 'vue'

export function createSecretSnack({ snacks, isStocked, random = Math.random }) {
  const byId = Object.fromEntries(snacks.map((s) => [s.id, s]))
  const state = reactive({
    secretId: null,
    result: null, // { kind, secretId, guessId? }
  })

  const active = computed(() => state.secretId !== null && state.result === null)
  const secret = computed(() => (state.secretId ? byId[state.secretId] : null))

  /** Snacks that can still be the secret (their slot is full). */
  const candidates = () => snacks.filter((s) => isStocked(s.slot))

  /**
   * Hide a snack. With an id, player 2 chose it; without one, pick at random.
   * Returns the snack, or null if it can't be the secret.
   */
  function pick(id) {
    const pool = candidates()
    if (pool.length === 0) return null
    const chosen = id ? pool.find((s) => s.id === id) : pool[Math.floor(random() * pool.length)]
    if (!chosen) return null
    state.secretId = chosen.id
    state.result = null
    return chosen
  }

  function lockIn(guessId) {
    if (!active.value) return null
    state.result = {
      kind: guessId === state.secretId ? 'correct' : 'wrong',
      secretId: state.secretId,
      guessId,
    }
    return state.result
  }

  /** Call when a snack is vended. Vending the secret ends the round. */
  function onVended(snackId) {
    if (active.value && snackId === state.secretId) {
      state.result = { kind: 'vended', secretId: state.secretId }
    }
    return state.result
  }

  function giveUp() {
    if (!active.value) return null
    state.result = { kind: 'gaveup', secretId: state.secretId }
    return state.result
  }

  /** Close the reveal and go back to free vending. */
  function clear() {
    state.secretId = null
    state.result = null
  }

  return { state, active, secret, byId, candidates, pick, lockIn, onVended, giveUp, clear }
}
