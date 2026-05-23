export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  return (
    !!url &&
    !!anonKey &&
    url !== "https://your-project.supabase.co" &&
    anonKey !== "your-anon-key"
  );
}
