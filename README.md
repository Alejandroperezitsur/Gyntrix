# 🏋️ Gyntrix

Aplicación white-label para gimnasios con gestión de clientes, rutinas, entrenamientos y análisis de progreso. 100% offline-first.

![Gyntrix](https://u4nw6czw6usyg.ok.kimi.link)

## ✨ Características

### 🎨 White-Label (Personalizable)
- Nombre del gimnasio personalizable
- Logo configurable (upload en base64)
- Colores primario y secundario dinámicos
- Tema aplicado en toda la aplicación

### 👥 Gestión de Clientes
- Crear clientes con nombre, edad y peso
- Lista de clientes con búsqueda
- Vista detallada con estadísticas
- Eliminar clientes (con cascada de datos)

### 🏋️ Rutinas
- Crear rutinas por día de la semana
- Agregar múltiples ejercicios por rutina
- Series y repeticiones objetivo configurables
- Lista de ejercicios predefinidos

### 📝 Registro de Entrenamientos
- Iniciar sesión de entrenamiento rápido
- Registrar peso, reps y series realizadas
- Cronómetro de sesión integrado
- Interfaz optimizada para uso en gimnasio

### 📊 Motor de Progreso
- Detección automática de progreso (↑ peso/reps)
- Detección de estancamiento (3 sesiones sin mejora)
- Indicadores visuales: 🟢 Progreso | 🟡 Estable | 🔴 Estancado

### 📈 Analytics
- Total de entrenamientos por cliente
- Ejercicio más fuerte (máximo peso)
- Ejercicios estancados
- Tasa de progreso (entrenamientos/semana)
- Evolución de peso corporal
- Resumen global del gimnasio

### 💾 Backup/Restore
- Exportar datos a JSON
- Importar datos desde JSON
- Reset completo de datos

## 🛠️ Stack Tecnológico

- **React 18** + **TypeScript**
- **Vite** (build tool)
- **Zustand** (estado global)
- **Dexie.js** (IndexedDB wrapper)
- **Tailwind CSS** + **shadcn/ui**
- **Lucide React** (iconos)

## 📁 Arquitectura

```
src/
├── app/              # Configuración de la app
├── components/       # Componentes UI reutilizables
│   ├── Header.tsx
│   ├── Layout.tsx
│   ├── BottomNav.tsx
│   ├── EmptyState.tsx
│   ├── ErrorMessage.tsx
│   ├── LoadingScreen.tsx
│   ├── Notification.tsx
│   ├── ConfirmDialog.tsx
│   └── ProgressIndicator.tsx
├── features/         # Features principales
│   ├── branding/     # White-label (setup, settings)
│   ├── clients/      # Gestión de clientes
│   ├── workouts/     # Rutinas y entrenamientos
│   └── analytics/    # Análisis y estadísticas
├── store/            # Zustand store
├── db/               # Dexie.js / IndexedDB
├── hooks/            # Custom React hooks
├── utils/            # Utilidades y validaciones
└── types/            # TypeScript types
```

## 🚀 Instalación y Uso

### Requisitos
- Node.js 18+
- npm o yarn

### Instalación

```bash
# Clonar o descargar el proyecto
cd gyntrix

# Instalar dependencias
npm install

# Iniciar en modo desarrollo
npm run dev

# Build para producción
npm run build
```

### Uso

1. **Configuración inicial**: Al abrir la app por primera vez, configura el nombre del gimnasio, logo y colores.

2. **Agregar clientes**: Ve a la sección "Clientes" y agrega tu primer cliente.

3. **Crear rutinas**: Dentro de un cliente, crea rutinas con los ejercicios correspondientes.

4. **Registrar entrenamientos**: Inicia una sesión de entrenamiento y registra el peso y repeticiones.

5. **Ver progreso**: Revisa las analytics para ver el progreso de cada cliente.

## 🔧 Configuración White-Label

La app permite personalizar completamente la apariencia:

- **Nombre**: Aparece en el header y título
- **Logo**: Se muestra en el header (recomendado: cuadrado, fondo transparente)
- **Color primario**: Botones principales, acentos, indicadores
- **Color secundario**: Gradientes, estados de éxito

Los cambios se aplican inmediatamente en toda la interfaz.

## 💾 Persistencia de Datos

Todos los datos se almacenan localmente usando **IndexedDB** a través de Dexie.js:

- ✅ 100% offline - no requiere internet
- ✅ Persistencia entre sesiones
- ✅ Búsqueda y filtrado rápido
- ✅ Export/Import para backup

### Estructura de la base de datos:

```typescript
// gymConfig: id, name, logo, primaryColor, secondaryColor
// clients: id, name, age, initialWeight, currentWeight
// routines: id, clientId, day, name, exercises[]
// workouts: id, clientId, routineId, date, exercises[]
```

## 🧪 Validaciones y Hardening

- ✅ Prevención de pesos negativos
- ✅ Validación de repeticiones (1-100)
- ✅ Validación de series (1-20)
- ✅ Validación de edad (10-120 años)
- ✅ Validación de peso corporal (20-500 kg)
- ✅ Prevención de duplicados en nombres
- ✅ Manejo de datos corruptos
- ✅ Confirmaciones para acciones destructivas

## 📱 UX Mobile-First

- Diseño responsive (mobile-first)
- Botones grandes para fácil uso en gimnasio
- Feedback inmediato (notificaciones toast)
- Estados vacíos con mensajes humanos
- Navegación inferior en móvil
- Inputs optimizados para táctil

## 🔒 Seguridad

- Datos almacenados localmente (sin servidor)
- Sin dependencias externas
- Sin tracking ni analytics
- Código abierto y auditable

## 📄 Licencia

MIT License - Libre para uso personal y comercial.

---

**© APV Labs - Propiedad intelectual de APV Labs**

Desarrollado con ❤️ para entrenadores y gimnasios.
