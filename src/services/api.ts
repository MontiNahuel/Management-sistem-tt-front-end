import { store, mostrarToast } from '../store'

const BASE_URL = 'http://localhost:8080/api'

// Helper para hacer peticiones HTTP
async function request(path: string, options: RequestInit = {}) {
  const headers = new Headers(options.headers || {})
  
  // Agregar Token JWT si está disponible
  if (store.usuario && store.usuario.token) {
    headers.set('Authorization', `Bearer ${store.usuario.token}`)
  }
  
  // Establecer Content-Type por defecto a JSON si hay cuerpo
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers
  })

  // Si no hay contenido (por ejemplo, en DELETE o PUT de estados que devuelven 204 o vacíos)
  if (response.status === 204) {
    return null
  }

  const isJson = response.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await response.json() : null

  if (!response.ok) {
    // Si la API devolvió un JSON con error
    const errorMsg = data && data.message ? data.message : `Error en la petición: ${response.statusText}`
    
    // Si es un error 401 y el usuario está logueado, forzar logout
    if (response.status === 401 && store.usuario) {
      mostrarToast('Sesión expirada. Por favor, inicia sesión de nuevo.', 'error')
      store.usuario = null
      store.vistaActual = 'login'
    }

    throw new Error(errorMsg)
  }

  return data
}

export const authAPI = {
  login: async (email: string, password: string) => {
    return request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    })
  },
  register: async (nombre: string, email: string, password: string, rol: 'ADMIN' | 'CLIENTE') => {
    return request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ nombre, email, password, rol })
    })
  }
}

export const categoriasAPI = {
  getAll: async () => {
    return request('/categorias')
  },
  getById: async (id: number) => {
    return request(`/categorias/${id}`)
  },
  create: async (categoria: { nombre: string; descripcion: string }) => {
    return request('/categorias', {
      method: 'POST',
      body: JSON.stringify(categoria)
    })
  },
  update: async (id: number, categoria: { nombre: string; descripcion: string }) => {
    return request(`/categorias/${id}`, {
      method: 'PUT',
      body: JSON.stringify(categoria)
    })
  },
  delete: async (id: number) => {
    return request(`/categorias/${id}`, {
      method: 'DELETE'
    })
  }
}

export const productosAPI = {
  getAll: async () => {
    return request('/productos')
  },
  getById: async (id: number) => {
    return request(`/productos/${id}`)
  },
  buscar: async (nombre: string) => {
    return request(`/productos/buscar?nombre=${encodeURIComponent(nombre)}`)
  },
  filtrarPorCategoria: async (categoriaId: number) => {
    return request(`/productos/categoria/${categoriaId}`)
  },
  alertasStock: async () => {
    return request('/productos/alertas-stock')
  },
  create: async (producto: {
    nombre: string
    descripcion: string
    precio: number
    categoriaId: number
    imagenUrl: string
    stock: number
    stockMinimo: number
  }) => {
    return request('/productos', {
      method: 'POST',
      body: JSON.stringify(producto)
    })
  },
  update: async (id: number, producto: Partial<{
    nombre: string
    descripcion: string
    precio: number
    categoriaId: number
    imagenUrl: string
    stock: number
    stockMinimo: number
  }>) => {
    return request(`/productos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(producto)
    })
  },
  delete: async (id: number) => {
    return request(`/productos/${id}`, {
      method: 'DELETE'
    })
  }
}

export const pedidosAPI = {
  create: async (lineas: Array<{ productoId: number; cantidad: number }>) => {
    return request('/pedidos', {
      method: 'POST',
      body: JSON.stringify({ lineas })
    })
  },
  getAll: async (estado?: string) => {
    const url = estado && estado !== 'TODOS' ? `/pedidos?estado=${estado}` : '/pedidos'
    return request(url)
  },
  getById: async (id: number) => {
    return request(`/pedidos/${id}`)
  },
  updateEstado: async (id: number, estado: 'PENDIENTE' | 'CONFIRMADO' | 'ENVIADO' | 'ENTREGADO' | 'CANCELADO') => {
    return request(`/pedidos/${id}/estado`, {
      method: 'PUT',
      body: JSON.stringify({ estado })
    })
  },
  // Operaciones específicas sobre líneas de un pedido pendiente
  agregarLinea: async (pedidoId: number, productoId: number, cantidad: number) => {
    return request(`/pedidos/${pedidoId}/lineas`, {
      method: 'POST',
      body: JSON.stringify({ productoId, cantidad })
    })
  },
  actualizarLinea: async (pedidoId: number, lineaId: number, cantidad: number) => {
    return request(`/pedidos/${pedidoId}/lineas/${lineaId}`, {
      method: 'PUT',
      body: JSON.stringify({ cantidad })
    })
  },
  eliminarLinea: async (pedidoId: number, lineaId: number) => {
    return request(`/pedidos/${pedidoId}/lineas/${lineaId}`, {
      method: 'DELETE'
    })
  }
}
