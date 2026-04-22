<script setup>
import { inject } from 'vue'
const lang = inject('lang')
const props = defineProps({
  stepper: { type: Object, required: true }
})
</script>

<template>
  <div class="controls-bar">
    <button class="ctrl-btn" :disabled="stepper.isFirst.value" @click="stepper.prev()">
      {{ lang === 'en' ? '← Prev' : '← Préc.' }}
    </button>
    <button class="ctrl-btn primary" :disabled="stepper.isLast.value" @click="stepper.next()">
      {{ lang === 'en' ? 'Next →' : 'Suivant →' }}
    </button>
    <button class="ctrl-btn" @click="stepper.reset()">
      {{ lang === 'en' ? 'Reset' : 'Réinitialiser' }}
    </button>
    <button class="ctrl-btn" @click="stepper.toggleAuto()">
      {{ stepper.isPlaying.value ? '■ Stop' : '▶ Auto' }}
    </button>
    <span class="step-counter">{{ stepper.label.value }}</span>
  </div>
</template>
