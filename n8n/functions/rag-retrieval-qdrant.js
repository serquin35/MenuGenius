// rag-retrieval-qdrant.js
// Función de búsqueda semántica usando Qdrant en lugar de PostgreSQL/pgvector
// Para usar en n8n como Function node

// CONFIGURACIÓN
const QDRANT_URL = process.env.QDRANT_URL || 'https://qdrant.cheosdesign.info';
const QDRANT_API_KEY = process.env.QDRANT_API_KEY || ''; // Opcional
const COLLECTION_NAME = 'menugenius_knowledge';

/**
 * Busca documentos relevantes en Qdrant usando búsqueda vectorial
 * @param {number[]} queryEmbedding - Vector de embedding de la consulta (1536 dims)
 * @param {Object} filters - Filtros opcionales (season, dish_type)
 * @param {number} topK - Número de resultados a retornar
 * @param {number} scoreThreshold - Umbral mínimo de similitud (0-1)
 * @returns {Promise<Array>} - Documentos relevantes con scores
 */
async function searchQdrant(queryEmbedding, filters = {}, topK = 5, scoreThreshold = 0.7) {
    try {
        // Construir payload de búsqueda
        const searchPayload = {
            vector: queryEmbedding,
            limit: topK,
            score_threshold: scoreThreshold,
            with_payload: true,
            with_vector: false // No necesitamos el vector en la respuesta
        };

        // Agregar filtros si existen
        if (Object.keys(filters).length > 0) {
            searchPayload.filter = {
                must: []
            };

            // Filtro por temporada (season)
            if (filters.season) {
                searchPayload.filter.must.push({
                    key: 'season',
                    match: { value: filters.season }
                });
            }

            // Filtro por tipo de plato (dish_type)
            if (filters.dish_type) {
                searchPayload.filter.must.push({
                    key: 'dish_type',
                    match: { value: filters.dish_type }
                });
            }

            // Filtro por región (region)
            if (filters.region) {
                searchPayload.filter.must.push({
                    key: 'region',
                    match: { value: filters.region }
                });
            }
        }

        // Headers para la petición
        const headers = {
            'Content-Type': 'application/json'
        };

        // Agregar API key si existe
        if (QDRANT_API_KEY) {
            headers['api-key'] = QDRANT_API_KEY;
        }

        // Realizar búsqueda en Qdrant
        const response = await fetch(
            `${QDRANT_URL}/collections/${COLLECTION_NAME}/points/search`,
            {
                method: 'POST',
                headers: headers,
                body: JSON.stringify(searchPayload)
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`Qdrant search failed: ${response.status} - ${errorText}`);
        }

        const data = await response.json();

        // Formatear resultados
        const results = data.result.map(point => ({
            id: point.id,
            score: point.score,
            content: point.payload.content,
            metadata: {
                source: point.payload.source || 'unknown',
                season: point.payload.season || null,
                dish_type: point.payload.dish_type || null,
                region: point.payload.region || 'Madrid',
                chunk_index: point.payload.chunk_index || 0
            }
        }));

        return results;

    } catch (error) {
        console.error('Error en búsqueda Qdrant:', error);
        throw error;
    }
}

/**
 * Función principal para usar en n8n Function node
 * Recibe el embedding de la query y retorna contexto relevante
 */
async function main() {
    // Obtener datos del input de n8n
    const items = $input.all();
    const queryEmbedding = items[0].json.embedding; // Vector de 1536 dimensiones

    // Parámetros opcionales
    const filters = items[0].json.filters || {};
    const topK = items[0].json.topK || 5;
    const scoreThreshold = items[0].json.scoreThreshold || 0.7;

    // Realizar búsqueda
    const results = await searchQdrant(queryEmbedding, filters, topK, scoreThreshold);

    // Formatear para el siguiente nodo
    const formattedResults = {
        total_results: results.length,
        results: results,
        context_text: results.map(r => r.content).join('\n\n---\n\n'),
        average_score: results.reduce((sum, r) => sum + r.score, 0) / results.length
    };

    return formattedResults;
}

// Ejecutar función principal
return await main();
