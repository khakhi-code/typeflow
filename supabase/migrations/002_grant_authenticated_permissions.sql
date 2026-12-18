-- Fix "permission denied for table user_settings" (and sibling tables)
-- Row Level Security policies still enforce auth.uid() = user_id on every row,
-- but PostgreSQL also requires table-level privileges for the authenticated role.

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on table
  public.profiles,
  public.user_settings,
  public.user_statistics,
  public.typing_sessions,
  public.lesson_progress,
  public.achievements,
  public.custom_texts
to authenticated;
