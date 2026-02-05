import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const { date, type } = await req.json();

        // Webhook real de n8n proporcionado por usuario
        const N8N_WEBHOOK_URL = "https://n8n.cheosdesign.info/webhook/menugenius-chat";

        const mockMenu = {
            primeros: [
                { nombre: "Lentejas a la Riojana", descripcion: "Con chorizo y pimentón de la vera" },
                { nombre: "Ensalada Mixta Completa", descripcion: "Atún, huevo, espárragos y vinagreta suave" },
                { nombre: "Gazpacho Andaluz", descripcion: "Con su guarnición de picatostes" }
            ],
            segundos: [
                { nombre: "Merluza a la Romana", descripcion: "Con ensalada verde" },
                { nombre: "Bistec de Ternera", descripcion: "Con patatas fritas caseras" },
                { nombre: "Pollo Asado", descripcion: "En su jugo con hierbas provenzales" }
            ],
            postres: [
                { nombre: "Flan de Huevo", descripcion: "Casero con caramelo" },
                { nombre: "Fruta del Tiempo", descripcion: "Melón, Sandía o Piña" },
                { nombre: "Café o Infusión", descripcion: "" }
            ],
            bebidas: ["Vino Tinto de la Casa", "Agua Mineral", "Casera"],
            pan: true
        };

        if (!N8N_WEBHOOK_URL) {
            console.warn("Using mock data (no webhook url).");
            await new Promise(resolve => setTimeout(resolve, 1000));
            return NextResponse.json(mockMenu);
        }

        try {
            // Determinar temporada basada en la fecha seleccionada
            const selectedDate = new Date(date);
            const month = selectedDate.getMonth(); // 0 = Enero, 11 = Diciembre

            let season = "Invierno";
            let seasonContext = "Sugiere platos de cuchara y calientes adecuados para invierno.";

            if (month >= 2 && month <= 4) {
                season = "Primavera";
                seasonContext = "Sugiere platos frescos y de temporada de primavera (revueltos, verduras frescas).";
            } else if (month >= 5 && month <= 8) {
                season = "Verano";
                seasonContext = "Sugiere platos fríos, ensaladas refrescantes y ligeros (gazpacho, salmorejo).";
            } else if (month >= 9 && month <= 10) {
                season = "Otoño";
                seasonContext = "Sugiere platos de temporada de otoño (setas, guisos, cremas).";
            }

            const response = await fetch(N8N_WEBHOOK_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    // Adaptando payload para cumplir con el esquema de Chat de n8n
                    message: `Generar una propuesta de menú del día para un restaurante español. Fecha: ${date}. Temporada: ${season} (${selectedDate.toLocaleString('es-ES', { month: 'long' })}).
                    IMPORTANTE:
                    1. ${seasonContext}
                    2. Tu respuesta debe ser EXCLUSIVAMENTE un objeto JSON válido. NO incluyas texto introductorio ("Aquí tienes", "Claro"). Solo el JSON.
                    Estructura requerida:
                    {
                        "primeros": [{"nombre": "...", "descripcion": "..."}],
                        "segundos": [{"nombre": "...", "descripcion": "..."}],
                        "postres": [{"nombre": "...", "descripcion": "..."}],
                        "bebidas": ["..."]
                    }
                    3. Incluye 3 opciones para primeros, 3 para segundos y 3 postres.`,
                    conversationId: `menu-gen-${Date.now()}`,
                    date,
                    type,
                }),
            });

            if (!response.ok) {
                console.error(`n8n webhook failed with status: ${response.status}`);
                throw new Error(`n8n status: ${response.status}`);
            }

            const data = await response.json();

            // Lógica para parsear la respuesta si viene anidada en 'output' o es un array
            let parsedMenu = data;

            // Caso 1: n8n devuelve un array [{ output: "..." }]
            if (Array.isArray(data) && data[0]?.output) {
                try {
                    // Intentamos limpiar bloques de código markdown si existen ```json ... ```
                    const cleanJson = data[0].output.replace(/```json/g, '').replace(/```/g, '').trim();
                    parsedMenu = JSON.parse(cleanJson);
                } catch (e) {
                    console.error("Error validando JSON del texto de IA:", e);
                    // Si falla el parseo, devolvemos mock para no romper la UI, pero logueando el error
                    return NextResponse.json(mockMenu);
                }
            }
            // Caso 2: n8n devuelve { output: "..." }
            else if (data?.output) {
                try {
                    // Intento 1: JSON directo
                    const cleanJson = data.output.replace(/```json/g, '').replace(/```/g, '').trim();
                    parsedMenu = JSON.parse(cleanJson);
                } catch (e) {
                    console.warn("JSON parse failed, attempting text parsing for:", data.output);

                    // Intento 2: Parseo heurístico mejorado
                    const text = data.output;
                    console.log("Parsing text from AI:", text); // Log para depurar

                    const extractSection = (keywords: string[], nextKeywords?: string[]) => {
                        try {
                            const lowerText = text.toLowerCase();
                            let start = -1;
                            let keywordLength = 0;

                            // Buscar cualquiera de las keywords de inicio
                            for (const k of keywords) {
                                const idx = lowerText.indexOf(k.toLowerCase());
                                if (idx !== -1) {
                                    start = idx;
                                    keywordLength = k.length;
                                    break;
                                }
                            }

                            if (start === -1) return [];

                            let end = text.length;
                            if (nextKeywords) {
                                // Buscar la próxima sección más cercana
                                let minNextIndex = text.length;
                                for (const nk of nextKeywords) {
                                    // Búsqueda insensible a mayúsculas
                                    const idx = lowerText.indexOf(nk.toLowerCase(), start + keywordLength);
                                    if (idx !== -1 && idx < minNextIndex) {
                                        minNextIndex = idx;
                                    }
                                }
                                if (minNextIndex !== text.length) end = minNextIndex;
                            }

                            const content = text.substring(start + keywordLength, end).trim();
                            // Limpiar prefijos : o -
                            const cleanContent = content.replace(/^[:\-\s]+/, '').replace(/[\.\s]+$/, '');

                            // Detectar separador (preferencia ; luego \n luego ,)
                            let separator = ',';
                            if (cleanContent.includes(';')) separator = ';';
                            else if (cleanContent.includes('\n')) separator = '\n';

                            return cleanContent.split(separator)
                                .map((item: string) => item.trim())
                                .filter((item: string) => item.length > 2)
                                .map((item: string) => {
                                    // Soportar formato "Nombre - Descripción" o "Nombre: Descripción"
                                    // El usuario mostró: "Potaje - Guiso..." (guiones)
                                    let parts = item.split(':');
                                    if (parts.length < 2) parts = item.split(' - '); // Intentar con guión si no hay dos puntos

                                    if (parts.length > 1) {
                                        return { nombre: parts[0].trim(), descripcion: parts.slice(1).join(' ').trim() };
                                    }
                                    return { nombre: item, descripcion: '' };
                                });
                        } catch (err) {
                            console.error(`Error parsing section ${keywords}:`, err);
                            return [];
                        }
                    };

                    const primeros = extractSection(['Primeros platos', 'Primeros'], ['Segundos platos', 'Segundos']);
                    const segundos = extractSection(['Segundos platos', 'Segundos'], ['Postres']);
                    const postres = extractSection(['Postres'], ['Bebidas']);
                    const bebidas = extractSection(['Bebidas'], ['Notas', 'Fin', '¿']);

                    // Convertir bebidas a array de strings simple
                    const bebidasSimple = bebidas.map((b: any) => b.nombre || b);

                    if (primeros.length > 0 || segundos.length > 0) {
                        parsedMenu = {
                            primeros: primeros.length ? primeros : [{ nombre: "Sugerencia del Chef", descripcion: "" }],
                            segundos: segundos.length ? segundos : [{ nombre: "Plato del Día", descripcion: "" }],
                            postres: postres.length ? postres : [{ nombre: "Postre Casero", descripcion: "" }],
                            bebidas: bebidasSimple.length ? bebidasSimple : ["Agua", "Vino", "Casera"],
                            pan: true
                        };
                    } else {
                        // Si no sacamos nada, lanzamos para que vaya al mock (o podríamos devolver error)
                        console.warn("Text parsing yielded no results. Using mock.");
                        return NextResponse.json(mockMenu);
                    }
                }
            }

            return NextResponse.json(parsedMenu);

        } catch (fetchError) {
            console.error("Error fetching from n8n, falling back to mock data:", fetchError);
            // Fallback to mock data on error so the UI doesn't break
            return NextResponse.json(mockMenu);
        }

    } catch (error) {
        console.error('Error generating menu:', error);
        return NextResponse.json(
            { error: 'Failed to generate menu' },
            { status: 500 }
        );
    }
}
