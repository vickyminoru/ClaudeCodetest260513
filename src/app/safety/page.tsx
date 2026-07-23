export const metadata = { title: "緊急のとき — 岩倉" };

const lines = [
  { name: "いのちの電話（ナビダイヤル）", tel: "0570-783-556", note: "毎日 10:00〜22:00" },
  { name: "よりそいホットライン", tel: "0120-279-338", note: "24時間・通話無料" },
  { name: "こころの健康相談統一ダイヤル", tel: "0570-064-556", note: "お住まいの公的相談窓口へつながります" },
];

export default function Safety() {
  return (
    <div className="container-narrow py-10">
      <h1 className="mb-3 text-2xl font-semibold text-iwakura-ink">緊急のとき</h1>
      <div className="mb-6 rounded-xl border border-iwakura-sun/60 bg-iwakura-sun/15 p-4 text-iwakura-ink">
        いますぐ命の危険を感じている場合は、ためらわず <strong>119 / 110</strong> に連絡してください。あなたの安全が最優先です。
      </div>
      <div className="space-y-3">
        {lines.map((l) => (
          <div key={l.tel} className="rounded-xl border border-iwakura-stone/15 bg-white p-4">
            <div className="font-semibold text-iwakura-ink">{l.name}</div>
            <a href={`tel:${l.tel.replace(/-/g, "")}`} className="text-lg text-iwakura-moss underline">{l.tel}</a>
            <div className="text-sm text-iwakura-stone">{l.note}</div>
          </div>
        ))}
      </div>
      <p className="mt-6 text-sm text-iwakura-stone">
        ※ 掲載番号は変わる場合があります。運用開始時に厚生労働省「いのち支える相談窓口一覧」などで最新情報をご確認ください。
      </p>
    </div>
  );
}
