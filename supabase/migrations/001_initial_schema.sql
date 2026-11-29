create type user_role as enum ('admin', 'secretary', 'staff');
create type cert_type as enum ('clearance', 'indigency', 'residency', 'business_clearance');
create type cert_status as enum ('pending', 'approved', 'released', 'rejected');

create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role user_role not null default 'staff',
  created_at timestamptz default now()
);

create table households (
  id uuid primary key default gen_random_uuid(),
  household_no text unique not null,
  address text not null,
  purok text,
  created_at timestamptz default now()
);

create table residents (
  id uuid primary key default gen_random_uuid(),
  household_id uuid references households(id) on delete set null,
  first_name text not null,
  middle_name text,
  last_name text not null,
  birthdate date not null,
  sex text check (sex in ('male', 'female')),
  civil_status text,
  contact_no text,
  is_voter boolean default false,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table certificates (
  id uuid primary key default gen_random_uuid(),
  resident_id uuid not null references residents(id) on delete cascade,
  type cert_type not null,
  purpose text,
  status cert_status not null default 'pending',
  issued_by uuid references profiles(id),
  issued_at timestamptz,
  created_at timestamptz default now()
);

alter table profiles enable row level security;
alter table households enable row level security;
alter table residents enable row level security;
alter table certificates enable row level security;

-- Staff (any authenticated user) can read/write; tighten per role later
create policy "auth full access" on profiles for all to authenticated using (true) with check (true);
create policy "auth full access" on households for all to authenticated using (true) with check (true);
create policy "auth full access" on residents for all to authenticated using (true) with check (true);
create policy "auth full access" on certificates for all to authenticated using (true) with check (true);