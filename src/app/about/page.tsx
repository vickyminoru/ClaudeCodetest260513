export const metadata = { title: "はじめに — 岩倉" };

export default function About() {
  return (
    <article className="container-narrow prose-iwakura py-10">
      <h1 className="mb-6 text-2xl font-semibold text-iwakura-ink">なぜ、この場所を作ったのか</h1>
      <div className="space-y-5 text-iwakura-ink/90 leading-relaxed">
        <p>
          かつて情熱をもって走っていた人ほど、ある時期から、体力の変化やライフステージの移り変わりのなかで、
          言葉にしづらいしんどさを抱えることがあります。ミッドライフクライシス、キャリアのトランジション、
          そして「雇用に守られていない」立場ゆえの不安——。
        </p>
        <p>
          岩倉（いわくら）は、神道で神が降り立つ「磐座（いわくら）」に由来します。
          誰しもが不安や混乱のなかで、自分の身体や人生を超えた何か、拠り所となる存在を必要とします。
          自分の中にある神様がそこに降り立ち、ほっとできる——そんなグラウンディングの場所でありたいと願って、
          この名前をつけました。
        </p>
        <p>
          ここは医療の場ではありません。診断も治療もしません。けれど、まず受け止めること、
          状況を一緒に整理すること、必要なときに適切な窓口へつなぐことは、できます。
        </p>
        <blockquote className="border-l-4 border-iwakura-moss/50 bg-white p-4 text-iwakura-stone">
          特に、経営的な立場にある方、フリーランス・役員として働く方、傷病手当金など雇用の保護を受けにくい方に、
          この場所を届けたいと思っています。
        </blockquote>
        <p className="text-sm text-iwakura-stone">※ この文章は雛形です。運営者ご自身の言葉に置き換えてください。</p>
      </div>
    </article>
  );
}
