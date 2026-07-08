<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { productosAPI, categoriasAPI, pedidosAPI } from '../services/api'
import { mostrarToast } from '../store'
import Icon from './Icon.vue'

interface Producto {
  id: number
  nombre: string
  stock: number
  stockMinimo: number
  precio: number
  categoria: { id: number; nombre: string }
}

// Estados reactivos
const totalProductos = ref(0)
const totalCategorias = ref(0)
const pedidosActivos = ref(0)
const productosAlerta = ref<Producto[]>([])
const productosTodos = ref<Producto[]>([])
const cargando = ref(true)

// Control de producto enfocado en la matriz
const productoEnFoco = ref<Producto | null>(null)

// Campos para reabastecimiento rápido de stock
const stockAAgregar = ref<Record<number, number>>({})
const guardandoStock = ref<Record<number, boolean>>({})

onMounted(async () => {
  await cargarEstadisticas()
})

async function cargarEstadisticas() {
  cargando.value = true
  try {
    const [prods, cats, peds, alertas] = await Promise.all([
      productosAPI.getAll(),
      categoriasAPI.getAll(),
      pedidosAPI.getAll(),
      productosAPI.alertasStock()
    ])

    productosTodos.value = prods || []
    totalProductos.value = prods ? prods.length : 0
    totalCategorias.value = cats ? cats.length : 0
    
    // Contar pedidos que no estén en estado ENTREGADO ni CANCELADO
    if (peds) {
      pedidosActivos.value = peds.filter((p: any) => p.estado !== 'ENTREGADO' && p.estado !== 'CANCELADO').length
    }

    productosAlerta.value = alertas || []

    // Inicializar inputs de stock a agregar para todos los productos
    productosTodos.value.forEach(p => {
      stockAAgregar.value[p.id] = 10
      guardandoStock.value[p.id] = false
    })

    // Actualizar producto en foco si cambió su stock
    if (productoEnFoco.value) {
      const actualizado = productosTodos.value.find(p => p.id === productoEnFoco.value?.id)
      productoEnFoco.value = actualizado || null
    } else if (productosTodos.value.length > 0) {
      productoEnFoco.value = productosTodos.value[0]
    }
  } catch (error: any) {
    mostrarToast('Error al cargar datos del panel: ' + error.message, 'error')
  } finally {
    cargando.value = false
  }
}

// Reabastecer stock rápido
async function agregarStock(productoId: number, stockActual: number) {
  const cantidad = Number(stockAAgregar.value[productoId])
  if (isNaN(cantidad) || cantidad <= 0) {
    mostrarToast('Ingresa una cantidad válida a sumar', 'warning')
    return
  }

  guardandoStock.value[productoId] = true
  try {
    const nuevoStock = stockActual + cantidad
    await productosAPI.update(productoId, { stock: nuevoStock })
    mostrarToast('Inventario reabastecido correctamente', 'success')
    await cargarEstadisticas() // Recargar datos
  } catch (error: any) {
    mostrarToast('Error al reabastecer stock: ' + error.message, 'error')
  } finally {
    guardandoStock.value[productoId] = false
  }
}

function getMatrizColorClass(prod: Producto) {
  if (prod.stock === 0) {
    return 'bg-rose-600 border-rose-500 shadow shadow-rose-500/30'
  }
  if (prod.stock <= prod.stockMinimo) {
    return 'bg-amber-500 border-amber-400 shadow shadow-amber-500/30'
  }
  return 'bg-emerald-500 border-emerald-450 shadow shadow-emerald-500/20'
}

function formatearPrecio(precio: number) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0
  }).format(precio)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Encabezado -->
    <div class="border-b border-slate-900 pb-4">
      <h1 class="text-3xl font-extrabold tracking-tight m-0 bg-gradient-to-r from-purple-400 to-indigo-200 bg-clip-text text-transparent font-display">
        ADMINISTRACIÓN DEL SISTEMA
      </h1>
      <p class="text-slate-400 mt-1 text-sm font-semibold tracking-wider uppercase text-[10px] text-purple-400/80">DIAGNÓSTICO GENERAL DE COMPONENTES</p>
    </div>

    <!-- Indicador de Carga -->
    <div v-if="cargando" class="flex flex-col items-center justify-center py-20 space-y-4">
      <div class="animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent shadow-lg"></div>
      <p class="text-slate-400 font-bold font-display text-sm tracking-widest uppercase">Consultando telemetría...</p>
    </div>

    <template v-else>
      <!-- Tarjetas de Métricas -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in-up">
        <!-- Métricas Productos -->
        <div class="glass-panel p-6 border-slate-800/80 flex items-center gap-4 hover:border-purple-500/10 transition-all">
          <div class="p-3 bg-purple-950/70 text-purple-400 border border-purple-900/30 rounded-2xl">
            <Icon name="box" className="w-8 h-8" />
          </div>
          <div>
            <span class="block text-[9px] font-bold text-slate-500 uppercase tracking-widest">Modelos Catalogados</span>
            <span class="text-2xl font-black text-slate-200 font-display">{{ totalProductos }}</span>
          </div>
        </div>

        <!-- Métricas Categorías -->
        <div class="glass-panel p-6 border-slate-800/80 flex items-center gap-4 hover:border-purple-500/10 transition-all">
          <div class="p-3 bg-indigo-950/70 text-indigo-400 border border-indigo-900/30 rounded-2xl">
            <Icon name="list" className="w-8 h-8" />
          </div>
          <div>
            <span class="block text-[9px] font-bold text-slate-500 uppercase tracking-widest">Líneas de Negocio</span>
            <span class="text-2xl font-black text-slate-200 font-display">{{ totalCategorias }}</span>
          </div>
        </div>

        <!-- Métricas Pedidos Activos -->
        <div class="glass-panel p-6 border-slate-800/80 flex items-center gap-4 hover:border-purple-500/10 transition-all">
          <div class="p-3 bg-amber-950/70 text-amber-400 border border-amber-900/30 rounded-2xl">
            <Icon name="clock" className="w-8 h-8" />
          </div>
          <div>
            <span class="block text-[9px] font-bold text-slate-500 uppercase tracking-widest">Pedidos Pendientes</span>
            <span class="text-2xl font-black text-slate-200 font-display">{{ pedidosActivos }}</span>
          </div>
        </div>
      </div>

      <!-- SECCIÓN DEL MAPA TÉRMICO INTERACTIVO (Firma de diseño) -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fade-in-up">
        <!-- Matriz de Calor (Celda de Silicios) -->
        <div class="lg:col-span-7 glass-panel p-6 border-slate-800/80 space-y-4">
          <div class="flex items-center gap-2 mb-2 border-b border-slate-900 pb-3">
            <span class="p-1.5 bg-slate-950 border border-slate-850 rounded-lg text-purple-400">
              <Icon name="dashboard" className="w-5 h-5" />
            </span>
            <div>
              <h2 class="text-base font-bold text-slate-200 m-0 font-display">Matriz Térmica de Stock</h2>
              <p class="text-[10px] text-slate-500 m-0">Representación de silicio del inventario actual.</p>
            </div>
          </div>

          <!-- Grilla de la Matriz -->
          <div class="p-5 bg-slate-950/60 border border-slate-900 rounded-2xl shadow-inner min-h-[140px]">
            <div class="flex flex-wrap gap-2.5">
              <button
                v-for="prod in productosTodos"
                :key="prod.id"
                @mouseenter="productoEnFoco = prod"
                @click="productoEnFoco = prod"
                class="w-6 h-6 rounded-md border transition-all duration-200 cursor-pointer relative"
                :class="[
                  getMatrizColorClass(prod),
                  productoEnFoco?.id === prod.id
                    ? 'ring-2 ring-purple-500 ring-offset-2 ring-offset-[#030712] scale-110 z-10'
                    : 'hover:scale-105 border-slate-950/40'
                ]"
                :title="prod.nombre"
              ></button>
            </div>
            
            <!-- Referencias de Colores -->
            <div class="flex items-center gap-4 mt-6 pt-4 border-t border-slate-900 text-[10px] text-slate-500 font-semibold uppercase tracking-wider">
              <div class="flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded bg-emerald-500"></span>
                <span>Normal (> Min)</span>
              </div>
              <div class="flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded bg-amber-500"></span>
                <span>Bajo (<= Min)</span>
              </div>
              <div class="flex items-center gap-1.5">
                <span class="w-2.5 h-2.5 rounded bg-rose-500"></span>
                <span>Sin existencias (0)</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Ficha de Diagnóstico de la Matriz (Derecha) -->
        <div class="lg:col-span-5 glass-panel p-6 border-slate-800/80">
          <div class="flex items-center gap-2 mb-4 border-b border-slate-900 pb-3">
            <span class="p-1.5 bg-slate-950 border border-slate-850 rounded-lg text-purple-400">
              <Icon name="info" className="w-5 h-5" />
            </span>
            <h2 class="text-base font-bold text-slate-200 m-0 font-display">Ficha de Telemetría</h2>
          </div>

          <div v-if="productoEnFoco" class="space-y-5 animate-fade-in-up">
            <div>
              <span class="text-[8px] font-black uppercase text-purple-400 bg-purple-950/40 px-2 py-0.5 border border-purple-900/35 rounded tracking-widest inline-block mb-1.5">
                {{ productoEnFoco.categoria.nombre }}
              </span>
              <h3 class="text-sm font-bold text-slate-200 leading-tight">{{ productoEnFoco.nombre }}</h3>
              <span class="block text-xs font-semibold text-slate-500 font-mono mt-1">{{ formatearPrecio(productoEnFoco.precio) }}</span>
            </div>

            <!-- Fila de existencias -->
            <div class="grid grid-cols-2 gap-4 bg-slate-950/50 p-4 rounded-xl border border-slate-900">
              <div>
                <span class="block text-[8px] text-slate-500 uppercase tracking-widest font-bold">Unidades</span>
                <span
                  class="text-base font-black font-mono block mt-0.5"
                  :class="productoEnFoco.stock === 0 ? 'text-rose-500' : productoEnFoco.stock <= productoEnFoco.stockMinimo ? 'text-amber-500' : 'text-emerald-400'"
                >
                  {{ productoEnFoco.stock }} u.
                </span>
              </div>
              <div>
                <span class="block text-[8px] text-slate-500 uppercase tracking-widest font-bold">Mínimo Alerta</span>
                <span class="text-base font-black font-mono text-slate-350 block mt-0.5">{{ productoEnFoco.stockMinimo }} u.</span>
              </div>
            </div>

            <!-- Reabastecimiento Rápido -->
            <div class="space-y-2">
              <label class="text-[9px] font-black text-slate-500 uppercase tracking-widest block">Reabastecer Componente</label>
              <div class="flex gap-2">
                <div class="relative flex-grow">
                  <input
                    v-model="stockAAgregar[productoEnFoco.id]"
                    type="number"
                    min="1"
                    class="input-field py-2 text-center text-xs"
                    placeholder="Cantidad"
                  />
                </div>
                <button
                  @click="agregarStock(productoEnFoco.id, productoEnFoco.stock)"
                  :disabled="guardandoStock[productoEnFoco.id]"
                  class="btn-primary py-2 px-4 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 flex-shrink-0"
                >
                  <span v-if="guardandoStock[productoEnFoco.id]" class="animate-spin rounded-full h-3 w-3 border-2 border-slate-300 border-t-transparent"></span>
                  <Icon v-else name="refresh" className="w-3.5 h-3.5" />
                  <span>Sumar Stock</span>
                </button>
              </div>
            </div>
          </div>

          <div v-else class="text-center py-12 text-slate-500 text-xs font-semibold">
            Pasa el cursor sobre una celda para ver el estado de telemetría.
          </div>
        </div>
      </div>

      <!-- Centro de Alertas de Stock Mínimo Clásico -->
      <div class="glass-panel p-6 border-slate-800/80 animate-fade-in-up">
        <div class="flex items-center gap-3 border-b border-slate-900 pb-4 mb-6">
          <div class="p-2 bg-rose-950/80 border border-rose-800/35 rounded-xl text-rose-450">
            <Icon name="warning" className="w-6 h-6" />
          </div>
          <div>
            <h2 class="text-lg font-bold text-slate-200 m-0 font-display">Alertas Críticas de Inventario</h2>
            <p class="text-xs text-slate-500 m-0">Productos cuya cantidad en inventario es menor o igual al stock mínimo configurado.</p>
          </div>
        </div>

        <!-- Si no hay alertas -->
        <div
          v-if="productosAlerta.length === 0"
          class="text-center py-10 flex flex-col items-center justify-center space-y-3"
        >
          <div class="p-3 bg-emerald-950/60 border border-emerald-900/30 rounded-full text-emerald-400">
            <Icon name="check" className="w-7 h-7" />
          </div>
          <div>
            <h3 class="text-sm font-bold text-slate-300 font-display">Inventario de Silicios Saludable</h3>
            <p class="text-slate-500 text-xs mt-0.5">Todos los componentes activos se encuentran en niveles de stock óptimos.</p>
          </div>
        </div>

        <!-- Tabla de Alertas de Stock -->
        <div v-else class="space-y-4">
          <div class="divide-y divide-slate-900 bg-slate-950/20 border border-slate-900 rounded-2xl overflow-hidden shadow-inner">
            <div
              v-for="prod in productosAlerta"
              :key="prod.id"
              class="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <!-- Info de Producto Alertado -->
              <div class="flex items-center gap-3.5 truncate">
                <span class="flex-shrink-0 p-2 bg-rose-950/60 rounded-xl text-rose-450 border border-rose-900/30 shadow-md">
                  <Icon name="warning" className="w-5 h-5 animate-pulse" />
                </span>
                <div class="truncate">
                  <h4 class="font-bold text-slate-200 text-xs truncate leading-tight">{{ prod.nombre }}</h4>
                  <span class="text-[9px] font-black uppercase text-purple-400 bg-purple-950/30 border border-purple-900/20 px-1.5 py-0.5 rounded tracking-wider inline-block mt-1">{{ prod.categoria.nombre }}</span>
                </div>
              </div>

              <!-- Indicadores de Stock -->
              <div class="flex items-center gap-6 flex-wrap">
                <!-- Nivel Stock Actual -->
                <div class="text-right">
                  <span class="block text-[8px] text-slate-600 uppercase tracking-widest font-black">En Stock</span>
                  <span class="font-black text-rose-400 text-xs font-mono">{{ prod.stock }} u.</span>
                </div>

                <!-- Límite Mínimo -->
                <div class="text-right">
                  <span class="block text-[8px] text-slate-600 uppercase tracking-widest font-black">Límite Mín.</span>
                  <span class="font-semibold text-slate-400 text-xs font-mono">{{ prod.stockMinimo }} u.</span>
                </div>

                <!-- Input y Botón de Reabastecimiento Rápido -->
                <div class="flex items-center gap-2 bg-slate-950 border border-slate-900 p-1.5 rounded-xl">
                  <input
                    v-model="stockAAgregar[prod.id]"
                    type="number"
                    min="1"
                    class="bg-slate-900 border border-slate-850 focus:border-purple-500 text-center text-slate-200 text-xs rounded-lg py-1 w-12 outline-none transition-all font-mono"
                  />
                  <button
                    @click="agregarStock(prod.id, prod.stock)"
                    :disabled="guardandoStock[prod.id]"
                    class="btn-primary py-1 px-3 text-xs flex items-center justify-center gap-1 glow-purple"
                  >
                    <span v-if="guardandoStock[prod.id]" class="animate-spin rounded-full h-3 w-3 border border-slate-350 border-t-transparent"></span>
                    <Icon v-else name="refresh" className="w-3.5 h-3.5" />
                    <span>Sumar</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
