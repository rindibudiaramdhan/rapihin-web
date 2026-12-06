<script setup>
import { Shirt } from '@lucide/vue'
</script>

<template>
  <div class="brand" aria-label="Setrika">
    <span class="brand-icon"><Shirt :size="22" aria-hidden="true" /></span>
    <span aria-hidden="true">setrika<span class="brand-period">.</span></span>
  </div>
</template>
