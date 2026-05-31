import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { supabase } from '../lib/supabase';
import { CartItemWithProduct, ProductWithImages } from '../lib/supabase';
import { useAuthStore } from './index';

interface CartState {
  items: CartItemWithProduct[];
  loading: boolean;

  fetchCart: () => Promise<void>;
  addToCart: (product: ProductWithImages, quantity?: number) => Promise<void>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  clearCart: () => Promise<void>;

  getSubtotal: () => number;
  getTotalItems: () => number;
}

export const useCartStore = create<CartState>()((set, get) => ({
  items: [],
  loading: false,

  fetchCart: async () => {
    const userId = useAuthStore.getState().user?.id;
    if (!userId) {
      set({ items: [] });
      return;
    }

    set({ loading: true });
    try {
      const { data, error } = await supabase
        .from('cart_items')
        .select(`
          *,
          product:product_id (
            *,
            images:product_images (*),
            vendor:vendor_id (id, business_name, rating),
            category:category_id (id, name, slug)
          )
        `)
        .eq('user_id', userId);

      if (error) throw error;
      set({ items: data as CartItemWithProduct[] });
    } catch (error) {
      console.error('Error fetching cart:', error);
    } finally {
      set({ loading: false });
    }
  },

  addToCart: async (product, quantity = 1) => {
    const userId = useAuthStore.getState().user?.id;
    if (!userId) throw new Error('Please login to add items to cart');

    set({ loading: true });
    try {
      const existingItem = get().items.find((item) => item.product_id === product.id);

      if (existingItem) {
        await get().updateQuantity(existingItem.id, existingItem.quantity + quantity);
      } else {
        const { data, error } = await supabase
          .from('cart_items')
          .insert({
            user_id: userId,
            product_id: product.id,
            quantity,
          })
          .select(`
            *,
            product:product_id (
              *,
              images:product_images (*),
              vendor:vendor_id (id, business_name, rating),
              category:category_id (id, name, slug)
            )
          `)
          .maybeSingle();

        if (error) throw error;
        if (data) {
          set((state) => ({ items: [...state.items, data as CartItemWithProduct] }));
        }
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  updateQuantity: async (itemId, quantity) => {
    set({ loading: true });
    try {
      if (quantity <= 0) {
        await get().removeFromCart(itemId);
        return;
      }

      const { error } = await supabase
        .from('cart_items')
        .update({ quantity })
        .eq('id', itemId);

      if (error) throw error;

      set((state) => ({
        items: state.items.map((item) =>
          item.id === itemId ? { ...item, quantity } : item
        ),
      }));
    } catch (error) {
      console.error('Error updating quantity:', error);
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  removeFromCart: async (itemId) => {
    set({ loading: true });
    try {
      const { error } = await supabase.from('cart_items').delete().eq('id', itemId);
      if (error) throw error;

      set((state) => ({
        items: state.items.filter((item) => item.id !== itemId),
      }));
    } catch (error) {
      console.error('Error removing from cart:', error);
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  clearCart: async () => {
    const userId = useAuthStore.getState().user?.id;
    if (!userId) return;

    set({ loading: true });
    try {
      const { error } = await supabase.from('cart_items').delete().eq('user_id', userId);
      if (error) throw error;
      set({ items: [] });
    } catch (error) {
      console.error('Error clearing cart:', error);
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  getSubtotal: () => {
    return get().items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  },

  getTotalItems: () => {
    return get().items.reduce((acc, item) => acc + item.quantity, 0);
  },
}));
