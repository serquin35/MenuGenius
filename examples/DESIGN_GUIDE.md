# MenuGenius - Guía de Diseño UI/UX

## 🎨 Concepto Visual

**Tema**: Rústico Histórico Madrileño  
**Inspiración**: Interior de "La Corrala Escondida" - maderas antiguas, ambiente histórico de Alcalá de Henares  
**Objetivo**: Crear una experiencia digital que refleje la calidez y autenticidad del restaurante

---

## 📐 Referencia Estructural

![Referencia de diseño](capture.png)

**Elementos clave de la referencia:**
- Layout limpio con navegación lateral
- Cards con sombras suaves
- Espaciado generoso
- Tipografía clara y legible
- Iconografía simple

---

## 🎨 Paleta de Colores

### Colores Principales (Tonos Madera)

```css
/* Maderas Oscuras - Headers, Navegación */
--wood-darkest: #2C1810  /* Ébano */
--wood-dark: #3E2723     /* Caoba */
--wood-medium: #5D4037   /* Nogal */

/* Maderas Claras - Contenido, Cards */
--wood-light: #8D6E63    /* Roble */
--wood-pale: #BCAAA4     /* Pino */
--wood-lightest: #D7CCC8 /* Abedul */
```

### Acentos Cálidos

```css
--accent-amber: #D4A574      /* Ámbar dorado - CTAs */
--accent-terracotta: #C17767 /* Terracota - Alertas */
--accent-cream: #F5E6D3      /* Crema - Fondos suaves */
--accent-copper: #B87333     /* Cobre - Metálicos */
--accent-olive: #7CB342      /* Verde oliva - Success */
```

### Fondos

```css
--bg-primary: #FFF8F0    /* Papel antiguo */
--bg-secondary: #F5E6D3  /* Pergamino */
--bg-dark: #3E2723       /* Madera oscura */
```

---

## 🖋️ Tipografía

### Fuentes Recomendadas

**Títulos y Headers:**
```css
font-family: 'Playfair Display', Georgia, serif;
/* Estilo clásico, elegante, histórico */
```

**Cuerpo de texto:**
```css
font-family: 'Inter', 'Helvetica Neue', sans-serif;
/* Moderna, legible, profesional */
```

**Código y datos:**
```css
font-family: 'Courier New', monospace;
```

### Escala Tipográfica

| Uso | Tamaño | Peso |
|-----|--------|------|
| H1 - Títulos principales | 36px (2.25rem) | Bold 700 |
| H2 - Secciones | 30px (1.875rem) | Semibold 600 |
| H3 - Subsecciones | 24px (1.5rem) | Semibold 600 |
| H4 - Cards | 20px (1.25rem) | Medium 500 |
| Body - Texto normal | 16px (1rem) | Regular 400 |
| Small - Metadatos | 14px (0.875rem) | Regular 400 |
| Tiny - Labels | 12px (0.75rem) | Medium 500 |

---

## 🧩 Componentes UI

### 1. Cards de Menú

```tsx
<Card className="card-wood">
  <CardHeader className="bg-wood-dark text-on-dark">
    <h3>Menú del 4 de Febrero 2026</h3>
    <Badge className="badge-pending">Pendiente</Badge>
  </CardHeader>
  
  <CardContent className="bg-primary">
    {/* Contenido del menú */}
  </CardContent>
  
  <CardFooter>
    <Button className="btn-primary">Aprobar</Button>
    <Button className="btn-secondary">Rechazar</Button>
  </CardFooter>
</Card>
```

**Características:**
- Bordes redondeados suaves (12px)
- Sombra media para profundidad
- Gradiente sutil de fondo
- Header oscuro con texto claro

### 2. Badges de Estado

| Estado | Color | Icono |
|--------|-------|-------|
| Pendiente | Ámbar (#D4A574) | ⏱️ Clock |
| Aprobado | Verde Oliva (#7CB342) | ✓ Check |
| Publicado | Verde Oscuro (#558B2F) | ✓ Check Circle |
| Rechazado | Terracota (#C17767) | ✗ X Circle |

### 3. Botones

**Primario (CTA):**
- Gradiente ámbar a cobre
- Sombra al hover
- Elevación sutil

**Secundario:**
- Borde madera oscura
- Fondo transparente
- Relleno al hover

**Destructivo (Rechazar):**
- Fondo terracota
- Sin gradiente
- Sombra roja al hover

### 4. Navegación Lateral

```
┌─────────────────┐
│  🏠 Dashboard   │
│  📋 Menús       │ ← Activo
│  🥘 Inventario  │
│  📊 Analytics   │
│  ⚙️ Ajustes     │
└─────────────────┘
```

**Estilo:**
- Fondo madera oscura (#3E2723)
- Texto crema (#F5E6D3)
- Item activo con borde ámbar izquierdo
- Iconos lucide-react

---

## 📱 Responsive Design

### Breakpoints

```css
/* Mobile */
@media (max-width: 640px) { }

/* Tablet */
@media (min-width: 641px) and (max-width: 1024px) { }

/* Desktop */
@media (min-width: 1025px) { }
```

### Adaptaciones Móviles

- Navegación lateral → Bottom navigation
- Cards en columna única
- Botones full-width
- Tipografía reducida 10%

---

## 🎭 Animaciones y Transiciones

### Principios

1. **Sutileza** - Movimientos suaves, no bruscos
2. **Propósito** - Cada animación debe comunicar algo
3. **Performance** - Usar transform y opacity

### Transiciones Estándar

```css
/* Rápida - Hover de botones */
transition: all 150ms ease-in-out;

/* Base - Cambios de estado */
transition: all 250ms ease-in-out;

/* Lenta - Modales, overlays */
transition: all 350ms ease-in-out;
```

### Efectos Específicos

**Hover en Cards:**
```css
.card-wood:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
}
```

**Aparición de Modales:**
```css
@keyframes fadeIn {
  from { opacity: 0; transform: scale(0.95); }
  to { opacity: 1; transform: scale(1); }
}
```

---

## 🖼️ Iconografía

**Librería**: Lucide React  
**Estilo**: Outline (contorno)  
**Tamaño estándar**: 20px  
**Color**: Heredar del texto padre

### Iconos Principales

| Sección | Icono | Nombre Lucide |
|---------|-------|---------------|
| Dashboard | 🏠 | `Home` |
| Menús | 📋 | `ClipboardList` |
| Inventario | 🥘 | `Utensils` |
| Analytics | 📊 | `BarChart3` |
| Aprobación | ✓ | `CheckCircle2` |
| Rechazo | ✗ | `XCircle` |
| Pendiente | ⏱️ | `Clock` |
| PDF | 📄 | `FileText` |
| Descargar | ⬇️ | `Download` |

---

## 📐 Espaciado y Layout

### Sistema de Espaciado (8px base)

```css
--spacing-xs: 4px   /* 0.25rem */
--spacing-sm: 8px   /* 0.5rem */
--spacing-md: 16px  /* 1rem */
--spacing-lg: 24px  /* 1.5rem */
--spacing-xl: 32px  /* 2rem */
--spacing-2xl: 48px /* 3rem */
```

### Grid Layout

**Dashboard Principal:**
```
┌─────────────────────────────────────┐
│ Header (80px)                       │
├──────┬──────────────────────────────┤
│ Nav  │ Content Area                 │
│ 240px│                              │
│      │  ┌────────┐ ┌────────┐      │
│      │  │ Card 1 │ │ Card 2 │      │
│      │  └────────┘ └────────┘      │
└──────┴──────────────────────────────┘
```

---

## 🎨 Ejemplos de Aplicación

### Vista de Menú Pendiente

```tsx
<div className="bg-primary min-h-screen">
  <header className="header-wood px-6 py-4">
    <h1 className="text-3xl font-serif text-on-dark">
      La Corrala Escondida
    </h1>
  </header>
  
  <main className="flex">
    <aside className="w-60 bg-wood-dark">
      {/* Navegación */}
    </aside>
    
    <section className="flex-1 p-8">
      <div className="card-wood max-w-3xl">
        <div className="bg-wood-dark text-on-dark p-6 rounded-t-lg">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-serif">
              Menú del Martes, 4 de Febrero
            </h2>
            <span className="badge-pending">
              ⏱️ Pendiente de Aprobación
            </span>
          </div>
        </div>
        
        <div className="p-6 space-y-6">
          {/* Secciones del menú */}
        </div>
        
        <div className="p-6 border-t border-wood-pale flex gap-4">
          <button className="btn-primary flex-1">
            ✓ Aprobar y Publicar
          </button>
          <button className="btn-secondary flex-1">
            ✗ Rechazar
          </button>
        </div>
      </div>
    </section>
  </main>
</div>
```

---

## ♿ Accesibilidad

### Contraste de Colores

- **Texto sobre fondo claro**: Ratio mínimo 4.5:1 ✓
- **Texto sobre fondo oscuro**: Usar `--text-on-dark` (#FFF8F0) ✓
- **Botones**: Contraste mínimo 3:1 ✓

### Navegación por Teclado

- Todos los botones accesibles con Tab
- Focus visible con outline ámbar
- Escape cierra modales
- Enter/Space activa botones

### Screen Readers

- Usar etiquetas ARIA apropiadas
- `alt` text en todas las imágenes
- Roles semánticos (`<nav>`, `<main>`, `<article>`)

---

## 📦 Implementación en Tailwind

Agregar al `tailwind.config.js`:

```js
module.exports = {
  theme: {
    extend: {
      colors: {
        wood: {
          darkest: '#2C1810',
          dark: '#3E2723',
          medium: '#5D4037',
          light: '#8D6E63',
          pale: '#BCAAA4',
          lightest: '#D7CCC8',
        },
        accent: {
          amber: '#D4A574',
          terracotta: '#C17767',
          cream: '#F5E6D3',
          copper: '#B87333',
          olive: '#7CB342',
        }
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'Helvetica Neue', 'sans-serif'],
      },
      boxShadow: {
        'wood-sm': '0 1px 2px rgba(62, 39, 35, 0.1)',
        'wood-md': '0 4px 6px rgba(62, 39, 35, 0.15)',
        'wood-lg': '0 10px 15px rgba(62, 39, 35, 0.2)',
      }
    }
  }
}
```

---

## 🚀 Próximos Pasos

1. Instalar fuentes Google Fonts (Playfair Display + Inter)
2. Configurar Tailwind con paleta personalizada
3. Crear componentes base en Storybook (opcional)
4. Implementar tema oscuro (opcional futuro)
5. Testing de accesibilidad con Lighthouse

---

**Diseñado para**: La Corrala Escondida, Alcalá de Henares  
**Estilo**: Rústico Histórico Madrileño  
**Paleta**: Tonos Madera y Acentos Cálidos
