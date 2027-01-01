begin;

create extension if not exists pgtap with schema extensions;

select plan(26);

select ok(relrowsecurity, format('RLS is enabled on %s', relname))
from pg_class
where relnamespace = 'public'::regnamespace and relkind = 'r'
order by relname;

-- Start from an empty database, whatever the seed holds. The transaction is rolled back.
delete from auth.users;

insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'ana@example.com', '{"username": "  Ana  "}'),
  ('00000000-0000-0000-0000-00000000000b', 'bia@example.com', '{"username": "Bia"}');

select results_eq(
  'select username from public.profiles order by username',
  array['Ana', 'Bia'],
  'sign-up creates a profile with a trimmed username'
);

select throws_ok(
  $$insert into auth.users (id, email, raw_user_meta_data)
    values (gen_random_uuid(), 'other@example.com', '{"username": "ana"}')$$,
  '23505', null,
  'usernames are unique regardless of case'
);

select throws_ok(
  $$insert into auth.users (id, email) values (gen_random_uuid(), 'nameless@example.com')$$,
  '23502', null,
  'sign-up without a username fails'
);

insert into public.videos (id, creator_id, title, prompt, video_path, thumbnail_path) values
  ('00000000-0000-0000-0000-0000000000bb', '00000000-0000-0000-0000-00000000000b',
   'Bia video', 'A prompt long enough', '00000000-0000-0000-0000-00000000000b/video.mp4', '00000000-0000-0000-0000-00000000000b/thumb.png');

-- The files Ana's videos point to.
insert into storage.objects (bucket_id, name) values
  ('videos', '00000000-0000-0000-0000-00000000000a/video.mp4'),
  ('thumbnails', '00000000-0000-0000-0000-00000000000a/thumb.png');

-- Signed out
set local role anon;

select throws_ok('select * from public.profiles', '42501', null, 'signed-out users cannot read profiles');
select throws_ok('select * from public.videos', '42501', null, 'signed-out users cannot read videos');

-- Signed in as Ana
set local role authenticated;
set local request.jwt.claims to '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}';

select is((select count(*) from public.profiles), 2::bigint, 'signed-in users can read all profiles');
select is((select count(*) from public.videos), 1::bigint, 'signed-in users can read all videos');

select lives_ok(
  $$insert into public.videos (title, prompt, video_path, thumbnail_path)
    values ('Ana video', 'A prompt long enough', '00000000-0000-0000-0000-00000000000a/video.mp4', '00000000-0000-0000-0000-00000000000a/thumb.png')$$,
  'users can add their own videos'
);

select throws_ok(
  $$insert into public.videos (title, prompt, video_path, thumbnail_path)
    values ('Copied', 'A prompt long enough', '00000000-0000-0000-0000-00000000000b/video.mp4', '00000000-0000-0000-0000-00000000000a/thumb.png')$$,
  '42501', null,
  'users cannot point a video at the files of others'
);

select throws_ok(
  $$insert into public.videos (title, prompt, video_path, thumbnail_path)
    values ('Missing', 'A prompt long enough', '00000000-0000-0000-0000-00000000000a/missing.mp4', '00000000-0000-0000-0000-00000000000a/thumb.png')$$,
  '42501', null,
  'users cannot add a video without its files'
);

select throws_ok(
  $$update public.videos set thumbnail_path = '00000000-0000-0000-0000-00000000000a/missing.png'
    where creator_id = '00000000-0000-0000-0000-00000000000a'$$,
  '42501', null,
  'users cannot point a video at a file that is not there'
);

select throws_ok(
  $$insert into public.videos (title, prompt, video_path, thumbnail_path)
    values (repeat('t', 101), 'A prompt long enough', '00000000-0000-0000-0000-00000000000a/video.mp4', '00000000-0000-0000-0000-00000000000a/thumb.png')$$,
  '23514', null,
  'titles have a maximum length'
);

select throws_ok(
  $$insert into public.videos (title, prompt, video_path, thumbnail_path)
    values ('Long', repeat('p', 2001), '00000000-0000-0000-0000-00000000000a/video.mp4', '00000000-0000-0000-0000-00000000000a/thumb.png')$$,
  '23514', null,
  'prompts have a maximum length'
);

select throws_ok(
  $$update public.profiles set username = repeat('u', 31)
    where id = '00000000-0000-0000-0000-00000000000a'$$,
  '23514', null,
  'usernames have a maximum length'
);

select throws_ok(
  $$insert into public.videos (creator_id, title, prompt, video_path, thumbnail_path)
    values ('00000000-0000-0000-0000-00000000000b', 'Fake', 'A prompt long enough', 'v', 't')$$,
  '42501', null,
  'users cannot add videos as someone else'
);

select throws_ok(
  $$insert into public.videos (title, prompt, video_path, thumbnail_path, created_at)
    values ('Future', 'A prompt long enough', 'v', 't', '2999-01-01')$$,
  '42501', null,
  'users cannot choose the creation date'
);

select is_empty(
  $$update public.videos set title = 'Taken over'
    where creator_id = '00000000-0000-0000-0000-00000000000b' returning 1$$,
  'users cannot update the videos of others'
);

select is_empty(
  $$delete from public.videos where creator_id = '00000000-0000-0000-0000-00000000000b' returning 1$$,
  'users cannot delete the videos of others'
);

select is_empty(
  $$update public.profiles set username = 'Hijacked'
    where id = '00000000-0000-0000-0000-00000000000b' returning 1$$,
  'users cannot update the profile of others'
);

select throws_ok(
  $$update public.videos set creator_id = '00000000-0000-0000-0000-00000000000b'$$,
  '42501', null,
  'users cannot give a video to someone else'
);

select throws_ok(
  $$delete from public.profiles where id = '00000000-0000-0000-0000-00000000000a'$$,
  '42501', null,
  'users cannot delete profiles directly'
);

select isnt_empty(
  $$update public.profiles set username = 'Ana Maria'
    where id = '00000000-0000-0000-0000-00000000000a' returning 1$$,
  'users can update their own profile'
);

select isnt_empty(
  $$update public.videos set title = 'New title'
    where creator_id = '00000000-0000-0000-0000-00000000000a' returning 1$$,
  'users can update their own videos'
);

select isnt_empty(
  $$delete from public.videos where creator_id = '00000000-0000-0000-0000-00000000000a' returning 1$$,
  'users can delete their own videos'
);

select * from finish();

rollback;
