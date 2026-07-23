import { createClient, SupabaseClient } from "@supabase/supabase-js";

// ブラウザ / 一般用（anon key + RLS）。環境変数が無い場合は null を返し、
// UI 側でグレースフルにフォールバックできるようにする（雛形段階でも画面は表示できる）。
export function getBrowserClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return null;
  return createClient(url, anon);
}

// サーバー専用（service role）。RLS を迂回するため API ルートでのみ使用すること。
export function getServiceClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, { auth: { persistSession: false } });
}
