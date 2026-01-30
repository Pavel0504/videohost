import { supabase } from './supabase';
import type {
  SignUpCredentials,
  SignInCredentials,
  AuthResponse,
  AuthUser,
} from '../types/auth';

export async function signUp(
  credentials: SignUpCredentials
): Promise<AuthResponse> {
  try {
    const { data, error } = await supabase.auth.signUp({
      email: credentials.email,
      password: credentials.password,
    });

    if (error) {
      return {
        user: null,
        error: { message: error.message, code: error.code },
      };
    }

    if (!data.user) {
      return {
        user: null,
        error: { message: 'Failed to create user account' },
      };
    }

    const { error: profileError } = await supabase.from('users').insert({
      id: data.user.id,
    });

    if (profileError) {
      return {
        user: null,
        error: { message: profileError.message },
      };
    }

    const user: AuthUser = {
      id: data.user.id,
      email: data.user.email || '',
      createdAt: data.user.created_at,
    };

    return { user, error: null };
  } catch (err) {
    return {
      user: null,
      error: {
        message: err instanceof Error ? err.message : 'Unknown error occurred',
      },
    };
  }
}

export async function signIn(
  credentials: SignInCredentials
): Promise<AuthResponse> {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: credentials.email,
      password: credentials.password,
    });

    if (error) {
      return {
        user: null,
        error: { message: error.message, code: error.code },
      };
    }

    if (!data.user) {
      return {
        user: null,
        error: { message: 'Failed to sign in' },
      };
    }

    const user: AuthUser = {
      id: data.user.id,
      email: data.user.email || '',
      createdAt: data.user.created_at,
    };

    return { user, error: null };
  } catch (err) {
    return {
      user: null,
      error: {
        message: err instanceof Error ? err.message : 'Unknown error occurred',
      },
    };
  }
}

export async function signOut(): Promise<{ error: { message: string } | null }> {
  try {
    const { error } = await supabase.auth.signOut();

    if (error) {
      return { error: { message: error.message } };
    }

    return { error: null };
  } catch (err) {
    return {
      error: {
        message: err instanceof Error ? err.message : 'Unknown error occurred',
      },
    };
  }
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return null;
    }

    return {
      id: user.id,
      email: user.email || '',
      createdAt: user.created_at,
    };
  } catch {
    return null;
  }
}

export function onAuthStateChange(
  callback: (user: AuthUser | null) => void
): () => void {
  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    (async () => {
      if (session?.user) {
        const user: AuthUser = {
          id: session.user.id,
          email: session.user.email || '',
          createdAt: session.user.created_at,
        };
        callback(user);
      } else {
        callback(null);
      }
    })();
  });

  return () => {
    data.subscription.unsubscribe();
  };
}
