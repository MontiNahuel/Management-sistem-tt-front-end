# TechLab E-commerce — Portal Frontend

Este es el repositorio de la aplicación cliente (Frontend) del sistema de comercio electrónico y control de existencias de **TechLab**. El proyecto ha sido diseñado como una aplicación web de página única (SPA) interactiva, responsiva y estética, estructurada para consumir los servicios de una API RESTful desarrollada en Spring Boot y MySQL.

Este desarrollo forma parte de la entrega final para el curso de **TalentoTech**.

---

## 🛠️ Tecnologías Utilizadas

- **Core**: [Vue 3](https://vuejs.org/) (Composition API utilizando `<script setup lang="ts">`)
- **Estilos**: [Tailwind CSS v4](https://tailwindcss.com/) (Compilación optimizada mediante `@tailwindcss/vite`)
- **Lenguaje**: [TypeScript](https://www.typescriptlang.org/)
- **Entorno de Compilación**: [Vite](https://vite.dev/)
- **Gestor de Dependencias**: [pnpm](https://pnpm.io/)

---

## ✨ Características Principales

### 1. Panel de Acceso con Malla Electrónica
- Pantalla de inicio de sesión y registro interactivo.
- Sistema de validación de campos locales.
- **Acceso Rápido Demo**: Incluye botones para iniciar sesión automáticamente con los perfiles preestablecidos de prueba (Cliente y Administrador) para agilizar las evaluaciones del jurado.

### 2. Catálogo de Hardware (Fichas de Silicio)
- Vista de productos estilo ranuras de computadora, con zoom interactivo en imágenes de componentes.
- Barra de búsqueda predictiva y filtrado rápido por categorías.
- **Líneas LED de Stock**: Indicador lumínico del estado de existencias en tiempo real (Rojo: Agotado, Amarillo: Stock bajo el mínimo de alerta, Verde: Stock saludable).
- ABM completo (Creación, Modificación y Eliminación) exclusivo para usuarios administradores.

### 3. Carrito de Compras de Alta Precisión
- Interfaz inspirada en una factura de despacho de hardware continua con códigos de barras decorativos y sumatorias detalladas de costos.
- Control seguro de cantidades para impedir solicitudes que excedan el stock disponible.

### 4. Seguimiento de Pedidos (Stepper Visual)
- Línea de tiempo interactiva (Pendiente ➔ Confirmado ➔ Enviado ➔ Entregado) con iconos de estado.
- **Edición en Caliente para Clientes**: Permite modificar la cantidad de artículos, remover productos o añadir nuevos ítems directamente en pedidos en estado `PENDIENTE` mediante llamadas a la API REST.
- **Controles de Despacho para Administradores**: Botones para avanzar el ciclo logístico del pedido o anularlo.

### 5. Consola Administrativa y Matriz de Calor
- Métricas dinámicas en tiempo real (Total de componentes, categorías y órdenes activas).
- **Firma de Diseño - Mapa Térmico**: Cuadrícula interactiva que representa cada producto como una celda de silicio coloreada según su nivel de stock. Al interactuar con ella, abre una ficha técnica lateral para realizar un **Reabastecimiento Rápido de Unidades**.

---

## 🚀 Instalación y Puesta en Marcha

Sigue estos pasos para ejecutar la aplicación de forma local:

### Requisitos Previos
- Node.js (versión 18 o superior recomendada).
- pnpm instalado globalmente (o usar `npm`/`yarn` en su defecto).
- **Backend en Spring Boot corriendo** localmente en el puerto `8080` (`http://localhost:8080`).

### Pasos de Despliegue
1. Instalar las dependencias del proyecto:
   ```bash
   pnpm install
   ```
2. Levantar el servidor local de desarrollo:
   ```bash
   pnpm dev
   ```
3. Abre tu navegador e ingresa a `http://localhost:5173`.

---

## 🔑 Credenciales de Prueba

En la pantalla de acceso encontrarás los botones de demo, pero también puedes ingresar manualmente las siguientes cuentas de prueba cargadas por defecto en la base de datos:

| Rol | Correo Electrónico | Contraseña | Capacidades |
|---|---|---|---|
| **Administrador** | `admin@techlab.com` | `admin123` | Control de stock, creación de productos y categorías, despacho de pedidos. |
| **Cliente** | `cliente@techlab.com` | `cliente123` | Navegación de catálogo, carrito, compra y edición de órdenes pendientes. |
