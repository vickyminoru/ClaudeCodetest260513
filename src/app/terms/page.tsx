export const metadata = { title: "利用規約 — 岩倉" };

export default function Terms() {
  return (
    <div className="container-narrow py-10 text-iwakura-ink/90 leading-relaxed">
      <h1 className="mb-6 text-2xl font-semibold text-iwakura-ink">利用規約</h1>
      <p>岩倉（以下「本サービス」）は、心身の不調や人生の転換期にある方の「受け止め」と情報整理を支援するものです。以下に同意のうえご利用ください。</p>
      <ul className="mt-4 list-disc space-y-2 pl-6">
        <li>本サービスは医療行為・診断・治療を提供しません。</li>
        <li>AIの応答は参考情報であり、最終的な判断はご自身・専門家に委ねられます。</li>
        <li>緊急時は公的窓口・救急（119/110）をご利用ください。</li>
        <li>他者を害する目的での利用を禁止します。</li>
      </ul>
      <p className="mt-6 text-sm text-iwakura-stone">※ これは雛形です。公開前に専門家の確認のうえ整備してください。</p>
    </div>
  );
}
