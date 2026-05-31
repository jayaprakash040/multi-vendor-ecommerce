import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          full_name: string | null;
          avatar_url: string | null;
          phone: string | null;
          address_line1: string | null;
          address_line2: string | null;
          city: string | null;
          state: string | null;
          postal_code: string | null;
          country: string;
          role: 'customer' | 'vendor' | 'admin';
          is_verified: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          full_name?: string | null;
          avatar_url?: string | null;
          phone?: string | null;
          address_line1?: string | null;
          address_line2?: string | null;
          city?: string | null;
          state?: string | null;
          postal_code?: string | null;
          country?: string;
          role?: 'customer' | 'vendor' | 'admin';
          is_verified?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          full_name?: string | null;
          avatar_url?: string | null;
          phone?: string | null;
          address_line1?: string | null;
          address_line2?: string | null;
          city?: string | null;
          state?: string | null;
          postal_code?: string | null;
          country?: string;
          role?: 'customer' | 'vendor' | 'admin';
          is_verified?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      vendors: {
        Row: {
          id: string;
          user_id: string;
          business_name: string;
          business_email: string;
          business_phone: string;
          gst_number: string | null;
          pan_number: string | null;
          business_address_line1: string;
          business_address_line2: string | null;
          business_city: string;
          business_state: string;
          business_postal_code: string;
          business_country: string;
          bank_account_number: string | null;
          bank_ifsc_code: string | null;
          bank_name: string | null;
          logo_url: string | null;
          rating: number;
          total_reviews: number;
          total_products: number;
          total_sales: number;
          total_revenue: number;
          is_approved: boolean;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          business_name: string;
          business_email: string;
          business_phone: string;
          gst_number?: string | null;
          pan_number?: string | null;
          business_address_line1: string;
          business_address_line2?: string | null;
          business_city: string;
          business_state: string;
          business_postal_code: string;
          business_country?: string;
          bank_account_number?: string | null;
          bank_ifsc_code?: string | null;
          bank_name?: string | null;
          logo_url?: string | null;
          rating?: number;
          total_reviews?: number;
          total_products?: number;
          total_sales?: number;
          total_revenue?: number;
          is_approved?: boolean;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          business_name?: string;
          business_email?: string;
          business_phone?: string;
          gst_number?: string | null;
          pan_number?: string | null;
          business_address_line1?: string;
          business_address_line2?: string | null;
          business_city?: string;
          business_state?: string;
          business_postal_code?: string;
          business_country?: string;
          bank_account_number?: string | null;
          bank_ifsc_code?: string | null;
          bank_name?: string | null;
          logo_url?: string | null;
          rating?: number;
          total_reviews?: number;
          total_products?: number;
          total_sales?: number;
          total_revenue?: number;
          is_approved?: boolean;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      categories: {
        Row: {
          id: string;
          name: string;
          slug: string;
          description: string | null;
          image_url: string | null;
          parent_id: string | null;
          display_order: number;
          is_active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          description?: string | null;
          image_url?: string | null;
          parent_id?: string | null;
          display_order?: number;
          is_active?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          image_url?: string | null;
          parent_id?: string | null;
          display_order?: number;
          is_active?: boolean;
          created_at?: string;
        };
      };
      products: {
        Row: {
          id: string;
          vendor_id: string;
          category_id: string | null;
          name: string;
          slug: string;
          description: string | null;
          sku: string | null;
          price: number;
          compare_at_price: number | null;
          cost_price: number | null;
          stock_quantity: number;
          low_stock_threshold: number;
          weight_kg: number | null;
          dimensions_cm: Json | null;
          brand: string | null;
          model: string | null;
          warranty_months: number | null;
          is_active: boolean;
          is_featured: boolean;
          is_digital: boolean;
          tags: string[];
          rating: number;
          total_reviews: number;
          total_sales: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          vendor_id: string;
          category_id?: string | null;
          name: string;
          slug: string;
          description?: string | null;
          sku?: string | null;
          price: number;
          compare_at_price?: number | null;
          cost_price?: number | null;
          stock_quantity?: number;
          low_stock_threshold?: number;
          weight_kg?: number | null;
          dimensions_cm?: Json | null;
          brand?: string | null;
          model?: string | null;
          warranty_months?: number | null;
          is_active?: boolean;
          is_featured?: boolean;
          is_digital?: boolean;
          tags?: string[];
          rating?: number;
          total_reviews?: number;
          total_sales?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          vendor_id?: string;
          category_id?: string | null;
          name?: string;
          slug?: string;
          description?: string | null;
          sku?: string | null;
          price?: number;
          compare_at_price?: number | null;
          cost_price?: number | null;
          stock_quantity?: number;
          low_stock_threshold?: number;
          weight_kg?: number | null;
          dimensions_cm?: Json | null;
          brand?: string | null;
          model?: string | null;
          warranty_months?: number | null;
          is_active?: boolean;
          is_featured?: boolean;
          is_digital?: boolean;
          tags?: string[];
          rating?: number;
          total_reviews?: number;
          total_sales?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      product_images: {
        Row: {
          id: string;
          product_id: string;
          url: string;
          alt: string | null;
          display_order: number;
          is_primary: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          url: string;
          alt?: string | null;
          display_order?: number;
          is_primary?: boolean;
          created_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          url?: string;
          alt?: string | null;
          display_order?: number;
          is_primary?: boolean;
          created_at?: string;
        };
      };
      cart_items: {
        Row: {
          id: string;
          user_id: string;
          product_id: string;
          quantity: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          product_id: string;
          quantity?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          product_id?: string;
          quantity?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      orders: {
        Row: {
          id: string;
          user_id: string;
          order_number: string;
          status: string;
          payment_status: string;
          payment_method: string | null;
          payment_id: string | null;
          subtotal: number;
          discount_amount: number;
          tax_amount: number;
          shipping_amount: number;
          total_amount: number;
          shipping_address_line1: string;
          shipping_address_line2: string | null;
          shipping_city: string;
          shipping_state: string;
          shipping_postal_code: string;
          shipping_country: string;
          billing_address_line1: string | null;
          billing_address_line2: string | null;
          billing_city: string | null;
          billing_state: string | null;
          billing_postal_code: string | null;
          billing_country: string;
          tracking_number: string | null;
          shipping_carrier: string | null;
          estimated_delivery: string | null;
          actual_delivery: string | null;
          customer_notes: string | null;
          internal_notes: string | null;
          coupon_code: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          user_id: string;
          order_number?: string;
          status?: string;
          payment_status?: string;
          payment_method?: string | null;
          payment_id?: string | null;
          subtotal: number;
          discount_amount?: number;
          tax_amount?: number;
          shipping_amount?: number;
          total_amount: number;
          shipping_address_line1: string;
          shipping_address_line2?: string | null;
          shipping_city: string;
          shipping_state: string;
          shipping_postal_code: string;
          shipping_country?: string;
          billing_address_line1?: string | null;
          billing_address_line2?: string | null;
          billing_city?: string | null;
          billing_state?: string | null;
          billing_postal_code?: string | null;
          billing_country?: string;
          tracking_number?: string | null;
          shipping_carrier?: string | null;
          estimated_delivery?: string | null;
          actual_delivery?: string | null;
          customer_notes?: string | null;
          internal_notes?: string | null;
          coupon_code?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          order_number?: string;
          status?: string;
          payment_status?: string;
          payment_method?: string | null;
          payment_id?: string | null;
          subtotal?: number;
          discount_amount?: number;
          tax_amount?: number;
          shipping_amount?: number;
          total_amount?: number;
          shipping_address_line1?: string;
          shipping_address_line2?: string | null;
          shipping_city?: string;
          shipping_state?: string;
          shipping_postal_code?: string;
          shipping_country?: string;
          billing_address_line1?: string | null;
          billing_address_line2?: string | null;
          billing_city?: string | null;
          billing_state?: string | null;
          billing_postal_code?: string | null;
          billing_country?: string;
          tracking_number?: string | null;
          shipping_carrier?: string | null;
          estimated_delivery?: string | null;
          actual_delivery?: string | null;
          customer_notes?: string | null;
          internal_notes?: string | null;
          coupon_code?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      order_items: {
        Row: {
          id: string;
          order_id: string;
          product_id: string | null;
          vendor_id: string | null;
          product_name: string;
          product_sku: string | null;
          quantity: number;
          unit_price: number;
          total_price: number;
          status: string;
          tracking_number: string | null;
          shipped_at: string | null;
          delivered_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          product_id?: string | null;
          vendor_id?: string | null;
          product_name: string;
          product_sku?: string | null;
          quantity: number;
          unit_price: number;
          total_price: number;
          status?: string;
          tracking_number?: string | null;
          shipped_at?: string | null;
          delivered_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          product_id?: string | null;
          vendor_id?: string | null;
          product_name?: string;
          product_sku?: string | null;
          quantity?: number;
          unit_price?: number;
          total_price?: number;
          status?: string;
          tracking_number?: string | null;
          shipped_at?: string | null;
          delivered_at?: string | null;
          created_at?: string;
        };
      };
      reviews: {
        Row: {
          id: string;
          product_id: string;
          user_id: string;
          order_id: string | null;
          rating: number;
          title: string | null;
          comment: string | null;
          images: string[];
          is_verified_purchase: boolean;
          is_approved: boolean;
          helpful_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          product_id: string;
          user_id: string;
          order_id?: string | null;
          rating: number;
          title?: string | null;
          comment?: string | null;
          images?: string[];
          is_verified_purchase?: boolean;
          is_approved?: boolean;
          helpful_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          product_id?: string;
          user_id?: string;
          order_id?: string | null;
          rating?: number;
          title?: string | null;
          comment?: string | null;
          images?: string[];
          is_verified_purchase?: boolean;
          is_approved?: boolean;
          helpful_count?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      coupons: {
        Row: {
          id: string;
          code: string;
          description: string | null;
          discount_type: string;
          discount_value: number;
          min_order_amount: number;
          max_discount_amount: number | null;
          usage_limit: number;
          usage_count: number;
          per_user_limit: number;
          applies_to: string;
          applies_to_ids: string[];
          starts_at: string;
          expires_at: string | null;
          is_active: boolean;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          code: string;
          description?: string | null;
          discount_type: string;
          discount_value: number;
          min_order_amount?: number;
          max_discount_amount?: number | null;
          usage_limit?: number;
          usage_count?: number;
          per_user_limit?: number;
          applies_to?: string;
          applies_to_ids?: string[];
          starts_at?: string;
          expires_at?: string | null;
          is_active?: boolean;
          created_by?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          code?: string;
          description?: string | null;
          discount_type?: string;
          discount_value?: number;
          min_order_amount?: number;
          max_discount_amount?: number | null;
          usage_limit?: number;
          usage_count?: number;
          per_user_limit?: number;
          applies_to?: string;
          applies_to_ids?: string[];
          starts_at?: string;
          expires_at?: string | null;
          is_active?: boolean;
          created_by?: string | null;
          created_at?: string;
        };
      };
    };
  };
}

export type Profile = Database['public']['Tables']['profiles']['Row'];
export type Vendor = Database['public']['Tables']['vendors']['Row'];
export type Category = Database['public']['Tables']['categories']['Row'];
export type Product = Database['public']['Tables']['products']['Row'];
export type ProductImage = Database['public']['Tables']['product_images']['Row'];
export type CartItem = Database['public']['Tables']['cart_items']['Row'];
export type Order = Database['public']['Tables']['orders']['Row'];
export type OrderItem = Database['public']['Tables']['order_items']['Row'];
export type Review = Database['public']['Tables']['reviews']['Row'];
export type Coupon = Database['public']['Tables']['coupons']['Row'];

export type ProductWithImages = Product & {
  images: ProductImage[];
  vendor: Pick<Vendor, 'id' | 'business_name' | 'rating'>;
  category: Pick<Category, 'id' | 'name' | 'slug'> | null;
};

export type CartItemWithProduct = CartItem & {
  product: ProductWithImages;
};

export type OrderWithItems = Order & {
  items: (OrderItem & {
    product: ProductWithImages | null;
  })[];
};
