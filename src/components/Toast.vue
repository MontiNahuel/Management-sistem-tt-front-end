<script setup lang="ts">
import { computed } from 'vue'
import { store } from '../store'
import Icon from './Icon.vue'

const toast = computed(() => store.toast)

const classes = computed(() => {
  switch (toast.value.tipo) {
    case 'success':
      return {
        bg: 'bg-emerald-950/90 border-emerald-500/50 text-emerald-200',
        icon: 'check',
        iconColor: 'text-emerald-400'
      }
    case 'error':
      return {
        bg: 'bg-red-950/90 border-red-500/50 text-red-200',
        icon: 'x',
        iconColor: 'text-red-400'
      }
    case 'warning':
      return {
        bg: 'bg-amber-950/90 border-amber-500/50 text-amber-200',
        icon: 'warning',
        iconColor: 'text-amber-400'
      }
    case 'info':
    default:
      return {
        bg: 'bg-indigo-950/90 border-indigo-500/50 text-indigo-200',
        icon: 'info',
        iconColor: 'text-indigo-400'
      }
  }
})

function cerrar() {
  store.toast.mostrar = false
}
</script>

<template>
  <Transition
    enter-active-class="transition duration-300 ease-out"
    enter-from-class="transform translate-y-10 opacity-0 sm:translate-y-0 sm:translate-x-10"
    enter-to-class="transform translate-y-0 opacity-100 sm:translate-x-0"
    leave-active-class="transition duration-200 ease-in"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="toast.mostrar"
      class="fixed bottom-6 right-6 z-50 flex items-center gap-3 px-4 py-3 rounded-xl border backdrop-blur-md shadow-2xl max-w-md animate-fade-in-up"
      :class="classes.bg"
    >
      <div class="flex-shrink-0">
        <Icon :name="classes.icon" :className="`w-5 h-5 ${classes.iconColor}`" />
      </div>
      <div class="text-sm font-medium pr-2">
        {{ toast.mensaje }}
      </div>
      <button
        @click="cerrar"
        class="ml-auto flex-shrink-0 text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 rounded-lg p-1 transition-colors cursor-pointer"
      >
        <Icon name="x" className="w-4 h-4" />
      </button>
    </div>
  </Transition>
</template>
