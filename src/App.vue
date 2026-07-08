<script setup lang="ts">
import { computed } from 'vue'
import { store } from './store'

// Importación de componentes principales
import Toast from './components/Toast.vue'
import Login from './components/Login.vue'
import Navbar from './components/Navbar.vue'

// Importación de Vistas Dinámicas
import Catalog from './components/Catalog.vue'
import Categories from './components/Categories.vue'
import Cart from './components/Cart.vue'
import Orders from './components/Orders.vue'
import AdminDashboard from './components/AdminDashboard.vue'

const usuario = computed(() => store.usuario)
const vistaActual = computed(() => store.vistaActual as 'catalog' | 'categories' | 'cart' | 'orders' | 'admin')
</script>

<template>
  <div class="min-h-screen text-slate-100 selection:bg-purple-500 selection:text-white">
    <!-- Componente Global de Alertas (Toast) -->
    <Toast />

    <!-- Flujo de Invitado / Autenticación -->
    <div v-if="!usuario" class="min-h-screen flex items-center justify-center">
      <Login />
    </div>

    <!-- Flujo de Usuario Autenticado -->
    <div v-else class="min-h-screen">
      <!-- Barra Lateral Fija de Navegación -->
      <Navbar />

      <!-- Contenedor Principal Ajustado al Ancho del Sidebar (w-64) -->
      <main class="pl-64 min-h-screen">
        <div class="max-w-7xl mx-auto p-8 lg:p-10 animate-fade-in-up">
          <!-- Renderizado Condicional de Vistas basado en el Store -->
          <Transition
            mode="out-in"
            enter-active-class="transition duration-200 ease-out"
            enter-from-class="transform translate-y-2 opacity-0"
            enter-to-class="transform translate-y-0 opacity-100"
            leave-active-class="transition duration-150 ease-in"
            leave-from-class="transform translate-y-0 opacity-100"
            leave-to-class="transform translate-y-2 opacity-0"
          >
            <component
              :is="{
                catalog: Catalog,
                categories: Categories,
                cart: Cart,
                orders: Orders,
                admin: AdminDashboard
              }[vistaActual]"
            />
          </Transition>
        </div>
      </main>
    </div>
  </div>
</template>
