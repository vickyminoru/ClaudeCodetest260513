export const metadata = { title: "参考リソース — 岩倉" };

// 雛形データ。将来は Supabase の knowledge_base から取得する。
const resources = [
  { kind: "考え方", title: "「受け止める」と「解決する」を分ける", body: "しんどさは、まず受け止められることで少し軽くなります。解決を急がない姿勢について。" },
  { kind: "本", title: "ミッドライフ・クライシスを扱った古典・現代書", body: "人生の後半における意味の問い直しをテーマにした書籍の紹介（運営者が追記）。" },
  { kind: "記事", title: "自営業・役員のためのセーフティネット", body: "傷病手当金が使えない立場の人が知っておきたい制度・相談先の整理。" },
];

export default function Resources() {
  return (
    <div className="container-narrow py-10">
      <h1 className="mb-2 text-2xl font-semibold text-iwakura-ink">参考リソース</h1>
      <p className="mb-6 text-sm text-iwakura-stone">立ち止まった時に助けになる、記事・考え方・本を集めています。</p>
      <div className="space-y-4">
        {resources.map((r, i) => (
          <div key={i} className="rounded-xl border border-iwakura-stone/15 bg-white p-5">
            <span className="rounded-full bg-iwakura-moss/15 px-2 py-0.5 text-xs text-iwakura-moss">{r.kind}</span>
            <h3 className="mt-2 font-semibold text-iwakura-ink">{r.title}</h3>
            <p className="mt-1 text-sm text-iwakura-stone">{r.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
