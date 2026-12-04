// Wires the game together: machine, (later) secret snack, counter, sound.
import { createMachine, DEFAULT_TIMINGS } from './useMachine.js'
import { reducedMotion } from './useReducedMotion.js'

export const REDUCED_TIMINGS = { spin: 380, tip: 160 }

export function createGame({ snacks }) {
  const timings = () => (reducedMotion.value ? REDUCED_TIMINGS : DEFAULT_TIMINGS)
  const machine = createMachine({ snacks, timings })
  return { machine, timings }
}
