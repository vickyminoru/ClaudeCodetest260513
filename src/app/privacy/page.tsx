export const metadata = { title: "プライバシー・免責 — 岩倉" };

export default function Privacy() {
  return (
    <div className="container-narrow py-10 text-iwakura-ink/90 leading-relaxed">
      <h1 className="mb-6 text-2xl font-semibold text-iwakura-ink">プライバシー・免責事項</h1>
      <h2 className="mt-6 mb-2 font-semibold">医療に関する免責</h2>
      <p>岩倉は医療機関ではなく、診断・治療・投薬の助言を行いません。AIによる応答は参考情報であり、専門的判断の代替にはなりません。</p>
      <h2 className="mt-6 mb-2 font-semibold">個人情報の取り扱い</h2>
      <p>相談内容は、サービス改善と応答品質向上のため匿名化して保管する場合があります。個人を特定する情報は入力しないようお願いします。センシティブと判断された内容は一旦保留し、慎重に扱います。</p>
      <h2 className="mt-6 mb-2 font-semibold">緊急時</h2>
      <p>危機的状況が疑われる場合、専門窓口のご案内を最優先します。必要に応じて運営者・カウンセラーが対応にあたります。</p>
      <p className="mt-6 text-sm text-iwakura-stone">※ これは雛形です。公開前に専門家の確認のうえ整備してください。</p>
    </div>
  );
}
