import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { createGame, VENDED_REVEAL_DELAY } from '../src/composables/useGame.js'
import { createCounter } from '../src/composables/useQuestionCounter.js'
import { DEFAULT_TIMINGS } from '../src/composables/useMachine.js'
import { SNACKS } from '../src/data/snacks.js'

const VEND_MS = DEFAULT_TIMINGS.spin + DEFAULT_TIMINGS.tip

function silentSound() {
  const calls = []
  const fn =
    (name) =>
    (...args) =>
      calls.push([name, ...args])
  return {
    calls,
    muted: { value: false },
    beep: fn('beep'),
    error: fn('error'),
    motorStart: fn('motorStart'),
    motorStop: fn('motorStop'),
    thunk: fn('thunk'),
    fanfare: fn('fanfare'),
  }
}

function setup(random = () => 0) {
  const sound = silentSound()
  const game = createGame({ snacks: SNACKS, sound, random })
  const type = (code, key = 'VEND') => {
    game.machine.press(code[0])
    game.machine.press(code[1])
    return game.machine.press(key)
  }
  const vend = async (code) => {
    type(code)
    await vi.advanceTimersByTimeAsync(VEND_MS)
  }
  return { game, sound, type, vend }
}

describe('question counter', () => {
  it('counts 1 to 7 and stops', () => {
    const c = createCounter()
    expect(c.state.n).toBe(1)
    for (let i = 0; i < 10; i++) c.next()
    expect(c.state.n).toBe(7)
    expect(c.atMax.value).toBe(true)
    c.reset()
    expect(c.state.n).toBe(1)
  })
})

describe('secret snack', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('picks only from slots that are still full', async () => {
    const { game, vend } = setup(() => 0) // always the first candidate
    await vend('A1')
    expect(game.pickSecret().slot).toBe('A2')
  })

  it('player 2 can choose the secret snack', () => {
    const { game } = setup()
    game.openPicker()
    expect(game.picker.value).toBe(true)
    expect(game.pickSecret('wonderful-pistachios').slot).toBe('B2')
    expect(game.picker.value).toBe(false)
    expect(game.secret.active.value).toBe(true)
  })

  it('a chosen secret must still be in the machine', async () => {
    const { game, vend } = setup()
    const target = SNACKS[3]
    await vend(target.slot)
    expect(game.pickSecret(target.id)).toBeNull()
    expect(game.secret.active.value).toBe(false)
    const other = SNACKS[4]
    expect(game.pickSecret(other.id).id).toBe(other.id)
    expect(game.secret.secret.value.id).toBe(other.id)
    expect(game.picker.value).toBe(false)
  })

  it('cannot pick when the machine is empty', async () => {
    const { game, vend } = setup()
    for (const s of SNACKS) await vend(s.slot)
    expect(game.pickSecret()).toBeNull()
  })

  it('LOCK IN is refused until a secret is picked', () => {
    const { type } = setup()
    expect(type('A1', 'LOCK')).toBe('error')
  })

  it('locking in the secret is correct, with a win fanfare', () => {
    const { game, sound, type } = setup()
    const secret = game.pickSecret()
    expect(type(secret.slot, 'LOCK')).toBe('lock')
    expect(game.reveal.value).toMatchObject({ kind: 'correct', secretId: secret.id })
    expect(sound.calls).toContainEqual(['fanfare', true])
  })

  it('locking in another snack is wrong', () => {
    const { game, sound, type } = setup()
    game.pickSecret() // A1
    type('B2', 'LOCK')
    expect(game.reveal.value).toMatchObject({
      kind: 'wrong',
      secretId: 'fritos',
      guessId: 'wonderful-pistachios',
    })
    expect(sound.calls).toContainEqual(['fanfare', false])
  })

  it('vending the secret reveals "you vended it" after it lands', async () => {
    const { game, vend } = setup()
    game.pickSecret() // A1
    await vend('A1')
    expect(game.reveal.value).toBeNull()
    await vi.advanceTimersByTimeAsync(VENDED_REVEAL_DELAY)
    expect(game.reveal.value).toMatchObject({ kind: 'vended', secretId: 'fritos' })
  })

  it('prompts once when only one snack is left', async () => {
    const { game, vend } = setup(() => 0.999) // last candidate: E4
    game.pickSecret()
    const others = SNACKS.filter((s) => s.slot !== 'E4')
    for (const s of others.slice(0, -1)) await vend(s.slot)
    expect(game.prompt.value).toBeNull()
    await vend(others.at(-1).slot)
    expect(game.prompt.value).toMatchObject({ kind: 'lastOne', slot: 'E4' })
    game.dismissPrompt()
    expect(game.prompt.value).toBeNull()
  })

  it('the last-one prompt can lock in through the keypad', async () => {
    const { game } = setup(() => 0.999)
    game.pickSecret()
    game.lockInSlot('E4')
    expect(game.reveal.value?.kind).toBe('correct')
  })

  it('shows "Time to lock in!" at question 7 only with a secret active', () => {
    const { game } = setup()
    for (let i = 0; i < 6; i++) game.nextQuestion()
    expect(game.prompt.value).toBeNull()
    game.counter.reset()
    game.pickSecret()
    for (let i = 0; i < 5; i++) game.nextQuestion()
    expect(game.prompt.value).toBeNull()
    game.nextQuestion()
    expect(game.counter.state.n).toBe(7)
    expect(game.prompt.value).toEqual({ kind: 'timeToLock' })
  })

  it('reset clears the secret, counter and prompts', async () => {
    const { game } = setup()
    game.pickSecret()
    game.nextQuestion()
    game.machine.reset()
    expect(game.secret.active.value).toBe(false)
    expect(game.counter.state.n).toBe(1)
    expect(game.prompt.value).toBeNull()
  })

  it('play again restocks and hides a new secret', async () => {
    const { game, type } = setup()
    game.pickSecret()
    type('B2', 'LOCK')
    game.playAgain()
    expect(game.reveal.value).toBeNull()
    expect(game.machine.remaining.value).toHaveLength(23)
    // Player 2 chooses the next secret snack.
    expect(game.picker.value).toBe(true)
    expect(game.secret.active.value).toBe(false)
  })

  it('keep vending closes the reveal and ends secret mode', () => {
    const { game, type } = setup()
    game.pickSecret()
    type('A1', 'LOCK')
    game.closeReveal()
    expect(game.reveal.value).toBeNull()
    expect(game.secret.active.value).toBe(false)
  })
})

describe('secret snack during a vend', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('never picks the snack that is being vended', () => {
    const { game, type } = setup(() => 0) // would pick A1 first
    type('A1')
    expect(game.machine.busy.value).toBe(true)
    expect(game.pickSecret().slot).toBe('A2')
  })
})
