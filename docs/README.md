# MenuGenius - Documentación Técnica

## Arquitectura General

MenuGenius es un SaaS para automatización de menús en restaurantes españoles, diseñado específicamente para **La Corrala Escondida** (Alcalá de Henares, Madrid).

### Stack Tecnológico

| Componente | Tecnología | Descripción |
|------------|------------|-------------|
| **Frontend** | Next.js 14 | App Router, React Server Components |
| **Estilos** | Tailwind CSS | Sistema de diseño personalizado |
| **Auth** | Supabase Auth | Autenticación nativa con magic links |
| **Database** | Supabase PostgreSQL | Tablas: users, restaurants, menus |
| **Vector Store** | Qdrant Cloud | Colección: `menugenius_knowledge` (199 items) |
| **AI** | OpenAI GPT-4o | Chat + Embeddings (text-embedding-ada-002) |
| **Automation** | n8n (self-hosted) | Workflows de ingesta y chatbot |

---

## Estructura del Proyecto

```
menugenius/
├── dashboard/                   # Next.js app
│   ├── src/app/
│   │   ├── (auth)/              # Login, Register, Forgot Password
│   │   ├── (dashboard)/         # Menus, Dashboard, Configuración
│   │   └── api/menus/           # API routes (approve, reject)
│   ├── src/components/
│   │   ├── MenuGeniusChat.tsx   # Chatbot flotante
│   │   ├── MenuPreview.tsx      # Preview de menús
│   │   └── ui/                  # shadcn/ui components
│   └── src/lib/
│       └── supabase.ts          # Cliente Supabase
├── n8n/workflows/
│   ├── chatbot-unified-workflow.json   # RAG chatbot
│   ├── json-ingestion-workflow.json    # Ingesta de knowledge base
│   └── menu-generation-workflow.json   # Generación de menús (futuro)
├── scripts/
│   ├── generate_full_knowledge.js      # Genera JSON de 199 platos/bebidas
│   └── trigger_ingestion.js            # Trigger webhook n8n
├── database/
│   ├── schema.sql                      # Esquema principal
│   ├── auth_triggers.sql               # Triggers de auth
│   └── rls_policies.sql                # Row Level Security
└── docs/
    ├── README.md                       # Este archivo
    └── menugenius_knowledge.json       # Knowledge base (199 items)
```

---

## Flujos de Trabajo (n8n)

### 1. Chatbot RAG (`chatbot-unified-workflow.json`)
- **Trigger**: Webhook POST `/webhook/menugenius-chat`
- **Input**: `{ message, conversationId }`
- **Flujo**: Query → Qdrant → OpenAI → Response
- **Endpoint**: `https://n8n.cheosdesign.info/webhook/menugenius-chat`

### 2. Ingesta JSON (`json-ingestion-workflow.json`)
- **Trigger**: Webhook POST `/webhook-test/ingest-menugenius`
- **Input**: Array de objetos con platos/bebidas
- **Flujo**: Parse → Format → Embed → Qdrant Insert

---

## Base de Datos (Supabase)

### Tablas Principales
- `users` - Usuarios con referencia a restaurant_id
- `restaurants` - Datos del restaurante (nombre, dirección, etc.)
- `menus` - Menús generados con status (pending/approved/published/rejected)

### RLS Policies
Todas las tablas tienen Row Level Security habilitado.

---

## Variables de Entorno

### Dashboard (`.env.local`)
```env
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

### n8n Credentials (configurar en UI)
- OpenAI API Key
- Qdrant Cloud URL + API Key
- Supabase Service Role Key

---

## Deployment

### Frontend (Vercel - Recomendado)
```bash
cd dashboard
vercel --prod
```

### n8n (VPS Contabo)
Ya desplegado en `https://n8n.cheosdesign.info`

### Qdrant
Ya desplegado en `https://qdrant.cheosdesign.info`

---

## Contacto

**La Corrala Escondida**  
Alcalá de Henares, Madrid  
admin@lacorralaescondida.es
