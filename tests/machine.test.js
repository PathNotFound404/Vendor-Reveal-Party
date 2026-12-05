import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { createMachine, MESSAGE_MS } from '../src/composables/useMachine.js'
import { SNACKS } from '../src/data/snacks.js'

const TIMINGS = { spin: 100, tip: 20 }
const VEND_MS = TIMINGS.spin + TIMINGS.tip

function setup(opts = {}) {
  const m = createMachine({ snacks: SNACKS, timings: () => TIMINGS, ...opts })
  const log = []
  for (const e of ['key', 'error', 'vendStart', 'tip', 'dropped', 'vendEnd', 'lock', 'reset'])
    m.on(e, (p) => log.push([e, p?.slot ?? p?.key]))
  const type = (...keys) => keys.map((k) => m.press(k))
  return { m, log, type }
}

describe('machine', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('starts fully stocked', () => {
    const { m } = setup()
    expect(m.remaining.value).toHaveLength(23)
  })

  it('shows the code as it is typed', () => {
    const { m, type } = setup()
    type('D')
    expect(m.display.value).toBe('D')
    type('3')
    expect(m.display.value).toBe('D3')
  })

  it('vends: spin, tip, then the slot is empty', async () => {
    const { m, log, type } = setup()
    type('D', '3', 'VEND')
    expect(m.state.vending).toEqual({ slot: 'D3', phase: 'spin' })
    expect(m.busy.value).toBe(true)
    await vi.advanceTimersByTimeAsync(TIMINGS.spin)
    expect(m.state.vending.phase).toBe('tip')
    expect(m.state.stock.D3).toBeTruthy()
    await vi.advanceTimersByTimeAsync(TIMINGS.tip)
    expect(m.state.stock.D3).toBeNull()
    expect(m.busy.value).toBe(false)
    expect(m.remaining.value).toHaveLength(22)
    expect(log.map((l) => l[0])).toEqual(['key', 'key', 'key', 'vendStart', 'tip', 'dropped', 'vendEnd'])
  })

  it('ignores all input while vending', async () => {
    const { m, type } = setup()
    type('A', '1', 'VEND')
    expect(type('B', '2', 'VEND')).toEqual(['ignored', 'ignored', 'ignored'])
    await vi.advanceTimersByTimeAsync(VEND_MS)
    expect(m.state.stock.B2).toBeTruthy()
    expect(m.remaining.value).toHaveLength(22)
  })

  it('shows SOLD OUT for an empty slot', async () => {
    const { m, log, type } = setup()
    type('A', '1', 'VEND')
    await vi.advanceTimersByTimeAsync(VEND_MS)
    log.length = 0
    expect(type('A', '1', 'VEND')[2]).toBe('soldout')
    expect(m.display.value).toBe('SOLD OUT')
    expect(log.at(-1)[0]).toBe('error')
  })

  it('shows INVALID for a bad code, and clears it after ~1.5s', async () => {
    const { m, type } = setup()
    type('A', '7', 'VEND')
    expect(m.display.value).toBe('INVALID')
    await vi.advanceTimersByTimeAsync(MESSAGE_MS)
    expect(m.display.value).toBe('')
  })

  it('a keypress clears a message right away', () => {
    const { m, type } = setup()
    type('VEND')
    expect(m.display.value).toBe('INVALID')
    type('B')
    expect(m.display.value).toBe('B')
  })

  it('reset restocks every slot', async () => {
    const { m, type } = setup()
    type('A', '1', 'VEND')
    await vi.advanceTimersByTimeAsync(VEND_MS)
    expect(m.reset()).toBe('reset')
    expect(m.remaining.value).toHaveLength(23)
  })

  it('reset during a vend waits for the vend to finish', async () => {
    const { m, log, type } = setup()
    type('C', '2', 'VEND')
    expect(m.reset()).toBe('queued')
    expect(m.state.stock.C2).toBeTruthy()
    await vi.advanceTimersByTimeAsync(VEND_MS)
    expect(log.map((l) => l[0]).slice(-3)).toEqual(['dropped', 'vendEnd', 'reset'])
    expect(m.remaining.value).toHaveLength(23)
    expect(m.busy.value).toBe(false)
  })

  describe('LOCK IN', () => {
    it('does nothing (error beep) when locking is not enabled', () => {
      const { log, type } = setup()
      expect(type('D', '5', 'LOCK')[2]).toBe('error')
      expect(log.some((l) => l[0] === 'lock')).toBe(false)
    })

    it('emits lock for a stocked slot when enabled', () => {
      const { m, log, type } = setup({ canLock: () => true })
      expect(type('D', '5', 'LOCK')[2]).toBe('lock')
      expect(log.at(-1)).toEqual(['lock', 'D5'])
      expect(m.remaining.value).toHaveLength(23) // locking doesn't vend
    })

    it('shows SOLD OUT when locking an empty slot', async () => {
      const { m, type } = setup({ canLock: () => true })
      type('D', '5', 'VEND')
      await vi.advanceTimersByTimeAsync(VEND_MS)
      expect(type('D', '5', 'LOCK')[2]).toBe('soldout')
      expect(m.display.value).toBe('SOLD OUT')
    })
  })
})
