<script setup>
import { computed } from 'vue'
import { Check, ListChecks, MoreHorizontal, Plus, Timer } from 'lucide-vue-next'

const props = defineProps({ tasks: Array, selected: Number })
defineEmits(['edit', 'select', 'check'])
const finished = computed(() => props.tasks.filter(task => task.done).length)
</script>

<template>
  <section class="tasks" aria-labelledby="tasks-title">
    <div class="task-heading">
      <h2 id="tasks-title"><ListChecks />今日任务 <small>{{ finished }} / {{ tasks.length }}</small></h2>
      <button class="add" @click="$emit('edit')"><Plus :size="18" />添加任务</button>
    </div>
    <p v-if="!tasks.length" class="empty">添加一件想完成的事，开始今天的专注。</p>
    <ul v-else>
      <li v-for="task in tasks" :key="task.id"
          :class="{ current: task.id === selected, done: task.done }">
        <button class="check" role="checkbox" :aria-checked="task.done"
                :aria-label="task.title" @click="$emit('check', task)">
          <span><Check v-if="task.done" :size="14" :stroke-width="3" /></span>
        </button>
        <button class="task-name" :aria-pressed="task.id === selected"
                :disabled="task.done" @click="$emit('select', task.id)">
          <span>{{ task.title }}</span>
          <i v-if="task.id === selected" class="bars" aria-label="当前任务"><b></b><b></b><b></b></i>
        </button>
        <span class="count" :title="'已完成 ' + task.rounds + ' 次，预计 ' + task.goal + ' 次'">
          <Timer :size="17" />{{ task.rounds }} / {{ task.goal }}
        </span>
        <button class="icon" :aria-label="'编辑任务 ' + task.title" @click="$emit('edit', task)">
          <MoreHorizontal :size="21" />
        </button>
      </li>
    </ul>
  </section>
</template>
