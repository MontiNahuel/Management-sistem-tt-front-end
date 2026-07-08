<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { categoriasAPI } from '../services/api'
import { mostrarToast } from '../store'
import Icon from './Icon.vue'

interface Categoria {
  id: number
  nombre: string
  descripcion: string
}

// Estados reactivos
const categorias = ref<Categoria[]>([])
const cargando = ref(true)

// Control de Modales
const mostrarModal = ref(false)
const esEdicion = ref(false)
const categoriaIdEditar = ref<number | null>(null)

// Campos del Formulario
const formNombre = ref('')
const formDescripcion = ref('')

onMounted(async () => {
  await cargarCategorias()
})

async function cargarCategorias() {
  cargando.value = true
  try {
    const res = await categoriasAPI.getAll()
    categorias.value = res || []
  } catch (error: any) {
    mostrarToast('Error al cargar categorías: ' + error.message, 'error')
  } finally {
    cargando.value = false
  }
}

function abrirModalCrear() {
  esEdicion.value = false
  categoriaIdEditar.value = null
  formNombre.value = ''
  formDescripcion.value = ''
  mostrarModal.value = true
}

function abrirModalEditar(cat: Categoria) {
  esEdicion.value = true
  categoriaIdEditar.value = cat.id
  formNombre.value = cat.nombre
  formDescripcion.value = cat.descripcion
  mostrarModal.value = true
}

async function guardarCategoria() {
  if (!formNombre.value.trim()) {
    mostrarToast('El nombre de la categoría es obligatorio', 'warning')
    return
  }

  const payload = {
    nombre: formNombre.value,
    descripcion: formDescripcion.value
  }

  try {
    if (esEdicion.value && categoriaIdEditar.value !== null) {
      await categoriasAPI.update(categoriaIdEditar.value, payload)
      mostrarToast('Categoría actualizada correctamente', 'success')
    } else {
      await categoriasAPI.create(payload)
      mostrarToast('Categoría creada correctamente', 'success')
    }
    mostrarModal.value = false
    await cargarCategorias()
  } catch (error: any) {
    mostrarToast('Error al guardar categoría: ' + error.message, 'error')
  }
}

async function eliminarCategoria(id: number, nombre: string) {
  if (confirm(`¿Estás seguro de que deseas eliminar la categoría "${nombre}"?\nEsta acción fallará si hay productos asociados a ella.`)) {
    try {
      await categoriasAPI.delete(id)
      mostrarToast('Categoría eliminada con éxito', 'success')
      await cargarCategorias()
    } catch (error: any) {
      mostrarToast(error.message || 'No se puede eliminar la categoría porque tiene productos asignados.', 'error')
    }
  }
}
</script>

<template>
  <div class="space-y-6">
    <!-- Encabezado -->
    <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-900 pb-4">
      <div>
        <h1 class="text-3xl font-extrabold tracking-tight m-0 bg-gradient-to-r from-purple-400 to-indigo-200 bg-clip-text text-transparent font-display">
          CATEGORÍAS DE HARDWARE
        </h1>
        <p class="text-slate-400 mt-1 text-sm font-semibold tracking-wider uppercase text-[10px] text-purple-400/80">SECTORIZACIÓN LÓGICA DE COMPONENTES</p>
      </div>

      <button
        @click="abrirModalCrear"
        class="btn-primary flex items-center gap-2 glow-purple"
      >
        <Icon name="plus" className="w-5 h-5" />
        <span>Nueva Categoría</span>
      </button>
    </div>

    <!-- Indicador de Carga -->
    <div v-if="cargando" class="flex flex-col items-center justify-center py-20 space-y-4">
      <div class="animate-spin rounded-full h-12 w-12 border-4 border-purple-600 border-t-transparent shadow-lg"></div>
      <p class="text-slate-400 font-bold font-display text-sm tracking-widest uppercase">Indexando categorías...</p>
    </div>

    <!-- Lista Vacía -->
    <div
      v-else-if="categorias.length === 0"
      class="glass-panel text-center py-16 flex flex-col items-center justify-center space-y-4 border-slate-850"
    >
      <div class="p-4 bg-slate-950/80 border border-slate-800 rounded-2xl text-slate-650">
        <Icon name="list" className="w-10 h-10" />
      </div>
      <div>
        <h3 class="text-lg font-bold text-slate-300 font-display">No hay agrupaciones disponibles</h3>
        <p class="text-slate-500 text-xs mt-1">Empieza creando una nueva categoría en el botón del panel.</p>
      </div>
    </div>

    <!-- Tabla/Grilla de Categorías -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="cat in categorias"
        :key="cat.id"
        class="glass-panel p-6 flex flex-col justify-between hover:border-purple-500/35 transition-all duration-300 border-slate-900/60 animate-fade-in-up"
      >
        <div>
          <div class="flex items-center gap-2.5 mb-3 border-b border-slate-900 pb-3">
            <span class="p-2 bg-slate-950 rounded-lg text-purple-400 border border-slate-850">
              <Icon name="list" className="w-5 h-5" />
            </span>
            <h3 class="text-base font-bold text-slate-200 font-display">{{ cat.nombre }}</h3>
          </div>
          <p class="text-slate-400 text-xs leading-relaxed mb-6 h-12 overflow-y-auto pr-1">
            {{ cat.descripcion || 'No se han ingresado detalles descriptivos para esta sección.' }}
          </p>
        </div>

        <div class="flex gap-2 pt-4 border-t border-slate-900">
          <button
            @click="abrirModalEditar(cat)"
            class="btn-secondary flex-1 py-2 text-xs flex items-center justify-center gap-1.5"
          >
            <Icon name="edit" className="w-3.5 h-3.5 text-purple-400" />
            <span>Editar</span>
          </button>
          <button
            @click="eliminarCategoria(cat.id, cat.nombre)"
            class="flex-1 flex items-center justify-center gap-1.5 border border-rose-950 bg-rose-950/15 hover:bg-rose-900/25 text-rose-400 hover:text-rose-300 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-all"
          >
            <Icon name="trash" className="w-3.5 h-3.5" />
            <span>Quitar</span>
          </button>
        </div>
      </div>
    </div>

    <!-- MODAL DE CREACIÓN / EDICIÓN -->
    <div
      v-if="mostrarModal"
      class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm"
    >
      <div class="glass-panel w-full max-w-md p-8 border-slate-800 relative animate-fade-in-up">
        <button
          @click="mostrarModal = false"
          class="absolute top-4 right-4 text-slate-550 hover:text-slate-350 cursor-pointer p-1.5 hover:bg-slate-900 rounded-xl transition-all"
        >
          <Icon name="x" className="w-5 h-5" />
        </button>

        <h2 class="text-2xl font-bold mb-6 text-slate-100 font-display">
          {{ esEdicion ? 'Actualizar Categoría' : 'Nueva Categoría de Hardware' }}
        </h2>

        <form @submit.prevent="guardarCategoria" class="space-y-4">
          <!-- Campo Nombre -->
          <div class="space-y-1.5">
            <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Denominación de Categoría *</label>
            <input
              v-model="formNombre"
              type="text"
              placeholder="Ej: Tarjetas de Video, Memorias RAM"
              required
              class="input-field"
            />
          </div>

          <!-- Campo Descripción -->
          <div class="space-y-1.5">
            <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Descripción del Rubro</label>
            <textarea
              v-model="formDescripcion"
              placeholder="Detalles sobre qué tipo de hardware se ingresará en este sector..."
              rows="4"
              class="input-field resize-none"
            ></textarea>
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
              {{ esEdicion ? 'Actualizar' : 'Guardar' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
