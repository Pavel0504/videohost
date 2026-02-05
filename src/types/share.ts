export interface SharedLink {
  id: string;
  file_id: string;
  user_id: string;
  share_token: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CreateShareLinkData {
  file_id: string;
}

export interface ShareLinkError {
  message: string;
  code?: string;
}

export interface CreateShareLinkResponse {
  link: SharedLink | null;
  error: ShareLinkError | null;
}

export interface GetShareLinkResponse {
  link: SharedLink | null;
  error: ShareLinkError | null;
}
