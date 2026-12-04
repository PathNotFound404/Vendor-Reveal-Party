<script setup>
// Player 2 chooses the secret snack while the guesser looks away.
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { snackSize } from '../logic/geometry.js'
import { photoUrl, placeholderUrl } from '../art/snackArt.js'

const props = defineProps({
  /** Snacks still in the machine. */
  snacks: { type: Array, required: true },
})
const emit = defineEmits(['pick', 'cancel'])

const items = computed(() =>
  [...props.snacks]
    .sort((a, b) => a.slot.localeCompare(b.slot, 'en', { numeric: true }))
    .map((s) => {
      const size = snackSize(s)
      return { snack: s, src: photoUrl(s) ?? placeholderUrl(s, size.w, size.h), size }
    }),
)
const chosen = ref(null)

const first = ref(null)
const onKey = (e) => {
  if (e.key === 'Escape') emit('cancel')
}
onMounted(() => {
  first.value?.focus()
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

function confirm() {
  if (chosen.value) emit('pick', chosen.value)
}
</script>

<template>
  <div class="backdrop" @click.self="emit('cancel')">
    <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="picker-title">
      <header>
        <h2 id="picker-title">Choose the secret snack</h2>
        <p>
          <strong>Player 2:</strong> pick one while the guesser looks away. They'll try to find it
          with yes/no questions.
        </p>
      </header>

      <div class="grid" role="radiogroup" aria-label="Snacks in the machine">
        <button
          v-for="(it, i) in items"
          :key="it.snack.id"
          :ref="(el) => i === 0 && (first = el)"
          type="button"
          role="radio"
          class="item"
          :class="{ on: chosen === it.snack.id }"
          :aria-checked="chosen === it.snack.id"
          @click="chosen = it.snack.id"
          @dblclick="emit('pick', it.snack.id)"
        >
          <span class="thumb">
            <img :src="it.src" alt="" :style="{ aspectRatio: `${it.size.w} / ${it.size.h}` }" />
          </span>
          <span class="name">{{ it.snack.name }}</span>
          <span class="code">{{ it.snack.slot }}</span>
        </button>
      </div>

      <footer>
        <button type="button" class="party-btn ghost" @click="emit('pick', null)">
          Surprise me
        </button>
        <span class="spacer"></span>
        <button type="button" class="party-btn ghost" @click="emit('cancel')">Cancel</button>
        <button type="button" class="party-btn" :disabled="!chosen" @click="confirm">
          Hide it
        </button>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.backdrop {
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(12, 5, 28, 0.78);
  backdrop-filter: blur(10px);
}
.dialog {
  width: min(96vw, 720px);
  max-height: min(92dvh, 820px);
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 22px 22px 18px;
  border-radius: 24px;
  background:
    radial-gradient(100% 50% at 50% 0%, rgba(139, 92, 246, 0.28), transparent 70%), #1a1724;
  border: 1px solid rgba(255, 255, 255, 0.1);
  box-shadow: 0 30px 80px rgba(5, 2, 15, 0.7);
}
header h2 {
  margin: 0 0 4px;
  font-size: 1.35rem;
  font-weight: 800;
  color: var(--cream);
}
header p {
  margin: 0;
  font-size: 0.92rem;
  line-height: 1.45;
  color: var(--muted);
}
header strong {
  color: var(--yellow);
}
.grid {
  min-height: 0;
  overflow-y: auto;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(118px, 1fr));
  gap: 10px;
  padding: 2px;
}
.item {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 10px 8px 9px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  background: rgba(255, 255, 255, 0.04);
  color: var(--cream);
  font: inherit;
  cursor: pointer;
  transition:
    background 0.15s,
    border-color 0.15s,
    transform 0.15s;
}
.item:hover {
  background: rgba(255, 255, 255, 0.08);
}
.item.on {
  border-color: var(--yellow);
  background: rgba(255, 214, 10, 0.1);
  box-shadow: 0 0 0 2px rgba(255, 214, 10, 0.35);
}
.thumb {
  height: 64px;
  display: grid;
  place-items: center;
}
.thumb img {
  max-height: 64px;
  max-width: 64px;
  filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.4));
}
.name {
  font-size: 0.8rem;
  font-weight: 650;
  line-height: 1.2;
  text-align: center;
}
.code {
  position: absolute;
  top: 6px;
  left: 8px;
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--muted);
}
footer {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}
.spacer {
  flex: 1;
}
@media (max-width: 520px) {
  .grid {
    grid-template-columns: repeat(auto-fill, minmax(96px, 1fr));
  }
  .spacer {
    display: none;
  }
}
</style>
