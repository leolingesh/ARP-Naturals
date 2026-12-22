revoke execute on function public.submit_guest(text,uuid,jsonb) from public,anon,authenticated;
notify pgrst,'reload schema';
