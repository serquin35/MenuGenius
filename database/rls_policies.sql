-- ============================================================================
-- SECURITY: Row Level Security (RLS) Implementation
-- ============================================================================

-- 1. Helper function to get current user's restaurant_id
--    This avoids repetitive joins in every policy
CREATE OR REPLACE FUNCTION get_my_restaurant_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  SELECT restaurant_id FROM public.users WHERE id = auth.uid();
$$;

-- 2. Link public.users to auth.users
--    Ideally, we should rely on a trigger to create public.users when auth.users is created,
--    but for now we assume manual creation/linking for the admin.
--    NOTE: We are NOT changing the PK of users to match auth.users automatically here 
--          because the table already exists. Ideally, users.id should BE auth.uid().
--          Let's assume users.id IS auth.uid() for new users.

-- ============================================================================
-- ENABLE RLS on all tables
-- ============================================================================

ALTER TABLE restaurants ENABLE ROW LEVEL SECURITY;
ALTER TABLE menus ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE dishes ENABLE ROW LEVEL SECURITY;
ALTER TABLE dish_ingredients ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- ============================================================================
-- CREATE POLICIES
-- ============================================================================

-- RESTAURANTS:
-- Users can see their own restaurant
CREATE POLICY "Users can view their own restaurant"
ON restaurants
FOR SELECT
USING (id = get_my_restaurant_id());

-- MENUS:
CREATE POLICY "Users can view their restaurant menus"
ON menus FOR SELECT
USING (restaurant_id = get_my_restaurant_id());

CREATE POLICY "Users can insert their restaurant menus"
ON menus FOR INSERT
WITH CHECK (restaurant_id = get_my_restaurant_id());

CREATE POLICY "Users can update their restaurant menus"
ON menus FOR UPDATE
USING (restaurant_id = get_my_restaurant_id());

CREATE POLICY "Users can delete their restaurant menus"
ON menus FOR DELETE
USING (restaurant_id = get_my_restaurant_id());

-- INGREDIENTS:
CREATE POLICY "Users can view their restaurant ingredients"
ON ingredients FOR SELECT
USING (restaurant_id = get_my_restaurant_id());

CREATE POLICY "Users can manage their restaurant ingredients"
ON ingredients FOR ALL
USING (restaurant_id = get_my_restaurant_id());

-- DISHES:
CREATE POLICY "Users can view their restaurant dishes"
ON dishes FOR SELECT
USING (restaurant_id = get_my_restaurant_id());

CREATE POLICY "Users can manage their restaurant dishes"
ON dishes FOR ALL
USING (restaurant_id = get_my_restaurant_id());

-- DISH_INGREDIENTS (Join table):
-- Requires checking the dish's restaurant
CREATE POLICY "Users can view dish ingredients"
ON dish_ingredients FOR SELECT
USING (
    EXISTS (
        SELECT 1 FROM dishes
        WHERE dishes.id = dish_ingredients.dish_id
        AND dishes.restaurant_id = get_my_restaurant_id()
    )
);

CREATE POLICY "Users can manage dish ingredients"
ON dish_ingredients FOR ALL
USING (
    EXISTS (
        SELECT 1 FROM dishes
        WHERE dishes.id = dish_ingredients.dish_id
        AND dishes.restaurant_id = get_my_restaurant_id()
    )
);

-- CUSTOMER_FEEDBACK:
CREATE POLICY "Users can view their feedback"
ON customer_feedback FOR SELECT
USING (restaurant_id = get_my_restaurant_id());

-- USERS:
-- Users can view their own profile
CREATE POLICY "Users can view their own profile"
ON users FOR SELECT
USING (id = auth.uid());

CREATE POLICY "Users can update their own profile"
ON users FOR UPDATE
USING (id = auth.uid());

-- NOTE: We explicitly DO NOT allow users to insert/delete into public.users via API
-- This should be handled by Supabase Auth triggers or Admin API.

