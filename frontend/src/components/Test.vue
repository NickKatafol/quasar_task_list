<template>
  <div>
    <input
      type="text"
      v-model="text"
      @input="$emit('update', text)"
      placeholder="Enter text"
    />
    <p data-testid="output">{{ text }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const text = ref('')
</script>
