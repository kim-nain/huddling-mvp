-- S7: 자기 스크랩만 지울 수 있게 한다
grant delete on public.scraps to authenticated;

create policy "자기 스크랩만 지우기" on public.scraps
  for delete to authenticated using ((select auth.uid()) = user_id);
