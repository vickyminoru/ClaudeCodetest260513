import Link from "next/link";

const nav = [
  { href: "/about", label: "はじめに" },
  { href: "/resources", label: "参考リソース" },
  { href: "/cases", label: "相談事例" },
  { href: "/safety", label: "緊急のとき" },
];

export default function Header() {
  return (
    <header className="border-b border-iwakura-stone/15 bg-iwakura-mist/80 backdrop-blur">
      <div className="container-narrow flex items-center justify-between py-4">
        <Link href="/" className="text-lg font-semibold tracking-wide text-iwakura-ink">
          岩倉<span className="ml-2 text-xs font-normal text-iwakura-stone">iwakura</span>
        </Link>
        <nav className="flex gap-4 text-sm text-iwakura-stone">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="hover:text-iwakura-ink">
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
