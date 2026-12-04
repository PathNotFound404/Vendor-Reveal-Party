<script setup>
defineProps({
  active: { type: Boolean, default: false },
  canPick: { type: Boolean, default: true },
})
defineEmits(['pick', 'give-up'])
</script>

<template>
  <div class="secret glass-card" :class="{ active }">
    <div class="status">
      <span class="icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="20" height="20">
          <path
            v-if="active"
            d="M12 5C6.5 5 3 12 3 12s3.5 7 9 7 9-7 9-7-3.5-7-9-7zm0 3.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zM4 4l16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
          />
          <path
            v-else
            d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-2-4-6-3-5 0M12 7c2-4 6-3 5 0"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linejoin="round"
          />
        </svg>
      </span>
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
  padding: 16px 18px;
}
.secret.active {
  border-color: rgba(251, 122, 36, 0.6);
}
.status {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}
.icon {
  flex: none;
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: rgba(255, 214, 10, 0.12);
  color: var(--yellow);
}
.active .icon {
  background: rgba(251, 122, 36, 0.14);
  color: var(--orange);
}
.heading {
  font-weight: 750;
  font-size: 1.02rem;
  color: var(--cream);
}
.hint {
  margin: 3px 0 0;
  font-size: 0.88rem;
  line-height: 1.45;
  color: var(--muted);
}
.hint strong {
  color: var(--orange);
}
</style>
