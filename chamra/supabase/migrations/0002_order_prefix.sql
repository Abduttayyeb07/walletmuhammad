-- New orders are numbered HS-... (Hide-N-Stitch). Existing CH-... orders keep working.
do $$
begin
  execute replace(pg_get_functiondef('public.place_order(jsonb)'::regprocedure), '''CH-''', '''HS-''');
end $$;
