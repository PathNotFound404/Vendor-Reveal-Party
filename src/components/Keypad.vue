<script setup>
import { computed } from 'vue'

const props = defineProps({
  /** 'panel' = built into the cabinet (desktop); 'strip' = below the machine (phone) */
  variant: { type: String, default: 'panel' },
  display: { type: String, default: '' },
  /** true while a message like INVALID is shown (styles the LED) */
  alert: { type: Boolean, default: false },
  lockEnabled: { type: Boolean, default: false },
  busy: { type: Boolean, default: false },
})
const emit = defineEmits(['press'])

const PANEL = [
  ['A', 'B', 'C'],
  ['D', 'E', 'CLEAR'],
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', 'VEND'],
  ['LOCK'],
]
const STRIP = [
  ['A', 'B', 'C', 'D', 'E', 'CLEAR'],
  ['1', '2', '3', '4', '5', '6'],
  ['7', 'LOCK', 'VEND'],
]

const rows = computed(() => (props.variant === 'panel' ? PANEL : STRIP))
const cols = computed(() => (props.variant === 'panel' ? 3 : 6))

const LABELS = { CLEAR: 'CLR', LOCK: 'LOCK IN', VEND: 'VEND' }
const ARIA = { CLEAR: 'Clear', LOCK: 'Lock in guess', VEND: 'Vend' }

function span(key) {
  if (props.variant === 'panel') return key === 'VEND' ? 2 : key === 'LOCK' ? 3 : 1
  return key === 'VEND' ? 3 : key === 'LOCK' ? 2 : 1
}
function kind(key) {
  if (key === 'VEND') return 'vend'
  if (key === 'LOCK') return 'lock'
  if (key === 'CLEAR') return 'clear'
  return /[A-E]/.test(key) ? 'letter' : 'number'
}
</script>

<template>
  <div class="keypad" :class="variant">
    <div class="led" :class="{ alert, busy }">
      <span class="led-text" aria-live="polite" aria-atomic="true">{{ display || '' }}</span>
      <span v-if="!display" class="led-ghost" aria-hidden="true">--</span>
    </div>

    <div
      class="keys"
      role="group"
      aria-label="Vending keypad"
      :style="{ gridTemplateColumns: `repeat(${cols}, 1fr)` }"
    >
      <template v-for="(row, i) in rows" :key="i">
        <button
          v-for="key in row"
          :key="key"
          type="button"
          class="key"
          :class="kind(key)"
          :style="{ gridColumn: `span ${span(key)}` }"
          :disabled="key === 'LOCK' && !lockEnabled"
          :aria-label="ARIA[key] ?? key"
          @mousedown.prevent
          @click="emit('press', key)"
        >
          {{ LABELS[key] ?? key }}
        </button>
      </template>
    </div>

    <div v-if="variant === 'panel'" class="decor" aria-hidden="true">
      <div class="coin">
        <span>COINS</span>
        <div class="coin-slot"></div>
      </div>
      <div class="bill">
        <span>BILLS</span>
        <div class="bill-slot"></div>
      </div>
      <div class="return">COIN RETURN</div>
    </div>
  </div>
</template>

<style scoped>
.keypad {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.keypad.panel {
  height: 100%;
  padding: 20px 16px;
  border-radius: 18px;
  background: linear-gradient(#1d1a27, #15131c);
  border: 1px solid rgba(255, 255, 255, 0.07);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06);
}
.keypad.strip {
  gap: 8px;
  padding: 10px;
  border-radius: 20px;
  background: linear-gradient(#1f1c2a, #15131c);
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: 0 16px 40px rgba(8, 3, 25, 0.5);
}

.led {
  position: relative;
  height: 64px;
  border-radius: 12px;
  background: radial-gradient(120% 100% at 50% 0%, #1b1408, #0a0806);
  border: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: inset 0 2px 10px rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--led-font);
  font-size: 46px;
  letter-spacing: 0.1em;
  color: var(--led);
  text-shadow: 0 0 10px rgba(255, 176, 32, 0.65);
  overflow: hidden;
}
.strip .led {
  height: 46px;
  font-size: 36px;
}
.led.alert {
  color: #ff5a4e;
  text-shadow: 0 0 10px rgba(255, 90, 78, 0.7);
}
.led-ghost {
  position: absolute;
  color: rgba(255, 176, 32, 0.1);
  text-shadow: none;
}
.led-text {
  white-space: nowrap;
}

.keys {
  display: grid;
  gap: 8px;
}
.strip .keys {
  gap: 6px;
}
.key {
  height: 50px;
  border-radius: 12px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: linear-gradient(#34303f, #2a2734);
  color: #f1edff;
  font-family: var(--ui);
  font-weight: 650;
  font-size: 19px;
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.1),
    0 2px 4px rgba(0, 0, 0, 0.35);
  cursor: pointer;
  transition:
    transform 0.06s,
    background 0.12s,
    box-shadow 0.12s;
  touch-action: manipulation;
}
.strip .key {
  height: 46px;
  font-size: 17px;
}
.key:hover:not(:disabled) {
  background: linear-gradient(#3d394a, #312d3c);
}
.key:active:not(:disabled) {
  transform: scale(0.95);
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.4);
}
.key.letter {
  color: var(--yellow);
}
.key.clear {
  font-size: 13px;
  letter-spacing: 0.12em;
  color: #a9a2c4;
}
.key.vend {
  background: linear-gradient(#ffe14d, #ffc800);
  color: #1a1206;
  border-color: transparent;
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 0.16em;
  box-shadow: 0 6px 18px rgba(255, 200, 0, 0.25);
}
.key.vend:hover {
  background: linear-gradient(#ffe766, #ffd01a);
}
.key.lock {
  background: transparent;
  color: var(--orange);
  border: 1px solid rgba(251, 122, 36, 0.6);
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.16em;
  box-shadow: none;
}
.key.lock:hover:not(:disabled) {
  background: rgba(251, 122, 36, 0.12);
}
.key:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.decor {
  margin-top: auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  color: #6f6889;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-align: center;
}
.coin,
.bill {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px 6px;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.05);
}
.coin-slot {
  width: 6px;
  height: 30px;
  border-radius: 3px;
  background: #050407;
  box-shadow: 0 0 0 3px #2c2838;
}
.bill-slot {
  width: 64px;
  height: 6px;
  margin: 12px 0;
  border-radius: 3px;
  background: #050407;
  box-shadow: 0 0 0 3px #2c2838;
}
.return {
  grid-column: span 2;
  padding: 14px 6px;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.3);
  box-shadow: inset 0 2px 6px rgba(0, 0, 0, 0.5);
}
</style>
