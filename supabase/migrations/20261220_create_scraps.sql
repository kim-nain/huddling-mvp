-- S3: 스크랩 테이블과 권한 규칙
create table public.scraps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  url text not null check (url ~* '^https?://'),
  title text,
  thumbnail_url text,
  site_name text,
  memo text check (char_length(memo) <= 100),
  is_seen boolean not null default false,
  created_at timestamptz not null default now()
);

-- 같은 사람이 같은 주소를 두 번 저장하지 못하게 한다 (아주 긴 주소도 되도록 md5로 비교)
create unique index scraps_user_url_key on public.scraps (user_id, md5(url));
create index scraps_user_created_idx on public.scraps (user_id, created_at desc);

-- 권한: 로그인한 사람만, 자기 스크랩만. 지금은 읽기와 저장만 연다.
alter table public.scraps enable row level security;
revoke all on public.scraps from anon, authenticated;
grant select on public.scraps to authenticated;
grant insert (url, memo) on public.scraps to authenticated;

create policy "자기 스크랩만 읽기" on public.scraps
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "자기 스크랩만 저장" on public.scraps
  for insert to authenticated with check ((select auth.uid()) = user_id);
