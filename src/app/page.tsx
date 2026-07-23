import Link from "next/link";
import ChatWidget from "@/components/ChatWidget";

export default function Home() {
  return (
    <div className="container-narrow py-10">
      {/* ヒーロー */}
      <section className="mb-8 text-center">
        <h1 className="text-3xl font-semibold tracking-wide text-iwakura-ink sm:text-4xl">まず、受け止めます。</h1>
        <p className="mx-auto mt-4 max-w-xl text-iwakura-stone">
          岩倉（いわくら）は、神が降り立つ場所。人生の混乱期に、自分を超えた拠り所へ、そっとグラウンディングするための居場所です。
        </p>
      </section>

      {/* チャット相談スペース */}
      <section className="mb-12">
        <ChatWidget />
      </section>

      {/* 導線カード */}
      <section className="grid gap-4 sm:grid-cols-3">
        <Card href="/about" title="なぜ、この場所を" body="どんな背景から岩倉を作ったのか。運営者の想いと「岩倉」という名前の意味。" />
        <Card href="/resources" title="参考リソース" body="立ち止まった時に助けになる記事・考え方・本を紹介しています。" />
        <Card href="/cases" title="相談事例" body="他の方がどんな相談をし、どんな受け止めを得たかの事例集です。" />
      </section>

      {/* 緊急バナー */}
      <section className="mt-8 rounded-xl border border-iwakura-sun/50 bg-iwakura-sun/15 p-4 text-sm text-iwakura-ink">
        いま、とてもつらい・危険を感じている方へ。ためらわず{" "}
        <Link href="/safety" className="font-semibold underline">緊急の窓口</Link> をご覧ください。あなたはひとりではありません。
      </section>
    </div>
  );
}

function Card({ href, title, body }: { href: string; title: string; body: string }) {
  return (
    <Link
      href={href}
      className="block rounded-xl border border-iwakura-stone/15 bg-white p-5 transition hover:border-iwakura-moss/50 hover:shadow-sm"
    >
      <h3 className="mb-2 font-semibold text-iwakura-ink">{title}</h3>
      <p className="text-sm text-iwakura-stone">{body}</p>
    </Link>
  );
}
