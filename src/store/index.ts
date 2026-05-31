import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { Profile, Vendor } from '../lib/supabase';

interface AuthState {
  user: User | null;
  session: Session | null;
  profile: Profile | null;
  vendor: Vendor | null;
  loading: boolean;
  initialized: boolean;
  error: string | null;

  setUser: (user: User | null, session: Session | null) => void;
  setProfile: (profile: Profile | null) => void;
  setVendor: (vendor: Vendor | null) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  clearError: () => void;

  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, fullName: string, role: 'customer' | 'vendor') => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<void>;
  createVendorProfile: (vendorData: {
    business_name: string;
    business_email: string;
    business_phone: string;
    business_address_line1: string;
    business_city: string;
    business_state: string;
    business_postal_code: string;
  }) => Promise<void>;
  fetchProfile: () => Promise<void>;

  isAdmin: () => boolean;
  isVendor: () => boolean;
  isCustomer: () => boolean;
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  session: null,
  profile: null,
  vendor: null,
  loading: false,
  initialized: false,
  error: null,

  setUser: (user, session) => set({ user, session, initialized: true }),
  setProfile: (profile) => set({ profile }),
  setVendor: (vendor) => set({ vendor }),
  setLoading: (loading) => set({ loading }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),

  signIn: async (email, password) => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      set({ user: data.user, session: data.session });

      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user!.id)
        .maybeSingle();

      set({ profile });

      if (profile?.role === 'vendor') {
        const { data: vendor } = await supabase
          .from('vendors')
          .select('*')
          .eq('user_id', data.user!.id)
          .maybeSingle();
        set({ vendor });
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An error occurred';
      set({ error: message });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  signUp: async (email, password, fullName, role) => {
    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });
      if (error) throw error;
      if (!data.user) throw new Error('Failed to create account');

      const { error: profileError } = await supabase.from('profiles').insert({
        id: data.user.id,
        email: data.user.email!,
        full_name: fullName,
        role,
      });

      if (profileError) throw profileError;
      set({ user: data.user, session: data.session });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An error occurred';
      set({ error: message });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  signOut: async () => {
    set({ loading: true });
    try {
      await supabase.auth.signOut();
      set({ user: null, session: null, profile: null, vendor: null });
    } finally {
      set({ loading: false });
    }
  },

  updateProfile: async (updates) => {
    const { user } = get();
    if (!user) return;

    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id)
        .select()
        .maybeSingle();

      if (error) throw error;
      set({ profile: data });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An error occurred';
      set({ error: message });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  createVendorProfile: async (vendorData) => {
    const { user } = get();
    if (!user) throw new Error('Not authenticated');

    set({ loading: true, error: null });
    try {
      const { data, error } = await supabase
        .from('vendors')
        .insert({
          user_id: user.id,
          ...vendorData,
        })
        .select()
        .maybeSingle();

      if (error) throw error;
      set({ vendor: data });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An error occurred';
      set({ error: message });
      throw error;
    } finally {
      set({ loading: false });
    }
  },

  fetchProfile: async () => {
    const { user } = get();
    if (!user) return;

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle();

      set({ profile });

      if (profile?.role === 'vendor') {
        const { data: vendor } = await supabase
          .from('vendors')
          .select('*')
          .eq('user_id', user.id)
          .maybeSingle();
        set({ vendor });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  },

  isAdmin: () => get().profile?.role === 'admin',
  isVendor: () => get().profile?.role === 'vendor',
  isCustomer: () => get().profile?.role === 'customer',
}));

export const initializeAuth = () => {
  supabase.auth.getSession().then(({ data: { session } }) => {
    useAuthStore.getState().setUser(session?.user ?? null, session);
    if (session?.user) {
      useAuthStore.getState().fetchProfile();
    }
  });

  supabase.auth.onAuthStateChange((_event, session) => {
    useAuthStore.getState().setUser(session?.user ?? null, session);
    if (session?.user) {
      useAuthStore.getState().fetchProfile();
    } else {
      useAuthStore.getState().setProfile(null);
      useAuthStore.getState().setVendor(null);
    }
  });
};
