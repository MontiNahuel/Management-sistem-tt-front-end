import { reactive, watch, computed } from 'vue'

export interface Usuario {
  id: number
  nombre: string
  email: string
  rol: 'ADMIN' | 'CLIENTE'
  token: string
}

export interface Producto {
  id: number
  nombre: string
  descripcion: string
  precio: number
  categoria: { id: number; nombre: string }
  imagenUrl: string
  stock: number
  stockMinimo: number
  stockBajo?: boolean
}

export interface ItemCarrito {
  producto: Producto
  cantidad: number
}

export interface ToastState {
  mensaje: string
  tipo: 'success' | 'error' | 'warning' | 'info'
  mostrar: boolean
}

// Inicializar el estado de sesión desde localStorage
const usuarioGuardado = localStorage.getItem('techlab_session')
let usuarioInicial: Usuario | null = null
if (usuarioGuardado) {
  try {
    usuarioInicial = JSON.parse(usuarioGuardado)
  } catch (e) {
    localStorage.removeItem('techlab_session')
  }
}

// Inicializar el estado de carrito desde localStorage
const carritoGuardado = localStorage.getItem('techlab_cart')
let carritoInicial: ItemCarrito[] = []
if (carritoGuardado) {
  try {
    carritoInicial = JSON.parse(carritoGuardado)
  } catch (e) {
    localStorage.removeItem('techlab_cart')
  }
}

export const store = reactive({
  usuario: usuarioInicial as Usuario | null,
  carrito: carritoInicial as ItemCarrito[],
  vistaActual: (usuarioInicial ? 'catalog' : 'login') as 'login' | 'catalog' | 'categories' | 'cart' | 'orders' | 'admin',
  toast: {
    mensaje: '',
    tipo: 'info',
    mostrar: false
  } as ToastState
})

// Observadores para guardar cambios en localStorage
watch(
  () => store.usuario,
  (nuevoUsuario) => {
    if (nuevoUsuario) {
      localStorage.setItem('techlab_session', JSON.stringify(nuevoUsuario))
    } else {
      localStorage.removeItem('techlab_session')
    }
  },
  { deep: true }
)

watch(
  () => store.carrito,
  (nuevoCarrito) => {
    localStorage.setItem('techlab_cart', JSON.stringify(nuevoCarrito))
  },
  { deep: true }
)

// Computados útiles para el carrito
export const totalCarrito = computed(() => {
  return store.carrito.reduce((acc, item) => acc + item.producto.precio * item.cantidad, 0)
})

export const cantidadItemsCarrito = computed(() => {
  return store.carrito.reduce((acc, item) => acc + item.cantidad, 0)
})

// Acciones globales
export function mostrarToast(mensaje: string, tipo: 'success' | 'error' | 'warning' | 'info' = 'info') {
  store.toast.mensaje = mensaje
  store.toast.tipo = tipo
  store.toast.mostrar = true
  
  // Auto ocultar después de 4 segundos
  setTimeout(() => {
    if (store.toast.mensaje === mensaje) {
      store.toast.mostrar = false
    }
  }, 4000)
}

export function iniciarSesion(usuario: Usuario) {
  store.usuario = usuario
  store.vistaActual = 'catalog'
  mostrarToast(`¡Bienvenido de nuevo, ${usuario.nombre}!`, 'success')
}

export function cerrarSesion() {
  store.usuario = null
  store.carrito = []
  store.vistaActual = 'login'
  mostrarToast('Sesión cerrada correctamente', 'info')
}

export function agregarAlCarrito(producto: Producto, cantidad = 1) {
  if (!store.usuario) {
    mostrarToast('Debes iniciar sesión para agregar productos', 'warning')
    store.vistaActual = 'login'
    return
  }

  const itemExistente = store.carrito.find(item => item.producto.id === producto.id)
  
  // Validar si el stock disponible permite agregar más
  const cantidadNueva = (itemExistente ? itemExistente.cantidad : 0) + cantidad
  if (cantidadNueva > producto.stock) {
    mostrarToast(`No hay suficiente stock. Disponible: ${producto.stock}`, 'error')
    return
  }

  if (itemExistente) {
    itemExistente.cantidad = cantidadNueva
  } else {
    store.carrito.push({ producto, cantidad })
  }
  
  mostrarToast(`"${producto.nombre}" agregado al carrito`, 'success')
}

export function actualizarCantidadCarrito(productoId: number, cantidad: number) {
  const item = store.carrito.find(item => item.producto.id === productoId)
  if (item) {
    if (cantidad <= 0) {
      eliminarDelCarrito(productoId)
      return
    }
    
    if (cantidad > item.producto.stock) {
      mostrarToast(`No hay suficiente stock. Disponible: ${item.producto.stock}`, 'error')
      return
    }
    
    item.cantidad = cantidad
  }
}

export function eliminarDelCarrito(productoId: number) {
  store.carrito = store.carrito.filter(item => item.producto.id !== productoId)
  mostrarToast('Producto eliminado del carrito', 'info')
}

export function vaciarCarrito() {
  store.carrito = []
}
