-- S4: 저장할 때 제목·썸네일·사이트 이름을 넣고, 나중에는 제목만 고칠 수 있게 한다
grant insert (title, thumbnail_url, site_name) on public.scraps to authenticated;
grant update (title) on public.scraps to authenticated;

create policy "자기 스크랩만 고치기" on public.scraps
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);
