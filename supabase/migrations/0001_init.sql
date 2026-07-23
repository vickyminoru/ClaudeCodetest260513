-- 岩倉（Iwakura）初期スキーマ
-- Postgres / Supabase。pgvector を使った RAG ナレッジベースを含む。

create extension if not exists "pgcrypto";
create extension if not exists "vector";

-- ── 相談ユーザー ────────────────────────────────
create table if not exists public.profiles (
  id            uuid primary key default gen_random_uuid(),
  display_name  text,
  is_anonymous  boolean not null default true,
  segment       text,                       -- 経営者 / フリーランス / 役員 など
  consent_at    timestamptz,
  created_at    timestamptz not null default now()
);

-- ── 相談スレッド ────────────────────────────────
create table if not exists public.conversations (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid references public.profiles(id) on delete cascade,
  title       text,
  status      text not null default 'open'   -- open / held / escalated / closed
                check (status in ('open','held','escalated','closed')),
  created_at  timestamptz not null default now()
);

-- ── 発話（質問・回答すべて）────────────────────
create table if not exists public.messages (
  id               uuid primary key default gen_random_uuid(),
  conversation_id  uuid not null references public.conversations(id) on delete cascade,
  role             text not null check (role in ('user','assistant')),
  responder        text check (responder in ('ai','hold','human')),  -- A/B/C
  content          text not null,
  system_prompt    text,                       -- 稼働プロンプト（開示用）
  safety_level     text not null default 'none'
                     check (safety_level in ('none','sensitive','crisis')),
  model            text,
  created_at       timestamptz not null default now()
);
create index if not exists idx_messages_conversation on public.messages(conversation_id);

-- ── 要介入フラグ ────────────────────────────────
create table if not exists public.flags (
  id               uuid primary key default gen_random_uuid(),
  conversation_id  uuid references public.conversations(id) on delete cascade,
  message_id       uuid references public.messages(id) on delete cascade,
  type             text not null check (type in ('crisis','sensitive','needs_human')),
  resolved         boolean not null default false,
  resolved_by      uuid,
  note             text,
  created_at       timestamptz not null default now()
);
create index if not exists idx_flags_unresolved on public.flags(resolved) where resolved = false;

-- ── RAG ナレッジベース（pgvector）──────────────
create table if not exists public.knowledge_base (
  id          uuid primary key default gen_random_uuid(),
  kind        text not null check (kind in ('article','book','past_answer','concept')),
  title       text not null,
  body        text not null,
  source_url  text,
  embedding   vector(1536),                 -- OpenAI/互換の埋め込み次元。使う埋め込みに合わせて調整
  created_at  timestamptz not null default now()
);
-- 近傍検索用インデックス（データ投入後に作成推奨）
create index if not exists idx_kb_embedding on public.knowledge_base
  using ivfflat (embedding vector_cosine_ops) with (lists = 100);

-- RAG 近傍検索関数
create or replace function public.match_knowledge(
  query_embedding vector(1536),
  match_count int default 5
)
returns table (id uuid, kind text, title text, body text, source_url text, similarity float)
language sql stable
as $$
  select kb.id, kb.kind, kb.title, kb.body, kb.source_url,
         1 - (kb.embedding <=> query_embedding) as similarity
  from public.knowledge_base kb
  where kb.embedding is not null
  order by kb.embedding <=> query_embedding
  limit match_count;
$$;

-- ── Row Level Security ─────────────────────────
alter table public.profiles      enable row level security;
alter table public.conversations enable row level security;
alter table public.messages      enable row level security;
alter table public.flags         enable row level security;
alter table public.knowledge_base enable row level security;

-- 本人のみ自分のプロフィールを参照/更新（管理APIは service role でRLSを迂回）
create policy "own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "own conversations" on public.conversations
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "own messages" on public.messages
  for select using (
    exists (select 1 from public.conversations c
            where c.id = conversation_id and c.user_id = auth.uid())
  );

-- knowledge_base の読み取りは認証ユーザーに許可（書き込みは service role のみ）
create policy "read knowledge" on public.knowledge_base
  for select using (true);

-- flags は既定で全拒否（service role のみ＝管理API経由でアクセス）
