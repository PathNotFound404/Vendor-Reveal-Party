<script setup>
defineProps({
  n: { type: Number, required: true },
  max: { type: Number, default: 7 },
})
defineEmits(['next'])
</script>

<template>
  <div class="counter glass-card" :class="{ done: n >= max }">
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
  padding: 16px 18px;
  transition:
    border-color 0.3s,
    box-shadow 0.3s;
}
.counter.done {
  border-color: rgba(251, 122, 36, 0.7);
  box-shadow: 0 0 0 4px rgba(251, 122, 36, 0.15);
}
.count {
  grid-area: count;
  display: flex;
  align-items: baseline;
  gap: 6px;
}
.word {
  font-size: 0.8rem;
  font-weight: 650;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--muted);
}
.num {
  font-size: 2rem;
  font-weight: 800;
  line-height: 1;
  color: var(--yellow);
}
.done .num {
  color: var(--orange);
  animation: pulse 1s ease-in-out infinite alternate;
}
.of {
  font-size: 1rem;
  font-weight: 600;
  color: var(--muted);
}
.pips {
  grid-area: pips;
  display: flex;
  gap: 5px;
}
.pip {
  width: 18px;
  height: 4px;
  border-radius: 2px;
  background: rgba(255, 255, 255, 0.14);
}
.pip.on {
  background: var(--yellow);
}
.done .pip.on {
  background: var(--orange);
}
.party-btn {
  grid-area: btn;
  font-size: 0.88rem;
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
