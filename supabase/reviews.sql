create table public.reviews (
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 2 and 60),
  rating int not null check (rating between 1 and 5),
  message text not null check (char_length(message) between 10 and 600),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.reviews enable row level security;

revoke all on public.reviews from anon;
grant select, insert on public.reviews to anon;

create policy "read approved reviews" on public.reviews
  for select to anon using (approved);

create policy "submit for approval" on public.reviews
  for insert to anon with check (approved = false);
