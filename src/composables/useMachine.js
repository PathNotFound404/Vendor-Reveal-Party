// Machine state: stock, keypad, display messages, and the vend sequence.
// Rendering (spiral, tip, physics) reacts to `state.vending` and to events.
//
// Events (machine.on(name, fn)):
//   key        accepted keystroke
//   error      rejected keystroke / INVALID / SOLD OUT
//   vendStart  { slot, snack }  spiral starts turning
//   tip        { slot, snack }  snack tips off the spiral
//   dropped    { slot, snack }  slot is now empty; snack is falling
//   vendEnd    { slot, snack }
//   lock       { slot, snack }  LOCK IN on a stocked slot
//   reset                        machine restocked

import { reactive, computed } from 'vue'
import { reduceKey } from '../logic/keypad.js'
import { createEmitter } from '../logic/emitter.js'

export const MESSAGE_MS = 1500
export const DEFAULT_TIMINGS = { spin: 1100, tip: 300 }

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export function createMachine({ snacks, timings = () => DEFAULT_TIMINGS, canLock = () => false }) {
  const events = createEmitter()
  const bySlot = Object.fromEntries(snacks.map((s) => [s.slot, s]))
  const fullStock = () => Object.fromEntries(snacks.map((s) => [s.slot, s.id]))

  const state = reactive({
    stock: fullStock(), // slot -> snack id | null
    code: '',
    message: null, // 'INVALID' | 'SOLD OUT' | 'LOCKED'
    vending: null, // { slot, phase: 'spin' | 'tip' }
    resetQueued: false,
  })

  let messageTimer = null
  const busy = computed(() => state.vending !== null)
  const display = computed(() => state.message ?? state.vending?.slot ?? state.code)
  const remaining = computed(() => snacks.filter((s) => state.stock[s.slot]))

  function showMessage(text) {
    clearTimeout(messageTimer)
    state.message = text
    messageTimer = setTimeout(() => {
      state.message = null
    }, MESSAGE_MS)
  }

  function clearMessage() {
    clearTimeout(messageTimer)
    state.message = null
  }

  /** Handle a keypad key. Returns the effect, or 'ignored' while vending. */
  function press(key) {
    if (busy.value) return 'ignored'
    if (state.message) clearMessage()

    const { code, effect } = reduceKey(state.code, key)
    state.code = code

    if (effect === 'beep' || effect === 'clear') {
      events.emit('key', { key })
      return effect
    }
    if (effect === 'error') {
      events.emit('error', { key })
      return effect
    }
    if (effect === 'invalid') {
      showMessage('INVALID')
      events.emit('error', { key })
      return effect
    }
    // submit
    return key === 'VEND' ? submitVend(code) : submitLock(code)
  }

  function submitVend(slot) {
    state.code = ''
    if (!state.stock[slot]) {
      showMessage('SOLD OUT')
      events.emit('error', { key: 'VEND' })
      return 'soldout'
    }
    events.emit('key', { key: 'VEND' })
    vend(slot)
    return 'vend'
  }

  function submitLock(slot) {
    if (!canLock()) {
      state.code = ''
      events.emit('error', { key: 'LOCK' })
      return 'error'
    }
    state.code = ''
    if (!state.stock[slot]) {
      showMessage('SOLD OUT')
      events.emit('error', { key: 'LOCK' })
      return 'soldout'
    }
    events.emit('key', { key: 'LOCK' })
    showMessage('LOCKED')
    events.emit('lock', { slot, snack: bySlot[slot] })
    return 'lock'
  }

  async function vend(slot) {
    const snack = bySlot[slot]
    const t = timings()
    state.vending = { slot, phase: 'spin' }
    events.emit('vendStart', { slot, snack })
    await wait(t.spin)
    state.vending.phase = 'tip'
    events.emit('tip', { slot, snack })
    await wait(t.tip)
    state.stock[slot] = null
    events.emit('dropped', { slot, snack })
    state.vending = null
    events.emit('vendEnd', { slot, snack })
    if (state.resetQueued) doReset()
  }

  /** Restock everything. During a vend, waits for it to finish. */
  function reset() {
    if (busy.value) {
      state.resetQueued = true
      return 'queued'
    }
    doReset()
    return 'reset'
  }

  function doReset() {
    state.resetQueued = false
    state.stock = fullStock()
    state.code = ''
    clearMessage()
    events.emit('reset')
  }

  return {
    state,
    busy,
    display,
    remaining,
    bySlot,
    press,
    reset,
    on: events.on,
  }
}
