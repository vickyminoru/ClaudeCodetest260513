import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";
import { assessSafety, responderFor } from "@/lib/safety";
import { IWAKURA_SYSTEM_PROMPT, HOLD_MESSAGE, CRISIS_MESSAGE } from "@/lib/prompts";
import { getServiceClient } from "@/lib/supabase";

export const runtime = "nodejs";

interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export async function POST(req: NextRequest) {
  try {
    const { message, history = [], conversationId } = (await req.json()) as {
      message: string;
      history?: ChatTurn[];
      conversationId?: string;
    };

    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "message is required" }, { status: 400 });
    }

    // ① セーフティ判定（回答前に必ず実行）
    const safety = assessSafety(message);
    const responder = responderFor(safety.level);

    // 危機／保留は、AIに通常回答させず、定型メッセージで一旦受け止める
    if (safety.level === "crisis") {
      await persist({ conversationId, message, reply: CRISIS_MESSAGE, safety, responder: "hold", flagType: "crisis" });
      return NextResponse.json({
        reply: CRISIS_MESSAGE,
        responder: "hold",
        safetyLevel: "crisis",
        systemPrompt: null,
        badge: "一旦お預かりしています（緊急窓口のご案内）",
      });
    }

    if (safety.level === "sensitive") {
      await persist({ conversationId, message, reply: HOLD_MESSAGE, safety, responder: "hold", flagType: "sensitive" });
      return NextResponse.json({
        reply: HOLD_MESSAGE,
        responder: "hold",
        safetyLevel: "sensitive",
        systemPrompt: null,
        badge: "一旦お預かりしています",
      });
    }

    // ② 通常応答：Claude（キーが無い場合は雛形メッセージでフォールバック）
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      const stub =
        "（セットアップ中）お話を受け止めています。ANTHROPIC_API_KEY を設定すると、ここに岩倉のAIカウンセラーが応答します。";
      return NextResponse.json({
        reply: stub,
        responder: "ai",
        safetyLevel: "none",
        systemPrompt: IWAKURA_SYSTEM_PROMPT,
        badge: "AIカウンセラー（岩倉）",
      });
    }

    const anthropic = new Anthropic({ apiKey });
    const model = process.env.ANTHROPIC_MODEL || "claude-sonnet-5";

    // TODO(Phase 2): ここで knowledge_base を pgvector 近傍検索し、systemPrompt に参照を追加（RAG）
    const messages = [...history, { role: "user" as const, content: message }];

    const resp = await anthropic.messages.create({
      model,
      max_tokens: 1024,
      system: IWAKURA_SYSTEM_PROMPT,
      messages,
    });

    const reply = resp.content
      .filter((b): b is Anthropic.TextBlock => b.type === "text")
      .map((b) => b.text)
      .join("\n")
      .trim();

    await persist({ conversationId, message, reply, safety, responder: "ai", model });

    return NextResponse.json({
      reply,
      responder: "ai",
      safetyLevel: "none",
      systemPrompt: IWAKURA_SYSTEM_PROMPT, // 稼働プロンプトを開示
      badge: "AIカウンセラー（岩倉）",
      model,
    });
  } catch (err) {
    console.error("chat error", err);
    return NextResponse.json({ error: "internal error" }, { status: 500 });
  }
}

// 会話・発話・フラグを Supabase に保存（未設定なら何もしない）
async function persist(opts: {
  conversationId?: string;
  message: string;
  reply: string;
  safety: { level: string };
  responder: "ai" | "hold" | "human";
  model?: string;
  flagType?: "crisis" | "sensitive" | "needs_human";
}) {
  const db = getServiceClient();
  if (!db) return; // 雛形段階：DB未設定でも動く

  try {
    let convId = opts.conversationId;
    if (!convId) {
      const { data } = await db.from("conversations").insert({}).select("id").single();
      convId = data?.id;
    }
    if (!convId) return;

    await db.from("messages").insert([
      { conversation_id: convId, role: "user", content: opts.message, safety_level: opts.safety.level },
      {
        conversation_id: convId,
        role: "assistant",
        responder: opts.responder,
        content: opts.reply,
        safety_level: opts.safety.level,
        model: opts.model,
      },
    ]);

    if (opts.flagType) {
      await db.from("flags").insert({ conversation_id: convId, type: opts.flagType });
      await db.from("conversations").update({ status: "held" }).eq("id", convId);
    }
  } catch (e) {
    console.error("persist error", e);
  }
}
