# MenuGenius

Sistema inteligente de gestión de menús para restaurantes españoles, desarrollado para **La Corrala Escondida** (Alcalá de Henares, Madrid).

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Cuenta Supabase (Auth + Database)
- n8n instance (self-hosted o cloud)
- OpenAI API key
- Qdrant Cloud (vector store)

### Installation

1. **Clone and setup**
   ```bash
   cd menugenius/dashboard
   cp .env.example .env.local
   # Edit .env.local with your credentials
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run development server**
   ```bash
   npm run dev
   ```

4. **n8n workflows**
   - Import workflows from `n8n/workflows/`
   - Configure Supabase, OpenAI, and Qdrant credentials
   - Activate workflows

## 📁 Project Structure

```
menugenius/
├── dashboard/        # Next.js 14 app
│   ├── src/app/      # App Router pages
│   └── src/components/ # UI components
├── n8n/              # Automation workflows
│   └── workflows/    # JSON workflow definitions
├── scripts/          # Utility scripts
├── database/         # SQL schemas
└── docs/             # Documentation
```

## 🔑 Key Features

- ✅ **AI Chatbot** con RAG (Qdrant + OpenAI)
- ✅ **Gestión de Menús** con aprobación manual
- ✅ **Dashboard** con estadísticas
- ✅ **Multi-tenant** architecture
- 🚧 Generación automática de PDFs (próximamente)

## 🛠️ Tech Stack

| Component | Technology |
|-----------|------------|
| Frontend | Next.js 14 (App Router) |
| Styling | Tailwind CSS |
| Auth | Supabase Auth |
| Database | Supabase PostgreSQL |
| Vector Store | Qdrant Cloud |
| AI | OpenAI GPT-4o + Embeddings |
| Automation | n8n (self-hosted) |

## 📖 Documentation

See [docs/README.md](docs/README.md) for detailed architecture documentation.

## 🏢 Client

**La Corrala Escondida**  
Alcalá de Henares, Madrid  
admin@lacorralaescondida.es

---

Powered by Antigravity
