CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE shops (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  shop_domain text NOT NULL,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  shop_id uuid NOT NULL REFERENCES shops(id),
  shop_customer_id text NOT NULL,
  email text,
  first_name text,
  last_name text,
  UNIQUE (shop_id, shop_customer_id)
);

CREATE TABLE products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  shop_id uuid NOT NULL REFERENCES shops(id),
  shop_product_id text NOT NULL,
  title text,
  price_cents bigint,
  UNIQUE (shop_id, shop_product_id)
);

CREATE TABLE orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  shop_id uuid NOT NULL REFERENCES shops(id),
  shop_order_id text NOT NULL,
  customer_id uuid,
  total_amount_cents bigint DEFAULT 0,
  currency text,
  created_at timestamptz,
  UNIQUE (shop_id, shop_order_id)
);

CREATE TABLE events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id),
  shop_id uuid NOT NULL REFERENCES shops(id),
  type text NOT NULL,
  payload jsonb,
  created_at timestamptz DEFAULT now()
);
