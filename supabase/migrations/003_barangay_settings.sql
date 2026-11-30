create table barangay_settings (
  id int primary key default 1 check (id = 1),
  barangay text not null default '',
  municipality text not null default '',
  province text not null default '',
  punong_barangay text not null default ''
);
insert into barangay_settings (id) values (1);

alter table barangay_settings enable row level security;
create policy "auth full access" on barangay_settings
  for all to authenticated using (true) with check (true);