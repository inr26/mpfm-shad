create table public.farmer_cycles (
  id uuid not null default gen_random_uuid (),
  farmer_id uuid null,
  cycle_custom_id text not null,
  start_date date not null,
  end_date date null,
  opening_debt numeric null default 0,
  created_at timestamp with time zone null default now(),
  constraint farmer_cycles_pkey primary key (id),
  constraint farmer_cycles_cycle_custom_id_key unique (cycle_custom_id),
  constraint farmer_cycles_farmer_id_fkey foreign KEY (farmer_id) references farmers (id) on delete CASCADE
) TABLESPACE pg_default;

create index IF not exists idx_farmer_cycles_farmer_id on public.farmer_cycles using btree (farmer_id) TABLESPACE pg_default;

create table public.farmers (
  id uuid not null default gen_random_uuid (),
  farmer_custom_id text not null,
  name text not null,
  contact text null,
  address text null,
  status text null default 'Active'::text,
  starting_date date not null default CURRENT_DATE,
  created_at timestamp with time zone null default now(),
  constraint farmers_pkey primary key (id),
  constraint farmers_farmer_custom_id_key unique (farmer_custom_id)
) TABLESPACE pg_default;

create index IF not exists idx_farmers_name on public.farmers using btree (name) TABLESPACE pg_default;