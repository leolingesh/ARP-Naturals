-- Policy helper for order access, inventory and product uploads.
create or replace function public.store_admin_verified() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from auth.users u
    join auth.sessions s on s.user_id=u.id
    where u.id=auth.uid()
      and auth.jwt()->>'aal'='aal2'
      and auth.jwt()->'app_metadata'->>'store_role'='admin'
      and u.raw_app_meta_data->>'store_role'='admin'
      and u.email_confirmed_at is not null
      and (u.banned_until is null or u.banned_until <= now())
      and s.id=(auth.jwt()->>'session_id')::uuid
      and (s.not_after is null or s.not_after > now())
      and exists (select 1 from auth.mfa_factors f where f.user_id=u.id
        and f.status='verified' and f.factor_type='totp')
  );
$$;
revoke all on function public.store_admin_verified() from public, anon;
grant execute on function public.store_admin_verified() to authenticated;
