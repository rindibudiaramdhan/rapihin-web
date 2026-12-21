<script setup>
defineProps({ label: String, error: String, required: Boolean, icon: Function, prefix: String })
</script>

<template>
  <label class="account-field">
    <span>{{ label }} <b v-if="required">*</b></span>
    <span class="account-control">
      <component v-if="icon" :is="icon" :size="18" aria-hidden="true" />
      <strong v-if="prefix">{{ prefix }}</strong>
      <slot />
    </span>
    <small v-if="error" role="alert">{{ error }}</small>
  </label>
</template>
