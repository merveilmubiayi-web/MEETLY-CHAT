# MEETLY identity bridge

The mobile app keeps Supabase Auth as its compatibility session while synchronizing the verified identity into the Neon-backed API.

## Verification

The API accepts `POST /api/v1/auth/sync-supabase` only with a Supabase access token. The server validates that token against the Supabase Auth `/auth/v1/user` endpoint using the configured project URL and publishable/anon key. The server uses the verified Supabase UUID and confirmed email as the Neon identity; the client cannot choose the database user ID.

## Runtime configuration

Render must define:
- `SUPABASE_URL`: the Supabase project URL.
- `SUPABASE_ANON_KEY`: the project's publishable/anon key used to verify user sessions.

These are used only for server-side identity verification. The password is hashed with bcrypt before it is persisted in Neon. The API does not store the Supabase access token.

## Compatibility

Matching the Supabase UUID to `users.id` preserves existing Supabase profile, RLS, Realtime, and legacy app data relationships during the staged migration. The mobile client continues to use Supabase Auth for existing app data while the Neon API session is created and revoked alongside it.
