-- S9: 로그인 전 브라우저에 있던 스크랩을 계정으로 옮긴다
-- 봄 여부와 저장 시각도 그대로 가져올 수 있게 한다
grant insert (is_seen, created_at) on public.scraps to authenticated;

-- 한 번에 여러 개를 넣고, 계정에 이미 있는 주소는 건너뛴다.
-- 부른 사람의 권한으로 실행되므로 자기 보관함에만 들어간다.
create function public.import_scraps(items jsonb)
returns void
language sql
security invoker
set search_path = ''
as $$
  insert into public.scraps
    (url, title, thumbnail_url, site_name, memo, is_seen, created_at)
  select
    i.url, left(i.title, 300), i.thumbnail_url, i.site_name, left(i.memo, 100),
    coalesce(i.is_seen, false), least(coalesce(i.created_at, now()), now())
  from jsonb_to_recordset(items) as i(
    url text, title text, thumbnail_url text, site_name text,
    memo text, is_seen boolean, created_at timestamptz
  )
  where i.url ~* '^https?://'
  on conflict do nothing;
$$;

revoke execute on function public.import_scraps(jsonb) from public, anon;
grant execute on function public.import_scraps(jsonb) to authenticated;
