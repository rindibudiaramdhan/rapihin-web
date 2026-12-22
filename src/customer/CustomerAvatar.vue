<script setup>
import { computed } from 'vue'

const props = defineProps({ name: String, photo: String })
const initials = computed(() => props.name.trim().split(/\s+/).slice(0, 2)
  .map(word => word[0]).join('').toUpperCase())
</script>

<template>
  <span class="customer-avatar" aria-hidden="true">
    <img v-if="photo" :src="photo" alt="" />
    <template v-else>{{ initials }}</template>
  </span>
</template>

<style scoped>
.customer-avatar { overflow: hidden; flex-shrink: 0; }
.customer-avatar img { display: block; width: 100%; height: 100%; object-fit: cover; }
</style>
