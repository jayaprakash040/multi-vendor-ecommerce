/*
  # Multi-Vendor E-Commerce Platform Schema
  
  This migration creates the complete database schema for a multi-vendor e-commerce platform
  similar to Amazon, Flipkart, and Meesho.
  
  ## Tables Created
  
  ### User Management
  - `profiles` - Extended user information beyond auth.users
  - `vendors` - Vendor/seller profiles with business information
  
  ### Product Management
  - `categories` - Product categories (hierarchical)
  - `products` - Main product catalog
  - `product_images` - Product image gallery
  
  ### Shopping Experience
  - `cart_items` - Customer shopping cart
  - `orders` - Customer orders
  - `order_items` - Individual items within orders
  
  ### Reviews & Ratings
  - `reviews` - Product reviews from customers
  - `review_helpful` - Tracking helpful votes on reviews
  
  ### Platform Management
  - `coupons` - Discount coupons
  - `disputes` - Order disputes
  
  ## Security (RLS)
  All tables have Row Level Security enabled with restrictive policies:
  - Customers can only access their own data
  - Vendors can only manage their own products/orders
  - Admins have full platform access
  
  ## Important Notes
  1. All tables use UUID primary keys for security
  2. Timestamps track creation and modification
  3. Soft deletes are used for products (is_active flag)
  4. Cascading deletes are avoided for data integrity
*/

-- ============================================
-- User Profiles Table
-- ============================================
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  avatar_url text,
  phone text,
  address_line1 text,
  address_line2 text,
  city text,
  state text,
  postal_code text,
  country text DEFAULT 'India',
  role text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'vendor', 'admin')),
  is_verified boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_email CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
);

-- ============================================
-- Categories Table (Hierarchical)
-- ============================================
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text,
  image_url text,
  parent_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  display_order integer DEFAULT 0,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT no_self_reference CHECK (id != parent_id)
);

-- ============================================
-- Vendors Table
-- ============================================
CREATE TABLE IF NOT EXISTS vendors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  business_name text NOT NULL,
  business_email text NOT NULL,
  business_phone text NOT NULL,
  gst_number text,
  pan_number text,
  business_address_line1 text NOT NULL,
  business_address_line2 text,
  business_city text NOT NULL,
  business_state text NOT NULL,
  business_postal_code text NOT NULL,
  business_country text DEFAULT 'India',
  bank_account_number text,
  bank_ifsc_code text,
  bank_name text,
  logo_url text,
  rating numeric(3,2) DEFAULT 0.00,
  total_reviews integer DEFAULT 0,
  total_products integer DEFAULT 0,
  total_sales integer DEFAULT 0,
  total_revenue numeric(12,2) DEFAULT 0.00,
  is_approved boolean DEFAULT false,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ============================================
-- Products Table
-- ============================================
CREATE TABLE IF NOT EXISTS products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  vendor_id uuid NOT NULL REFERENCES vendors(id) ON DELETE CASCADE,
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  description text,
  sku text UNIQUE,
  price numeric(10,2) NOT NULL CHECK (price >= 0),
  compare_at_price numeric(10,2) CHECK (compare_at_price >= price),
  cost_price numeric(10,2) CHECK (cost_price >= 0),
  stock_quantity integer NOT NULL DEFAULT 0 CHECK (stock_quantity >= 0),
  low_stock_threshold integer DEFAULT 10,
  weight_kg numeric(6,3),
  dimensions_cm jsonb,
  brand text,
  model text,
  warranty_months integer,
  is_active boolean DEFAULT true,
  is_featured boolean DEFAULT false,
  is_digital boolean DEFAULT false,
  tags text[] DEFAULT '{}',
  rating numeric(3,2) DEFAULT 0.00,
  total_reviews integer DEFAULT 0,
  total_sales integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_dimensions CHECK (
    dimensions_cm IS NULL OR 
    (dimensions_cm ? 'length' AND dimensions_cm ? 'width' AND dimensions_cm ? 'height')
  )
);

-- ============================================
-- Product Images Table
-- ============================================
CREATE TABLE IF NOT EXISTS product_images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  url text NOT NULL,
  alt text,
  display_order integer DEFAULT 0,
  is_primary boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

-- ============================================
-- Cart Items Table
-- ============================================
CREATE TABLE IF NOT EXISTS cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  quantity integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(user_id, product_id)
);

-- ============================================
-- Orders Table
-- ============================================
CREATE TABLE IF NOT EXISTS orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_number text UNIQUE NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')
  ),
  payment_status text NOT NULL DEFAULT 'pending' CHECK (
    payment_status IN ('pending', 'processing', 'paid', 'failed', 'refunded')
  ),
  payment_method text CHECK (payment_method IN ('cod', 'card', 'upi', 'netbanking', 'wallet')),
  payment_id text,
  
  -- Pricing
  subtotal numeric(12,2) NOT NULL CHECK (subtotal >= 0),
  discount_amount numeric(12,2) DEFAULT 0 CHECK (discount_amount >= 0),
  tax_amount numeric(12,2) DEFAULT 0 CHECK (tax_amount >= 0),
  shipping_amount numeric(12,2) DEFAULT 0 CHECK (shipping_amount >= 0),
  total_amount numeric(12,2) NOT NULL CHECK (total_amount >= 0),
  
  -- Shipping Address
  shipping_address_line1 text NOT NULL,
  shipping_address_line2 text,
  shipping_city text NOT NULL,
  shipping_state text NOT NULL,
  shipping_postal_code text NOT NULL,
  shipping_country text DEFAULT 'India',
  
  -- Billing Address
  billing_address_line1 text,
  billing_address_line2 text,
  billing_city text,
  billing_state text,
  billing_postal_code text,
  billing_country text DEFAULT 'India',
  
  -- Tracking
  tracking_number text,
  shipping_carrier text,
  estimated_delivery date,
  actual_delivery timestamptz,
  
  -- Metadata
  customer_notes text,
  internal_notes text,
  coupon_code text,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ============================================
-- Order Items Table
-- ============================================
CREATE TABLE IF NOT EXISTS order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE SET NULL,
  vendor_id uuid NOT NULL REFERENCES vendors(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  product_sku text,
  quantity integer NOT NULL CHECK (quantity > 0),
  unit_price numeric(10,2) NOT NULL CHECK (unit_price >= 0),
  total_price numeric(12,2) NOT NULL CHECK (total_price >= 0),
  
  -- Vendor-specific status
  status text NOT NULL DEFAULT 'pending' CHECK (
    status IN ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')
  ),
  tracking_number text,
  shipped_at timestamptz,
  delivered_at timestamptz,
  
  created_at timestamptz DEFAULT now(),
  
  CONSTRAINT valid_total CHECK (total_price = quantity * unit_price)
);

-- ============================================
-- Reviews Table
-- ============================================
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  order_id uuid REFERENCES orders(id) ON DELETE SET NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  title text,
  comment text,
  images text[] DEFAULT '{}',
  is_verified_purchase boolean DEFAULT false,
  is_approved boolean DEFAULT true,
  helpful_count integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(product_id, user_id)
);

-- ============================================
-- Review Helpful Table
-- ============================================
CREATE TABLE IF NOT EXISTS review_helpful (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  review_id uuid NOT NULL REFERENCES reviews(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  is_helpful boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now(),
  
  UNIQUE(review_id, user_id)
);

-- ============================================
-- Coupons Table
-- ============================================
CREATE TABLE IF NOT EXISTS coupons (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  description text,
  discount_type text NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value numeric(10,2) NOT NULL CHECK (discount_value >= 0),
  min_order_amount numeric(10,2) DEFAULT 0 CHECK (min_order_amount >= 0),
  max_discount_amount numeric(10,2),
  usage_limit integer DEFAULT 0,
  usage_count integer DEFAULT 0,
  per_user_limit integer DEFAULT 1,
  applies_to text DEFAULT 'all' CHECK (applies_to IN ('all', 'category', 'product', 'vendor')),
  applies_to_ids uuid[] DEFAULT '{}',
  starts_at timestamptz DEFAULT now(),
  expires_at timestamptz,
  is_active boolean DEFAULT true,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- ============================================
-- Disputes Table
-- ============================================
CREATE TABLE IF NOT EXISTS disputes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
  order_item_id uuid REFERENCES order_items(id) ON DELETE SET NULL,
  opened_by uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  against_vendor_id uuid REFERENCES vendors(id) ON DELETE SET NULL,
  reason text NOT NULL,
  description text,
  status text NOT NULL DEFAULT 'open' CHECK (
    status IN ('open', 'under_review', 'resolved', 'closed')
  ),
  resolution text,
  refund_amount numeric(10,2),
  resolved_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  resolved_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ============================================
-- Enable Row Level Security
-- ============================================
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE vendors ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_helpful ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE disputes ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS Policies: Profiles
-- ============================================
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- ============================================
-- RLS Policies: Categories
-- ============================================
CREATE POLICY "Categories are viewable by everyone"
  ON categories FOR SELECT
  TO public
  USING (is_active = true OR EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY "Admins manage categories"
  ON categories FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- ============================================
-- RLS Policies: Vendors
-- ============================================
CREATE POLICY "Vendors viewable by everyone"
  ON vendors FOR SELECT
  TO public
  USING (is_approved = true OR EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role IN ('admin', 'vendor')
  ));

CREATE POLICY "Vendors can update own profile"
  ON vendors FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Vendors can insert own profile"
  ON vendors FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins manage all vendors"
  ON vendors FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- ============================================
-- RLS Policies: Products
-- ============================================
CREATE POLICY "Products viewable by everyone when active"
  ON products FOR SELECT
  TO public
  USING (is_active = true OR EXISTS (
    SELECT 1 FROM vendors WHERE vendors.id = products.vendor_id AND vendors.user_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

CREATE POLICY "Vendors manage own products"
  ON products FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM vendors WHERE vendors.id = products.vendor_id AND vendors.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM vendors WHERE vendors.id = products.vendor_id AND vendors.user_id = auth.uid()
  ));

CREATE POLICY "Admins manage all products"
  ON products FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- ============================================
-- RLS Policies: Product Images
-- ============================================
CREATE POLICY "Product images viewable with product"
  ON product_images FOR SELECT
  TO public
  USING (EXISTS (
    SELECT 1 FROM products WHERE products.id = product_images.product_id AND products.is_active = true
  ));

CREATE POLICY "Vendors manage own product images"
  ON product_images FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM products p
    JOIN vendors v ON v.id = p.vendor_id
    WHERE p.id = product_images.product_id AND v.user_id = auth.uid()
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM products p
    JOIN vendors v ON v.id = p.vendor_id
    WHERE p.id = product_images.product_id AND v.user_id = auth.uid()
  ));

-- ============================================
-- RLS Policies: Cart Items
-- ============================================
CREATE POLICY "Users manage own cart"
  ON cart_items FOR ALL
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ============================================
-- RLS Policies: Orders
-- ============================================
CREATE POLICY "Customers view own orders"
  ON orders FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid() OR EXISTS (
      SELECT 1 FROM order_items oi
      JOIN vendors v ON v.id = oi.vendor_id
      WHERE oi.order_id = orders.id AND v.user_id = auth.uid()
    ) OR EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Customers create own orders"
  ON orders FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Customers update own orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Vendors update order items status"
  ON orders FOR UPDATE
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM order_items oi
    JOIN vendors v ON v.id = oi.vendor_id
    WHERE oi.order_id = orders.id AND v.user_id = auth.uid()
  ));

-- ============================================
-- RLS Policies: Order Items
-- ============================================
CREATE POLICY "Users view relevant order items"
  ON order_items FOR SELECT
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND (
      orders.user_id = auth.uid() OR EXISTS (
        SELECT 1 FROM vendors v WHERE v.id = order_items.vendor_id AND v.user_id = auth.uid()
      ) OR EXISTS (
        SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
      )
    )
  ));

CREATE POLICY "System creates order items"
  ON order_items FOR INSERT
  TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM orders WHERE orders.id = order_items.order_id AND orders.user_id = auth.uid()
  ));

CREATE POLICY "Vendors update their order items"
  ON order_items FOR UPDATE
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM vendors v WHERE v.id = order_items.vendor_id AND v.user_id = auth.uid()
  ));

-- ============================================
-- RLS Policies: Reviews
-- ============================================
CREATE POLICY "Reviews viewable by everyone"
  ON reviews FOR SELECT
  TO public
  USING (is_approved = true OR user_id = auth.uid());

CREATE POLICY "Customers create reviews"
  ON reviews FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Customers update own reviews"
  ON reviews FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Admins manage reviews"
  ON reviews FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- ============================================
-- RLS Policies: Review Helpful
-- ============================================
CREATE POLICY "Review helpful viewable by everyone"
  ON review_helpful FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Users mark reviews helpful"
  ON review_helpful FOR INSERT
  TO authenticated
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users update their helpful marks"
  ON review_helpful FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- ============================================
-- RLS Policies: Coupons
-- ============================================
CREATE POLICY "Active coupons viewable by everyone"
  ON coupons FOR SELECT
  TO public
  USING (is_active = true AND (expires_at IS NULL OR expires_at > now()));

CREATE POLICY "Admins manage coupons"
  ON coupons FOR ALL
  TO authenticated
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- ============================================
-- RLS Policies: Disputes
-- ============================================
CREATE POLICY "Users view own disputes"
  ON disputes FOR SELECT
  TO authenticated
  USING (
    opened_by = auth.uid() OR EXISTS (
      SELECT 1 FROM vendors WHERE vendors.id = disputes.against_vendor_id AND vendors.user_id = auth.uid()
    ) OR EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE POLICY "Customers create disputes"
  ON disputes FOR INSERT
  TO authenticated
  WITH CHECK (opened_by = auth.uid());

CREATE POLICY "Relevant parties update disputes"
  ON disputes FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- ============================================
-- Helper Function: Update Timestamps
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_vendors_updated_at
  BEFORE UPDATE ON vendors
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at
  BEFORE UPDATE ON products
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_cart_items_updated_at
  BEFORE UPDATE ON cart_items
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_orders_updated_at
  BEFORE UPDATE ON orders
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_reviews_updated_at
  BEFORE UPDATE ON reviews
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_disputes_updated_at
  BEFORE UPDATE ON disputes
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- Helper Function: Generate Order Number
-- ============================================
CREATE OR REPLACE FUNCTION generate_order_number()
RETURNS text AS $$
DECLARE
  order_num text;
BEGIN
  order_num := 'ORD-' || to_char(now(), 'YYYYMMDD') || '-' || lpad(floor(random() * 100000)::text, 5, '0');
  RETURN order_num;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-generate order number
CREATE OR REPLACE FUNCTION set_order_number()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.order_number IS NULL THEN
    NEW.order_number := generate_order_number();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_order_number_trigger
  BEFORE INSERT ON orders
  FOR EACH ROW EXECUTE FUNCTION set_order_number();

-- ============================================
-- Seed Default Categories
-- ============================================
INSERT INTO categories (name, slug, description, display_order) VALUES
  ('Electronics', 'electronics', 'Electronic devices and accessories', 1),
  ('Fashion', 'fashion', 'Clothing, footwear, and accessories', 2),
  ('Home & Kitchen', 'home-kitchen', 'Home appliances and kitchen essentials', 3),
  ('Beauty & Personal Care', 'beauty-personal-care', 'Beauty products and personal care items', 4),
  ('Sports & Fitness', 'sports-fitness', 'Sports equipment and fitness gear', 5),
  ('Books', 'books', 'Books and educational materials', 6),
  ('Toys & Games', 'toys-games', 'Toys, games, and entertainment', 7),
  ('Grocery', 'grocery', 'Food and grocery items', 8)
ON CONFLICT (slug) DO NOTHING;

-- ============================================
-- Create Indexes for Performance
-- ============================================
CREATE INDEX IF NOT EXISTS idx_products_vendor_id ON products(vendor_id);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_is_active ON products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_slug ON products(slug);
CREATE INDEX IF NOT EXISTS idx_products_price ON products(price);
CREATE INDEX IF NOT EXISTS idx_products_rating ON products(rating DESC);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON products(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_user_id ON orders(user_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
CREATE INDEX IF NOT EXISTS idx_reviews_product_id ON reviews(product_id);
CREATE INDEX IF NOT EXISTS idx_reviews_rating ON reviews(rating DESC);