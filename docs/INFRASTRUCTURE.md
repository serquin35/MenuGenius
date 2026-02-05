# MenuGenius - Configuración de Infraestructura Existente

## 🏗️ Infraestructura Actual

### Contabo VPS (Dokploy)
- **Acceso SSH**: Via PuTTY
- **Panel Dokploy**: https://dokploy.cheosdesign.info
- **Servicios desplegados**:
  - n8n (production)
  - PostgreSQL (shared-postgres)
  - Qdrant (base de datos vectorial)
  - Adminer (gestor PostgreSQL)

### Supabase (Capa Gratuita)
- **Proyecto**: Antigravity_Project
- **URL**: https://supabase.com/dashboard/project/[project-id]
- **Uso**: Autenticación y almacenamiento de PDFs

---

## 📋 Datos de Conexión Necesarios

### 1. PostgreSQL (Contabo - shared-postgres)

**Para conectar desde n8n y el dashboard:**

```env
# PostgreSQL en Contabo
POSTGRES_HOST=<IP_CONTABO o localhost si es interno>
POSTGRES_PORT=5432
POSTGRES_DB=menugenius
POSTGRES_USER=<usuario_postgres>
POSTGRES_PASSWORD=<password_postgres>

# URL de conexión completa
DATABASE_URL=postgresql://<usuario>:<password>@<host>:5432/menugenius
```

**Acceso via Adminer:**
- URL: https://db.cheosdesign.info
- Sistema: PostgreSQL
- Servidor: shared-postgres (nombre del servicio en Dokploy)
- Usuario: [necesito este dato]
- Contraseña: [necesito este dato]
- Base de datos: menugenius (crear nueva)

**Pasos para configurar:**
1. Acceder a Adminer (https://db.cheosdesign.info)
2. Crear nueva base de datos "menugenius"
3. Ejecutar el script `database/schema.sql`
4. Verificar que se crearon las 8 tablas + extensión pgvector

---

### 2. Qdrant (Base de Datos Vectorial)

**Para el sistema RAG:**

```env
# Qdrant en Contabo
QDRANT_URL=https://qdrant.cheosdesign.info
QDRANT_API_KEY=<api_key si está configurada>
QDRANT_COLLECTION=menugenius_knowledge
```

**Acceso via Dashboard:**
- URL: https://qdrant.cheosdesign.info/dashboard#/collections
- Crear colección: "menugenius_knowledge"
- Vector size: 1536 (OpenAI ada-002)
- Distance: Cosine

**Ventajas de usar Qdrant vs pgvector:**
- ✅ Ya está desplegado en tu infraestructura
- ✅ Optimizado específicamente para búsqueda vectorial
- ✅ Dashboard visual para gestión
- ✅ Mejor performance para grandes volúmenes

**Cambios necesarios:**
- Modificar workflow de RAG para usar Qdrant HTTP API en lugar de PostgreSQL
- Mantener PostgreSQL solo para datos relacionales (menús, ingredientes, etc.)

---

### 3. n8n (Contabo - Dokploy)

**Para desplegar workflows:**

```env
# n8n en Contabo
N8N_URL=https://n8n.cheosdesign.info
N8N_API_KEY=<api_key de n8n>
```

**Acceso:**
- URL: https://n8n.cheosdesign.info
- Usuario: [necesito este dato]
- Contraseña: [necesito este dato]

**Pasos para configurar:**
1. Acceder a n8n
2. Ir a Settings > Credentials
3. Configurar credenciales:
   - PostgreSQL (shared-postgres)
   - OpenAI API
   - Qdrant HTTP API
4. Importar workflows desde `n8n/workflows/`
5. Activar workflows

---

### 4. Supabase (Autenticación + Storage)

**Para el dashboard Next.js:**

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://[project-id].supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon_key>
SUPABASE_SERVICE_ROLE_KEY=<service_role_key>
```

**Obtener credenciales:**
1. Ir a Supabase Dashboard
2. Settings > API
3. Copiar:
   - Project URL
   - anon/public key
   - service_role key (secret)

**Uso en MenuGenius:**
- ✅ Autenticación de usuarios del dashboard (Supabase Auth)
- ✅ Almacenamiento de PDFs generados (Supabase Storage)
- ❌ NO usar para base de datos principal (usar PostgreSQL en Contabo)

---

### 5. OpenAI API

```env
OPENAI_API_KEY=sk-proj-...
```

**Necesario para:**
- Generación de embeddings (text-embedding-ada-002)
- Generación de menús (GPT-4o)

---

## 🔄 Arquitectura Adaptada

### Diagrama de Servicios

```mermaid
graph TB
    subgraph "Contabo VPS - Dokploy"
        N8N[n8n Workflows]
        PG[(PostgreSQL<br/>shared-postgres)]
        QD[(Qdrant<br/>Vectorial DB)]
        ADM[Adminer]
    end
    
    subgraph "Supabase"
        AUTH[Supabase Auth]
        STORAGE[Supabase Storage]
    end
    
    subgraph "Vercel"
        DASH[Next.js Dashboard]
    end
    
    DASH -->|Auth| AUTH
    DASH -->|API Calls| N8N
    DASH -->|Query Menus| PG
    DASH -->|Download PDFs| STORAGE
    
    N8N -->|CRUD Menus| PG
    N8N -->|Vector Search| QD
    N8N -->|Upload PDFs| STORAGE
    N8N -->|Generate| OPENAI[OpenAI API]
    
    ADM -.->|Manage| PG
    
    style N8N fill:#ff6b6b
    style PG fill:#4ecdc4
    style QD fill:#95e1d3
    style DASH fill:#f38181
```

### Flujo de Datos

1. **Ingesta RAG**: n8n → OpenAI Embeddings → Qdrant
2. **Generación de Menús**: n8n → Qdrant (RAG) → OpenAI GPT-4o → PostgreSQL
3. **Aprobación**: Dashboard → PostgreSQL → n8n Webhook
4. **Publicación**: n8n → PDF Service → Supabase Storage

---

## 📝 Checklist de Configuración

### Paso 1: PostgreSQL en Contabo
- [ ] Acceder a Adminer (https://db.cheosdesign.info)
- [ ] Crear base de datos "menugenius"
- [ ] Ejecutar `database/schema.sql`
- [ ] Verificar extensión pgvector instalada
- [ ] Anotar credenciales de conexión

### Paso 2: Qdrant
- [ ] Acceder a dashboard (https://qdrant.cheosdesign.info)
- [ ] Crear colección "menugenius_knowledge"
- [ ] Configurar: vector_size=1536, distance=Cosine
- [ ] Anotar API key si existe

### Paso 3: n8n
- [ ] Acceder a n8n (https://n8n.cheosdesign.info)
- [ ] Configurar credencial PostgreSQL
- [ ] Configurar credencial Qdrant HTTP
- [ ] Configurar credencial OpenAI
- [ ] Importar workflows
- [ ] Activar workflows

### Paso 4: Supabase
- [ ] Obtener Project URL y API keys
- [ ] Configurar Authentication (Email/Password)
- [ ] Crear bucket "menu-pdfs" en Storage
- [ ] Configurar políticas de acceso público para PDFs

### Paso 5: Dashboard Next.js
- [ ] Copiar `.env.example` a `.env`
- [ ] Rellenar todas las variables de entorno
- [ ] Instalar dependencias: `npm install`
- [ ] Ejecutar en desarrollo: `npm run dev`
- [ ] Verificar conexión a PostgreSQL y Supabase

---

## 🔐 Acceso SSH a Contabo

**Para conectar via PuTTY:**

```
Host: <IP_CONTABO>
Port: 22
Usuario: root o <usuario_ssh>
Contraseña: <password_ssh>
```

**Comandos útiles:**

```bash
# Ver servicios de Dokploy
docker ps

# Ver logs de n8n
docker logs -f <n8n_container_id>

# Acceder a PostgreSQL
docker exec -it <postgres_container_id> psql -U postgres

# Ver logs de Qdrant
docker logs -f <qdrant_container_id>
```

---

## 🎨 Paleta de Colores - Tema Madera

Basado en el ambiente histórico y rústico de "La Corrala Escondida":

```css
:root {
  /* Colores principales - Tonos madera */
  --wood-dark: #3E2723;      /* Madera oscura (caoba)
  --wood-medium: #5D4037;    /* Madera media (nogal)
  --wood-light: #8D6E63;     /* Madera clara (roble)
  --wood-pale: #BCAAA4;      /* Madera pálida (pino)
  
  /* Acentos - Tonos cálidos */
  --accent-amber: #D4A574;   /* Ámbar dorado
  --accent-terracotta: #C17767; /* Terracota
  --accent-cream: #F5E6D3;   /* Crema
  
  /* Neutros */
  --bg-primary: #FFF8F0;     /* Fondo principal (papel antiguo)
  --bg-secondary: #F5E6D3;   /* Fondo secundario
  --text-primary: #3E2723;   /* Texto principal
  --text-secondary: #5D4037; /* Texto secundario
  
  /* Estados */
  --success: #7CB342;        /* Verde oliva
  --warning: #FFA726;        /* Naranja cálido
  --error: #C17767;          /* Terracota
  --info: #8D6E63;           /* Madera clara
}
```

---

## 📊 Datos que Necesito de Ti

Para completar la configuración, necesito:

1. **PostgreSQL (Contabo)**:
   - Usuario de la base de datos
   - Contraseña
   - Host (IP o nombre interno del servicio)

2. **n8n**:
   - Usuario/contraseña de acceso
   - API Key (si está configurada)

3. **Qdrant**:
   - API Key (si está protegida)

4. **Supabase**:
   - Project URL (visible en tu captura)
   - Anon Key
   - Service Role Key

5. **OpenAI**:
   - API Key

6. **SSH Contabo** (opcional, para debugging):
   - IP del servidor
   - Usuario SSH
   - Contraseña o clave privada

---

## ✅ Ventajas de Esta Arquitectura

1. **Aprovecha infraestructura existente** - No necesitas nuevos servicios
2. **Qdrant optimizado** - Mejor que pgvector para RAG a escala
3. **Supabase gratuito** - Auth y Storage sin coste adicional
4. **n8n ya desplegado** - Solo importar workflows
5. **Adminer para gestión** - Interfaz visual para PostgreSQL
6. **SSH para debugging** - Acceso completo al servidor

---

## 🚀 Próximo Paso

Una vez me proporciones las credenciales, puedo:
1. Actualizar el archivo `.env` con datos reales
2. Modificar los workflows de n8n para usar Qdrant
3. Crear el esquema en tu PostgreSQL via Adminer
4. Configurar Supabase Auth y Storage
5. Desplegar el dashboard a Vercel
