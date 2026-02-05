-- ============================================================================
-- AUTOMATION: Auth Triggers and Functions
-- ============================================================================

-- Function to handle new user signup
-- This triggers when a user confirms their email or signs up (depending on config)
-- It automatically creates a Restaurant and a Public User profile.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER 
SET search_path = public -- Security best practice
AS $$
DECLARE
  new_restaurant_id UUID;
  user_full_name TEXT;
BEGIN
  -- 1. Extract name from metadata or default
  user_full_name := new.raw_user_meta_data->>'full_name';
  IF user_full_name IS NULL OR user_full_name = '' THEN
    user_full_name := 'Usuario ' || substring(new.email from 1 for 4);
  END IF;

  -- 2. Create a new Restaurant for this user
  INSERT INTO public.restaurants (name, email, subscription_tier, location)
  VALUES (
    'Restaurante de ' || user_full_name,
    new.email,
    'basic', -- Default tier
    'Sin configurar'
  )
  RETURNING id INTO new_restaurant_id;

  -- 3. Create the Public User profile linked to that restaurant
  INSERT INTO public.users (id, restaurant_id, email, role)
  VALUES (
    new.id, -- Use the same UUID as auth.users
    new_restaurant_id,
    new.email,
    'owner' -- Default role is Owner of their own restaurant
  );

  RETURN new;
END;
$$;

-- Trigger definition
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Grant permissions (just in case)
GRANT USAGE ON SCHEMA public TO service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
