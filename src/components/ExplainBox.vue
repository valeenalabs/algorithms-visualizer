<script setup>
const props = defineProps({
  step: { type: Object, default: null },
  stepIdx: { type: Number, default: 0 },
  total: { type: Number, default: 0 },
  placeholder: { type: String, default: 'Press <strong>Next</strong> to begin.' },
})
</script>

<template>
  <div class="explain-box">
    <template v-if="step && step.explain">
      <span class="step-badge">Step {{ stepIdx + 1 }} / {{ total }}</span>
      <span class="action" v-html="step.explain.action"></span>
      <span v-if="step.explain.reasoning" class="reasoning" v-html="step.explain.reasoning"></span>
    </template>
    <span v-else v-html="placeholder"></span>
  </div>
</template>
