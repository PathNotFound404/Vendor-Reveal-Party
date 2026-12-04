<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import { snackSize } from '../logic/geometry.js'
import { photoUrl, placeholderUrl } from '../art/snackArt.js'
import { reducedMotion } from '../composables/useReducedMotion.js'

const props = defineProps({
  result: { type: Object, required: true },
  byId: { type: Object, required: true },
})
const emit = defineEmits(['play-again', 'close'])

const secret = computed(() => props.byId[props.result.secretId])
const guess = computed(() => (props.result.guessId ? props.byId[props.result.guessId] : null))
const win = computed(() => props.result.kind === 'correct')

const TITLES = {
  correct: 'You got it!',
  wrong: 'Nope!',
  vended: 'You vended it!',
  gaveup: 'The answer was…',
}
const title = computed(() => TITLES[props.result.kind])

const size = computed(() => snackSize(secret.value))
const src = computed(
  () => photoUrl(secret.value) ?? placeholderUrl(secret.value, size.value.w, size.value.h),
)

const COLORS = ['#ffd60a', '#f97316', '#22c55e', '#38bdf8', '#f472b6', '#a78bfa']
const confetti = computed(() =>
  win.value && !reducedMotion.value
    ? Array.from({ length: 40 }, (_, i) => ({
        left: `${(i * 37) % 100}%`,
        delay: `${(i % 10) * 0.12}s`,
        color: COLORS[i % COLORS.length],
        rot: `${(i * 47) % 360}deg`,
      }))
    : [],
)

const primary = ref(null)
const onKey = (e) => {
  if (e.key === 'Escape') emit('close')
}
onMounted(() => {
  primary.value?.focus()
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <div class="backdrop">
    <div class="confetti" aria-hidden="true">
      <i
        v-for="(c, i) in confetti"
        :key="i"
        :style="{ left: c.left, animationDelay: c.delay, background: c.color, rotate: c.rot }"
      ></i>
    </div>

    <div
      class="dialog"
      :class="result.kind"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reveal-title"
    >
      <h2 id="reveal-title" class="title">{{ title }}</h2>

      <div class="art">
        <img
          :src="src"
          :alt="secret.name"
          :style="{ width: `${size.w * 1.8}px`, height: `${size.h * 1.8}px` }"
        />
      </div>

      <p class="line">
        <template v-if="result.kind === 'correct'">
          The secret snack was <strong>{{ secret.name }}</strong>.
        </template>
        <template v-else-if="result.kind === 'wrong'">
          You locked in <strong>{{ guess?.name }}</strong>, but the secret snack was
          <strong>{{ secret.name }}</strong>.
        </template>
        <template v-else-if="result.kind === 'vended'">
          The secret snack was <strong>{{ secret.name }}</strong>. It's in the tray!
        </template>
        <template v-else>
          The secret snack was <strong>{{ secret.name }}</strong>.
        </template>
      </p>

      <div class="actions">
        <button ref="primary" type="button" class="party-btn" @click="emit('play-again')">
          Restock &amp; play again
        </button>
        <button type="button" class="party-btn ghost" @click="emit('close')">Keep vending</button>
      </div>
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
  background: rgba(20, 8, 45, 0.72);
  backdrop-filter: blur(3px);
  overflow: hidden;
}
.dialog {
  position: relative;
  width: min(94vw, 440px);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 26px 22px 22px;
  text-align: center;
  border-radius: 26px;
  background: linear-gradient(160deg, #5b21b6, #3b0f7a);
  border: 4px solid var(--navy);
  box-shadow:
    0 10px 0 var(--navy),
    0 20px 50px rgba(0, 0, 0, 0.5);
  animation: pop 0.45s cubic-bezier(0.2, 1.5, 0.4, 1);
}
.title {
  margin: 0;
  font-family: var(--chunky);
  font-weight: 400;
  font-size: 2.6rem;
  line-height: 1;
  text-transform: uppercase;
  color: var(--yellow);
  -webkit-text-stroke: 0.08em var(--navy);
  paint-order: stroke fill;
  text-shadow:
    0.04em 0.04em 0 var(--navy),
    0.08em 0.08em 0 var(--navy);
  transform: rotate(-4deg);
}
.dialog:not(.correct) .title {
  color: var(--orange);
}
.art {
  display: grid;
  place-items: center;
  min-height: 150px;
  padding: 18px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(255, 214, 10, 0.45), transparent 70%);
}
.art img {
  max-width: 60vw;
  object-fit: contain;
  filter: drop-shadow(0 8px 6px rgba(0, 0, 0, 0.45));
  animation: spin-in 0.6s cubic-bezier(0.2, 1.4, 0.4, 1);
}
.line {
  margin: 0;
  font-size: 1.05rem;
  line-height: 1.4;
}
.line strong {
  color: var(--yellow);
}
.actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 10px;
}
.confetti i {
  position: absolute;
  top: -20px;
  width: 10px;
  height: 16px;
  border-radius: 2px;
  animation: fall 2.6s linear infinite;
}
@keyframes fall {
  to {
    transform: translateY(110vh) rotate(720deg);
  }
}
@keyframes pop {
  from {
    transform: scale(0.6);
    opacity: 0;
  }
}
@keyframes spin-in {
  from {
    transform: scale(0.2) rotate(-200deg);
  }
}
@media (prefers-reduced-motion: reduce) {
  .dialog,
  .art img {
    animation: none;
  }
}
</style>
