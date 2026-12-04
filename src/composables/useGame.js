// Wires the game together: machine, sound, (later) counter and secret snack.
import { createMachine, DEFAULT_TIMINGS } from './useMachine.js'
import { createSound } from './useSound.js'
import { reducedMotion } from './useReducedMotion.js'

export const REDUCED_TIMINGS = { spin: 380, tip: 160 }

export function createGame({ snacks, sound = createSound() }) {
  const timings = () => (reducedMotion.value ? REDUCED_TIMINGS : DEFAULT_TIMINGS)
  const machine = createMachine({ snacks, timings })

  machine.on('key', () => sound.beep())
  machine.on('error', () => sound.error())
  machine.on('vendStart', () => sound.motorStart())
  machine.on('tip', () => sound.motorStop())
  machine.on('reset', () => sound.motorStop())

  return { machine, sound, timings }
}
