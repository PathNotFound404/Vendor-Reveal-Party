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
  border-radius: 20px;
  background: rgba(24, 20, 36, 0.92);
  backdrop-filter: blur(14px);
  border: 1px solid rgba(255, 214, 10, 0.45);
  box-shadow: 0 20px 50px rgba(8, 3, 25, 0.6);
  animation: drop-in 0.35s cubic-bezier(0.2, 1.4, 0.4, 1);
}
strong {
  font-weight: 800;
  font-size: 1.15rem;
  color: var(--yellow);
}
span {
  color: var(--muted);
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
