<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { store, agregarAlCarrito, mostrarToast } from '../store'
import { productosAPI, categoriasAPI } from '../services/api'
import Icon from './Icon.vue'

// Tipos de Datos locales
interface Categoria {
  id: number
  nombre: string
  descripcion?: string
}

interface Producto {
  id: number
  nombre: string
  descripcion: string
  precio: number
  categoria: Categoria
  imagenUrl: string
  stock: number
  stockMinimo: number
}

// Estados reactivos
const productos = ref<Producto[]>([])
const categorias = ref<Categoria[]>([])
const cargando = ref(true)
const busqueda = ref('')
const categoriaSeleccionada = ref<number | 'TODAS'>('TODAS')

// Modal de Producto (Crear / Editar)
const mostrarModal = ref(false)
const esEdicion = ref(false)
const productoIdEditar = ref<number | null>(null)

// Campos del formulario de producto
const formNombre = ref('')
const formDescripcion = ref('')
const formPrecio = ref(0)
const formStock = ref(0)
const formStockMinimo = ref(0)
const formCategoriaId = ref<number | ''>('')
const formImagenUrl = ref('')

// Cargar datos al montar el componente
onMounted(async () => {
  await cargarCategorias()
  await cargarProductos()
})

async function cargarCategorias() {
  try {
    const res = await categoriasAPI.getAll()
    categorias.value = res || []
  } catch (error: any) {
    mostrarToast('Error al cargar categorías: ' + error.message, 'error')
  }
}

async function cargarProductos() {
  cargando.value = true
  try {
    let res: Producto[] = []
    if (categoriaSeleccionada.value !== 'TODAS') {
      res = await productosAPI.filtrarPorCategoria(categoriaSeleccionada.value)
    } else if (busqueda.value.trim() !== '') {
      res = await productosAPI.buscar(busqueda.value)
    } else {
      res = await productosAPI.getAll()
    }
    productos.value = res || []
  } catch (error: any) {
    mostrarToast('Error al cargar productos: ' + error.message, 'error')
  } finally {
    cargando.value = false
  }
}

// Escuchar cambios en filtros
async function aplicarFiltroCategoria(id: number | 'TODAS') {
  categoriaSeleccionada.value = id
  busqueda.value = '' // Limpiar búsqueda de texto al cambiar categoría
  await cargarProductos()
}

async function buscarPorNombre() {
  categoriaSeleccionada.value = 'TODAS' // Limpiar filtro de categoría
  await cargarProductos()
}

// Abrir modal para crear producto
function abrirModalCrear() {
  esEdicion.value = false
  productoIdEditar.value = null
  formNombre.value = ''
  formDescripcion.value = ''
  formPrecio.value = 0
  formStock.value = 0
  formStockMinimo.value = 0
  formCategoriaId.value = categorias.value.length > 0 ? categorias.value[0].id : ''
  formImagenUrl.value = ''
  mostrarModal.value = true
}

// Abrir modal para editar producto
function abrirModalEditar(prod: Producto) {
  esEdicion.value = true
  productoIdEditar.value = prod.id
  formNombre.value = prod.nombre
  formDescripcion.value = prod.descripcion
  formPrecio.value = prod.precio
  formStock.value = prod.stock
  formStockMinimo.value = prod.stockMinimo
  formCategoriaId.value = prod.categoria.id
  formImagenUrl.value = prod.imagenUrl
  mostrarModal.value = true
}

// Guardar producto (Crear o Editar)
async function guardarProducto() {
  // Validaciones
  if (!formNombre.value || !formPrecio.value || formCategoriaId.value === '') {
    mostrarToast('Por favor, completa los campos requeridos', 'warning')
    return
  }

  if (formPrecio.value <= 0) {
    mostrarToast('El precio debe ser un valor positivo', 'warning')
    return
  }

  if (formStock.value < 0 || formStockMinimo.value < 0) {
    mostrarToast('El stock no puede ser negativo', 'warning')
    return
  }

  const payload = {
    nombre: formNombre.value,
    descripcion: formDescripcion.value,
    precio: formPrecio.value,
    categoriaId: Number(formCategoriaId.value),
    imagenUrl: formImagenUrl.value || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500&auto=format&fit=crop', // Imagen por defecto elegante
    stock: formStock.value,
    stockMinimo: formStockMinimo.value
  }

  try {
    if (esEdicion.value && productoIdEditar.value !== null) {
      await productosAPI.update(productoIdEditar.value, payload)
      mostrarToast('Producto actualizado correctamente', 'success')
    } else {
      await productosAPI.create(payload)
      mostrarToast('Producto creado correctamente', 'success')
    }
    mostrarModal.value = false
    await cargarProductos()
  } catch (error: any) {
    mostrarToast('Error al guardar producto: ' + error.message, 'error')
  }
}

// Eliminar producto
async function eliminarProducto(id: number, nombre: string) {
  if (confirm(`¿Estás seguro de que deseas eliminar el producto "${nombre}"?`)) {
    try {
      await productosAPI.delete(id)
      mostrarToast('Producto eliminado correctamente', 'success')
      await cargarProductos()
    } catch (error: any) {
      mostrarToast('Error al eliminar producto: ' + error.message, 'error')
    }
  }
}

// Formatear precios a ARS/moneda local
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
    <!-- Encabezado de la página -->
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-900 pb-4">
      <div>
        <h1 class="text-3xl font-extrabold tracking-tight m-0 bg-gradient-to-r from-purple-400 to-indigo-200 bg-clip-text text-transparent font-display">
          {{ store.usuario?.rol === 'ADMIN' ? 'INVENTARIO DE PRODUCTOS' : 'CATÁLOGO DE HARDWARE' }}
        </h1>
        <p class="text-slate-400 mt-1 text-sm font-semibold tracking-wider uppercase text-[10px] text-purple-400/80">SISTEMA COMPONENTES TECHLAB</p>
      </div>

      <button
        v-if="store.usuario?.rol === 'ADMIN'"
        @click="abrirModalCrear"
        class="btn-primary flex items-center gap-2 glow-purple"
      >
        <Icon name="plus" className="w-5 h-5" />
        <span>Agregar Producto</span>
      </button>
    </div>

    <!-- Barra de Filtros y Búsqueda -->
    <div class="glass-panel p-4 flex flex-col md:flex-row gap-4 items-center justify-between border-slate-850">
      <!-- Filtro por categorías en botones deslizables -->
      <div class="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-1.5 md:pb-0 scrollbar-none">
        <button
          @click="aplicarFiltroCategoria('TODAS')"
          class="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap border"
          :class="categoriaSeleccionada === 'TODAS'
            ? 'bg-purple-600/20 text-purple-300 border-purple-500/50 shadow-md shadow-purple-500/5'
            : 'bg-slate-950/50 text-slate-500 border-slate-900 hover:text-slate-300 hover:border-slate-800'"
        >
          Todos los Componentes
        </button>
        <button
          v-for="cat in categorias"
          :key="cat.id"
          @click="aplicarFiltroCategoria(cat.id)"
          class="px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap border"
          :class="categoriaSeleccionada === cat.id
            ? 'bg-purple-600/20 text-purple-300 border-purple-500/50 shadow-md shadow-purple-500/5'
            : 'bg-slate-950/50 text-slate-500 border-slate-900 hover:text-slate-300 hover:border-slate-800'"
        >
          {{ cat.nombre }}
        </button>
      </div>

      <!-- Buscador de Texto -->
      <form @submit.prevent="buscarPorNombre" class="w-full md:w-80 relative flex">
        <input
          v-model="busqueda"
          type="text"
          placeholder="Buscar hardware por modelo..."
          class="input-field pl-10 pr-4 py-2 border-slate-900"
        />
        <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">
          <Icon name="search" className="w-4 h-4" />
        </span>
        <button type="submit" class="hidden">Buscar</button>
      </form>
    </div>

    <!-- Indicador de Carga -->
    <div v-if="cargando" class="flex flex-col items-center justify-center py-20 space-y-4">
      <div class="animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent shadow-lg"></div>
      <p class="text-slate-400 font-bold font-display text-sm tracking-widest uppercase">Escaneando inventario...</p>
    </div>

    <!-- Catálogo Vacío -->
    <div
      v-else-if="productos.length === 0"
      class="glass-panel text-center py-20 flex flex-col items-center justify-center space-y-4 border-slate-850"
    >
      <div class="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl text-slate-650">
        <Icon name="box" className="w-10 h-10" />
      </div>
      <div>
        <h3 class="text-lg font-bold text-slate-300 font-display">No hay componentes en esta sección</h3>
        <p class="text-slate-500 text-xs mt-1">Prueba restableciendo los filtros del panel superior.</p>
      </div>
    </div>

    <!-- Grilla de Productos -->
    <div v-else class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      <div
        v-for="prod in productos"
        :key="prod.id"
        class="glass-card flex flex-col justify-between overflow-hidden relative group animate-fade-in-up border-slate-900/60"
        :class="{
          'hover:border-rose-500/20 hover:shadow-rose-950/5': store.usuario?.rol === 'ADMIN' && prod.stock <= prod.stockMinimo
        }"
      >
        <!-- Badge flotante de Alerta de Stock Mínimo para Admin -->
        <div
          v-if="store.usuario?.rol === 'ADMIN' && prod.stock <= prod.stockMinimo"
          class="absolute top-3 left-3 z-10 bg-rose-950/80 text-rose-400 text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg border border-rose-800/40 flex items-center gap-1 shadow-md shadow-rose-950 animate-pulse"
        >
          <Icon name="warning" className="w-3.5 h-3.5" />
          <span>LÍMITE CRÍTICO</span>
        </div>

        <!-- Imagen del Producto / Componente -->
        <div class="h-44 bg-slate-950 overflow-hidden relative border-b border-slate-900">
          <img
            :src="prod.imagenUrl"
            :alt="prod.nombre"
            class="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
            @error="(e: any) => e.target.src = 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=500&auto=format&fit=crop'"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-[#04070d] via-transparent to-transparent opacity-90"></div>
          <span class="absolute bottom-3 right-3 bg-slate-950/95 backdrop-blur-md text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md border border-slate-800 text-purple-400 shadow-md">
            {{ prod.categoria.nombre }}
          </span>
        </div>

        <!-- Detalles de Especificación -->
        <div class="p-5 flex-grow flex flex-col justify-between">
          <div class="space-y-1.5">
            <h3 class="font-bold text-slate-200 group-hover:text-purple-400 transition-colors line-clamp-1 text-sm tracking-tight">
              {{ prod.nombre }}
            </h3>
            <p class="text-slate-500 text-[11px] line-clamp-2 leading-relaxed h-8">
              {{ prod.descripcion || 'No se han ingresado detalles técnicos sobre este componente.' }}
            </p>
          </div>

          <div class="mt-4 pt-3.5 border-t border-slate-900 flex items-end justify-between">
            <div>
              <span class="block text-[8px] text-slate-500 uppercase tracking-widest font-black">Precio</span>
              <span class="text-lg font-black text-slate-100 font-display tracking-tight">{{ formatearPrecio(prod.precio) }}</span>
            </div>

            <!-- LED y existencias -->
            <div class="text-right">
              <span class="block text-[8px] text-slate-500 uppercase tracking-widest font-black">Existencias</span>
              <div class="flex items-center gap-1.5 justify-end mt-0.5">
                <!-- Status LED -->
                <span
                  class="w-2 h-2 rounded-full shadow"
                  :class="[
                    prod.stock === 0
                      ? 'bg-rose-500 shadow-rose-500/80 animate-pulse'
                      : prod.stock <= prod.stockMinimo
                        ? 'bg-amber-500 shadow-amber-500/80'
                        : 'bg-emerald-500 shadow-emerald-500/80'
                  ]"
                ></span>
                <span
                  class="font-extrabold text-xs"
                  :class="prod.stock === 0 ? 'text-rose-400' : prod.stock <= prod.stockMinimo ? 'text-amber-400' : 'text-slate-350'"
                >
                  {{ prod.stock === 0 ? 'AGOTADO' : `${prod.stock} u.` }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Acciones del Producto según Rol -->
        <div class="p-5 pt-0">
          <!-- Opciones de Administrador (Editar / Eliminar) -->
          <div v-if="store.usuario?.rol === 'ADMIN'" class="grid grid-cols-2 gap-2">
            <button
              @click="abrirModalEditar(prod)"
              class="btn-secondary py-2 text-xs flex items-center justify-center gap-1.5"
            >
              <Icon name="edit" className="w-3.5 h-3.5 text-purple-400" />
              <span>Editar</span>
            </button>
            <button
              @click="eliminarProducto(prod.id, prod.nombre)"
              class="flex items-center justify-center gap-1.5 border border-rose-950 bg-rose-950/15 hover:bg-rose-900/25 text-rose-400 hover:text-rose-300 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all"
            >
              <Icon name="trash" className="w-3.5 h-3.5" />
              <span>Quitar</span>
            </button>
          </div>

          <!-- Opciones de Cliente (Agregar al Carrito) -->
          <button
            v-else
            @click="agregarAlCarrito(prod)"
            :disabled="prod.stock === 0"
            class="btn-primary w-full py-2.5 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 disabled:opacity-30 disabled:cursor-not-allowed disabled:from-slate-900 disabled:to-slate-900 disabled:border-slate-800 disabled:text-slate-650"
            :class="prod.stock > 0 ? 'glow-purple' : ''"
          >
            <Icon name="cart" className="w-4 h-4" />
            <span>{{ prod.stock === 0 ? 'Sin existencias' : 'Agregar' }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL DE CREACIÓN / EDICIÓN (Solo Admin) -->
    <div
      v-if="mostrarModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md"
    >
      <div class="glass-panel w-full max-w-xl p-8 border-slate-800 relative max-h-[90vh] overflow-y-auto animate-fade-in-up">
        <button
          @click="mostrarModal = false"
          class="absolute top-4 right-4 text-slate-500 hover:text-slate-300 cursor-pointer p-1.5 hover:bg-slate-900 rounded-xl transition-all"
        >
          <Icon name="x" className="w-5 h-5" />
        </button>

        <h2 class="text-2xl font-bold mb-6 text-slate-100 font-display">
          {{ esEdicion ? 'Actualizar Ficha de Componente' : 'Ingresar Nuevo Componente' }}
        </h2>

        <form @submit.prevent="guardarProducto" class="space-y-4">
          <!-- Campo Nombre -->
          <div class="space-y-1.5">
            <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Denominación del Componente *</label>
            <input
              v-model="formNombre"
              type="text"
              placeholder="Ej: Procesador Intel Core i9 14900K"
              required
              class="input-field"
            />
          </div>

          <!-- Campo Descripción -->
          <div class="space-y-1.5">
            <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Detalles y Especificaciones</label>
            <textarea
              v-model="formDescripcion"
              placeholder="Especificaciones de frecuencia, socket, disipación..."
              rows="3"
              class="input-field resize-none"
            ></textarea>
          </div>

          <!-- Fila de Precio y Categoría -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="space-y-1.5">
              <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Precio Unitario (ARS) *</label>
              <input
                v-model="formPrecio"
                type="number"
                step="0.01"
                min="0.01"
                placeholder="0.00"
                required
                class="input-field"
              />
            </div>

            <div class="space-y-1.5">
              <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Categoría de Sistema *</label>
              <select
                v-model="formCategoriaId"
                required
                class="input-field bg-slate-950 text-slate-100 cursor-pointer"
              >
                <option value="" disabled>Selecciona una categoría</option>
                <option v-for="cat in categorias" :key="cat.id" :value="cat.id">
                  {{ cat.nombre }}
                </option>
              </select>
            </div>
          </div>

          <!-- Fila de Stock y Stock Mínimo -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div class="space-y-1.5">
              <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Unidades Disponibles *</label>
              <input
                v-model="formStock"
                type="number"
                min="0"
                required
                class="input-field"
              />
            </div>

            <div class="space-y-1.5">
              <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Alerta Stock Mínimo *</label>
              <input
                v-model="formStockMinimo"
                type="number"
                min="0"
                required
                class="input-field"
              />
            </div>
          </div>

          <!-- Campo Imagen URL -->
          <div class="space-y-1.5">
            <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">URL de Imagen Técnica</label>
            <input
              v-model="formImagenUrl"
              type="url"
              placeholder="https://example.com/componente.jpg"
              class="input-field"
            />
          </div>

          <!-- Botones de Acción -->
          <div class="flex justify-end gap-3 pt-4 border-t border-slate-900 mt-6">
            <button
              type="button"
              @click="mostrarModal = false"
              class="btn-secondary"
            >
              Cancelar
            </button>
            <button
              type="submit"
              class="btn-primary glow-purple"
            >
              {{ esEdicion ? 'Actualizar Ficha' : 'Ingresar Registro' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
