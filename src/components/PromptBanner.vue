<script setup>
defineProps({ prompt: { type: Object, required: true } })
defineEmits(['lock-in', 'dismiss'])
</script>

<template>
  <div class="banner" role="alert">
    <template v-if="prompt.kind === 'lastOne'">
      <strong>Only one snack left!</strong>
      <span>Lock in {{ prompt.snack.name }} ({{ prompt.slot }})?</span>
      <div class="actions">
        <button type="button" class="party-btn orange" @click="$emit('lock-in', prompt.slot)">
          Lock in {{ prompt.slot }}
        </button>
        <button type="button" class="party-btn ghost" @click="$emit('dismiss')">Not yet</button>
      </div>
    </template>
    <template v-else>
      <strong>Question 7: time to lock in!</strong>
      <span>Type a code and press LOCK IN.</span>
      <div class="actions">
        <button type="button" class="party-btn" @click="$emit('dismiss')">Got it</button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.banner {
  position: fixed;
  z-index: 40;
  left: 50%;
  top: 16px;
  transform: translateX(-50%);
  width: min(92vw, 460px);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 14px 18px 16px;
  text-align: center;
  border-radius: 18px;
  background: var(--navy);
  border: 3px solid var(--yellow);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
  animation: drop-in 0.35s cubic-bezier(0.2, 1.4, 0.4, 1);
}
strong {
  font-family: var(--chunky);
  font-weight: 400;
  font-size: 1.35rem;
  color: var(--yellow);
}
.actions {
  display: flex;
  gap: 10px;
  margin-top: 6px;
}
@keyframes drop-in {
  from {
    transform: translate(-50%, -30px);
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .banner {
    animation: none;
  }
}
</style>
