# Normalización de Datos - Chatbot Unificado

## 🎯 Objetivo

Unificar las estructuras de datos de **Telegram** y **Webhook (Bot Web)** para que ambos funcionen con el mismo flujo de memoria y RAG.

---

## 📊 Estructuras de Entrada

### 1. Telegram (Trigger)

```json
{
  "update_id": 479141711,
  "message": {
    "message_id": 4,
    "from": {
      "id": 1551913540,
      "is_bot": false,
      "first_name": "Sergio",
      "last_name": "Quintero",
      "username": "serquin",
      "language_code": "es"
    },
    "chat": {
      "id": 1551913540,
      "first_name": "Sergio",
      "last_name": "Quintero",
      "username": "serquin",
      "type": "private"
    },
    "date": 1770241263,
    "text": "que postres tienes en el menu?"
  }
}
```

**Campos clave:**
- `message.text` → Mensaje del usuario
- `message.chat.id` → ID único de conversación
- `message.from.id` → ID del usuario
- `message.from.first_name` + `last_name` → Nombre del usuario

---

### 2. Webhook (Bot Web)

```json
{
  "headers": {
    "host": "n8n.cheosdesign.info",
    "x-real-ip": "188.26.195.81",
    "content-type": "application/json"
  },
  "body": {
    "message": "cuales son los ingredientes para el gazpacho?",
    "conversationId": "jlj29h"
  },
  "webhookUrl": "https://n8n.cheosdesign.info/webhook/menugenius-chat",
  "executionMode": "production"
}
```

**Campos clave:**
- `body.message` → Mensaje del usuario
- `body.conversationId` → ID de conversación (generado por el frontend)
- `headers['x-real-ip']` → IP del usuario (como identificador)

---

## ✅ Estructura Normalizada (Salida)

Ambas fuentes se convierten a esta estructura común:

```json
{
  "message": "que postres tienes en el menu?",
  "conversationId": "telegram-1551913540",
  "source": "telegram",
  "userId": "1551913540",
  "userName": "Sergio Quintero",
  "timestamp": "2026-02-04T21:44:49.000Z",
  "originalData": { /* datos originales completos */ }
}
```

### Campos Normalizados:

| Campo | Descripción | Ejemplo Telegram | Ejemplo Web |
|-------|-------------|------------------|-------------|
| `message` | Texto del mensaje | `message.text` | `body.message` |
| `conversationId` | ID único de conversación | `telegram-{chat.id}` | `{conversationId}` o `web-{timestamp}` |
| `source` | Origen del mensaje | `"telegram"` | `"web"` |
| `userId` | ID del usuario | `from.id` | `x-real-ip` |
| `userName` | Nombre del usuario | `first_name + last_name` | `"Usuario Web"` |
| `timestamp` | Marca de tiempo | ISO 8601 | ISO 8601 |
| `originalData` | Datos originales | Objeto completo | Objeto completo |

---

## 🔧 Nodo de Normalización (JavaScript)

```javascript
// Normalizar datos de diferentes fuentes
const items = $input.all();
const normalizedItems = [];

for (const item of items) {
  let message = '';
  let conversationId = '';
  let source = '';
  let userId = '';
  let userName = '';
  
  // Detectar fuente de datos
  if (item.json.body && item.json.body.message) {
    // Fuente: Webhook (Bot Web)
    message = item.json.body.message;
    conversationId = item.json.body.conversationId || 'web-' + Date.now();
    source = 'web';
    userId = item.json.headers['x-real-ip'] || 'anonymous';
    userName = 'Usuario Web';
    
  } else if (item.json.message && item.json.message.text) {
    // Fuente: Telegram
    message = item.json.message.text;
    conversationId = 'telegram-' + item.json.message.chat.id;
    source = 'telegram';
    userId = item.json.message.from.id.toString();
    userName = `${item.json.message.from.first_name || ''} ${item.json.message.from.last_name || ''}`.trim();
    
  } else {
    // Formato desconocido - error
    throw new Error('Formato de mensaje no reconocido');
  }
  
  // Estructura normalizada
  normalizedItems.push({
    json: {
      message: message,
      conversationId: conversationId,
      source: source,
      userId: userId,
      userName: userName,
      timestamp: new Date().toISOString(),
      originalData: item.json
    }
  });
}

return normalizedItems;
```

---

## 🔄 Flujo del Workflow

```mermaid
graph TB
    A[Webhook Trigger] --> C[Normalizar Datos]
    B[Telegram Trigger] --> C
    C --> D[Window Buffer Memory]
    C --> E[Qdrant Vector Store]
    C --> F[OpenAI Chat Model]
    D --> G[AI Agent]
    E --> G
    F --> G
    G --> H{Enrutar por Fuente}
    H -->|source = web| I[Responder Webhook]
    H -->|source = telegram| J[Enviar Mensaje Telegram]
```

---

## 🎯 Ventajas de la Normalización

1. **✅ Memoria Unificada**: Ambas fuentes usan el mismo `conversationId` para mantener contexto
2. **✅ RAG Compartido**: Misma base de conocimiento para ambos canales
3. **✅ Código Reutilizable**: Un solo flujo para múltiples fuentes
4. **✅ Fácil Extensión**: Agregar WhatsApp, Discord, etc. solo requiere añadir lógica de detección
5. **✅ Debugging Simplificado**: Estructura consistente facilita troubleshooting
6. **✅ Respuestas Personalizadas**: Enrutamiento final según fuente (JSON vs Telegram)

---

## 🚀 Cómo Usar

### 1. Importar el Workflow en n8n

1. Ir a n8n → **Workflows** → **Import from File**
2. Seleccionar `chatbot-unified-workflow.json`
3. Configurar credenciales:
   - **Telegram Bot API** (token del bot)
   - **Qdrant API** (URL + API key)
   - **OpenAI API** (API key)

### 2. Configurar Telegram Bot

```bash
# Obtener token de @BotFather
# Configurar webhook (automático con n8n Telegram Trigger)
```

### 3. Configurar Webhook (Frontend)

```javascript
// En el frontend Next.js
const response = await fetch('https://n8n.cheosdesign.info/webhook/menugenius-chat', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    message: userMessage,
    conversationId: sessionId // Generar en frontend
  })
});
```

---

## 🧪 Testing

### Test Telegram:
1. Enviar mensaje al bot de Telegram
2. Verificar que `conversationId` = `telegram-{chat_id}`
3. Verificar respuesta en Telegram

### Test Web:
1. Enviar POST al webhook con `message` y `conversationId`
2. Verificar que `conversationId` se mantiene
3. Verificar respuesta JSON

---

## 📝 Notas Importantes

- **conversationId en Telegram**: Se genera automáticamente como `telegram-{chat.id}` para mantener sesiones por usuario
- **conversationId en Web**: Debe ser generado por el frontend (ej: UUID) y enviado en cada request
- **Window Buffer Memory**: Configurado para mantener últimos 10 mensajes por conversación
- **originalData**: Siempre se guarda por si necesitas acceder a campos específicos de cada fuente

---

## 🔐 Seguridad

- ✅ Validación de formato de entrada (throw error si no coincide)
- ✅ Sanitización de IDs de conversación
- ✅ Preservación de datos originales para auditoría
- ⚠️ Considerar rate limiting por `userId` en producción
- ⚠️ Validar tokens de Telegram en producción

---

## 📚 Referencias

- [n8n Telegram Trigger](https://docs.n8n.io/integrations/builtin/trigger-nodes/n8n-nodes-base.telegramtrigger/)
- [n8n Webhook Trigger](https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/)
- [LangChain Memory](https://docs.n8n.io/integrations/builtin/cluster-nodes/sub-nodes/n8n-nodes-langchain.memorybufferwindow/)
