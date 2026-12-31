<script setup>
defineProps({
  dark: Boolean,
  size: { type: Number, default: 28 },
});
</script>

<template>
  <div class="bugtracker-logo" :class="{ dark }">
    <svg
      :width="size"
      :height="size"
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M12 8L9 4M24 8L27 4" stroke="#6366F1" stroke-width="2" stroke-linecap="round" />
      <path d="M7 15H4M7 21H3M7 27H5M29 15H32M29 21H33M29 27H31" stroke="#475569" stroke-width="2" stroke-linecap="round" />
      <circle cx="18" cy="11" r="5" fill="#1E293B" />
      <ellipse cx="18" cy="21" rx="10" ry="11" fill="#EF4444" />
      <path d="M18 11V32" stroke="#1E293B" stroke-width="2" />
      <circle cx="13.5" cy="17.5" r="1.8" fill="#1E293B" />
      <circle cx="22.5" cy="17.5" r="1.8" fill="#1E293B" />
      <circle cx="13" cy="24" r="2" fill="#1E293B" />
      <circle cx="23" cy="24" r="2" fill="#1E293B" />
    </svg>
    <span class="logo-text">BugTracker</span>
  </div>
</template>

<style scoped>
.bugtracker-logo {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
}

.logo-text {
  font-size: 1.15rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: #111827;
}

.bugtracker-logo.dark .logo-text {
  color: #ffffff;
}
</style>
