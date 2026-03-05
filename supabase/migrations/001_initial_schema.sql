-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Bikes
create table bikes (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  year integer not null,
  make text not null,
  model text not null,
  components text not null default '',
  serial_number text not null default '',
  photo_url text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Wheelsets
create table wheelsets (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  brand text,
  model text,
  rim_type text,
  current_bike_id uuid references bikes(id) on delete set null,
  notes text,
  photo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Maintenance logs
create table maintenance_logs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade not null,
  date date not null,
  description text not null,
  maintenance_type text not null,
  bike_id uuid references bikes(id) on delete cascade not null,
  wheelset_id uuid references wheelsets(id) on delete set null,
  performed_by text not null,
  cost numeric(10,2),
  materials_used text,
  next_service_date date,
  next_service_notes text,
  photo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Row Level Security
alter table bikes enable row level security;
alter table wheelsets enable row level security;
alter table maintenance_logs enable row level security;

-- RLS Policies: users can only access their own data
create policy "Users can manage their own bikes"
  on bikes for all using (auth.uid() = user_id);

create policy "Users can manage their own wheelsets"
  on wheelsets for all using (auth.uid() = user_id);

create policy "Users can manage their own maintenance logs"
  on maintenance_logs for all using (auth.uid() = user_id);

-- Updated_at trigger function
create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger bikes_updated_at before update on bikes
  for each row execute function update_updated_at();

create trigger wheelsets_updated_at before update on wheelsets
  for each row execute function update_updated_at();

create trigger maintenance_logs_updated_at before update on maintenance_logs
  for each row execute function update_updated_at();
