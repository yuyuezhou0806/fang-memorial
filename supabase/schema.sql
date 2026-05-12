-- ============================================================================
-- 方大同纪念站 — Supabase 数据库初始化脚本
--
-- 使用方法:
--   1. 登录 https://supabase.com/dashboard
--   2. 进入你的项目 → 左侧 SQL Editor → New Query
--   3. 把整个文件内容粘贴进去 → Run
--   4. 然后到 Storage 页面手动创建两个 public 桶: voices, memorabilia
-- ============================================================================

-- ---------- 表结构 ----------

-- 献花
create table if not exists public.flowers (
  id            uuid primary key default gen_random_uuid(),
  nickname      text not null check (char_length(nickname) between 1 and 30),
  message       text check (char_length(message) <= 500),
  flower_type   text not null default '白菊' check (flower_type in ('白菊','百合','玫瑰','星星')),
  created_at    timestamptz not null default now()
);

-- 留言 (匿名,支持文字+语音)
create table if not exists public.messages (
  id              uuid primary key default gen_random_uuid(),
  nickname        text not null check (char_length(nickname) between 1 and 30),
  content         text check (char_length(content) <= 2000),
  voice_url       text,
  voice_duration  int check (voice_duration is null or (voice_duration between 1 and 120)),
  created_at      timestamptz not null default now(),
  constraint message_has_payload check (content is not null or voice_url is not null)
);

-- 纪念品 (需登录用户发布)
create table if not exists public.memorabilia (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  title         text not null check (char_length(title) between 1 and 80),
  description   text not null check (char_length(description) <= 3000),
  category      text not null check (category in ('出售','求购','交换','展示')),
  images        text[] check (array_length(images, 1) is null or array_length(images, 1) <= 6),
  contact       text check (char_length(contact) <= 200),
  status        text not null default 'active' check (status in ('active','closed')),
  created_at    timestamptz not null default now()
);

-- 纪念品评论 (讨论区,支持文字+语音)
create table if not exists public.comments (
  id              uuid primary key default gen_random_uuid(),
  memorabilia_id  uuid not null references public.memorabilia(id) on delete cascade,
  user_id         uuid not null references auth.users(id) on delete cascade,
  content         text check (char_length(content) <= 2000),
  voice_url       text,
  voice_duration  int check (voice_duration is null or (voice_duration between 1 and 120)),
  created_at      timestamptz not null default now(),
  constraint comment_has_payload check (content is not null or voice_url is not null)
);

create index if not exists flowers_created_at_idx     on public.flowers (created_at desc);
create index if not exists messages_created_at_idx    on public.messages (created_at desc);
create index if not exists memorabilia_status_idx     on public.memorabilia (status, created_at desc);
create index if not exists comments_memorabilia_idx   on public.comments (memorabilia_id, created_at desc);

-- ---------- 启用 RLS ----------

alter table public.flowers     enable row level security;
alter table public.messages    enable row level security;
alter table public.memorabilia enable row level security;
alter table public.comments    enable row level security;

-- ---------- RLS 策略 ----------

-- flowers: 所有人可读 + 所有人可写 (匿名)
drop policy if exists "flowers_select_all"  on public.flowers;
drop policy if exists "flowers_insert_all"  on public.flowers;
create policy "flowers_select_all"  on public.flowers for select using (true);
create policy "flowers_insert_all"  on public.flowers for insert with check (true);

-- messages: 所有人可读 + 所有人可写 (匿名)
drop policy if exists "messages_select_all" on public.messages;
drop policy if exists "messages_insert_all" on public.messages;
create policy "messages_select_all" on public.messages for select using (true);
create policy "messages_insert_all" on public.messages for insert with check (true);

-- memorabilia: 所有人可读 + 仅登录用户写自己的 + 仅作者可改/删
drop policy if exists "memorabilia_select_all"     on public.memorabilia;
drop policy if exists "memorabilia_insert_own"     on public.memorabilia;
drop policy if exists "memorabilia_update_own"     on public.memorabilia;
drop policy if exists "memorabilia_delete_own"     on public.memorabilia;
create policy "memorabilia_select_all"  on public.memorabilia for select using (true);
create policy "memorabilia_insert_own"  on public.memorabilia for insert with check (auth.uid() = user_id);
create policy "memorabilia_update_own"  on public.memorabilia for update using (auth.uid() = user_id);
create policy "memorabilia_delete_own"  on public.memorabilia for delete using (auth.uid() = user_id);

-- comments: 所有人可读 + 仅登录用户写 + 仅作者可改/删
drop policy if exists "comments_select_all"  on public.comments;
drop policy if exists "comments_insert_own"  on public.comments;
drop policy if exists "comments_update_own"  on public.comments;
drop policy if exists "comments_delete_own"  on public.comments;
create policy "comments_select_all" on public.comments for select using (true);
create policy "comments_insert_own" on public.comments for insert with check (auth.uid() = user_id);
create policy "comments_update_own" on public.comments for update using (auth.uid() = user_id);
create policy "comments_delete_own" on public.comments for delete using (auth.uid() = user_id);

-- ---------- Storage 策略 ----------
-- 注意: 需先在 Dashboard 手动创建 voices 和 memorabilia 两个 public bucket.

-- 任何人可读
drop policy if exists "public read voices"      on storage.objects;
drop policy if exists "public read memorabilia" on storage.objects;
create policy "public read voices"      on storage.objects for select using (bucket_id = 'voices');
create policy "public read memorabilia" on storage.objects for select using (bucket_id = 'memorabilia');

-- 匿名也可上传语音 (因留言板允许匿名)
drop policy if exists "anyone upload voices" on storage.objects;
create policy "anyone upload voices" on storage.objects for insert with check (bucket_id = 'voices');

-- 仅登录用户可上传纪念品图片
drop policy if exists "auth upload memorabilia" on storage.objects;
create policy "auth upload memorabilia" on storage.objects
  for insert with check (bucket_id = 'memorabilia' and auth.role() = 'authenticated');

-- ---------- 完成 ----------
-- 接下来:
-- 1. 进入 Storage,创建两个 public bucket: voices, memorabilia
-- 2. 把 Project URL 和 anon key 填到 .env.local
