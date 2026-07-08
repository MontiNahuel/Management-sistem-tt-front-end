<script setup lang="ts">
import { computed } from 'vue'
import { store, cerrarSesion, cantidadItemsCarrito } from '../store'
import Icon from './Icon.vue'

const usuario = computed(() => store.usuario)
const vistaActual = computed(() => store.vistaActual)

function cambiarVista(vista: typeof store.vistaActual) {
  store.vistaActual = vista
}
</script>

<template>
  <nav class="w-64 bg-[#070b13] border-r border-slate-800/80 flex flex-col justify-between h-screen fixed left-0 top-0 z-40 shadow-2xl">
    <!-- Header de la Barra -->
    <div class="p-6">
      <div class="flex items-center gap-3.5 mb-10 group">
        <div class="p-2.5 bg-gradient-to-tr from-purple-600 to-indigo-600 rounded-xl shadow-lg shadow-purple-500/20 group-hover:scale-105 transition-transform duration-300">
          <Icon name="box" className="w-5.5 h-5.5 text-white" />
        </div>
        <div>
          <span class="text-xl font-bold tracking-tight text-slate-100 font-display block">TechLab</span>
          <span class="block text-purple-400/85 text-[9px] uppercase font-black tracking-widest mt-0.5">SISTEMA CONTROL</span>
        </div>
      </div>

      <!-- Links de Navegación -->
      <div class="space-y-1.5">
        <!-- Opciones compartidas / Cliente -->
        <button
          @click="cambiarVista('catalog')"
          class="w-full flex items-center justify-between px-4 py-3 rounded-xl text-left font-semibold text-sm transition-all cursor-pointer relative group"
          :class="vistaActual === 'catalog'
            ? 'bg-purple-950/40 text-purple-300 border border-purple-800/30'
            : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'"
        >
          <!-- Indicador activo de barra lateral -->
          <div
            v-if="vistaActual === 'catalog'"
            class="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-purple-500 rounded-r shadow-lg shadow-purple-500"
          ></div>
          
          <div class="flex items-center gap-3">
            <Icon name="box" className="w-5 h-5 group-hover:text-purple-400 transition-colors" />
            <span>{{ usuario?.rol === 'ADMIN' ? 'Control Inventario' : 'Catálogo Tienda' }}</span>
          </div>
        </button>

        <!-- Opciones exclusivas de Cliente -->
        <template v-if="usuario?.rol === 'CLIENTE'">
          <!-- Carrito de Compras -->
          <button
            @click="cambiarVista('cart')"
            class="w-full flex items-center justify-between px-4 py-3 rounded-xl text-left font-semibold text-sm transition-all cursor-pointer relative group"
            :class="vistaActual === 'cart'
              ? 'bg-purple-950/40 text-purple-300 border border-purple-800/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'"
          >
            <div
              v-if="vistaActual === 'cart'"
              class="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-purple-500 rounded-r shadow-lg shadow-purple-500"
            ></div>
            
            <div class="flex items-center gap-3">
              <Icon name="cart" className="w-5 h-5 group-hover:text-purple-400 transition-colors" />
              <span>Mi Carrito</span>
            </div>
            <!-- Badge de Cantidad -->
            <span
              v-if="cantidadItemsCarrito > 0"
              class="px-2 py-0.5 text-[10px] font-black rounded-lg bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
            >
              {{ cantidadItemsCarrito }}
            </span>
          </button>

          <!-- Pedidos Cliente -->
          <button
            @click="cambiarVista('orders')"
            class="w-full flex items-center justify-between px-4 py-3 rounded-xl text-left font-semibold text-sm transition-all cursor-pointer relative group"
            :class="vistaActual === 'orders'
              ? 'bg-purple-950/40 text-purple-300 border border-purple-800/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'"
          >
            <div
              v-if="vistaActual === 'orders'"
              class="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-purple-500 rounded-r shadow-lg shadow-purple-500"
            ></div>
            
            <div class="flex items-center gap-3">
              <Icon name="clock" className="w-5 h-5 group-hover:text-purple-400 transition-colors" />
              <span>Mis Pedidos</span>
            </div>
          </button>
        </template>

        <!-- Opciones exclusivas de Administrador -->
        <template v-if="usuario?.rol === 'ADMIN'">
          <!-- Gestión Categorías -->
          <button
            @click="cambiarVista('categories')"
            class="w-full flex items-center justify-between px-4 py-3 rounded-xl text-left font-semibold text-sm transition-all cursor-pointer relative group"
            :class="vistaActual === 'categories'
              ? 'bg-purple-950/40 text-purple-300 border border-purple-800/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'"
          >
            <div
              v-if="vistaActual === 'categories'"
              class="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-purple-500 rounded-r shadow-lg shadow-purple-500"
            ></div>
            
            <div class="flex items-center gap-3">
              <Icon name="list" className="w-5 h-5 group-hover:text-purple-400 transition-colors" />
              <span>Categorías</span>
            </div>
          </button>

          <!-- Pedidos General -->
          <button
            @click="cambiarVista('orders')"
            class="w-full flex items-center justify-between px-4 py-3 rounded-xl text-left font-semibold text-sm transition-all cursor-pointer relative group"
            :class="vistaActual === 'orders'
              ? 'bg-purple-950/40 text-purple-300 border border-purple-800/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'"
          >
            <div
              v-if="vistaActual === 'orders'"
              class="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-purple-500 rounded-r shadow-lg shadow-purple-500"
            ></div>
            
            <div class="flex items-center gap-3">
              <Icon name="clock" className="w-5 h-5 group-hover:text-purple-400 transition-colors" />
              <span>Todos los Pedidos</span>
            </div>
          </button>

          <!-- Panel de Control y Alertas de Stock -->
          <button
            @click="cambiarVista('admin')"
            class="w-full flex items-center justify-between px-4 py-3 rounded-xl text-left font-semibold text-sm transition-all cursor-pointer relative group"
            :class="vistaActual === 'admin'
              ? 'bg-purple-950/40 text-purple-300 border border-purple-800/30'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60 border border-transparent'"
          >
            <div
              v-if="vistaActual === 'admin'"
              class="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-purple-500 rounded-r shadow-lg shadow-purple-500"
            ></div>
            
            <div class="flex items-center gap-3">
              <Icon name="dashboard" className="w-5 h-5 group-hover:text-purple-400 transition-colors" />
              <span>Administración</span>
            </div>
          </button>
        </template>
      </div>
    </div>

    <!-- Perfil de Usuario en el pie del nav -->
    <div class="p-4 border-t border-slate-900 bg-[#04070d]">
      <div class="flex items-center gap-3 mb-4 p-2 bg-slate-900/40 border border-slate-850 rounded-xl">
        <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-600/30 to-indigo-600/30 flex items-center justify-center border border-purple-500/25 text-purple-300 font-extrabold uppercase shadow-inner">
          {{ usuario?.nombre.charAt(0) }}
        </div>
        <div class="truncate max-w-[130px]">
          <span class="block font-bold text-slate-200 text-xs truncate">{{ usuario?.nombre }}</span>
          <span
            class="px-2 py-0.5 text-[8px] font-black rounded-md tracking-widest inline-block text-center uppercase mt-1 border"
            :class="usuario?.rol === 'ADMIN'
              ? 'bg-purple-950/60 text-purple-400 border-purple-900/50 shadow-md shadow-purple-500/5'
              : 'bg-slate-850 text-slate-400 border-slate-700'"
          >
            {{ usuario?.rol }}
          </span>
        </div>
      </div>

      <!-- Botón de Cerrar Sesión -->
      <button
        @click="cerrarSesion"
        class="w-full flex items-center justify-center gap-2.5 px-4 py-2.5 rounded-xl text-center text-xs font-bold text-rose-400 hover:text-rose-300 hover:bg-rose-950/20 border border-transparent hover:border-rose-900/20 transition-all cursor-pointer"
      >
        <Icon name="logout" className="w-4 h-4" />
        <span>Cerrar Sesión</span>
      </button>
    </div>
  </nav>
</template>
