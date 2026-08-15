import type { Session, User } from '@supabase/supabase-js';
import { runtimeConfig } from '@/config/runtime';
import { isSupabaseConfigured, supabase } from '@/services/supabase/client';

export type AuthSnapshot = { user: User | null; session: Session | null; demoMode: boolean };

export class AuthService {
  readonly configured = runtimeConfig.cloudEnabled && isSupabaseConfigured;

  async getSnapshot(): Promise<AuthSnapshot> {
    if (!this.configured || !supabase) return { user: null, session: null, demoMode: true };
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return { user: data.session?.user ?? null, session: data.session, demoMode: false };
  }

  async signIn(email: string, password: string): Promise<AuthSnapshot> {
    if (!this.configured || !supabase) {
      throw new Error('Cloud accounts are disabled in the local edition.');
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return { user: data.user, session: data.session, demoMode: false };
  }

  async signUp(email: string, password: string): Promise<AuthSnapshot> {
    if (!this.configured || !supabase) {
      throw new Error('Cloud accounts are disabled in the local edition.');
    }
    const { data, error } = await supabase.auth.signUp({ email, password });
    if (error) throw error;
    return { user: data.user, session: data.session, demoMode: false };
  }

  async signOut(): Promise<void> {
    if (!this.configured || !supabase) return;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }
}
