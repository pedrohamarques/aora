-- Development data only. `supabase db reset` loads it; `supabase db push` does not.
-- Sign in as ana@example.com or bia@example.com with the password "password123".
-- The files the videos point to are in seed-files/.

insert into auth.users (
  instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
  confirmation_token, recovery_token, email_change_token_new, email_change
)
select
  '00000000-0000-0000-0000-000000000000', id::uuid, 'authenticated', 'authenticated', email,
  extensions.crypt('password123', extensions.gen_salt('bf')), now(),
  '{"provider": "email", "providers": ["email"]}', jsonb_build_object('username', username), now(), now(),
  '', '', '', ''
from (values
  ('11111111-1111-1111-1111-111111111111', 'ana@example.com', 'ana'),
  ('22222222-2222-2222-2222-222222222222', 'bia@example.com', 'bia')
) as seed_users (id, email, username);

insert into auth.identities (id, user_id, provider_id, provider, identity_data, created_at, updated_at)
select
  gen_random_uuid(), id, id::text, 'email',
  jsonb_build_object('sub', id::text, 'email', email), now(), now()
from auth.users
where email in ('ana@example.com', 'bia@example.com');

insert into public.videos (creator_id, title, prompt, video_path, thumbnail_path, created_at) values
  ('11111111-1111-1111-1111-111111111111', 'Color bars', 'Classic test bars with a moving counter',
   '11111111-1111-1111-1111-111111111111/bars.mp4',
   '11111111-1111-1111-1111-111111111111/bars.jpg', now() - interval '2 days'),
  ('22222222-2222-2222-2222-222222222222', 'Fractal zoom', 'A slow zoom into a Mandelbrot set',
   '22222222-2222-2222-2222-222222222222/fractal.mp4',
   '22222222-2222-2222-2222-222222222222/fractal.jpg', now() - interval '1 day');
