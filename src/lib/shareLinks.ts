import { supabase } from './supabase';
import type {
  CreateShareLinkData,
  CreateShareLinkResponse,
  GetShareLinkResponse,
  SharedLink,
} from '../types/share';

function generateShareToken(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let token = '';
  for (let i = 0; i < 32; i++) {
    token += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return token;
}

export async function createShareLink(
  data: CreateShareLinkData
): Promise<CreateShareLinkResponse> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        link: null,
        error: { message: 'You must be logged in to share files' },
      };
    }

    const { data: existingFile, error: fileError } = await supabase
      .from('files')
      .select('id, user_id')
      .eq('id', data.file_id)
      .eq('user_id', user.id)
      .maybeSingle();

    if (fileError || !existingFile) {
      return {
        link: null,
        error: { message: 'File not found or you do not have permission' },
      };
    }

    const { data: existingLink, error: existingError } = await supabase
      .from('shared_links')
      .select('*')
      .eq('file_id', data.file_id)
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle<SharedLink>();

    if (existingError && existingError.code !== 'PGRST116') {
      return {
        link: null,
        error: { message: existingError.message },
      };
    }

    if (existingLink) {
      return { link: existingLink, error: null };
    }

    const shareToken = generateShareToken();

    const { data: newLink, error: createError } = await supabase
      .from('shared_links')
      .insert({
        file_id: data.file_id,
        user_id: user.id,
        share_token: shareToken,
        is_active: true,
      })
      .select()
      .maybeSingle<SharedLink>();

    if (createError) {
      return {
        link: null,
        error: { message: createError.message, code: createError.code },
      };
    }

    if (!newLink) {
      return {
        link: null,
        error: { message: 'Failed to create share link' },
      };
    }

    return { link: newLink, error: null };
  } catch (err) {
    return {
      link: null,
      error: {
        message: err instanceof Error ? err.message : 'Unknown error occurred',
      },
    };
  }
}

export async function getShareLink(
  fileId: string
): Promise<GetShareLinkResponse> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        link: null,
        error: { message: 'You must be logged in to view share links' },
      };
    }

    const { data: link, error } = await supabase
      .from('shared_links')
      .select('*')
      .eq('file_id', fileId)
      .eq('user_id', user.id)
      .eq('is_active', true)
      .maybeSingle<SharedLink>();

    if (error && error.code !== 'PGRST116') {
      return {
        link: null,
        error: { message: error.message },
      };
    }

    return { link, error: null };
  } catch (err) {
    return {
      link: null,
      error: {
        message: err instanceof Error ? err.message : 'Unknown error occurred',
      },
    };
  }
}

export async function deactivateShareLink(
  linkId: string
): Promise<{ error: { message: string } | null }> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        error: { message: 'You must be logged in to deactivate share links' },
      };
    }

    const { error } = await supabase
      .from('shared_links')
      .update({ is_active: false })
      .eq('id', linkId)
      .eq('user_id', user.id);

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

export function getShareUrl(shareToken: string): string {
  const baseUrl = window.location.origin;
  return `${baseUrl}/share/${shareToken}`;
}
