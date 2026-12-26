-- ให้สิทธิ์แก้ข้อมูลกับบัญชีเจ้าของบัญชีเดียว รันซ้ำได้
-- 1. สร้างบัญชีก่อน: Authentication → Users → Add user (ติ๊ก Auto Confirm User)
-- 2. วางไฟล์นี้ใน SQL Editor แล้วกด Run ถ้ามีบัญชีเดียวไม่ต้องแก้อะไร
--    ถ้ามีหลายบัญชี ใส่อีเมลของคุณใน owner_email (อย่า commit อีเมลจริงลงไฟล์นี้)

do $$
declare
  owner_email text := '';
  owner_id uuid;
  accounts text;
  total int;
  t text;
begin
  select count(*), string_agg(coalesce(email, '(ไม่มีอีเมล)'), ', ') into total, accounts from auth.users;

  if total = 0 then
    raise exception 'ยังไม่มีบัญชีเลย สร้างที่ Authentication → Users → Add user ก่อน';
  elsif trim(owner_email) <> '' then
    select id into owner_id from auth.users where lower(email) = lower(trim(owner_email));
  elsif total = 1 then
    select id into owner_id from auth.users;
  end if;

  if owner_id is null then
    raise exception 'ใส่อีเมลของคุณใน owner_email ให้ตรงกับบัญชีใดบัญชีหนึ่ง: %', accounts;
  end if;

  foreach t in array array['portfolio_projects', 'portfolio_profile'] loop
    execute format('drop policy if exists "owner writes %s" on public.%I', t, t);
    execute format(
      'create policy "owner writes %s" on public.%I for all to authenticated
         using ((select auth.uid()) = %L::uuid) with check ((select auth.uid()) = %L::uuid)',
      t, t, owner_id, owner_id
    );
  end loop;
end $$;

-- ต้องได้ 2 แถว: บัญชีที่แก้ข้อมูลได้
select p.tablename as "ตาราง", u.email as "บัญชีที่แก้ได้"
from pg_policies p
join auth.users u on p.qual like '%' || u.id::text || '%'
where p.schemaname = 'public' and p.policyname like 'owner writes %';
