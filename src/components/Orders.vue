<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { store, mostrarToast } from '../store'
import { pedidosAPI, productosAPI } from '../services/api'
import Icon from './Icon.vue'

interface LineaPedido {
  id: number
  productoId: number
  productoNombre: string
  cantidad: number
  precioUnitario: number
  subtotal: number
}

interface UsuarioPedido {
  id: number
  nombre: string
  email: string
  rol: string
}

interface Pedido {
  id: number
  estado: 'PENDIENTE' | 'CONFIRMADO' | 'ENVIADO' | 'ENTREGADO' | 'CANCELADO'
  total: number
  lineas: LineaPedido[]
  usuario: UsuarioPedido
  fechaCreacion: string
  fechaActualizacion: string
}

interface Producto {
  id: number
  nombre: string
  precio: number
  stock: number
}

// Estados reactivos
const pedidos = ref<Pedido[]>([])
const productosDisponibles = ref<Producto[]>([]) // Para agregar líneas en clientes
const cargando = ref(true)
const estadoFiltro = ref<string>('TODOS')
const pedidoSeleccionado = ref<Pedido | null>(null)

// Estados para agregar nueva línea a un pedido pendiente
const productoIdNuevo = ref<number | ''>('')
const cantidadNuevo = ref(1)
const guardandoLinea = ref(false)

onMounted(async () => {
  await cargarPedidos()
  if (store.usuario?.rol === 'CLIENTE') {
    await cargarProductosParaAgregar()
  }
})

async function cargarPedidos() {
  cargando.value = true
  try {
    const res = await pedidosAPI.getAll(estadoFiltro.value)
    pedidos.value = res || []
    
    // Si hay un pedido seleccionado en detalle, actualizarlo para ver cambios en vivo
    if (pedidoSeleccionado.value) {
      const actualizado = pedidos.value.find(p => p.id === pedidoSeleccionado.value?.id)
      pedidoSeleccionado.value = actualizado || null
    }
  } catch (error: any) {
    mostrarToast('Error al cargar pedidos: ' + error.message, 'error')
  } finally {
    cargando.value = false
  }
}

async function cargarProductosParaAgregar() {
  try {
    const res = await productosAPI.getAll()
    productosDisponibles.value = res || []
  } catch (e) {
    // Falla silenciosa
  }
}

async function cambiarFiltro(estado: string) {
  estadoFiltro.value = estado
  await cargarPedidos()
}

// Administrar estado del pedido (Admin y Cliente)
async function cambiarEstadoPedido(id: number, nuevoEstado: 'PENDIENTE' | 'CONFIRMADO' | 'ENVIADO' | 'ENTREGADO' | 'CANCELADO') {
  const confirmacionText = nuevoEstado === 'CANCELADO'
    ? '¿Estás seguro de que deseas cancelar este pedido? Se restablecerá el stock.'
    : `¿Deseas cambiar el estado de este pedido a ${nuevoEstado}?`

  if (confirm(confirmacionText)) {
    try {
      await pedidosAPI.updateEstado(id, nuevoEstado)
      mostrarToast(`Estado del pedido actualizado a ${nuevoEstado}`, 'success')
      await cargarPedidos()
    } catch (error: any) {
      mostrarToast(error.message || 'Error al actualizar el estado', 'error')
    }
  }
}

// Modificar línea de pedido pendiente (Cliente)
async function modificarCantidadLinea(pedidoId: number, lineaId: number, cantidadNueva: number) {
  if (cantidadNueva <= 0) {
    await quitarLineaPedido(pedidoId, lineaId)
    return
  }
  
  try {
    await pedidosAPI.actualizarLinea(pedidoId, lineaId, cantidadNueva)
    mostrarToast('Cantidad actualizada', 'success')
    await cargarPedidos()
  } catch (error: any) {
    mostrarToast(error.message || 'Error al actualizar cantidad', 'error')
  }
}

// Quitar línea de pedido pendiente (Cliente)
async function quitarLineaPedido(pedidoId: number, lineaId: number) {
  if (confirm('¿Deseas quitar este producto de tu pedido? El stock se devolverá al inventario.')) {
    try {
      await pedidosAPI.eliminarLinea(pedidoId, lineaId)
      mostrarToast('Producto removido del pedido', 'success')
      await cargarPedidos()
    } catch (error: any) {
      mostrarToast(error.message || 'Error al quitar producto', 'error')
    }
  }
}

// Agregar nueva línea de producto al pedido pendiente (Cliente)
async function agregarNuevaLinea() {
  if (!pedidoSeleccionado.value || productoIdNuevo.value === '') return
  
  const prodId = Number(productoIdNuevo.value)
  const cant = Number(cantidadNuevo.value)

  if (cant <= 0) {
    mostrarToast('La cantidad debe ser mayor que cero', 'warning')
    return
  }

  guardandoLinea.value = true
  try {
    await pedidosAPI.agregarLinea(pedidoSeleccionado.value.id, prodId, cant)
    mostrarToast('Producto agregado al pedido', 'success')
    productoIdNuevo.value = ''
    cantidadNuevo.value = 1
    await cargarPedidos()
  } catch (error: any) {
    mostrarToast(error.message || 'Error al agregar producto al pedido', 'error')
  } finally {
    guardandoLinea.value = false
  }
}

// Formateadores de fecha y precio
function formatearFecha(fechaStr: string) {
  if (!fechaStr) return ''
  const fecha = new Date(fechaStr)
  return fecha.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function formatearPrecio(precio: number) {
  return new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    minimumFractionDigits: 0
  }).format(precio)
}

function getEstadoBadgeClass(estado: Pedido['estado']) {
  switch (estado) {
    case 'PENDIENTE':
      return 'bg-purple-950/80 text-purple-400 border-purple-800/30'
    case 'CONFIRMADO':
      return 'bg-blue-950/80 text-blue-400 border-blue-800/30'
    case 'ENVIADO':
      return 'bg-amber-950/80 text-amber-400 border-amber-800/30 shadow-md shadow-amber-950/5'
    case 'ENTREGADO':
      return 'bg-emerald-950/80 text-emerald-400 border-emerald-800/30 shadow-md shadow-emerald-950/5'
    case 'CANCELADO':
      return 'bg-rose-950/80 text-rose-450 border-rose-800/30'
  }
}

// Determinar el índice numérico para el Stepper del Pedido
function getStepIndex(estado: Pedido['estado']) {
  const steps = {
    PENDIENTE: 1,
    CONFIRMADO: 2,
    ENVIADO: 3,
    ENTREGADO: 4,
    CANCELADO: -1
  }
  return steps[estado] || 0
}
</script>

<template>
  <div class="space-y-6">
    <!-- Encabezado -->
    <div class="border-b border-slate-900 pb-4">
      <h1 class="text-3xl font-extrabold tracking-tight m-0 bg-gradient-to-r from-purple-400 to-indigo-200 bg-clip-text text-transparent font-display">
        {{ store.usuario?.rol === 'ADMIN' ? 'CONTROL DE DESPACHOS' : 'HISTORIAL DE PEDIDOS' }}
      </h1>
      <p class="text-slate-400 mt-1 text-sm font-semibold tracking-wider uppercase text-[10px] text-purple-400/80">
        {{ store.usuario?.rol === 'ADMIN' ? 'CONTROL DE PEDIDOS Y TRANSICIONES DE LOGÍSTICA' : 'SEGUIMIENTO EN TIEMPO REAL DE TUS ORDENES' }}
      </p>
    </div>

    <!-- Pestañas Filtros de Estado -->
    <div class="glass-panel p-2 flex items-center gap-1.5 overflow-x-auto scrollbar-none border-slate-850">
      <button
        v-for="estado in ['TODOS', 'PENDIENTE', 'CONFIRMADO', 'ENVIADO', 'ENTREGADO', 'CANCELADO']"
        :key="estado"
        @click="cambiarFiltro(estado)"
        class="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap"
        :class="estadoFiltro === estado
          ? 'bg-purple-650/20 text-purple-300 border border-purple-500/40 shadow-md shadow-purple-500/5'
          : 'text-slate-500 hover:text-slate-350 hover:bg-slate-900/60 border border-transparent'"
      >
        {{ estado === 'TODOS' ? 'Todos los Pedidos' : estado }}
      </button>
    </div>

    <!-- Listado principal y Detalle al costado -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <!-- Listado de Pedidos -->
      <div :class="[pedidoSeleccionado ? 'lg:col-span-5 xl:col-span-5' : 'lg:col-span-12', 'space-y-4']">
        <!-- Cargando -->
        <div v-if="cargando" class="flex flex-col items-center justify-center py-20 space-y-4">
          <div class="animate-spin rounded-full h-10 w-10 border-4 border-purple-600 border-t-transparent"></div>
          <p class="text-slate-400 text-xs font-display tracking-widest uppercase">Buscando órdenes...</p>
        </div>

        <!-- Vacío -->
        <div
          v-else-if="pedidos.length === 0"
          class="glass-panel text-center py-16 flex flex-col items-center justify-center space-y-4 border-slate-850"
        >
          <div class="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl text-slate-650">
            <Icon name="clock" className="w-10 h-10" />
          </div>
          <div>
            <h3 class="text-base font-bold text-slate-300 font-display">No hay registros de pedidos</h3>
            <p class="text-slate-500 text-xs mt-1">No se encontraron pedidos con el estado "{{ estadoFiltro }}".</p>
          </div>
        </div>

        <!-- Items de Pedido -->
        <div
          v-else
          v-for="ped in pedidos"
          :key="ped.id"
          @click="pedidoSeleccionado = ped"
          class="glass-panel p-5 border cursor-pointer hover:border-purple-500/35 transition-all duration-300 flex items-center justify-between gap-4 animate-fade-in-up"
          :class="pedidoSeleccionado?.id === ped.id ? 'border-purple-500/60 bg-purple-950/5 shadow-lg shadow-purple-500/5' : 'border-slate-900/60'"
        >
          <div class="space-y-2 truncate">
            <div class="flex items-center gap-2.5">
              <span class="font-black text-xs text-slate-200 font-mono">PEDIDO #00{{ ped.id }}</span>
              <span class="badge text-[8px] px-2 py-0.5" :class="getEstadoBadgeClass(ped.estado)">
                {{ ped.estado }}
              </span>
            </div>
            <!-- Si es Admin, ver a qué usuario pertenece -->
            <span v-if="store.usuario?.rol === 'ADMIN'" class="block text-[11px] text-purple-300 font-bold truncate">
              Cliente: {{ ped.usuario.nombre }}
            </span>
            <span class="block text-[10px] text-slate-500 font-medium">
              {{ formatearFecha(ped.fechaCreacion) }}
            </span>
          </div>

          <div class="text-right flex-shrink-0">
            <span class="block text-[8px] text-slate-600 uppercase tracking-widest font-black">Importe</span>
            <span class="text-base font-black text-slate-250 font-display">{{ formatearPrecio(ped.total) }}</span>
            <span class="block text-[9px] text-purple-400 font-black uppercase tracking-wider mt-1">Ficha Técnica &rarr;</span>
          </div>
        </div>
      </div>

      <!-- Detalle Lateral del Pedido Seleccionado -->
      <div v-if="pedidoSeleccionado" class="lg:col-span-7 xl:col-span-7 space-y-4 animate-fade-in-up">
        <div class="glass-panel p-6 border-slate-800/80 relative">
          <!-- Botón de Cerrar Detalle -->
          <button
            @click="pedidoSeleccionado = null"
            class="absolute top-4 right-4 text-slate-500 hover:text-slate-350 cursor-pointer p-1.5 hover:bg-slate-900 rounded-xl transition-all"
          >
            <Icon name="x" className="w-5 h-5" />
          </button>

          <!-- Título del Detalle -->
          <div class="border-b border-slate-900 pb-4 mb-6">
            <div class="flex items-center gap-2.5 mb-1.5">
              <h2 class="text-lg font-bold text-slate-200 m-0 font-display">FICHA DE OPERACIÓN #00{{ pedidoSeleccionado.id }}</h2>
              <span class="badge text-[8px]" :class="getEstadoBadgeClass(pedidoSeleccionado.estado)">
                {{ pedidoSeleccionado.estado }}
              </span>
            </div>
            <p class="text-xs text-slate-500 m-0">
              Registrado en sistema: {{ formatearFecha(pedidoSeleccionado.fechaCreacion) }}
            </p>
          </div>

          <!-- Si es Admin, detalles del Cliente -->
          <div v-if="store.usuario?.rol === 'ADMIN'" class="bg-slate-950/50 p-4 rounded-xl border border-slate-900 mb-6 space-y-1">
            <span class="block text-[8px] text-slate-500 uppercase tracking-widest font-black">Cliente Registrado</span>
            <span class="block text-xs font-bold text-slate-200">{{ pedidoSeleccionado.usuario.nombre }}</span>
            <span class="block text-[11px] text-slate-500">{{ pedidoSeleccionado.usuario.email }}</span>
          </div>

          <!-- STEPPER DE PROGRESO DE PEDIDO (Solo si no está Cancelado) -->
          <div v-if="pedidoSeleccionado.estado !== 'CANCELADO'" class="mb-8 bg-slate-950/40 p-5 rounded-2xl border border-slate-900/60">
            <span class="block text-[9px] text-slate-500 font-black uppercase tracking-widest mb-5">Estado de la Logística</span>
            
            <div class="flex items-center justify-between relative">
              <!-- Barra de Progreso de fondo -->
              <div class="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-0.5 bg-slate-900 z-0">
                <div
                  class="h-full bg-gradient-to-r from-purple-500 to-emerald-500 transition-all duration-500"
                  :style="{
                    width: `${((getStepIndex(pedidoSeleccionado.estado) - 1) / 3) * 100}%`
                  }"
                ></div>
              </div>

              <!-- Step 1: Pendiente -->
              <div class="flex flex-col items-center z-10 relative">
                <div
                  class="w-8 h-8 rounded-xl flex items-center justify-center border transition-all duration-300"
                  :class="getStepIndex(pedidoSeleccionado.estado) >= 1
                    ? 'bg-purple-950 text-purple-400 border-purple-500 shadow-md shadow-purple-500/10'
                    : 'bg-slate-950 text-slate-600 border-slate-900'"
                >
                  <Icon name="clock" className="w-4 h-4" />
                </div>
                <span class="text-[9px] font-bold text-slate-400 mt-2">Pendiente</span>
              </div>

              <!-- Step 2: Confirmado -->
              <div class="flex flex-col items-center z-10 relative">
                <div
                  class="w-8 h-8 rounded-xl flex items-center justify-center border transition-all duration-300"
                  :class="getStepIndex(pedidoSeleccionado.estado) >= 2
                    ? 'bg-blue-950 text-blue-400 border-blue-500 shadow-md shadow-blue-500/10'
                    : 'bg-slate-950 text-slate-600 border-slate-900'"
                >
                  <Icon name="check" className="w-4 h-4" />
                </div>
                <span class="text-[9px] font-bold text-slate-400 mt-2">Confirmado</span>
              </div>

              <!-- Step 3: Enviado -->
              <div class="flex flex-col items-center z-10 relative">
                <div
                  class="w-8 h-8 rounded-xl flex items-center justify-center border transition-all duration-300"
                  :class="getStepIndex(pedidoSeleccionado.estado) >= 3
                    ? 'bg-amber-950 text-amber-450 border-amber-500 shadow-md shadow-amber-500/10'
                    : 'bg-slate-950 text-slate-600 border-slate-900'"
                >
                  <Icon name="truck" className="w-4 h-4" />
                </div>
                <span class="text-[9px] font-bold text-slate-400 mt-2">Enviado</span>
              </div>

              <!-- Step 4: Entregado -->
              <div class="flex flex-col items-center z-10 relative">
                <div
                  class="w-8 h-8 rounded-xl flex items-center justify-center border transition-all duration-300"
                  :class="getStepIndex(pedidoSeleccionado.estado) >= 4
                    ? 'bg-emerald-950 text-emerald-450 border-emerald-500 shadow-md shadow-emerald-500/10'
                    : 'bg-slate-950 text-slate-600 border-slate-900'"
                >
                  <Icon name="package" className="w-4 h-4" />
                </div>
                <span class="text-[9px] font-bold text-slate-400 mt-2">Entregado</span>
              </div>
            </div>
          </div>

          <!-- Alerta de Cancelación -->
          <div
            v-else
            class="mb-6 p-4 rounded-xl border border-rose-900/35 bg-rose-950/20 text-rose-400 flex items-start gap-2.5"
          >
            <Icon name="warning" className="w-5 h-5 flex-shrink-0 mt-0.5 animate-pulse" />
            <div>
              <span class="block text-xs font-bold uppercase tracking-wider">PEDIDO ANULADO</span>
              <p class="text-[11px] text-rose-350/90 leading-relaxed mt-0.5">
                Esta orden fue cancelada. Las unidades que se habían reservado en el stock fueron devueltas de manera segura al inventario.
              </p>
            </div>
          </div>

          <!-- Líneas de Pedido -->
          <div class="space-y-3 mb-6">
            <span class="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">Partes Incluidas</span>
            
            <div class="divide-y divide-slate-900 bg-slate-950/30 border border-slate-900 rounded-xl overflow-hidden shadow-inner">
              <div
                v-for="linea in pedidoSeleccionado.lineas"
                :key="linea.id"
                class="p-4 flex items-center justify-between gap-4"
              >
                <!-- Producto Info -->
                <div>
                  <h4 class="text-xs font-bold text-slate-200">{{ linea.productoNombre }}</h4>
                  <span class="text-[10px] text-slate-500 font-mono">{{ formatearPrecio(linea.precioUnitario) }} por unidad</span>
                </div>

                <!-- Modificación en vivo si es Cliente y está PENDIENTE -->
                <div
                  v-if="store.usuario?.rol === 'CLIENTE' && pedidoSeleccionado.estado === 'PENDIENTE'"
                  class="flex items-center gap-4"
                >
                  <div class="flex items-center gap-1 bg-slate-950 border border-slate-900 p-1 rounded-lg">
                    <button
                      @click="modificarCantidadLinea(pedidoSeleccionado.id, linea.id, linea.cantidad - 1)"
                      class="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition-all cursor-pointer"
                    >
                      <Icon name="minus" className="w-3.5 h-3.5" />
                    </button>
                    <span class="w-6 text-center text-xs font-bold text-slate-250 font-mono">{{ linea.cantidad }}</span>
                    <button
                      @click="modificarCantidadLinea(pedidoSeleccionado.id, linea.id, linea.cantidad + 1)"
                      class="p-1 rounded text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition-all cursor-pointer"
                    >
                      <Icon name="plus" className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <!-- Eliminar Línea Directo -->
                  <button
                    @click="quitarLineaPedido(pedidoSeleccionado.id, linea.id)"
                    class="text-rose-400 hover:text-rose-355 p-1.5 rounded-lg hover:bg-rose-950/20 transition-all cursor-pointer"
                  >
                    <Icon name="trash" className="w-4 h-4" />
                  </button>
                </div>

                <!-- Vista estática para otros estados u Administrador -->
                <div v-else class="text-right">
                  <span class="block text-xs font-bold text-slate-400">x{{ linea.cantidad }}</span>
                  <span class="text-xs font-extrabold text-purple-300 font-mono">{{ formatearPrecio(linea.subtotal) }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Agregar Producto a Pedido Pendiente (Cliente) -->
          <div
            v-if="store.usuario?.rol === 'CLIENTE' && pedidoSeleccionado.estado === 'PENDIENTE'"
            class="bg-purple-950/10 border border-purple-800/20 p-4 rounded-xl mb-6 space-y-3"
          >
            <span class="block text-xs font-bold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
              <Icon name="plus" className="w-4 h-4" />
              <span>Añadir Producto a este Pedido</span>
            </span>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                v-model="productoIdNuevo"
                class="sm:col-span-2 input-field py-1.5 text-xs bg-slate-950 border-slate-900"
              >
                <option value="" disabled>Selecciona un producto</option>
                <option v-for="prod in productosDisponibles" :key="prod.id" :value="prod.id">
                  {{ prod.nombre }} ({{ formatearPrecio(prod.precio) }})
                </option>
              </select>

              <div class="flex gap-2">
                <input
                  v-model="cantidadNuevo"
                  type="number"
                  min="1"
                  class="input-field py-1.5 text-xs text-center w-16"
                />
                <button
                  @click="agregarNuevaLinea"
                  :disabled="guardandoLinea || productoIdNuevo === ''"
                  class="btn-primary py-1.5 text-xs px-3 flex-grow flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  <Icon name="check" className="w-3.5 h-3.5" />
                  <span>Añadir</span>
                </button>
              </div>
            </div>
          </div>

          <!-- Total de la Orden -->
          <div class="flex justify-between items-center py-4 border-t border-b border-slate-900 mb-6 bg-slate-950/20 px-4 rounded-xl">
            <span class="text-xs font-bold text-slate-500 uppercase tracking-widest">IMPORTE TOTAL:</span>
            <span class="text-xl font-black text-purple-400 font-display tracking-tight">{{ formatearPrecio(pedidoSeleccionado.total) }}</span>
          </div>

          <!-- Controles de Pedido según Rol -->
          <div class="flex justify-end gap-3">
            <!-- Acciones del Cliente -->
            <template v-if="store.usuario?.rol === 'CLIENTE'">
              <button
                v-if="pedidoSeleccionado.estado === 'PENDIENTE'"
                @click="cambiarEstadoPedido(pedidoSeleccionado.id, 'CANCELADO')"
                class="btn-danger flex items-center justify-center gap-2 w-full py-3.5"
              >
                <Icon name="x" className="w-5 h-5" />
                <span>Cancelar Pedido</span>
              </button>
              <div v-else class="text-center text-xs text-slate-500 w-full font-semibold">
                Este pedido está {{ pedidoSeleccionado.estado.toLowerCase() }} y ya no puede alterarse.
              </div>
            </template>

            <!-- Acciones del Administrador (Transiciones de Estado) -->
            <template v-if="store.usuario?.rol === 'ADMIN'">
              <div class="w-full space-y-4">
                <span class="block text-[10px] font-bold text-slate-550 uppercase tracking-widest">Controles de Operación (Admin)</span>
                
                <div class="flex flex-wrap gap-2">
                  <!-- Botón Confirmar -->
                  <button
                    v-if="pedidoSeleccionado.estado === 'PENDIENTE'"
                    @click="cambiarEstadoPedido(pedidoSeleccionado.id, 'CONFIRMADO')"
                    class="flex-1 btn-primary py-2.5 text-xs flex items-center justify-center gap-1.5 bg-gradient-to-r from-blue-600 to-indigo-650 shadow-blue-500/10"
                  >
                    <Icon name="check" className="w-4 h-4" />
                    <span>Confirmar Pedido</span>
                  </button>

                  <!-- Botón Enviar/Despachar -->
                  <button
                    v-if="pedidoSeleccionado.estado === 'CONFIRMADO'"
                    @click="cambiarEstadoPedido(pedidoSeleccionado.id, 'ENVIADO')"
                    class="flex-1 btn-primary py-2.5 text-xs flex items-center justify-center gap-1.5 bg-gradient-to-r from-amber-600 to-orange-655 shadow-amber-500/10"
                  >
                    <Icon name="truck" className="w-4 h-4" />
                    <span>Despachar Envío</span>
                  </button>

                  <!-- Botón Entregar -->
                  <button
                    v-if="pedidoSeleccionado.estado === 'ENVIADO'"
                    @click="cambiarEstadoPedido(pedidoSeleccionado.id, 'ENTREGADO')"
                    class="flex-1 btn-primary py-2.5 text-xs flex items-center justify-center gap-1.5 bg-gradient-to-r from-emerald-600 to-green-650 shadow-emerald-500/10"
                  >
                    <Icon name="package" className="w-4 h-4" />
                    <span>Marcar Entregado</span>
                  </button>

                  <!-- Botón Cancelar (Disponible en cualquier estado no final) -->
                  <button
                    v-if="pedidoSeleccionado.estado !== 'ENTREGADO' && pedidoSeleccionado.estado !== 'CANCELADO'"
                    @click="cambiarEstadoPedido(pedidoSeleccionado.id, 'CANCELADO')"
                    class="flex-1 btn-danger py-2.5 text-xs flex items-center justify-center gap-1.5"
                  >
                    <Icon name="x" className="w-4 h-4" />
                    <span>Anular Pedido</span>
                  </button>
                </div>
                
                <div v-if="pedidoSeleccionado.estado === 'ENTREGADO' || pedidoSeleccionado.estado === 'CANCELADO'" class="text-center text-xs text-slate-500 font-semibold uppercase tracking-wider">
                  Pedido cerrado en estado <span class="text-slate-400 font-black">{{ pedidoSeleccionado.estado }}</span>.
                </div>
              </div>
            </template>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
