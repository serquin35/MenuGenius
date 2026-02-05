// MenuGenius - Cliente del Chatbot Unificado
// Ejemplo de integración para el frontend Next.js

/**
 * Genera un ID único de conversación para la sesión del usuario
 * Se guarda en localStorage para mantener el contexto entre recargas
 */
export function getOrCreateConversationId(): string {
    const STORAGE_KEY = 'menugenius_conversation_id';

    // Intentar recuperar ID existente
    let conversationId = localStorage.getItem(STORAGE_KEY);

    if (!conversationId) {
        // Generar nuevo ID: formato "web-{timestamp}-{random}"
        conversationId = `web-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
        localStorage.setItem(STORAGE_KEY, conversationId);
    }

    return conversationId;
}

/**
 * Resetea la conversación (útil para botón "Nueva Conversación")
 */
export function resetConversation(): void {
    localStorage.removeItem('menugenius_conversation_id');
}

/**
 * Envía un mensaje al chatbot y recibe la respuesta
 */
export async function sendChatMessage(message: string): Promise<{
    response: string;
    conversationId: string;
}> {
    const conversationId = getOrCreateConversationId();

    try {
        const response = await fetch('https://n8n.cheosdesign.info/webhook/menugenius-chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message.trim(),
                conversationId: conversationId,
            }),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        return {
            response: data.response,
            conversationId: data.conversationId,
        };

    } catch (error) {
        console.error('Error al enviar mensaje al chatbot:', error);
        throw new Error('No se pudo conectar con el chatbot. Por favor, intenta de nuevo.');
    }
}

/**
 * Hook de React para el chatbot
 */
import { useState, useCallback } from 'react';

interface Message {
    id: string;
    text: string;
    sender: 'user' | 'bot';
    timestamp: Date;
}

export function useChatbot() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const sendMessage = useCallback(async (text: string) => {
        if (!text.trim()) return;

        // Añadir mensaje del usuario
        const userMessage: Message = {
            id: `user-${Date.now()}`,
            text: text,
            sender: 'user',
            timestamp: new Date(),
        };

        setMessages(prev => [...prev, userMessage]);
        setIsLoading(true);
        setError(null);

        try {
            const { response } = await sendChatMessage(text);

            // Añadir respuesta del bot
            const botMessage: Message = {
                id: `bot-${Date.now()}`,
                text: response,
                sender: 'bot',
                timestamp: new Date(),
            };

            setMessages(prev => [...prev, botMessage]);

        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Error desconocido';
            setError(errorMessage);

            // Añadir mensaje de error
            const errorBotMessage: Message = {
                id: `error-${Date.now()}`,
                text: '❌ Lo siento, hubo un error al procesar tu mensaje. Por favor, intenta de nuevo.',
                sender: 'bot',
                timestamp: new Date(),
            };

            setMessages(prev => [...prev, errorBotMessage]);

        } finally {
            setIsLoading(false);
        }
    }, []);

    const resetChat = useCallback(() => {
        resetConversation();
        setMessages([]);
        setError(null);
    }, []);

    return {
        messages,
        isLoading,
        error,
        sendMessage,
        resetChat,
    };
}

/**
 * Componente de ejemplo de uso
 */
export function ChatbotExample() {
    const { messages, isLoading, error, sendMessage, resetChat } = useChatbot();
    const [inputValue, setInputValue] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        sendMessage(inputValue);
        setInputValue('');
    };

    return (
        <div className= "chatbot-container" >
        <div className="chatbot-header" >
            <h2>MenuGenius Chatbot </h2>
                < button onClick = { resetChat } > Nueva Conversación </button>
                    </div>

                    < div className = "chatbot-messages" >
                    {
                        messages.map(msg => (
                            <div key= { msg.id } className = {`message message-${msg.sender}`} >
                        <div className="message-text" > { msg.text } </div>
                            < div className = "message-time" >
                            {
                                msg.timestamp.toLocaleTimeString('es-ES', {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })
                            }
                                </div>
                                </div>
        ))
}

{
    isLoading && (
        <div className="message message-bot" >
            <div className="message-text" >
                <span className="typing-indicator" >●●●</span>
                    </div>
                    </div>
        )
}

{
    error && (
        <div className="error-message" >
            { error }
            </div>
        )
}
</div>

    < form onSubmit = { handleSubmit } className = "chatbot-input" >
        <input
          type="text"
value = { inputValue }
onChange = {(e) => setInputValue(e.target.value)}
placeholder = "Pregunta sobre el menú..."
disabled = { isLoading }
    />
    <button type="submit" disabled = { isLoading || !inputValue.trim()}>
        Enviar
        </button>
        </form>
        </div>
  );
}

/**
 * Ejemplos de uso directo (sin React)
 */

// Ejemplo 1: Enviar mensaje simple
async function example1() {
    const result = await sendChatMessage('¿Qué postres tienen?');
    console.log('Respuesta:', result.response);
    console.log('Conversation ID:', result.conversationId);
}

// Ejemplo 2: Conversación con contexto
async function example2() {
    // Primera pregunta
    await sendChatMessage('¿Tienen opciones veganas?');

    // Segunda pregunta (mantiene contexto gracias al conversationId)
    await sendChatMessage('¿Y cuál me recomiendas?');

    // Tercera pregunta
    const result = await sendChatMessage('¿Cuánto cuesta?');
    console.log(result.response);
}

// Ejemplo 3: Resetear conversación
async function example3() {
    await sendChatMessage('Hola');

    // Resetear para empezar de cero
    resetConversation();

    // Nueva conversación (nuevo ID)
    await sendChatMessage('¿Qué ingredientes tiene el gazpacho?');
}
