-- =============================================================================
-- RiceDepo — Full Database Setup Script
-- Supabase project: https://rtplmyczdqwrphlodzeh.supabase.co
-- Run this in the Supabase SQL Editor (https://supabase.com/dashboard)
-- Safe to re-run: all statements use IF NOT EXISTS / DROP IF EXISTS guards.
-- =============================================================================
-- TABLE OF CONTENTS
--   1. Extensions
--   2. Tables
--       2a. products
--       2b. orders
--       2c. order_items
--       2d. users  (for future Supabase Auth integration)
--   3. Row Level Security (RLS)
--   4. Sample data
-- =============================================================================


-- =============================================================================
-- 1. EXTENSIONS
-- =============================================================================

-- gen_random_uuid() is built-in to Postgres 13+ and does not need an extension.
-- uuid-ossp is included here for compatibility with older Postgres versions.
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";


-- =============================================================================
-- 2. TABLES
-- =============================================================================

-- -----------------------------------------------------------------------------
-- 2a. products
--     Catalogue of rice varieties available to order.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name            TEXT        NOT NULL,
  description     TEXT,
  price_per_litre NUMERIC     NOT NULL,   -- price per kg (column name is legacy; unit is kg)
  is_active       BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON COLUMN products.price_per_litre IS
  'Price per unit (kg for RiceDepo). Column name is kept generic so the schema '
  'works across deployments — the display label is configured in app.config.js > unit.';


-- -----------------------------------------------------------------------------
-- 2b. orders
--     One row per placed order.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS orders (
  id                UUID        PRIMARY KEY DEFAULT gen_random_uuid(),

  -- user_id links to auth.users once Supabase Auth is enabled.
  -- Nullable for now because the app uses phone-based localStorage auth.
  user_id           UUID        REFERENCES auth.users(id) ON DELETE SET NULL,

  -- Monetary totals
  total_amount      NUMERIC     NOT NULL,

  -- Delivery information
  delivery_address  TEXT        NOT NULL,
  building_name     TEXT,
  org_name          TEXT,
  purpose           TEXT,
  purchaser_name    TEXT,

  -- Phone is used to link orders to the logged-in user (no Supabase Auth yet).
  -- Remove this column once user_id is populated from auth.uid().
  phone             TEXT,

  -- Lifecycle
  status            TEXT        NOT NULL DEFAULT 'placed'
                    CHECK (status IN ('placed', 'confirmed', 'delivered', 'cancelled')),
  estimated_delivery TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- user_id is nullable — phone column is used for user identification until Auth is added.
ALTER TABLE orders ALTER COLUMN user_id DROP NOT NULL;

COMMENT ON COLUMN orders.phone IS
  'Temporary: links order to user via phone number. Once Supabase Auth is added, '
  'populate user_id from auth.uid() and drop this column.';

COMMENT ON COLUMN orders.status IS
  'Values: placed | confirmed | delivered | cancelled';

COMMENT ON COLUMN orders.purpose IS
  'Intended use of the rice order, e.g. Hotel, Canteen, Household, Wholesale.';


-- -----------------------------------------------------------------------------
-- 2c. order_items
--     Line items belonging to an order.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS order_items (
  id          UUID    PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id    UUID    NOT NULL REFERENCES orders(id)   ON DELETE CASCADE,
  product_id  UUID    NOT NULL REFERENCES products(id) ON DELETE RESTRICT,
  litres      NUMERIC NOT NULL,   -- quantity in kg (column name is legacy; unit is kg)
  price       NUMERIC NOT NULL,   -- line-item total (kg × price_per_kg), snapshotted at order time
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON COLUMN order_items.litres IS
  'Quantity ordered in kg (column name is legacy from the template). '
  'Unit meaning is controlled by app.config.js > unit.label.';

COMMENT ON COLUMN order_items.price IS
  'Stores the line-item total at the time of order (quantity × price_per_kg). '
  'Snapshotted so historic orders are unaffected by future price changes.';


-- -----------------------------------------------------------------------------
-- 2d. users
--     Extended user profile — to be linked to Supabase Auth on migration.
--     NOT used yet (app uses localStorage + phone). Included for future migration.
--
--     Columns mirror what Profile.jsx saves to localStorage:
--       { phone, role, name, org_name, email }
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id         UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  phone      TEXT,
  role       TEXT        NOT NULL DEFAULT 'user'
             CHECK (role IN ('user', 'admin')),
  name       TEXT,
  org_name   TEXT,                -- organisation / institution name
  email      TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE users IS
  'Extended profile table. Mirrors the shape of the localStorage user object in the app. '
  'Will be populated once Supabase Auth (phone OTP) is enabled.';


-- =============================================================================
-- 3. ROW LEVEL SECURITY (RLS)
-- =============================================================================
-- The app uses the anon key (no authenticated users yet), so all policies
-- target the `anon` role. Tighten these once Supabase Auth is enabled.
-- =============================================================================

-- -----------------------------------------------------------------------------
-- products — read-only for everyone
-- -----------------------------------------------------------------------------
ALTER TABLE products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "products_anon_select" ON products;
CREATE POLICY "products_anon_select"
  ON products FOR SELECT
  TO anon
  USING (true);


-- -----------------------------------------------------------------------------
-- orders — anon users can insert their own orders and read/update all orders.
-- (Broad UPDATE needed so admins can change status via the anon key.)
-- Tighten after Auth: USING (phone = current_user_phone_claim) for users,
-- plus a separate admin policy using the users.role column.
-- -----------------------------------------------------------------------------
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "orders_anon_insert" ON orders;
CREATE POLICY "orders_anon_insert"
  ON orders FOR INSERT
  TO anon
  WITH CHECK (true);

DROP POLICY IF EXISTS "orders_anon_select" ON orders;
CREATE POLICY "orders_anon_select"
  ON orders FOR SELECT
  TO anon
  USING (true);

DROP POLICY IF EXISTS "orders_anon_update" ON orders;
CREATE POLICY "orders_anon_update"
  ON orders FOR UPDATE
  TO anon
  USING (true)
  WITH CHECK (true);


-- -----------------------------------------------------------------------------
-- order_items — anon users can insert and read
-- -----------------------------------------------------------------------------
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "order_items_anon_insert" ON order_items;
CREATE POLICY "order_items_anon_insert"
  ON order_items FOR INSERT
  TO anon
  WITH CHECK (true);

DROP POLICY IF EXISTS "order_items_anon_select" ON order_items;
CREATE POLICY "order_items_anon_select"
  ON order_items FOR SELECT
  TO anon
  USING (true);


-- =============================================================================
-- 4. SAMPLE DATA — Rice varieties
-- =============================================================================
-- Remove or comment this section after the first run if you don't want test data.
-- Prices are in ₹ per kg.
-- =============================================================================

INSERT INTO products (name, description, price_per_litre, is_active) VALUES
  ('Basmati Rice',
   'Premium long-grain aromatic rice. Ideal for biryanis and pulaos.',
   120.00, TRUE),

  ('Sona Masoori',
   'Medium-grain, lightweight rice popular across South India. Great for everyday meals.',
   65.00, TRUE),

  ('Ponni Rice',
   'South Indian staple with a soft texture. Perfect for steamed rice and idlis.',
   55.00, TRUE),

  ('Jeera Samba',
   'Small-grain aromatic variety with a natural fragrance. Used in curd rice and temple prasadam.',
   85.00, TRUE),

  ('Brown Rice',
   'Whole-grain rice with bran intact. Higher fibre, nutty flavour — ideal for health-conscious diets.',
   90.00, TRUE),

  ('Idli Rice',
   'Short-grain parboiled rice. The preferred variety for making soft, fluffy idlis and dosas.',
   60.00, TRUE),

  ('Raw Rice (Pacha Arisi)',
   'Unprocessed raw rice. Commonly used for ceremonial cooking and traditional recipes.',
   45.00, TRUE),

  ('Heritage Red Rice',
   'Unpolished red rice rich in antioxidants. A premium variety with a distinct earthy taste.',
   110.00, FALSE)   -- set is_active=FALSE to hide from the products page
ON CONFLICT DO NOTHING;


-- =============================================================================
-- DONE
-- =============================================================================
-- Tables created:  products, orders, order_items, users
-- RLS enabled on:  products, orders, order_items
-- Policies added:  anon SELECT on products
--                  anon INSERT / SELECT / UPDATE on orders
--                  anon INSERT / SELECT on order_items
--
-- Next steps after enabling Supabase Auth (phone OTP):
--   1. Populate orders.user_id from auth.uid() in OrderModal.jsx.
--   2. ALTER TABLE orders ALTER COLUMN user_id SET NOT NULL;
--   3. Replace USING (true) on orders policies:
--        Users  → USING (user_id = auth.uid())
--        Admins → USING (EXISTS (SELECT 1 FROM users WHERE id = auth.uid() AND role = 'admin'))
--   4. Drop orders.phone once user_id is populated everywhere.
--   5. Populate the users table on signup (phone OTP callback).
-- =============================================================================
