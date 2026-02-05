/**
 * RAG Retrieval Function for n8n Code Node
 * Performs semantic search on menu_knowledge_base using pgvector
 */

// Input: query_embedding from OpenAI Embeddings node
const queryEmbedding = $input.item.json.embedding;
const season = $input.item.json.season || null; // Optional filter
const dishType = $input.item.json.dish_type || null; // Optional filter
const topK = 5;

// Build metadata filter
const metadataFilter = {};
if (season) metadataFilter.season = season;
if (dishType) metadataFilter.dish_type = dishType;

// PostgreSQL query using pgvector cosine similarity
const sql = `
  SELECT 
    id,
    content,
    metadata,
    1 - (embedding <=> $1::vector) AS similarity
  FROM menu_knowledge_base
  WHERE 
    ($2::jsonb = '{}'::jsonb OR metadata @> $2::jsonb)
    AND 1 - (embedding <=> $1::vector) > 0.7
  ORDER BY embedding <=> $1::vector
  LIMIT $3
`;

// Execute query (this would be done via PostgreSQL node in n8n)
// For Code node, we prepare the parameters
const params = [
  `[${queryEmbedding.join(',')}]`, // Vector as string
  JSON.stringify(metadataFilter),
  topK
];

// Return formatted context for GPT-4o
// In actual n8n workflow, this would be connected to PostgreSQL node
return {
  json: {
    sql: sql,
    params: params,
    // After PostgreSQL execution, format results:
    // context: results.map(r => r.content).join('\n\n'),
    // sources: results.map(r => r.metadata)
  }
};
