import { getServiceClient } from "@/lib/supabase";

export const metadata = { title: "管理 — 岩倉" };
export const dynamic = "force-dynamic";

// ⚠️ 雛形段階：この管理画面はまだ認証で保護されていません。
// 本番前に必ず Supabase Auth ＋ ADMIN_EMAILS による保護を追加してください（下部メモ参照）。
export default async function Admin() {
  const db = getServiceClient();

  let flags: any[] = [];
  let convos: any[] = [];
  if (db) {
    const [{ data: f }, { data: c }] = await Promise.all([
      db.from("flags").select("*").eq("resolved", false).order("created_at", { ascending: false }).limit(50),
      db.from("conversations").select("*").order("created_at", { ascending: false }).limit(50),
    ]);
    flags = f ?? [];
    convos = c ?? [];
  }

  return (
    <div className="container-narrow py-10">
      <h1 className="mb-2 text-2xl font-semibold text-iwakura-ink">管理ダッシュボード</h1>
      <div className="mb-6 rounded-lg bg-iwakura-sun/20 p-3 text-sm text-iwakura-ink">
        ⚠️ 雛形段階：認証が未設定です。公開前に Supabase Auth ＋ <code>ADMIN_EMAILS</code> による保護を必ず追加してください。
      </div>

      {!db && (
        <p className="text-sm text-iwakura-stone">
          Supabase が未設定です。<code>.env.local</code> に接続情報を設定すると、ここに要介入フラグと相談ログが表示されます。
        </p>
      )}

      <section className="mb-8">
        <h2 className="mb-3 font-semibold text-iwakura-ink">要介入フラグ（未対応）</h2>
        {flags.length === 0 ? (
          <p className="text-sm text-iwakura-stone">未対応のフラグはありません。</p>
        ) : (
          <ul className="space-y-2">
            {flags.map((f) => (
              <li key={f.id} className="rounded-lg border border-iwakura-stone/15 bg-white p-3 text-sm">
                <span className={`mr-2 rounded-full px-2 py-0.5 text-xs ${
                  f.type === "crisis" ? "bg-red-100 text-red-700" : "bg-iwakura-sun/30 text-iwakura-ink"
                }`}>{f.type}</span>
                会話 {f.conversation_id} / {new Date(f.created_at).toLocaleString("ja-JP")}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-3 font-semibold text-iwakura-ink">最近の相談</h2>
        {convos.length === 0 ? (
          <p className="text-sm text-iwakura-stone">まだ相談がありません。</p>
        ) : (
          <ul className="space-y-2">
            {convos.map((c) => (
              <li key={c.id} className="rounded-lg border border-iwakura-stone/15 bg-white p-3 text-sm">
                {c.title ?? "（無題）"} — <span className="text-iwakura-stone">{c.status}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
