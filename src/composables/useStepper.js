import { ref, computed } from 'vue'

export function useStepper() {
  const steps = ref([])
  const idx = ref(0)
  const autoTimer = ref(null)

  const current = computed(() => steps.value[idx.value] || null)
  const isFirst = computed(() => idx.value === 0)
  const isLast = computed(() => idx.value >= steps.value.length - 1)
  const total = computed(() => steps.value.length)
  const label = computed(() => `${idx.value + 1} / ${total.value}`)

  function next() { if (!isLast.value) idx.value++ }
  function prev() { if (!isFirst.value) idx.value-- }
  function reset() { stopAuto(); idx.value = 0 }
  function setSteps(s) { steps.value = s; idx.value = 0; stopAuto() }

  function toggleAuto() {
    if (autoTimer.value) stopAuto()
    else startAuto()
  }
  function startAuto() {
    autoTimer.value = setInterval(() => {
      if (!isLast.value) idx.value++
      else stopAuto()
    }, 1200)
  }
  function stopAuto() {
    if (autoTimer.value) { clearInterval(autoTimer.value); autoTimer.value = null }
  }
  const isPlaying = computed(() => !!autoTimer.value)

  return { steps, idx, current, isFirst, isLast, total, label, next, prev, reset, setSteps, toggleAuto, isPlaying, stopAuto }
}
