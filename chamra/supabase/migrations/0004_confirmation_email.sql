-- When the "order confirmed" email was last sent, so it isn't sent twice by accident.
alter table public.orders add column if not exists confirmation_email_at timestamptz;
grant update (confirmation_email_at) on public.orders to authenticated;
