// Wires the game together: machine, sound, question counter, secret snack, and
// the prompts and reveal that connect them.

import { ref, watch } from 'vue'
import { createMachine, DEFAULT_TIMINGS } from './useMachine.js'
import { createSound } from './useSound.js'
import { createCounter } from './useQuestionCounter.js'
import { createSecretSnack } from './useSecretSnack.js'
import { reducedMotion } from './useReducedMotion.js'

export const REDUCED_TIMINGS = { spin: 380, tip: 160 }
/** After vending the secret by accident, let it land before the reveal. */
export const VENDED_REVEAL_DELAY = 1300

export function createGame({ snacks, sound = createSound(), random = Math.random }) {
  const timings = () => (reducedMotion.value ? REDUCED_TIMINGS : DEFAULT_TIMINGS)

  let secret // assigned below; the machine asks it whether LOCK IN is allowed
  // A snack that is mid-vend can't become the secret.
  const isStocked = (slot) => !!machine.state.stock[slot] && machine.state.vending?.slot !== slot
  const machine = createMachine({ snacks, timings, canLock: () => secret.active.value })
  secret = createSecretSnack({ snacks, isStocked, random })
  const counter = createCounter()

  /** { kind: 'lastOne', slot, snack } | { kind: 'timeToLock' } | null */
  const prompt = ref(null)
  let lastOnePrompted = false
  /** The result being shown on the reveal screen, or null. */
  const reveal = ref(null)
  let revealTimer = null
  /** True while the "choose the secret snack" screen is open. */
  const picker = ref(false)
  let pickerAfterReset = false

  // Sound
  machine.on('key', () => sound.beep())
  machine.on('error', () => sound.error())
  machine.on('vendStart', () => sound.motorStart())
  machine.on('tip', () => sound.motorStop())

  // Secret snack
  machine.on('lock', ({ snack }) => {
    prompt.value = null
    secret.lockIn(snack.id)
  })
  machine.on('dropped', ({ snack }) => {
    secret.onVended(snack.id)
    if (secret.active.value && !lastOnePrompted && machine.remaining.value.length === 1) {
      lastOnePrompted = true
      const last = machine.remaining.value[0]
      prompt.value = { kind: 'lastOne', slot: last.slot, snack: last }
    }
  })

  watch(
    () => secret.state.result,
    (result) => {
      clearTimeout(revealTimer)
      if (!result) {
        reveal.value = null
        return
      }
      prompt.value = null
      const show = () => {
        reveal.value = result
        sound.fanfare(result.kind === 'correct')
      }
      if (result.kind === 'vended') revealTimer = setTimeout(show, VENDED_REVEAL_DELAY)
      else show()
    },
    { flush: 'sync' },
  )

  machine.on('reset', () => {
    sound.motorStop()
    counter.reset()
    secret.clear()
    prompt.value = null
    lastOnePrompted = false
    if (pickerAfterReset) {
      pickerAfterReset = false
      picker.value = true
    }
  })

  /** Hide a secret snack: the chosen id, or a random one if omitted. */
  function pickSecret(id) {
    const chosen = secret.pick(id)
    if (chosen) {
      picker.value = false
      prompt.value = null
      lastOnePrompted = false
    }
    return chosen
  }

  /** Open the screen where player 2 chooses the secret snack. */
  function openPicker() {
    if (secret.candidates().length > 0) picker.value = true
  }

  function nextQuestion() {
    const before = counter.state.n
    counter.next()
    if (counter.atMax.value && before < counter.max && secret.active.value) {
      prompt.value = { kind: 'timeToLock' }
    }
  }

  /** "Restock & play again" from the reveal screen: restock, then choose a new secret. */
  function playAgain() {
    pickerAfterReset = true
    machine.reset()
  }

  /** "Keep vending" from the reveal screen. */
  function closeReveal() {
    secret.clear()
  }

  /** Lock in the snack the last-one prompt points at, via the keypad. */
  function lockInSlot(slot) {
    machine.press(slot[0])
    machine.press(slot[1])
    machine.press('LOCK')
  }

  return {
    machine,
    sound,
    counter,
    secret,
    prompt,
    reveal,
    picker,
    timings,
    pickSecret,
    openPicker,
    closePicker: () => (picker.value = false),
    nextQuestion,
    playAgain,
    closeReveal,
    lockInSlot,
    dismissPrompt: () => (prompt.value = null),
  }
}
