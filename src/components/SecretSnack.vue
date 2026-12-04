<script setup>
defineProps({
  active: { type: Boolean, default: false },
  canPick: { type: Boolean, default: true },
})
defineEmits(['pick', 'give-up'])
</script>

<template>
  <div class="secret" :class="{ active }">
    <div class="status">
      <span class="icon" aria-hidden="true">{{ active ? '🤫' : '🎁' }}</span>
      <div>
        <div class="heading">{{ active ? 'Secret snack hidden!' : 'Secret snack' }}</div>
        <p class="hint">
          <template v-if="active">
            Vend the ones you rule out. To guess, type its code and press
            <strong>LOCK IN</strong>.
          </template>
          <template v-else>Optional: hide a random snack and try to find it.</template>
        </p>
      </div>
    </div>
    <button
      v-if="!active"
      type="button"
      class="party-btn"
      :disabled="!canPick"
      @click="$emit('pick')"
    >
      Pick secret snack
    </button>
    <button v-else type="button" class="party-btn ghost" @click="$emit('give-up')">
      Give up &amp; reveal
    </button>
  </div>
</template>

<style scoped>
.secret {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 18px;
  background: rgba(27, 19, 64, 0.55);
  border: 2px solid rgba(255, 255, 255, 0.15);
}
.secret.active {
  border-color: var(--orange);
}
.status {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}
.icon {
  font-size: 1.8rem;
  line-height: 1;
}
.heading {
  font-family: var(--chunky);
  font-size: 1.2rem;
  color: var(--yellow);
}
.hint {
  margin: 4px 0 0;
  font-size: 0.92rem;
  line-height: 1.35;
  color: #e4dcff;
}
.hint strong {
  color: var(--orange);
}
</style>
