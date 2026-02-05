# Diagrama de Flujo - Chatbot Unificado MenuGenius

## Flujo Completo de Normalización

```mermaid
graph TB
    subgraph "Entrada - Múltiples Fuentes"
        A1[Bot Web<br/>localhost:3000] -->|POST /webhook| A3[Webhook Trigger]
        A2[Telegram Bot<br/>@MenuGeniusBot] -->|Update| A4[Telegram Trigger]
    end
    
    subgraph "Normalización de Datos"
        A3 --> B1{Detectar Fuente}
        A4 --> B1
        B1 -->|body.message existe| B2[Extraer datos Web]
        B1 -->|message.text existe| B3[Extraer datos Telegram]
        
        B2 --> C1[Estructura Normalizada]
        B3 --> C1
        
        C1 -->|message| D1[Texto del mensaje]
        C1 -->|conversationId| D2[ID de sesión]
        C1 -->|source| D3[Origen: web/telegram]
        C1 -->|userId| D4[ID del usuario]
        C1 -->|userName| D5[Nombre del usuario]
    end
    
    subgraph "Procesamiento RAG + IA"
        D1 --> E1[Window Buffer Memory]
        D2 --> E1
        
        E1 -->|Contexto histórico| F1[AI Agent]
        E2[Qdrant Vector Store] -->|Conocimiento RAG| F1
        E3[OpenAI GPT-4o] -->|Modelo de lenguaje| F1
        
        F1 --> G1[Respuesta Generada]
    end
    
    subgraph "Enrutamiento de Respuesta"
        G1 --> H1{source == ?}
        H1 -->|web| I1[Responder Webhook<br/>JSON Response]
        H1 -->|telegram| I2[Enviar Mensaje Telegram<br/>Telegram API]
    end
    
    I1 --> J1[Usuario Web recibe JSON]
    I2 --> J2[Usuario Telegram recibe mensaje]
    
    style A1 fill:#f9f,stroke:#333,stroke-width:2px
    style A2 fill:#9ff,stroke:#333,stroke-width:2px
    style C1 fill:#ff9,stroke:#333,stroke-width:3px
    style F1 fill:#9f9,stroke:#333,stroke-width:2px
    style H1 fill:#f99,stroke:#333,stroke-width:2px
```

## Estructura de Datos en Cada Etapa

```mermaid
graph LR
    subgraph "1. Entrada Telegram"
        T1[message.text:<br/>'que postres tienes?']
        T2[message.chat.id:<br/>1551913540]
        T3[message.from.first_name:<br/>'Sergio']
    end
    
    subgraph "2. Entrada Web"
        W1[body.message:<br/>'ingredientes gazpacho?']
        W2[body.conversationId:<br/>'jlj29h']
        W3[headers.x-real-ip:<br/>'188.26.195.81']
    end
    
    subgraph "3. Normalizado"
        N1[message:<br/>'que postres tienes?']
        N2[conversationId:<br/>'telegram-1551913540']
        N3[source:<br/>'telegram']
        N4[userId:<br/>'1551913540']
        N5[userName:<br/>'Sergio Quintero']
    end
    
    T1 --> N1
    T2 --> N2
    T3 --> N5
    
    W1 --> N1
    W2 --> N2
    W3 --> N4
    
    style N1 fill:#ff9
    style N2 fill:#ff9
    style N3 fill:#ff9
    style N4 fill:#ff9
    style N5 fill:#ff9
```

## Flujo de Memoria (Window Buffer)

```mermaid
sequenceDiagram
    participant U as Usuario
    participant N as Normalización
    participant M as Window Buffer Memory
    participant A as AI Agent
    participant R as Respuesta
    
    U->>N: "¿Tienen opciones veganas?"
    N->>M: conversationId: "web-abc123"
    M->>M: Crear nueva sesión
    M->>A: Contexto: []
    A->>R: "Sí, tenemos gazpacho, pimientos..."
    R->>M: Guardar: [user: "opciones veganas", bot: "Sí, tenemos..."]
    
    U->>N: "¿Cuál me recomiendas?"
    N->>M: conversationId: "web-abc123"
    M->>M: Recuperar sesión existente
    M->>A: Contexto: [conversación anterior]
    A->>R: "Te recomiendo el gazpacho porque..."
    R->>M: Guardar: [..., user: "recomiendas", bot: "gazpacho..."]
    
    U->>N: "¿Cuánto cuesta?"
    N->>M: conversationId: "web-abc123"
    M->>M: Recuperar sesión (últimos 10 mensajes)
    M->>A: Contexto: [conversación completa]
    A->>R: "El gazpacho cuesta 4.50€"
```

## Comparación de Estructuras

```mermaid
graph TB
    subgraph "ANTES - Sin Normalización ❌"
        B1[Telegram Input] --> B2[Error en Memoria]
        B3[Web Input] --> B4[Funciona OK]
        B2 --> B5[Estructuras incompatibles]
    end
    
    subgraph "DESPUÉS - Con Normalización ✅"
        A1[Telegram Input] --> A2[Normalización]
        A3[Web Input] --> A2
        A2 --> A4[Estructura Única]
        A4 --> A5[Memoria Funciona]
        A4 --> A6[RAG Funciona]
        A4 --> A7[Enrutamiento Funciona]
    end
    
    style B2 fill:#f99
    style B5 fill:#f99
    style A4 fill:#9f9
    style A5 fill:#9f9
    style A6 fill:#9f9
    style A7 fill:#9f9
```

## Tabla de Mapeo de Campos

| Campo Final | Fuente Telegram | Fuente Web | Tipo |
|-------------|-----------------|------------|------|
| `message` | `message.text` | `body.message` | string |
| `conversationId` | `telegram-{chat.id}` | `body.conversationId` | string |
| `source` | `"telegram"` | `"web"` | enum |
| `userId` | `from.id` (number→string) | `headers['x-real-ip']` | string |
| `userName` | `first_name + last_name` | `"Usuario Web"` | string |
| `timestamp` | `new Date().toISOString()` | `new Date().toISOString()` | ISO 8601 |
| `originalData` | Objeto completo Telegram | Objeto completo Webhook | object |

## Ejemplo de conversationId

```
Telegram:
  Input:  message.chat.id = 1551913540
  Output: conversationId = "telegram-1551913540"

Web:
  Input:  body.conversationId = "jlj29h"
  Output: conversationId = "jlj29h"
  
  Si no existe conversationId:
  Output: conversationId = "web-1770241263789"
```

## Ventajas del Sistema

```mermaid
mindmap
  root((Normalización<br/>Unificada))
    Memoria
      Mismo conversationId
      Contexto compartido
      Window Buffer funciona
    RAG
      Una sola colección Qdrant
      Embeddings compartidos
      Búsqueda unificada
    Mantenimiento
      Un solo flujo
      Código reutilizable
      Fácil debugging
    Escalabilidad
      Añadir WhatsApp fácil
      Añadir Discord fácil
      Añadir SMS fácil
    Respuestas
      Enrutamiento automático
      Formato correcto por canal
      JSON para web
      Markdown para Telegram
```
