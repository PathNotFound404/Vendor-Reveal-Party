// Synthesized sound effects with the Web Audio API (brief §6). No audio files.
// Browsers block audio until the user interacts with the page, so the
// AudioContext is created on the first click, tap or keypress. Until then (or
// if Web Audio isn't available) every effect is a silent no-op.

import { ref } from 'vue'

export const MUTE_KEY = 'vrp:muted'
const VOLUME = 0.6

function safeStorage() {
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

export function createSound({ storage = safeStorage(), win = globalThis.window } = {}) {
  const muted = ref(storage?.getItem(MUTE_KEY) === '1')
  let ctx = null
  let master = null
  let motor = null

  function unlock() {
    if (!ctx) {
      const AC = win?.AudioContext ?? win?.webkitAudioContext
      if (!AC) return
      ctx = new AC()
      master = ctx.createGain()
      master.gain.value = muted.value ? 0 : VOLUME
      master.connect(ctx.destination)
    }
    if (ctx.state === 'suspended') ctx.resume()
  }

  if (win?.addEventListener) {
    const opts = { capture: true, passive: true }
    win.addEventListener('pointerdown', unlock, opts)
    win.addEventListener('keydown', unlock, opts)
  }

  function setMuted(value) {
    muted.value = value
    storage?.setItem(MUTE_KEY, value ? '1' : '0')
    if (master) master.gain.setTargetAtTime(value ? 0 : VOLUME, ctx.currentTime, 0.02)
  }

  const ready = () => ctx && ctx.state === 'running' && !muted.value

  function tone({ type = 'square', freq, to, start = 0, dur, gain = 0.2, attack = 0.005 }) {
    const t = ctx.currentTime + start
    const osc = ctx.createOscillator()
    const g = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(freq, t)
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur)
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(gain, t + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
    osc.connect(g).connect(master)
    osc.start(t)
    osc.stop(t + dur + 0.02)
  }

  function noise({ start = 0, dur, gain = 0.2, cutoff = 800 }) {
    const t = ctx.currentTime + start
    const len = Math.ceil(ctx.sampleRate * dur)
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len)
    const src = ctx.createBufferSource()
    src.buffer = buffer
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = cutoff
    const g = ctx.createGain()
    g.gain.value = gain
    src.connect(filter).connect(g).connect(master)
    src.start(t)
  }

  return {
    muted,
    setMuted,
    toggleMute: () => setMuted(!muted.value),
    unlock,

    /** Keypad press. */
    beep() {
      if (!ready()) return
      tone({ freq: 1046, dur: 0.07, gain: 0.08 })
    },

    /** Rejected key, INVALID or SOLD OUT. */
    error() {
      if (!ready()) return
      tone({ type: 'sawtooth', freq: 160, to: 120, dur: 0.12, gain: 0.12 })
      tone({ type: 'sawtooth', freq: 150, to: 100, start: 0.14, dur: 0.16, gain: 0.12 })
    },

    /** Motor whirr while the spiral turns. */
    motorStart() {
      if (!ready() || motor) return
      const t = ctx.currentTime
      const osc = ctx.createOscillator()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(48, t)
      osc.frequency.linearRampToValueAtTime(62, t + 0.4)
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.value = 420
      const wobble = ctx.createOscillator()
      wobble.frequency.value = 16
      const wobbleGain = ctx.createGain()
      wobbleGain.gain.value = 0.035
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.09, t + 0.08)
      wobble.connect(wobbleGain).connect(g.gain)
      osc.connect(filter).connect(g).connect(master)
      osc.start(t)
      wobble.start(t)
      motor = { osc, wobble, g }
    },

    motorStop() {
      if (!motor) return
      const { osc, wobble, g } = motor
      const t = ctx.currentTime
      g.gain.cancelScheduledValues(t)
      g.gain.setValueAtTime(g.gain.value, t)
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12)
      osc.stop(t + 0.15)
      wobble.stop(t + 0.15)
      motor = null
    },

    /** Snack landing; strength 0..1 (louder for bigger drops). */
    thunk(strength = 0.5) {
      if (!ready()) return
      const s = Math.max(0.15, Math.min(1, strength))
      tone({ type: 'sine', freq: 150, to: 45, dur: 0.2, gain: 0.45 * s })
      noise({ dur: 0.09, gain: 0.35 * s, cutoff: 500 })
    },

    /** Reveal: a happy fanfare, or a sad slide for a miss. */
    fanfare(win = true) {
      if (!ready()) return
      if (win) {
        const notes = [523.25, 659.25, 783.99, 1046.5]
        notes.forEach((f, i) => tone({ type: 'triangle', freq: f, start: i * 0.11, dur: 0.16, gain: 0.2 }))
        for (const f of [523.25, 659.25, 783.99, 1046.5])
          tone({ type: 'triangle', freq: f, start: 0.48, dur: 0.7, gain: 0.12, attack: 0.02 })
      } else {
        const notes = [392, 370, 349.2, 329.6]
        notes.forEach((f, i) =>
          tone({
            type: 'sawtooth',
            freq: f,
            to: i === 3 ? 300 : undefined,
            start: i * 0.32,
            dur: i === 3 ? 0.8 : 0.28,
            gain: 0.1,
            attack: 0.03,
          }),
        )
      }
    },
  }
}
