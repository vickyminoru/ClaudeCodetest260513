import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-iwakura-stone/15 py-8 text-sm text-iwakura-stone">
      <div className="container-narrow space-y-3">
        <p className="rounded-lg bg-iwakura-sun/20 p-3 text-iwakura-ink">
          岩倉は医療・診断の場ではありません。まず受け止め、必要なときに適切な窓口へおつなぎするための場所です。
          緊急の場合は <Link href="/safety" className="underline">緊急のとき</Link> をご覧ください。
        </p>
        <div className="flex flex-wrap gap-4">
          <Link href="/privacy" className="hover:text-iwakura-ink">プライバシー・免責</Link>
          <Link href="/terms" className="hover:text-iwakura-ink">利用規約</Link>
          <Link href="/safety" className="hover:text-iwakura-ink">緊急のとき</Link>
        </div>
        <p className="text-xs text-iwakura-stone/70">© {new Date().getFullYear()} 岩倉 iwakura</p>
      </div>
    </footer>
  );
}
