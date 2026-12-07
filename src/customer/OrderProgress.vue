<script setup>
import { Check } from '@lucide/vue'
import { progressLabels } from '../orders'

defineProps({ current: { type: Number, required: true } })
</script>

<template>
  <ol class="order-progress" aria-label="Tahap pesanan">
    <li v-for="(label, index) in progressLabels" :key="label" :class="{ reached: index <= current }"
      :aria-current="index === current ? 'step' : undefined">
      <span class="step-dot" aria-hidden="true"><Check v-if="index < current" :size="12" :stroke-width="3" /></span>
      <span>{{ label }}</span>
    </li>
  </ol>
</template>
