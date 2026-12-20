-- 중간에 하나라도 실패하면 아무것도 바뀌지 않게 한 묶음으로 실행한다
begin;

-- 카테고리: 이름만 있는 묶음. 스크랩 하나에 하나만 붙인다 (decisions 14번)
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (name = btrim(name) and char_length(name) between 1 and 20),
  created_at timestamptz not null default now(),
  -- 같은 사람이 같은 이름을 두 번 만들지 못하게 한다
  unique (user_id, name),
  unique (id, user_id)
);

-- 권한: 로그인한 사람만, 자기 카테고리만
alter table public.categories enable row level security;
revoke all on public.categories from anon, authenticated;
grant select, insert (name), update (name), delete on public.categories to authenticated;

create policy "자기 카테고리만 읽기" on public.categories
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "자기 카테고리만 만들기" on public.categories
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "자기 카테고리만 고치기" on public.categories
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
create policy "자기 카테고리만 지우기" on public.categories
  for delete to authenticated using ((select auth.uid()) = user_id);

-- 스크랩에 카테고리 칸을 더한다. 자기 카테고리만 붙일 수 있고,
-- 카테고리를 지우면 스크랩은 남고 이 칸만 빈다.
alter table public.scraps add column category_id uuid;
alter table public.scraps add constraint scraps_category_fkey
  foreign key (category_id, user_id) references public.categories (id, user_id)
  on delete set null (category_id);
create index scraps_category_idx on public.scraps (category_id);
grant insert (category_id), update (category_id) on public.scraps to authenticated;

-- 브라우저에서 옮길 때와 지운 것을 되돌릴 때 카테고리도 같이 넣는다.
-- 내 카테고리가 아니거나 없어진 카테고리면 비워 둔다.
create or replace function public.import_scraps(items jsonb)
returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.scraps
    (url, title, thumbnail_url, site_name, memo, is_seen, created_at, category_id)
  select
    i.url, left(i.title, 300), i.thumbnail_url, i.site_name, left(i.memo, 100),
    coalesce(i.is_seen, false), least(coalesce(i.created_at, now()), now()),
    (select c.id from public.categories c where c.id = i.category_id)
  from jsonb_to_recordset(items) as i(
    url text, title text, thumbnail_url text, site_name text,
    memo text, is_seen boolean, created_at timestamptz, category_id uuid
  )
  where i.url ~* '^https?://'
  on conflict do nothing;
$$;

commit;
