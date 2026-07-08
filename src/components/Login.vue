<script setup lang="ts">
import { ref } from 'vue'
import { authAPI } from '../services/api'
import { iniciarSesion, mostrarToast } from '../store'
import Icon from './Icon.vue'

const esLogin = ref(true)
const cargando = ref(false)

// Campos del formulario
const nombre = ref('')
const email = ref('')
const password = ref('')
const rol = ref<'CLIENTE' | 'ADMIN'>('CLIENTE')

// Manejador de Login / Registro
async function onSubmit() {
  if (!email.value || !password.value) {
    mostrarToast('Por favor, completa los campos requeridos', 'warning')
    return
  }

  if (!esLogin.value && !nombre.value) {
    mostrarToast('Por favor, ingresa tu nombre', 'warning')
    return
  }

  cargando.value = true
  try {
    if (esLogin.value) {
      // Iniciar Sesión
      const res = await authAPI.login(email.value, password.value)
      iniciarSesion({
        id: res.id,
        nombre: res.nombre,
        email: res.email,
        rol: res.rol,
        token: res.token
      })
    } else {
      // Registrarse
      const res = await authAPI.register(nombre.value, email.value, password.value, rol.value)
      mostrarToast('Registro exitoso. ¡Iniciando sesión!', 'success')
      iniciarSesion({
        id: res.id,
        nombre: res.nombre,
        email: res.email,
        rol: res.rol,
        token: res.token
      })
    }
  } catch (error: any) {
    mostrarToast(error.message || 'Error al procesar la solicitud', 'error')
  } finally {
    cargando.value = false
  }
}

// Accesos rápidos de prueba
async function loginRapido(usuarioTipo: 'cliente' | 'admin') {
  cargando.value = true
  const credenciales = {
    cliente: { email: 'cliente@techlab.com', pass: 'cliente123' },
    admin: { email: 'admin@techlab.com', pass: 'admin123' }
  }[usuarioTipo]

  try {
    const res = await authAPI.login(credenciales.email, credenciales.pass)
    iniciarSesion({
      id: res.id,
      nombre: res.nombre,
      email: res.email,
      rol: res.rol,
      token: res.token
    })
  } catch (error: any) {
    mostrarToast(`Error en acceso rápido: ${error.message}. ¿Está corriendo el backend en 8080?`, 'error')
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <div class="flex flex-col items-center justify-center min-h-screen px-4 w-full relative overflow-hidden">
    <!-- Fondos de brillo ambiental adicionales -->
    <div class="absolute w-[500px] h-[500px] bg-purple-600/5 rounded-full blur-[120px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>

    <!-- Encabezado Logo -->
    <div class="text-center mb-8 animate-fade-in-up">
      <div class="inline-flex items-center justify-center p-4 bg-gradient-to-tr from-purple-600 to-indigo-600 rounded-2xl shadow-xl shadow-purple-500/25 mb-4 border border-purple-400/20">
        <Icon name="box" className="w-9 h-9 text-white" />
      </div>
      <h1 class="text-5xl font-black tracking-tight font-display bg-gradient-to-r from-purple-400 via-indigo-200 to-emerald-400 bg-clip-text text-transparent m-0">
        TECHLAB
      </h1>
      <p class="text-slate-500 mt-2 font-semibold tracking-wider text-xs uppercase">Hardware Inventory Management</p>
    </div>

    <!-- Panel de Autenticación -->
    <div class="glass-panel w-full max-w-md p-8 border-slate-800/80 shadow-2xl shadow-purple-950/10 animate-fade-in-up relative overflow-hidden">
      <!-- Malla decorativa de circuito técnica -->
      <div class="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-15 pointer-events-none"></div>

      <h2 class="text-2xl font-bold text-slate-100 text-center mb-6 font-display">
        {{ esLogin ? 'Acceso al Sistema' : 'Registro de Cuenta' }}
      </h2>

      <form @submit.prevent="onSubmit" class="space-y-4 relative z-10">
        <!-- Campo Nombre (Solo Registro) -->
        <div v-if="!esLogin" class="space-y-1.5">
          <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Nombre Completo</label>
          <div class="relative">
            <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
              <Icon name="user" className="w-4.5 h-4.5" />
            </span>
            <input
              v-model="nombre"
              type="text"
              placeholder="Juan Pérez"
              required
              class="input-field pl-11"
            />
          </div>
        </div>

        <!-- Campo Email -->
        <div class="space-y-1.5">
          <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Correo Electrónico</label>
          <div class="relative">
            <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
              <Icon name="info" className="w-4.5 h-4.5" />
            </span>
            <input
              v-model="email"
              type="email"
              placeholder="nombre@correo.com"
              required
              class="input-field pl-11"
            />
          </div>
        </div>

        <!-- Campo Password -->
        <div class="space-y-1.5">
          <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Contraseña</label>
          <div class="relative">
            <span class="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-500">
              <Icon name="logout" className="w-4.5 h-4.5 rotate-180" />
            </span>
            <input
              v-model="password"
              type="password"
              placeholder="••••••••"
              required
              class="input-field pl-11"
            />
          </div>
        </div>

        <!-- Selector de Rol (Solo Registro) -->
        <div v-if="!esLogin" class="space-y-2">
          <label class="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">Tipo de Usuario</label>
          <div class="grid grid-cols-2 gap-3">
            <label
              class="flex items-center justify-center gap-2 p-3 rounded-xl border border-slate-800 bg-slate-950/40 cursor-pointer transition-all text-xs font-bold"
              :class="rol === 'CLIENTE'
                ? 'border-purple-500/50 bg-purple-500/5 text-purple-300 shadow-inner'
                : 'text-slate-500 hover:text-slate-400 hover:border-slate-800'"
            >
              <input type="radio" value="CLIENTE" v-model="rol" class="hidden" />
              <span>CLIENTE</span>
            </label>
            <label
              class="flex items-center justify-center gap-2 p-3 rounded-xl border border-slate-800 bg-slate-950/40 cursor-pointer transition-all text-xs font-bold"
              :class="rol === 'ADMIN'
                ? 'border-purple-500/50 bg-purple-500/5 text-purple-300 shadow-inner'
                : 'text-slate-500 hover:text-slate-400 hover:border-slate-800'"
            >
              <input type="radio" value="ADMIN" v-model="rol" class="hidden" />
              <span>ADMINISTRADOR</span>
            </label>
          </div>
        </div>

        <!-- Botón Enviar -->
        <button
          type="submit"
          :disabled="cargando"
          class="btn-primary w-full py-3.5 mt-4 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          <span v-if="cargando" class="animate-spin rounded-full h-4 w-4 border-2 border-slate-300 border-t-transparent"></span>
          <span v-else>{{ esLogin ? 'Conectarse' : 'Registrarse' }}</span>
        </button>
      </form>

      <!-- Toggle entre Login y Registro -->
      <div class="mt-6 text-center relative z-10">
        <button
          @click="esLogin = !esLogin"
          class="text-xs text-slate-400 hover:text-purple-400 font-bold uppercase tracking-wider transition-colors cursor-pointer"
        >
          {{ esLogin ? 'Crear Nueva Cuenta' : 'Volver a Iniciar Sesión' }}
        </button>
      </div>

      <!-- Separador y Accesos Rápidos de Prueba -->
      <div class="mt-8 pt-6 border-t border-slate-800/80 relative z-10">
        <p class="text-[9px] text-center text-slate-600 uppercase tracking-widest font-black mb-4">
          Accesos rápidos de prueba (Demo)
        </p>
        <div class="grid grid-cols-2 gap-3">
          <button
            @click="loginRapido('cliente')"
            :disabled="cargando"
            class="flex items-center justify-center gap-2 py-2.5 px-3 bg-slate-950/40 hover:bg-slate-900/60 text-slate-300 border border-slate-800/80 hover:border-emerald-500/30 hover:text-emerald-400 rounded-xl transition-all text-[11px] font-bold cursor-pointer disabled:opacity-50"
          >
            <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-md shadow-emerald-500 animate-pulse"></span>
            Cliente Demo
          </button>
          <button
            @click="loginRapido('admin')"
            :disabled="cargando"
            class="flex items-center justify-center gap-2 py-2.5 px-3 bg-slate-950/40 hover:bg-slate-900/60 text-slate-300 border border-slate-800/80 hover:border-purple-500/30 hover:text-purple-400 rounded-xl transition-all text-[11px] font-bold cursor-pointer disabled:opacity-50"
          >
            <span class="w-1.5 h-1.5 rounded-full bg-purple-500 shadow-md shadow-purple-500 animate-pulse"></span>
            Admin Demo
          </button>
        </div>
      </div>
    </div>
  </div>
</template>
