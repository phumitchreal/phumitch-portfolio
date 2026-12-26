-- ปิดช่องโหว่: คนที่ไม่ได้ล็อกอินอ่านผลงานและโปรไฟล์ได้ แต่แก้อะไรไม่ได้ และอ่านตารางแอดมินเก่าไม่ได้
-- รันใน Supabase → SQL Editor รันซ้ำได้ ถ้าพลาดกลางทางจะไม่มีอะไรเปลี่ยน

begin;

-- ลบกฎเดิมทุกข้อ รวมถึงข้อที่อาจเพิ่มเองในหน้า Dashboard
do $$
declare p record;
begin
  for p in
    select policyname, tablename from pg_policies
    where schemaname = 'public'
      and tablename in ('portfolio_admins', 'portfolio_projects', 'portfolio_profile')
      and policyname not like 'owner writes %' -- มาจาก 2-admin-access.sql
  loop
    execute format('drop policy %I on public.%I', p.policyname, p.tablename);
  end loop;
end $$;

alter table public.portfolio_projects enable row level security;
alter table public.portfolio_profile  enable row level security;

revoke insert, update, delete, truncate on public.portfolio_projects, public.portfolio_profile from anon;

create policy "public read projects" on public.portfolio_projects for select using (true);
create policy "public read profile"  on public.portfolio_profile  for select using (true);

-- ตารางแอดมินเก่า (ถ้ายังมี): ปิดทั้งหมด และล้างรหัสเซสชันเดิมที่ถือว่าหลุดแล้ว
do $$
begin
  if to_regclass('public.portfolio_admins') is not null then
    alter table public.portfolio_admins enable row level security;
    revoke all on public.portfolio_admins from anon, authenticated;
    update public.portfolio_admins set session_token = null;
  end if;
end $$;

commit;
