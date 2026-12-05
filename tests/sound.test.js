import { describe, it, expect } from 'vitest'
import { createSound, MUTE_KEY } from '../src/composables/useSound.js'

function memoryStorage(initial = {}) {
  const data = { ...initial }
  return { getItem: (k) => data[k] ?? null, setItem: (k, v) => (data[k] = String(v)), data }
}

describe('sound', () => {
  it('remembers mute in storage', () => {
    const storage = memoryStorage()
    const sound = createSound({ storage, win: null })
    expect(sound.muted.value).toBe(false)
    sound.toggleMute()
    expect(sound.muted.value).toBe(true)
    expect(storage.data[MUTE_KEY]).toBe('1')
    expect(createSound({ storage, win: null }).muted.value).toBe(true)
  })

  it('is a silent no-op before audio is unlocked or without Web Audio', () => {
    const sound = createSound({ storage: memoryStorage(), win: null })
    expect(() => {
      sound.unlock()
      sound.beep()
      sound.error()
      sound.motorStart()
      sound.motorStop()
      sound.thunk(1)
      sound.fanfare(true)
      sound.fanfare(false)
    }).not.toThrow()
  })
})
