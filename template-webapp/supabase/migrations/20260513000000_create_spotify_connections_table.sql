-- Stores Spotify OAuth tokens and the connected profile for each user.
CREATE TABLE IF NOT EXISTS public.spotify_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  spotify_user_id TEXT NOT NULL,
  spotify_display_name TEXT,
  spotify_email TEXT,
  spotify_avatar_url TEXT,
  access_token TEXT NOT NULL,
  refresh_token TEXT,
  token_type TEXT NOT NULL DEFAULT 'Bearer',
  scope TEXT,
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
  last_synced_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE public.spotify_connections ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own Spotify connection"
  ON public.spotify_connections
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own Spotify connection"
  ON public.spotify_connections
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert their own Spotify connection"
  ON public.spotify_connections
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_spotify_connections_user_id ON public.spotify_connections(user_id);
CREATE INDEX IF NOT EXISTS idx_spotify_connections_expires_at ON public.spotify_connections(expires_at);

CREATE TRIGGER update_spotify_connections_updated_at
  BEFORE UPDATE ON public.spotify_connections
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();