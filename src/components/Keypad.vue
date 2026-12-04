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
  padding: 22px 18px;
  background: linear-gradient(160deg, #3a2f6b, #241b4d);
  border-radius: 14px;
  border: 3px solid #120d2c;
  box-shadow:
    inset 0 2px 0 rgba(255, 255, 255, 0.15),
    inset 0 -4px 0 rgba(0, 0, 0, 0.3);
}
.keypad.strip {
  gap: 8px;
  padding: 10px;
  background: linear-gradient(160deg, #3a2f6b, #241b4d);
  border-radius: 16px;
  border: 3px solid #120d2c;
}

.led {
  position: relative;
  height: 70px;
  border-radius: 10px;
  background: #160a08;
  border: 3px solid #0a0614;
  box-shadow:
    inset 0 3px 8px rgba(0, 0, 0, 0.8),
    0 1px 0 rgba(255, 255, 255, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: var(--led-font);
  font-size: 52px;
  letter-spacing: 0.08em;
  color: var(--led);
  text-shadow:
    0 0 6px rgba(255, 93, 58, 0.9),
    0 0 14px rgba(255, 93, 58, 0.5);
  overflow: hidden;
}
.strip .led {
  height: 48px;
  font-size: 38px;
}
.led.alert {
  color: #ffd60a;
  text-shadow:
    0 0 6px rgba(255, 214, 10, 0.9),
    0 0 14px rgba(255, 214, 10, 0.5);
}
.led-ghost {
  position: absolute;
  color: rgba(255, 93, 58, 0.12);
  text-shadow: none;
}
.led-text {
  white-space: nowrap;
}

.keys {
  display: grid;
  gap: 10px;
}
.strip .keys {
  gap: 6px;
}
.key {
  height: 52px;
  border-radius: 10px;
  border: 2px solid #0e0a22;
  background: linear-gradient(#f4f1ff, #cfc8ec);
  color: #1b1340;
  font-family: var(--chunky);
  font-size: 22px;
  box-shadow:
    0 4px 0 #0e0a22,
    inset 0 2px 0 rgba(255, 255, 255, 0.8);
  cursor: pointer;
  transition:
    transform 0.06s,
    box-shadow 0.06s;
  touch-action: manipulation;
}
.strip .key {
  height: 46px;
  font-size: 19px;
}
.key:active:not(:disabled) {
  transform: translateY(3px);
  box-shadow:
    0 1px 0 #0e0a22,
    inset 0 2px 0 rgba(255, 255, 255, 0.8);
}
.key.letter {
  background: linear-gradient(#fff3b0, #ffd60a);
}
.key.clear {
  font-size: 18px;
  background: linear-gradient(#e5e7eb, #9ca3af);
}
.key.vend {
  background: linear-gradient(#6ee7a0, #16a34a);
  color: #052e16;
}
.key.lock {
  background: linear-gradient(#ffb37a, #f97316);
  font-size: 19px;
}
.key:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.decor {
  margin-top: auto;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  color: #a89fd6;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-align: center;
}
.coin,
.bill {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 10px 6px;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.2);
}
.coin-slot {
  width: 8px;
  height: 34px;
  border-radius: 4px;
  background: #0a0614;
  box-shadow: 0 0 0 4px #4b4380;
}
.bill-slot {
  width: 70px;
  height: 8px;
  margin: 13px 0;
  border-radius: 4px;
  background: #0a0614;
  box-shadow: 0 0 0 4px #4b4380;
}
.return {
  grid-column: span 2;
  padding: 16px 6px;
  border-radius: 10px;
  background: rgba(0, 0, 0, 0.28);
  box-shadow: inset 0 3px 6px rgba(0, 0, 0, 0.5);
}
</style>
