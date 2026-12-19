-- 모아보드: 보드와 카드는 Supabase DB에, 사진은 Storage(card-images)에 저장한다.
-- 이 파일은 moa-board 프로젝트에 적용한 최종 모습이다(마이그레이션 moa_board, match_input_lengths, card_images_storage).
-- 새 프로젝트에서는 이 파일을 그대로 실행하면 된다.

-- ---------- 표 ----------
-- 글자 수 제한은 화면 입력칸(maxlength)과 같다

create table public.boards (
  id          uuid primary key default gen_random_uuid(),
  owner       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title       text not null constraint boards_title_check check (char_length(title) between 1 and 60),
  description text constraint boards_description_check check (char_length(description) <= 200),
  created_at  timestamptz not null default now()
);

create table public.cards (
  id          uuid primary key default gen_random_uuid(),
  board_id    uuid not null references public.boards (id) on delete cascade,
  author_name text not null constraint cards_author_name_check check (char_length(author_name) between 1 and 20),
  content     text not null constraint cards_content_check check (char_length(content) between 1 and 1000),
  color       text not null default 'paper'
              check (color in ('butter', 'peach', 'mint', 'sky', 'lilac', 'paper')),
  -- 사진 주소는 우리 프로젝트의 card-images 버킷 주소만 허용한다
  image_url   text constraint cards_image_url_check check (
                image_url is null
                or image_url like 'https://nlcxddfkfqwuqcsybpsx.supabase.co/storage/v1/object/public/card-images/%'),
  created_at  timestamptz not null default now()
);

create index cards_board_created_idx on public.cards (board_id, created_at desc);
create index boards_owner_created_idx on public.boards (owner, created_at desc);

-- ---------- 보안 규칙(RLS) ----------

alter table public.boards enable row level security;
alter table public.cards  enable row level security;

-- shortcut: 보드·카드 읽기는 누구나 된다. 링크를 받은 사람이 가입 없이 보고,
-- 새 카드가 실시간으로 보이려면(Realtime은 읽기 권한을 따른다) 필요하다.
-- 대신 사이트의 공개 키로 모든 보드를 읽을 수 있으니, 비공개 보드가 필요해지면 바꾼다.
create policy "보드 읽기: 누구나" on public.boards
  for select to anon, authenticated using (true);

create policy "보드 만들기: 로그인한 본인 이름으로" on public.boards
  for insert to authenticated with check (owner = (select auth.uid()));

create policy "보드 고치기: 주인만" on public.boards
  for update to authenticated
  using (owner = (select auth.uid())) with check (owner = (select auth.uid()));

create policy "보드 지우기: 주인만" on public.boards
  for delete to authenticated using (owner = (select auth.uid()));

create policy "카드 읽기: 누구나" on public.cards
  for select to anon, authenticated using (true);

create policy "카드 붙이기: 누구나(가입 없이)" on public.cards
  for insert to anon, authenticated with check (true);

create policy "카드 지우기: 그 보드 주인만" on public.cards
  for delete to authenticated using (
    exists (select 1 from public.boards b
            where b.id = cards.board_id and b.owner = (select auth.uid()))
  );

-- ---------- 실시간 ----------

-- 새 카드·지운 카드를 다른 화면에 바로 알린다 (지운 카드는 id만 간다)
alter publication supabase_realtime add table public.cards;

-- ---------- 사진 저장소 ----------
-- 공개 버킷: 사진 주소를 아는 사람은 로그인 없이 본다. 파일 하나 1MB, JPEG만.
-- 파일 이름은 「보드id/무작위.jpg」라서 앞 폴더 이름으로 보드 주인을 찾는다.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('card-images', 'card-images', true, 1048576, array['image/jpeg']);

-- shortcut: 가입 없이 올릴 수 있어서 카드 없이 사진만 올리는 것도 막지 못한다. 스팸이 생기면 6-1절 대책을 정한다
create policy "사진 올리기: 누구나" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'card-images');

create policy "사진 찾기: 그 보드 주인만" on storage.objects
  for select to authenticated
  using (bucket_id = 'card-images' and exists (
    select 1 from public.boards b
    where b.id::text = (storage.foldername(name))[1] and b.owner = (select auth.uid())));

create policy "사진 지우기: 그 보드 주인만" on storage.objects
  for delete to authenticated
  using (bucket_id = 'card-images' and exists (
    select 1 from public.boards b
    where b.id::text = (storage.foldername(name))[1] and b.owner = (select auth.uid())));
