<script setup lang="ts">
import { ref, computed } from 'vue'
import { store, totalCarrito, cantidadItemsCarrito, actualizarCantidadCarrito, eliminarDelCarrito, vaciarCarrito, mostrarToast } from '../store'
import { pedidosAPI } from '../services/api'
import Icon from './Icon.vue'

const carrito = computed(() => store.carrito)
const cargando = ref(false)

function cambiarVista(vista: typeof store.vistaActual) {
  store.vistaActual = vista
}

// Modificar cantidades de forma segura
function incrementar(productoId: number, cantActual: number, stockMax: number) {
  if (cantActual >= stockMax) {
    mostrarToast(`No puedes comprar más del stock disponible (${stockMax} u.)`, 'warning')
    return
  }
  actualizarCantidadCarrito(productoId, cantActual + 1)
}

function decrementar(productoId: number, cantActual: number) {
  if (cantActual <= 1) {
    eliminarDelCarrito(productoId)
    return
  }
  actualizarCantidadCarrito(productoId, cantActual - 1)
}

// Realizar la compra (Checkout)
async function completarCompra() {
  if (carrito.value.length === 0) {
    mostrarToast('El carrito está vacío', 'warning')
    return
  }

  cargando.value = true
  const lineas = carrito.value.map(item => ({
    productoId: item.producto.id,
    cantidad: item.cantidad
  }))

  try {
    await pedidosAPI.create(lineas)
    mostrarToast('¡Pedido realizado con éxito!', 'success')
    vaciarCarrito()
    // Redirigir a mis pedidos para ver el estado de la compra
    store.vistaActual = 'orders'
  } catch (error: any) {
    // Aquí atrapamos la excepción 'StockInsuficienteException' u otros conflictos devueltos por el backend
    mostrarToast(error.message || 'Ocurrió un error al procesar el pedido', 'error')
  } finally {
    cargando.value = false
  }
}

// Formatear precios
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
        CARRITO DE COMPRAS
      </h1>
      <p class="text-slate-400 mt-1 text-sm font-semibold tracking-wider uppercase text-[10px] text-purple-400/80">ORDEN DE DESPACHO EN PREPARACIÓN</p>
    </div>

    <!-- Carrito Vacío -->
    <div
      v-if="carrito.length === 0"
      class="glass-panel text-center py-20 flex flex-col items-center justify-center space-y-4 animate-fade-in-up border-slate-850"
    >
      <div class="p-5 bg-slate-950/80 border border-slate-800 rounded-2xl text-slate-550">
        <Icon name="cart" className="w-14 h-14" />
      </div>
      <div>
        <h3 class="text-lg font-bold text-slate-300 font-display">No hay componentes en cola</h3>
        <p class="text-slate-500 text-xs mt-1">Explora nuestro stock para agregar partes de computadora al carrito.</p>
      </div>
      <button
        @click="cambiarVista('catalog')"
        class="btn-primary mt-4 flex items-center gap-2 glow-purple"
      >
        <Icon name="arrow-left" className="w-4.5 h-4.5" />
        <span>Volver a la Tienda</span>
      </button>
    </div>

    <!-- Detalle de Compra -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start animate-fade-in-up">
      <!-- Tabla de Productos (Efecto Invoice/Recibo) -->
      <div class="lg:col-span-2 space-y-4">
        <div class="glass-panel overflow-hidden border border-slate-800/80 shadow-xl">
          <div class="p-6 border-b border-slate-900 bg-[#070b13]/60 flex items-center justify-between">
            <h2 class="text-sm font-bold text-slate-200 m-0 flex items-center gap-2.5 font-display tracking-wide uppercase">
              <Icon name="cart" className="text-purple-400" />
              <span>Especificación de Despacho ({{ cantidadItemsCarrito }} items)</span>
            </h2>
            <span class="text-[9px] font-mono text-slate-500 bg-slate-950 px-2 py-0.5 border border-slate-850 rounded">CODE: ORD_INCOMING</span>
          </div>

          <div class="divide-y divide-slate-900 bg-slate-950/10">
            <div
              v-for="item in carrito"
              :key="item.producto.id"
              class="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
            >
              <!-- Info del Producto -->
              <div class="flex items-center gap-4">
                <img
                  :src="item.producto.imagenUrl"
                  :alt="item.producto.nombre"
                  class="w-14 h-14 rounded-xl object-cover border border-slate-850 bg-slate-950/80"
                  @error="(e: any) => e.target.src = 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500&auto=format&fit=crop'"
                />
                <div>
                  <h3 class="font-bold text-slate-200 text-xs">{{ item.producto.nombre }}</h3>
                  <span class="text-[8px] font-black uppercase text-purple-400/80 bg-purple-950/40 px-1.5 py-0.5 rounded border border-purple-900/30 tracking-widest mt-1 inline-block">{{ item.producto.categoria.nombre }}</span>
                  <span class="block text-[10px] text-slate-500 font-semibold mt-1">{{ formatearPrecio(item.producto.precio) }} por unidad</span>
                </div>
              </div>

              <!-- Modificar Cantidad -->
              <div class="flex items-center gap-6 w-full sm:w-auto justify-between sm:justify-end">
                <div class="flex items-center gap-1 bg-slate-950 border border-slate-850 p-1 rounded-xl shadow-inner">
                  <button
                    @click="decrementar(item.producto.id, item.cantidad)"
                    class="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition-colors cursor-pointer"
                  >
                    <Icon name="minus" className="w-3.5 h-3.5" />
                  </button>
                  <span class="w-8 text-center text-xs font-bold text-slate-200 font-mono">{{ item.cantidad }}</span>
                  <button
                    @click="incrementar(item.producto.id, item.cantidad, item.producto.stock)"
                    class="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition-colors cursor-pointer"
                  >
                    <Icon name="plus" className="w-3.5 h-3.5" />
                  </button>
                </div>

                <!-- Subtotal y Eliminar -->
                <div class="flex items-center gap-4 text-right">
                  <div>
                    <span class="block text-[8px] text-slate-600 uppercase tracking-widest font-black">Subtotal</span>
                    <span class="font-bold text-slate-200 text-xs font-mono">{{ formatearPrecio(item.producto.precio * item.cantidad) }}</span>
                  </div>
                  <button
                    @click="eliminarDelCarrito(item.producto.id)"
                    class="text-rose-450 hover:text-rose-350 p-2 rounded-xl hover:bg-rose-950/20 border border-transparent hover:border-rose-900/20 transition-all cursor-pointer"
                  >
                    <Icon name="trash" className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Botón Vaciar Carrito -->
        <div class="flex justify-start">
          <button
            @click="vaciarCarrito"
            class="text-slate-500 hover:text-slate-350 text-[10px] font-black uppercase tracking-widest flex items-center gap-2 p-2 hover:bg-slate-900/60 rounded-xl transition-all cursor-pointer border border-transparent hover:border-slate-800"
          >
            <Icon name="trash" className="w-3.5 h-3.5" />
            <span>Limpiar Orden Completa</span>
          </button>
        </div>
      </div>

      <!-- Resumen del Pedido (Estética de Factura Física) -->
      <div class="space-y-4">
        <div class="glass-panel p-6 border-slate-800/80 bg-[#070b13]/40 shadow-xl relative">
          <!-- Línea decorativa tipo papel continuo superior -->
          <div class="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-purple-500 via-indigo-500 to-emerald-500 opacity-80"></div>
          
          <h2 class="text-base font-bold text-slate-200 mb-6 flex items-center gap-2.5 font-display tracking-wide uppercase">
            <Icon name="list" className="text-purple-400" />
            <span>Facturación</span>
          </h2>

          <div class="space-y-4 text-xs">
            <div class="flex justify-between text-slate-400">
              <span class="font-semibold">Subtotal partes</span>
              <span class="font-mono">{{ formatearPrecio(totalCarrito) }}</span>
            </div>
            <div class="flex justify-between text-slate-400 pb-4 border-b border-slate-900">
              <span class="font-semibold">Cargo de embalaje</span>
              <span class="text-emerald-400 font-extrabold uppercase tracking-widest text-[9px] bg-emerald-950/40 px-1.5 py-0.5 rounded border border-emerald-900/20 shadow-sm">SIN COSTO</span>
            </div>
            <div class="flex justify-between items-end pt-2">
              <div>
                <span class="block text-[9px] text-slate-500 font-bold uppercase tracking-widest">IMPORTE TOTAL</span>
                <span class="text-2xl font-black text-slate-100 font-display tracking-tight">{{ formatearPrecio(totalCarrito) }}</span>
              </div>
            </div>
          </div>

          <!-- Código de barras cyberpunk decorativo -->
          <div class="mt-6 p-3 bg-slate-950 rounded-xl border border-slate-900">
            <div class="h-6 barcode-line opacity-20 w-full rounded"></div>
            <span class="block text-center text-[8px] font-mono text-slate-600 mt-1.5 tracking-[0.25em]">TECHLAB-SYS-VERIFY-OK</span>
          </div>

          <button
            @click="completarCompra"
            :disabled="cargando"
            class="btn-primary w-full py-3.5 mt-6 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed glow-purple"
          >
            <span v-if="cargando" class="animate-spin rounded-full h-4 w-4 border-2 border-slate-350 border-t-transparent"></span>
            <Icon v-else name="check" className="w-4.5 h-4.5" />
            <span>{{ cargando ? 'REGISTRANDO EN BASE...' : 'GENERAR PEDIDO' }}</span>
          </button>
        </div>

        <!-- Indicación de Seguridad -->
        <div class="glass-panel p-4 flex gap-3 items-start border-slate-900/60 bg-slate-950/20">
          <Icon name="info" className="w-4.5 h-4.5 text-purple-400 flex-shrink-0 mt-0.5" />
          <p class="text-[10px] text-slate-500 leading-relaxed font-semibold">
            Nota de transacción: El inventario reserva automáticamente las unidades solicitadas. Si hay desabastecimiento, el sistema rechazará la facturación impidiendo inconsistencias.
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
