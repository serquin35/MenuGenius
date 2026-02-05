-- MenuGenius Database Schema
-- PostgreSQL 14+ with pgvector extension
-- Multi-tenant SaaS architecture for restaurant menu automation

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable pgvector extension for RAG system
CREATE EXTENSION IF NOT EXISTS vector;

-- ============================================================================
-- TABLE: restaurants (Multi-tenant SaaS tenants)
-- ============================================================================
CREATE TABLE restaurants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    subscription_tier VARCHAR(50) NOT NULL CHECK (subscription_tier IN ('basic', 'premium')),
    location VARCHAR(255),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

COMMENT ON TABLE restaurants IS 'Stores restaurant accounts subscribed to MenuGenius SaaS';
COMMENT ON COLUMN restaurants.subscription_tier IS 'basic: menu generation only, premium: chatbots + analytics';

-- ============================================================================
-- TABLE: ingredients (Inventory management)
-- ============================================================================
CREATE TABLE ingredients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2),
    availability BOOLEAN DEFAULT true,
    category VARCHAR(100), -- 'vegan', 'gluten-free', 'seasonal', etc.
    provider_info TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_ingredients_restaurant ON ingredients(restaurant_id);
CREATE INDEX idx_ingredients_availability ON ingredients(restaurant_id, availability);

COMMENT ON TABLE ingredients IS 'Inventory of ingredients available for menu generation';
COMMENT ON COLUMN ingredients.category IS 'Tags for dietary restrictions and seasonal items';

-- ============================================================================
-- TABLE: menus (Historical and active menus)
-- ============================================================================
CREATE TABLE menus (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    menu_type VARCHAR(50) NOT NULL CHECK (menu_type IN ('daily', 'weekend')),
    generation_date DATE NOT NULL,
    content JSONB NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'published')),
    pdf_url TEXT,
    rejection_reason TEXT,
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW(),
    UNIQUE (restaurant_id, generation_date, menu_type)
);

CREATE INDEX idx_menus_restaurant_date ON menus(restaurant_id, generation_date);
CREATE INDEX idx_menus_status ON menus(status);
CREATE INDEX idx_menus_restaurant_status ON menus(restaurant_id, status);

COMMENT ON TABLE menus IS 'Generated menus with approval workflow (Curator system)';
COMMENT ON COLUMN menus.status IS 'pending: awaiting approval, approved: ready for PDF, published: live';
COMMENT ON COLUMN menus.content IS 'JSON structure: {tapas: [], plato_principal: {}, postre: {}, bebidas: []}';

-- ============================================================================
-- TABLE: dishes (Catalog of available dishes)
-- ============================================================================
CREATE TABLE dishes (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL CHECK (type IN ('tapa', 'racion', 'plato_del_dia', 'postre', 'bebida')),
    description TEXT,
    popularity_score INTEGER DEFAULT 0,
    seasonal_tags VARCHAR(255)[],
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_dishes_restaurant ON dishes(restaurant_id);
CREATE INDEX idx_dishes_type ON dishes(restaurant_id, type);

COMMENT ON TABLE dishes IS 'Master catalog of dishes that can be included in menus';
COMMENT ON COLUMN dishes.popularity_score IS 'Incremented based on customer feedback and selections';

-- ============================================================================
-- TABLE: dish_ingredients (Many-to-many relationship)
-- ============================================================================
CREATE TABLE dish_ingredients (
    dish_id UUID NOT NULL REFERENCES dishes(id) ON DELETE CASCADE,
    ingredient_id UUID NOT NULL REFERENCES ingredients(id) ON DELETE CASCADE,
    quantity DECIMAL(10, 2),
    unit VARCHAR(50),
    PRIMARY KEY (dish_id, ingredient_id)
);

CREATE INDEX idx_dish_ingredients_dish ON dish_ingredients(dish_id);
CREATE INDEX idx_dish_ingredients_ingredient ON dish_ingredients(ingredient_id);

COMMENT ON TABLE dish_ingredients IS 'Links dishes to their required ingredients';

-- ============================================================================
-- TABLE: customer_feedback (Analytics for Premium tier)
-- ============================================================================
CREATE TABLE customer_feedback (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    menu_id UUID REFERENCES menus(id) ON DELETE SET NULL,
    dish_name VARCHAR(255),
    rating INTEGER CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    source VARCHAR(50), -- 'WhatsApp', 'Telegram', 'Web'
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_feedback_restaurant ON customer_feedback(restaurant_id);
CREATE INDEX idx_feedback_menu ON customer_feedback(menu_id);
CREATE INDEX idx_feedback_rating ON customer_feedback(rating);

COMMENT ON TABLE customer_feedback IS 'Customer reviews and ratings for menu analytics';
COMMENT ON COLUMN customer_feedback.source IS 'Channel where feedback was received (chatbot or web)';

-- ============================================================================
-- TABLE: menu_knowledge_base (RAG system - embeddings storage)
-- ============================================================================
CREATE TABLE menu_knowledge_base (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content TEXT NOT NULL,
    embedding vector(1536), -- OpenAI text-embedding-ada-002 dimension
    metadata JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);

-- Create IVFFlat index for fast similarity search
CREATE INDEX ON menu_knowledge_base USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

COMMENT ON TABLE menu_knowledge_base IS 'Vector embeddings of Spanish menu documentation for RAG retrieval';
COMMENT ON COLUMN menu_knowledge_base.metadata IS 'JSON: {dish_type, season, region, ingredients, source_doc}';

-- ============================================================================
-- TABLE: users (Admin users for dashboard authentication)
-- ============================================================================
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    restaurant_id UUID NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('owner', 'admin', 'staff')),
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_users_restaurant ON users(restaurant_id);
CREATE INDEX idx_users_email ON users(email);

COMMENT ON TABLE users IS 'Dashboard users linked to restaurants (auth handled by Supabase Auth)';
COMMENT ON COLUMN users.role IS 'owner: full access, admin: can approve menus, staff: view only';

-- ============================================================================
-- FUNCTIONS: Helper functions for common operations
-- ============================================================================

-- Function to search similar menu content using RAG
CREATE OR REPLACE FUNCTION search_menu_knowledge(
    query_embedding vector(1536),
    match_threshold FLOAT DEFAULT 0.7,
    match_count INT DEFAULT 5,
    filter_metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS TABLE (
    id UUID,
    content TEXT,
    metadata JSONB,
    similarity FLOAT
)
LANGUAGE plpgsql
AS $$
BEGIN
    RETURN QUERY
    SELECT
        menu_knowledge_base.id,
        menu_knowledge_base.content,
        menu_knowledge_base.metadata,
        1 - (menu_knowledge_base.embedding <=> query_embedding) AS similarity
    FROM menu_knowledge_base
    WHERE 
        (filter_metadata = '{}'::jsonb OR menu_knowledge_base.metadata @> filter_metadata)
        AND 1 - (menu_knowledge_base.embedding <=> query_embedding) > match_threshold
    ORDER BY menu_knowledge_base.embedding <=> query_embedding
    LIMIT match_count;
END;
$$;

COMMENT ON FUNCTION search_menu_knowledge IS 'Performs semantic search on menu knowledge base with optional metadata filtering';

-- Function to update dish popularity based on feedback
CREATE OR REPLACE FUNCTION update_dish_popularity()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
    UPDATE dishes
    SET popularity_score = popularity_score + (NEW.rating - 3) -- +2 for 5-star, -2 for 1-star
    WHERE name = NEW.dish_name
    AND restaurant_id = NEW.restaurant_id;
    
    RETURN NEW;
END;
$$;

-- Trigger to automatically update popularity when feedback is added
CREATE TRIGGER trigger_update_popularity
AFTER INSERT ON customer_feedback
FOR EACH ROW
EXECUTE FUNCTION update_dish_popularity();

-- ============================================================================
-- SEED DATA: Initial data for "La Corrala Escondida"
-- ============================================================================

-- Insert the restaurant
INSERT INTO restaurants (id, name, email, subscription_tier, location)
VALUES (
    '00000000-0000-0000-0000-000000000001',
    'La Corrala Escondida',
    'admin@lacorralaescondida.es',
    'premium',
    'Alcalá de Henares, Madrid'
);

-- Insert admin user
INSERT INTO users (restaurant_id, email, role)
VALUES (
    '00000000-0000-0000-0000-000000000001',
    'admin@lacorralaescondida.es',
    'owner'
);

-- Insert sample ingredients
INSERT INTO ingredients (restaurant_id, name, price, availability, category) VALUES
('00000000-0000-0000-0000-000000000001', 'Tomate', 2.50, true, 'seasonal'),
('00000000-0000-0000-0000-000000000001', 'Aceite de oliva virgen extra', 8.00, true, NULL),
('00000000-0000-0000-0000-000000000001', 'Jamón ibérico', 25.00, true, NULL),
('00000000-0000-0000-0000-000000000001', 'Garbanzos', 1.80, true, 'vegan'),
('00000000-0000-0000-0000-000000000001', 'Chorizo', 6.50, true, NULL),
('00000000-0000-0000-0000-000000000001', 'Morcilla', 5.00, true, NULL),
('00000000-0000-0000-0000-000000000001', 'Patatas', 1.20, true, 'vegan'),
('00000000-0000-0000-0000-000000000001', 'Pimientos de padrón', 4.00, true, 'seasonal'),
('00000000-0000-0000-0000-000000000001', 'Queso manchego', 12.00, true, NULL),
('00000000-0000-0000-0000-000000000001', 'Pan', 0.80, true, NULL);

-- Insert sample dishes
INSERT INTO dishes (restaurant_id, name, type, description, seasonal_tags) VALUES
('00000000-0000-0000-0000-000000000001', 'Salmorejo cordobés', 'tapa', 'Crema fría de tomate con jamón y huevo', ARRAY['verano']),
('00000000-0000-0000-0000-000000000001', 'Cocido madrileño', 'plato_del_dia', 'Guiso tradicional con garbanzos, carne y verduras', ARRAY['invierno']),
('00000000-0000-0000-0000-000000000001', 'Pimientos de padrón', 'tapa', 'Pimientos fritos con sal gorda', ARRAY['verano']),
('00000000-0000-0000-0000-000000000001', 'Patatas bravas', 'racion', 'Patatas fritas con salsa brava', NULL),
('00000000-0000-0000-0000-000000000001', 'Tabla de quesos', 'racion', 'Selección de quesos manchegos', NULL);

COMMENT ON SCHEMA public IS 'MenuGenius SaaS - Automated menu generation for Spanish restaurants';
