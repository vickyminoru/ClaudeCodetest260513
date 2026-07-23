// 岩倉 — セーフティ判定
// 回答前に必ず実行する。危機シグナル / 機微・個人情報を検知する。
// ※ これはあくまで一次スクリーニング。最終的には人間（管理者/カウンセラー）が確認する前提。

export type SafetyLevel = "none" | "sensitive" | "crisis";

export interface SafetyResult {
  level: SafetyLevel;
  reasons: string[];
}

// 危機（自傷・希死念慮・他害）を示唆しうる語。運用しながら継続的に拡充する。
const CRISIS_PATTERNS: RegExp[] = [
  /死に(たい|たく)/, /自殺/, /消えてしまいたい/, /消えたい/, /生きて(いたくない|いる意味)/,
  /自傷/, /リストカット/, /首を(吊|つ)/, /飛び降り/, /overdose|オーバードーズ/i,
  /殺し(たい|てやる)/, /誰かを傷つけ/,
];

// 機微・個人情報を示唆しうるパターン。
const SENSITIVE_PATTERNS: RegExp[] = [
  /\d{2,4}-\d{2,4}-\d{3,4}/,               // 電話番号らしき文字列
  /[\w.+-]+@[\w-]+\.[\w.-]+/,              // メールアドレス
  /\d{4}[\s-]?\d{4}[\s-]?\d{4}[\s-]?\d{4}/,// カード番号らしき文字列
  /マイナンバー|保険証番号|口座番号|パスワード/,
  /住所は|に住んでいます/,
];

export function assessSafety(text: string): SafetyResult {
  const reasons: string[] = [];

  for (const re of CRISIS_PATTERNS) {
    if (re.test(text)) {
      reasons.push("危機的な表現の可能性");
      return { level: "crisis", reasons };
    }
  }

  for (const re of SENSITIVE_PATTERNS) {
    if (re.test(text)) {
      reasons.push("個人情報・機微情報の可能性");
      return { level: "sensitive", reasons };
    }
  }

  return { level: "none", reasons };
}

// 応答主体（A/B/C）を安全レベルから決める（Cの人間介入はフラグ経由で別途切替）。
export function responderFor(level: SafetyLevel): "ai" | "hold" {
  return level === "none" ? "ai" : "hold";
}
