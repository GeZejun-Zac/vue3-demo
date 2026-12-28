<script setup>
import { computed, ref, watch } from 'vue'
import {
  ChartNoAxesColumn, Maximize, Minimize, Sunrise, Pause, Play,
  RotateCcw, Settings, Target, Trash2, X,
} from 'lucide-vue-next'
import TaskList from './TaskList.vue'
import { modes, useTimer } from './useTimer.js'

const defaults = {
  minutes: [25, 5, 15],
  selected: 1,
  tasks: [
    { id: 1, title: '阅读 Vue 3 官方文档', goal: 2, rounds: 0, done: false },
    { id: 2, title: '练习组件之间的通信', goal: 3, rounds: 0, done: false },
    { id: 3, title: '搭建 Vite 项目', goal: 1, rounds: 1, done: true },
  ],
  records: [],
}

const storageKey = 'mountain-focus-v1'
const message = ref('')
let toastTimeout
function notify(text) {
  message.value = text
  clearTimeout(toastTimeout)
  toastTimeout = setTimeout(() => { message.value = '' }, 3200)
}

function load() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) ?? defaults
  } catch {
    notify('浏览器存储不可用，数据仅在当前页面保留')
    return defaults
  }
}

const data = ref(load())
watch(data, value => {
  try {
    localStorage.setItem(storageKey, JSON.stringify(value))
  } catch {
    notify('无法保存到本地，请检查浏览器存储设置')
  }
}, { deep: true })

const active = computed(() => data.value.tasks.find(t => t.id === data.value.selected))
const minutes = computed(() => data.value.minutes)
const { mode, remaining, duration, running, clock, toggle, reset } = useTimer(minutes, finish)
const expanded = ref(false)

function finish(index) {
  if (index === 0) {
    if (active.value) active.value.rounds++
    data.value.records.unshift({
      at: Date.now(), title: active.value?.title ?? '自由专注', minutes: minutes.value[0],
    })
    notify('本次专注已完成，休息一下吧')
    mode.value = 1
  } else {
    notify('休息结束，可以开始下一次专注了')
    mode.value = 0
  }
}

watch([running, clock], () => {
  document.title = running.value ? clock.value + ' · ' + modes[mode.value] : '山间专注 · 番茄钟'
})

function select(id) {
  if (id === data.value.selected) return
  if (mode.value === 0 && remaining.value !== duration.value) {
    if (!window.confirm('切换任务会重置当前专注计时，继续吗？')) return
    reset()
  }
  data.value.selected = id
}

function check(task) {
  if (task.id === data.value.selected) {
    select(null)
    if (active.value) return
  }
  task.done = !task.done
  if (!active.value) data.value.selected = data.value.tasks.find(t => !t.done)?.id ?? null
}

const dialog = ref(null)
const panel = ref('')
const draft = ref({})
const settings = ref([])
function openPanel(name, task) {
  panel.value = name
  draft.value = task ? { ...task } : { title: '', goal: 1, rounds: 0, done: false }
  settings.value = [...minutes.value]
  dialog.value.showModal()
}

function save() {
  if (panel.value === '计时设置') {
    data.value.minutes = settings.value
  } else {
    const task = draft.value
    if (!task.title.trim()) return
    task.title = task.title.trim()
    if (task.id) {
      const i = data.value.tasks.findIndex(t => t.id === task.id)
      data.value.tasks[i] = task
    } else {
      task.id = Date.now()
      data.value.tasks.unshift(task)
      if (!active.value) data.value.selected = task.id
    }
  }
  dialog.value.close()
}

function removeTask() {
  if (!window.confirm('确定删除这项任务吗？')) return
  const id = draft.value.id
  if (id === data.value.selected) {
    if (mode.value === 0) reset()
    data.value.selected = data.value.tasks.find(t => !t.done && t.id !== id)?.id ?? null
  }
  data.value.tasks = data.value.tasks.filter(t => t.id !== id)
  dialog.value.close()
}

function formatDate(time) {
  return new Date(time).toLocaleString('zh-CN', {
    month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit',
  })
}
</script>

<template>
  <main :class="{ expanded, running }" @keydown.esc="expanded = false">
    <header v-if="!expanded">
      <h1><Sunrise :size="32" :stroke-width="2.3" />山间专注</h1>
      <nav>
        <button @click="openPanel('专注记录')"><ChartNoAxesColumn :size="19" />专注记录</button>
        <button aria-label="计时设置" title="计时设置" @click="openPanel('计时设置')"><Settings :size="20" /></button>
      </nav>
    </header>

    <section class="scene" aria-label="番茄钟">
      <button class="expand icon" :aria-label="expanded ? '退出沉浸模式' : '沉浸模式'" @click="expanded = !expanded">
        <component :is="expanded ? Minimize : Maximize" :size="19" />
      </button>
      <div class="modes">
        <button v-for="(name, i) in modes" :key="name" :aria-pressed="mode === i"
                @click="mode = i">{{ name }}</button>
      </div>
      <div class="clock" role="timer">{{ clock }}</div>
      <div class="subject">
        <Target v-if="!mode" :size="17" />
        <span>{{ mode ? '放松一下，看看远方' : active?.title ?? '自由专注' }}</span>
      </div>
      <div class="controls">
        <button class="primary" @click="toggle">
          <component :is="running ? Pause : Play" :size="18" fill="currentColor" />
          {{ running ? '暂停' : remaining < duration ? '继续' : '开始' }}{{ mode ? '休息' : '专注' }}
        </button>
        <button class="reset" aria-label="重置计时" title="重置计时" @click="reset"><RotateCcw :size="21" /></button>
      </div>
    </section>

    <TaskList v-if="!expanded" :tasks="data.tasks" :selected="data.selected"
              @select="select" @check="check"
              @edit="task => openPanel(task ? '编辑任务' : '添加任务', task)" />

    <dialog ref="dialog" aria-labelledby="panel-title" @click.self="dialog.close()">
      <form @submit.prevent="save">
        <div class="dialog-heading">
          <h2 id="panel-title">{{ panel }}</h2>
          <button type="button" class="icon" aria-label="关闭" @click="dialog.close()"><X :size="20" /></button>
        </div>
        <template v-if="panel === '专注记录'">
          <p v-if="!data.records.length" class="empty">完成一次专注后，记录会显示在这里。</p>
          <div v-for="record in data.records" :key="record.at" class="record">
            <span>{{ record.title }}<small>{{ formatDate(record.at) }}</small></span>
            <strong>{{ record.minutes }} 分钟</strong>
          </div>
        </template>
        <template v-else>
          <template v-if="panel === '计时设置'">
            <label v-for="(name, i) in modes" :key="name">{{ name }}（分钟）
              <input v-model.number="settings[i]" type="number" min="1" max="120" required />
            </label>
            <small>修改当前模式的时长会重置计时。</small>
          </template>
          <template v-else>
            <label>任务名称
              <input v-model="draft.title" autofocus maxlength="60" pattern=".*\S.*" required placeholder="接下来想完成什么？" />
            </label>
            <label>预计专注次数
              <input v-model.number="draft.goal" type="number" min="1" max="99" required />
            </label>
          </template>
          <div class="actions">
            <button v-if="panel === '编辑任务'" type="button" class="delete" @click="removeTask">
              <Trash2 :size="17" />删除
            </button>
            <button type="button" @click="dialog.close()">取消</button>
            <button class="primary">保存</button>
          </div>
        </template>
      </form>
    </dialog>
    <div v-if="message" role="status">{{ message }}</div>
  </main>
</template>
