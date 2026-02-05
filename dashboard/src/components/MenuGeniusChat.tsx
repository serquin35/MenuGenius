'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ChefHat, Send, X, MessageCircle, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Message {
    role: 'user' | 'assistant';
    content: string;
}

export function MenuGeniusChat() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const [conversationId] = useState(() => Math.random().toString(36).substring(7));

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
        setIsLoading(true);

        try {
            const response = await fetch('https://n8n.cheosdesign.info/webhook/menugenius-chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    message: userMessage,
                    conversationId: conversationId
                }),
            });

            if (!response.ok) throw new Error('Error en el servidor de IA');

            const data = await response.json();
            setMessages(prev => [...prev, { role: 'assistant', content: data.output }]);
        } catch (error) {
            console.error('Chat error:', error);
            setMessages(prev => [...prev, { role: 'assistant', content: 'Lo siento, he tenido un problema conectando con mi cerebro culinario. Por favor, inténtalo de nuevo.' }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end">
            {/* Chat Window */}
            {isOpen && (
                <Card className="mb-4 w-[380px] h-[500px] shadow-2xl flex flex-col border-border bg-white animate-in slide-in-from-bottom-5 duration-300">
                    <CardHeader className="bg-primary p-4 flex flex-row items-center justify-between space-y-0 rounded-t-lg">
                        <div className="flex items-center gap-2 text-white">
                            <ChefHat className="w-5 h-5" />
                            <CardTitle className="text-lg font-serif">Asistente MenuGenius</CardTitle>
                        </div>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="text-white hover:bg-white/20 h-8 w-8"
                            onClick={() => setIsOpen(false)}
                        >
                            <X className="w-5 h-5" />
                        </Button>
                    </CardHeader>

                    <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                        {messages.length === 0 && (
                            <div className="text-center py-10 text-muted-foreground">
                                <ChefHat className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                <p className="text-sm">¡Hola! Soy tu asistente de cocina. Pregúntame sobre tus recetas, ingredientes o cómo organizar el menú de hoy.</p>
                            </div>
                        )}
                        {messages.map((msg, i) => (
                            <div
                                key={i}
                                className={cn(
                                    "max-w-[85%] rounded-lg p-3 text-sm",
                                    msg.role === 'user'
                                        ? "ml-auto bg-primary text-white"
                                        : "bg-muted text-foreground border border-border"
                                )}
                            >
                                {msg.content}
                            </div>
                        ))}
                        {isLoading && (
                            <div className="bg-muted border border-border rounded-lg p-3 w-[60px] flex justify-center">
                                <Loader2 className="w-4 h-4 animate-spin text-primary" />
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </CardContent>

                    <form onSubmit={handleSendMessage} className="p-4 border-t border-border bg-paper-pattern bg-opacity-10">
                        <div className="flex gap-2">
                            <Input
                                placeholder="Dime algo..."
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                disabled={isLoading}
                                className="bg-white border-border focus-visible:ring-primary shadow-inner"
                            />
                            <Button type="submit" size="icon" disabled={isLoading || !input.trim()} className="shrink-0 shadow-md">
                                <Send className="w-4 h-4" />
                            </Button>
                        </div>
                    </form>
                </Card>
            )}

            {/* Bubble Button */}
            <Button
                onClick={() => setIsOpen(!isOpen)}
                className={cn(
                    "rounded-full w-14 h-14 shadow-wood-lg transition-transform hover:scale-105 active:scale-95",
                    isOpen ? "bg-secondary" : "bg-primary"
                )}
            >
                {isOpen ? (
                    <X className="w-6 h-6" />
                ) : (
                    <div className="relative">
                        <MessageCircle className="w-7 h-7" />
                        <span className="absolute -top-1 -right-1 flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-accent"></span>
                        </span>
                    </div>
                )}
            </Button>
        </div>
    );
}
