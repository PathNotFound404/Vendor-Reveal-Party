<script setup>
defineProps({
  tray: { type: Object, required: true },
})
</script>

<template>
  <!-- Visual bin only: the physics layer draws the snacks inside it. -->
  <div
    class="tray"
    :style="{
      left: `${tray.x}px`,
      top: `${tray.y}px`,
      width: `${tray.w}px`,
      height: `${tray.h}px`,
    }"
    aria-hidden="true"
  ></div>
</template>

<style scoped>
.tray {
  position: absolute;
  border-radius: 14px 14px 20px 20px;
  background:
    radial-gradient(80% 50% at 50% 0%, rgba(167, 139, 250, 0.12), transparent 70%),
    linear-gradient(#0a0910, #15131d 70%, #1c1a26);
  border: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: inset 0 20px 36px rgba(0, 0, 0, 0.8);
}
</style>
