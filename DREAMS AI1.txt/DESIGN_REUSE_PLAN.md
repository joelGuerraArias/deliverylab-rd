# Design & Component Reuse Plan - DeliveryLab RD

## Análisis del Proyecto Anterior (Dreams AI)

### Sistema de Estilos
- **Framework**: Tailwind CSS v3.4.1
- **Configuración**: `tailwind.config.js` con colores personalizados
- **Fuentes**:
  - Satoshi (principal, desde Fontshare)
  - Source Code Pro (monospace, desde Google Fonts)
  - Inter (sans-serif, fallback)

### Paleta de Colores
- **brand-light**: `#f0f6f0` (texto principal, fondos claros)
- **brand-dark**: `#222323` (fondo principal)
- **brand-accent**: `#07e5a0` (acentos, highlights)
- **Fondo base**: `#222323` (oscuro)
- **Texto**: `#f0f6f0` (claro sobre oscuro)

### Componentes a Reutilizar

#### 1. **Layout Base**
- Fondo oscuro (`bg-brand-dark`)
- Texto claro (`text-brand-light`)
- Contenedores con bordes sutiles (`border-brand-light/20`, `border-brand-light/30`)
- Espaciado consistente (padding: p-4, p-6, p-8)

#### 2. **Cards/Containers**
- Fondo: `bg-brand-dark/80` o `bg-brand-dark/90`
- Borde: `border border-brand-light/20` o `border-brand-light/30`
- Bordes redondeados: `rounded-lg` o `rounded-xl`
- Sombra: `shadow-lg` o `shadow-xl`
- Padding interno: `p-4`, `p-6`, `p-8`

#### 3. **Botones**
- Estilo primario: `bg-brand-accent text-brand-dark font-semibold`
- Hover: `hover:bg-brand-accent/90`
- Estilo secundario: `border border-brand-light/30 text-brand-light hover:bg-brand-light/10`
- Padding: `px-4 py-2` o `px-6 py-3`
- Bordes redondeados: `rounded-md` o `rounded-lg`

#### 4. **Inputs/Forms**
- Fondo: `bg-brand-dark/50` o `bg-brand-dark/80`
- Borde: `border border-brand-light/20`
- Texto: `text-brand-light`
- Placeholder: `placeholder-brand-light/40` o `placeholder-brand-light/50`
- Focus: `focus:border-brand-light focus:ring-1 focus:ring-brand-light/50`

#### 5. **Tipografía**
- Títulos: `text-2xl`, `text-3xl`, `text-4xl`, `text-5xl` con `font-bold`
- Subtítulos: `text-xl`, `text-lg` con `font-semibold`
- Texto normal: `text-base` o `text-sm`
- Colores: `text-brand-light`, `text-brand-light/80`, `text-brand-light/60`

#### 6. **Navegación**
- Navbar con fondo oscuro
- Links con hover effects
- Tabs/Secciones con indicadores activos

#### 7. **Gráficos/Charts**
- Usar Recharts (ligero, React-native)
- Estilizar con colores de la paleta
- Fondo de gráficos: `bg-brand-dark/50`
- Líneas/barras: usar `brand-accent` y variaciones

### Archivos de Estilo a Mantener
- `tailwind.config.js` - Configuración de colores y tema
- `index.html` - Fuentes (Satoshi, Source Code Pro)
- Estilos globales en componentes (Tailwind utility classes)

### Patrones de Diseño
- **Espaciado**: Usar `gap-4`, `gap-6`, `gap-8` para grids/flex
- **Responsive**: `md:`, `lg:` breakpoints de Tailwind
- **Transiciones**: `transition`, `transition-colors`, `transition-all`
- **Efectos hover**: `hover:bg-brand-light/10`, `hover:border-brand-light`
- **Scrollbars personalizados**: Estilos en CSS global

### Consistencia Visual
- Todos los componentes deben usar la misma paleta de colores
- Mismos espaciados y bordes redondeados
- Misma tipografía y tamaños de fuente
- Mismos efectos hover y transiciones
- Layout responsive con los mismos breakpoints

## Implementación en DeliveryLab RD

### Páginas a Crear
1. **Haz tu pedido** - Formulario de pedido con breakdown
2. **Simulador de mercado** - Sliders, parámetros, gráficos
3. **Guerra de precios** - Estrategias, simulación 52 semanas
4. **Regulación** - Escenarios de política, comparaciones
5. **Descargas** - Links a CSV y PNG generados

### Componentes Nuevos (con estética reutilizada)
- `OrderForm` - Formulario de pedido
- `SimulatorPanel` - Panel de simulación con sliders
- `PriceWarDashboard` - Dashboard de guerra de precios
- `PolicyScenario` - Componente de escenarios de política
- `DownloadSection` - Sección de descargas
- `ChartCard` - Card contenedor para gráficos
- `KPICard` - Card para métricas/KPIs
- `DataTable` - Tabla de datos estilizada

### Integración Backend
- Usar `axios` (ya en dependencias) para llamadas API
- Endpoints FastAPI en `http://localhost:8000` (desarrollo)
- Manejo de errores con estilos consistentes
- Loading states con spinners/animaciones

### Gráficos
- Instalar `recharts` si no está presente
- Estilizar gráficos con colores de la paleta
- Fondo oscuro, líneas/barras con `brand-accent`
- Tooltips y leyendas con estilos consistentes
