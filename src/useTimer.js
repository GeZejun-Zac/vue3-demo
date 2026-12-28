import { computed, onUnmounted, ref, watch } from 'vue'

export const modes = ['专注', '短休息', '长休息']

export function useTimer(minutes, onFinish) {
  const mode = ref(0)
  const duration = computed(() => minutes.value[mode.value] * 60)
  const remaining = ref(duration.value)
  const running = ref(false)
  let deadline = 0
  let interval

  const clock = computed(() => {
    const seconds = remaining.value
    return [Math.floor(seconds / 60), seconds % 60]
      .map(n => String(n).padStart(2, '0')).join(':')
  })

  function pause() {
    clearInterval(interval)
    running.value = false
  }

  function reset() {
    pause()
    remaining.value = duration.value
  }

  // 用结束时间计算剩余秒数，切换到后台也不会因为定时器降频而累积误差。
  function tick() {
    remaining.value = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
    if (remaining.value === 0) {
      reset()
      onFinish(mode.value)
    }
  }

  function toggle() {
    if (running.value) return pause()
    deadline = Date.now() + remaining.value * 1000
    running.value = true
    interval = setInterval(tick, 250)
  }

  watch([mode, duration], reset)
  onUnmounted(pause)
  return { mode, remaining, duration, running, clock, toggle, reset }
}
