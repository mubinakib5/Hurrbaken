create schema if not exists huurbaken_private;
revoke all on schema huurbaken_private from public, anon, authenticated;
grant usage on schema huurbaken_private to service_role;

create table public.huurbaken_crm_members (
  email text primary key check (email = lower(email) and char_length(email) <= 254),
  created_at timestamptz not null default now()
);
alter table public.huurbaken_crm_members enable row level security;
revoke all on public.huurbaken_crm_members from public, anon, authenticated;
grant select on public.huurbaken_crm_members to authenticated;
grant all on public.huurbaken_crm_members to service_role;
create policy "Staff can verify their own CRM membership" on public.huurbaken_crm_members
  for select to authenticated
  using (email = lower((select auth.jwt() ->> 'email')) and coalesce((select (auth.jwt() ->> 'is_anonymous')::boolean), false) = false);

create table public.huurbaken_enquiries (
  id uuid primary key,
  source text not null check (source in ('property', 'contact')),
  name text not null check (char_length(btrim(name)) between 2 and 120),
  email text not null check (email = lower(email) and char_length(email) <= 254 and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  phone text check (char_length(phone) <= 40),
  locale text not null check (locale in ('nl', 'en')),
  status text not null default 'new' check (status in ('new', 'contacted', 'in_review', 'completed', 'archived')),
  subject text check (char_length(subject) <= 200),
  message text check (char_length(message) <= 5000),
  property_data jsonb,
  is_demo boolean not null default false,
  notes text not null default '' check (char_length(notes) <= 10000),
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint enquiry_content_matches_source check (
    (source = 'contact' and property_data is null and subject is not null and char_length(btrim(subject)) > 0 and message is not null and char_length(btrim(message)) > 0)
    or (source = 'property' and property_data is not null and jsonb_typeof(property_data) = 'object' and subject is null and message is null)
  )
);
alter table public.huurbaken_enquiries enable row level security;
revoke all on public.huurbaken_enquiries from public, anon, authenticated;
grant select on public.huurbaken_enquiries to authenticated;
grant update (status, notes) on public.huurbaken_enquiries to authenticated;
grant all on public.huurbaken_enquiries to service_role;
create policy "Approved staff can read enquiries" on public.huurbaken_enquiries
  for select to authenticated using (exists (
    select 1 from public.huurbaken_crm_members where email = lower((select auth.jwt() ->> 'email'))
  ));
create policy "Approved staff can update enquiry follow-up" on public.huurbaken_enquiries
  for update to authenticated
  using (exists (select 1 from public.huurbaken_crm_members where email = lower((select auth.jwt() ->> 'email'))))
  with check (exists (select 1 from public.huurbaken_crm_members where email = lower((select auth.jwt() ->> 'email'))));
create index huurbaken_enquiries_created_idx on public.huurbaken_enquiries (created_at desc);
create index huurbaken_enquiries_status_created_idx on public.huurbaken_enquiries (status, created_at desc);
create index huurbaken_enquiries_source_created_idx on public.huurbaken_enquiries (source, created_at desc);

create function huurbaken_private.touch_updated_at() returns trigger language plpgsql security invoker set search_path = '' as $$
begin new.updated_at := now(); return new; end;
$$;
revoke all on function huurbaken_private.touch_updated_at() from public, anon, authenticated;
create trigger huurbaken_enquiry_updated before update on public.huurbaken_enquiries
  for each row execute function huurbaken_private.touch_updated_at();

create table huurbaken_private.intake_limits (
  bucket text primary key,
  window_start timestamptz not null,
  requests integer not null check (requests > 0)
);
alter table huurbaken_private.intake_limits enable row level security;
revoke all on huurbaken_private.intake_limits from public, anon, authenticated;
grant all on huurbaken_private.intake_limits to service_role;

-- Public CRM data is a separate projection. Live personal details never enter it.
create table public.huurbaken_public_crm (
  id uuid primary key,
  source text not null check (source in ('property', 'contact')),
  name text not null,
  email text not null,
  phone text,
  locale text not null check (locale in ('nl', 'en')),
  status text not null default 'new' check (status in ('new', 'contacted', 'in_review', 'completed', 'archived')),
  subject text,
  message text,
  property_data jsonb,
  notes text not null default '' check (char_length(notes) <= 10000),
  is_demo boolean not null default false,
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint live_public_activity_is_redacted check (
    is_demo = true or (
      name = 'Private website enquiry' and email = 'private@example.invalid'
      and phone is null and subject is null and message is null and property_data is null and notes = ''
    )
  )
);
alter table public.huurbaken_public_crm enable row level security;
revoke all on public.huurbaken_public_crm from public, anon, authenticated;
grant select on public.huurbaken_public_crm to anon, authenticated;
grant update (status, notes) on public.huurbaken_public_crm to anon, authenticated;
grant all on public.huurbaken_public_crm to service_role;
create policy "Anyone can read fictional examples and redacted activity" on public.huurbaken_public_crm
  for select to anon, authenticated using (true);
create policy "Only fictional example follow-up is editable publicly" on public.huurbaken_public_crm
  for update to anon, authenticated using (is_demo = true) with check (is_demo = true);
create index huurbaken_public_crm_created_idx on public.huurbaken_public_crm (created_at desc);
create index huurbaken_public_crm_status_created_idx on public.huurbaken_public_crm (status, created_at desc);
create index huurbaken_public_crm_source_created_idx on public.huurbaken_public_crm (source, created_at desc);
create trigger huurbaken_public_crm_updated before update on public.huurbaken_public_crm
  for each row execute function huurbaken_private.touch_updated_at();

-- Only the server-side intake function may execute this RPC. It validates inputs before calling.
create function public.huurbaken_submit_enquiry(p_enquiry jsonb, p_fingerprint text)
returns uuid language plpgsql security invoker set search_path = '' as $$
declare
  enquiry_id uuid := (p_enquiry ->> 'id')::uuid;
  current_window timestamptz := date_trunc('hour', now());
  bucket_count integer;
  bucket_name text;
  bucket_limit integer;
begin
  -- Repeated network requests with the same random ID cannot create duplicate enquiries.
  if exists (select 1 from public.huurbaken_enquiries where id = enquiry_id) then return enquiry_id; end if;
  for bucket_name, bucket_limit in values ('ip:' || p_fingerprint, 20), ('email:' || md5(p_enquiry ->> 'email'), 8) loop
    insert into huurbaken_private.intake_limits as existing_limit (bucket, window_start, requests)
      values (bucket_name, current_window, 1)
      on conflict (bucket) do update set
        window_start = excluded.window_start,
        requests = case when existing_limit.window_start = excluded.window_start then existing_limit.requests + 1 else 1 end
      returning requests into bucket_count;
    if bucket_count > bucket_limit then raise exception 'intake_rate_limit' using errcode = 'P0001'; end if;
  end loop;
  insert into public.huurbaken_enquiries (id, source, name, email, phone, locale, subject, message, property_data)
  values (enquiry_id, p_enquiry ->> 'source', p_enquiry ->> 'name', p_enquiry ->> 'email',
    nullif(p_enquiry ->> 'phone', ''), p_enquiry ->> 'locale', p_enquiry ->> 'subject',
    p_enquiry ->> 'message', p_enquiry -> 'property_data');
  insert into public.huurbaken_public_crm (id, source, name, email, locale)
  values (enquiry_id, p_enquiry ->> 'source', 'Private website enquiry', 'private@example.invalid', p_enquiry ->> 'locale');
  return enquiry_id;
exception when unique_violation then
  -- A concurrent retry may reach the unique constraint before the first request commits.
  if exists (select 1 from public.huurbaken_enquiries where id = enquiry_id) then return enquiry_id; end if;
  raise;
end;
$$;
revoke all on function public.huurbaken_submit_enquiry(jsonb, text) from public, anon, authenticated;
grant execute on function public.huurbaken_submit_enquiry(jsonb, text) to service_role;


-- Explicitly fictional examples, stored only in the public demo table.
insert into public.huurbaken_public_crm (id, source, name, email, locale, status, subject, message, property_data, is_demo)
values
(gen_random_uuid(), 'property', 'Alex Example', 'alex@example.com', 'en', 'new', null, null,
'{"type":"apartment","address":"Example Street 12","postcode":"10115","city":"Example City","size":85,"units":1,"rental_status":"fully","rented_units":1,"monthly_rent":900,"condition":"maintained","contact_preference":"email"}'::jsonb, true),
(gen_random_uuid(), 'contact', 'Robin Example', 'robin@example.com', 'nl', 'contacted', 'Voorbeeldvraag over de werkwijze',
'Een fictief bericht om het openbare CRM te demonstreren. Deze persoon en aanvraag zijn niet echt.', null, true),
(gen_random_uuid(), 'property', 'Sam Example', 'sam@example.com', 'en', 'in_review', null, null,
'{"type":"building","address":"Demo Avenue 24","postcode":"10115","city":"Example City","size":420,"units":4,"rental_status":"partly","rented_units":3,"monthly_rent":3200,"condition":"maintenance","contact_preference":"email"}'::jsonb, true);
