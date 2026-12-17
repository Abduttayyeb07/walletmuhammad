-- The address of the Google script that sends emails is kept in Supabase Vault (encrypted)
-- under the name 'gmail_script_url'. Never write the address itself in this repo. To set it:
--   select vault.create_secret('https://script.google.com/macros/s/.../exec', 'gmail_script_url');
-- To change it later:
--   select vault.update_secret((select id from vault.secrets where name = 'gmail_script_url'), 'https://...');
--
-- Only signed-in admins get an answer; the send-order-email function calls this with the
-- admin's own login.
create or replace function public.email_script_url() returns text
language sql stable security definer set search_path = '' as $$
  select s.decrypted_secret from vault.decrypted_secrets s
  where s.name = 'gmail_script_url' and private.is_admin();
$$;
revoke all on function public.email_script_url() from public, anon;
grant execute on function public.email_script_url() to authenticated;
