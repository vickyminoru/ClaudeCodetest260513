export const metadata = { title: "相談事例 — 岩倉" };

// 雛形データ。将来は Supabase の messages（公開許諾済み・匿名化）から生成する。
const cases = [
  {
    q: "会社を経営していますが、以前のように頑張れなくなり、自分が抜け殻のように感じます。",
    a: "まず、ここまで走ってこられたこと自体が大きなことです。「頑張れない」と感じるのは、心身が変化のサインを出しているのかもしれません。すぐに答えを出さず、いま一番こたえていることから、少しずつ言葉にしてみませんか。",
    tag: "経営者 / 燃え尽き",
  },
  {
    q: "フリーランスで、体調を崩しても収入が止まるだけ。誰にも頼れない気がします。",
    a: "収入と健康の両方が肩にかかっている状態は、本当に重いものです。ひとりで抱え込む必要はありません。使える制度や相談先を一緒に整理することもできます。まずは、いまの生活で一番心配なところを聞かせてください。",
    tag: "フリーランス / 孤立",
  },
];

export default function Cases() {
  return (
    <div className="container-narrow py-10">
      <h1 className="mb-2 text-2xl font-semibold text-iwakura-ink">相談事例</h1>
      <p className="mb-6 text-sm text-iwakura-stone">
        実際にどんな相談があり、どんな受け止めをしているかの例です（すべて匿名・許諾済みの想定）。
      </p>
      <div className="space-y-5">
        {cases.map((c, i) => (
          <div key={i} className="rounded-xl border border-iwakura-stone/15 bg-white p-5">
            <span className="rounded-full bg-iwakura-sun/25 px-2 py-0.5 text-xs text-iwakura-ink">{c.tag}</span>
            <p className="mt-3 rounded-lg bg-iwakura-mist p-3 text-sm text-iwakura-ink">相談：{c.q}</p>
            <p className="mt-2 rounded-lg bg-iwakura-moss/10 p-3 text-sm text-iwakura-ink">
              <span className="mr-1 text-xs text-iwakura-moss">岩倉より</span>
              {c.a}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
