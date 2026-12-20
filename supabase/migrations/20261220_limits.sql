-- 한 계정이 저장 공간을 다 쓰지 못하게 개수와 길이를 제한한다 (decisions 11번).
-- 중간에 하나라도 실패하면 아무것도 바뀌지 않게 한 묶음으로 실행한다.
begin;

-- 길이: 화면을 거치지 않고 바로 넣어도 아주 긴 글이 들어가지 못하게 한다
alter table public.scraps
  add constraint scraps_url_length check (char_length(url) <= 8000),
  add constraint scraps_title_length check (char_length(title) <= 300),
  add constraint scraps_thumbnail_length check (char_length(thumbnail_url) <= 2000),
  add constraint scraps_site_name_length check (char_length(site_name) <= 300);

-- 개수: 스크랩 5,000개, 카테고리 200개.
-- 넣는 명령이 끝날 때마다 한 번 세고, 넘었으면 그 명령을 통째로 취소한다.
create function public.enforce_row_limit()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
declare
  owner uuid := auth.uid();
  total bigint;
begin
  if owner is null then
    return null;
  end if;
  -- 한 사람이 동시에 여러 번 넣어도 차례대로 세게 한다
  perform pg_advisory_xact_lock(hashtextextended(tg_table_name || owner::text, 0));
  execute format('select count(*) from public.%I where user_id = $1', tg_table_name)
    into total using owner;
  if total > tg_argv[0]::bigint then
    raise exception '저장할 수 있는 개수를 넘음' using errcode = 'JJ001';
  end if;
  return null;
end;
$$;
revoke execute on function public.enforce_row_limit() from public, anon, authenticated;

create trigger scraps_limit after insert on public.scraps
  for each statement execute function public.enforce_row_limit('5000');
create trigger categories_limit after insert on public.categories
  for each statement execute function public.enforce_row_limit('200');

-- 스스로 시험: 로그인한 사람인 척 하나 넣기와 한도 넘기기를 해 본다.
-- 넣은 것은 모두 취소되어 남지 않고, 시험에 실패하면 위의 변경도 모두 취소된다.
do $$
declare
  someone uuid;
begin
  select u.id into someone from auth.users u
    where (select count(*) from public.scraps s where s.user_id = u.id) < 5000
    limit 1;
  if someone is null then
    return;
  end if;

  begin
    perform set_config('request.jwt.claims',
      json_build_object('sub', someone, 'role', 'authenticated')::text, true);
    perform set_config('role', 'authenticated', true);
    insert into public.scraps (url) values ('https://example.com/limit-test/one');
    insert into public.scraps (url)
      select 'https://example.com/limit-test/' || n from generate_series(1, 5000) n;
    raise exception '개수 제한이 작동하지 않음';
  exception when sqlstate 'JJ001' then
    -- 여기까지 오면 성공. 위에서 넣은 것은 이미 취소됐다.
    null;
  end;

  if exists (select 1 from public.scraps
             where url like 'https://example.com/limit-test/%') then
    raise exception '시험한 스크랩이 남음';
  end if;
end;
$$;

commit;
