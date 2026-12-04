<script setup>
defineProps({
  n: { type: Number, required: true },
  max: { type: Number, default: 7 },
})
defineEmits(['next'])
</script>

<template>
  <div class="counter" :class="{ done: n >= max }">
    <div class="count" aria-live="polite">
      <span class="word">Question</span>
      <span class="num">{{ n }}</span>
      <span class="of">/ {{ max }}</span>
    </div>
    <div class="pips" aria-hidden="true">
      <span v-for="i in max" :key="i" class="pip" :class="{ on: i <= n }"></span>
    </div>
    <button type="button" class="party-btn" :disabled="n >= max" @click="$emit('next')">
      {{ n >= max ? 'Last question!' : 'Next question ›' }}
    </button>
  </div>
</template>

<style scoped>
.counter {
  display: grid;
  grid-template-columns: 1fr auto;
  grid-template-areas: 'count btn' 'pips btn';
  align-items: center;
  gap: 6px 14px;
  padding: 14px 16px;
  border-radius: 18px;
  background: rgba(27, 19, 64, 0.55);
  border: 2px solid rgba(255, 255, 255, 0.15);
  transition:
    border-color 0.3s,
    box-shadow 0.3s;
}
.counter.done {
  border-color: var(--yellow);
  box-shadow: 0 0 0 4px rgba(255, 214, 10, 0.25);
}
.count {
  grid-area: count;
  display: flex;
  align-items: baseline;
  gap: 6px;
  font-family: var(--chunky);
}
.word {
  font-size: 1.1rem;
  color: #d8ccff;
}
.num {
  font-size: 2.1rem;
  line-height: 1;
  color: var(--yellow);
}
.done .num {
  color: var(--orange);
  animation: pulse 1s ease-in-out infinite alternate;
}
.of {
  font-size: 1.1rem;
  color: #d8ccff;
}
.pips {
  grid-area: pips;
  display: flex;
  gap: 5px;
}
.pip {
  width: 18px;
  height: 8px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.18);
}
.pip.on {
  background: var(--yellow);
}
.done .pip.on {
  background: var(--orange);
}
.party-btn {
  grid-area: btn;
  font-size: 0.95rem;
}
@keyframes pulse {
  to {
    transform: scale(1.15);
  }
}
@media (prefers-reduced-motion: reduce) {
  .done .num {
    animation: none;
  }
}
</style>
