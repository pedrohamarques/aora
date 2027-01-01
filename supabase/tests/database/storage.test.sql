begin;

create extension if not exists pgtap with schema extensions;

select plan(7);

select results_eq(
  $$select id::text, public, file_size_limit from storage.buckets
    where id in ('videos', 'thumbnails') order by id$$,
  $$values ('thumbnails', true, 5242880::bigint), ('videos', true, 52428800::bigint)$$,
  'both buckets are public and limit the file size'
);

insert into storage.objects (bucket_id, name) values
  ('videos', '00000000-0000-0000-0000-00000000000b/theirs.mp4');

-- Signed out
set local role anon;

select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('videos', 'anyone/file.mp4')$$,
  '42501', null,
  'signed-out users cannot upload'
);

-- Signed in as user A
set local role authenticated;
set local request.jwt.claims to '{"sub": "00000000-0000-0000-0000-00000000000a", "role": "authenticated"}';

select lives_ok(
  $$insert into storage.objects (bucket_id, name)
    values ('videos', '00000000-0000-0000-0000-00000000000a/mine.mp4')$$,
  'users can upload to their own folder'
);

select throws_ok(
  $$insert into storage.objects (bucket_id, name)
    values ('videos', '00000000-0000-0000-0000-00000000000b/intruder.mp4')$$,
  '42501', null,
  'users cannot upload to the folder of others'
);

select throws_ok(
  $$insert into storage.objects (bucket_id, name) values ('videos', 'loose.mp4')$$,
  '42501', null,
  'users cannot upload outside a folder'
);

select is_empty(
  $$select name from storage.objects
    where name like '00000000-0000-0000-0000-00000000000b/%'$$,
  'users cannot list the files of others'
);

select is_empty(
  $$update storage.objects set name = '00000000-0000-0000-0000-00000000000a/stolen.mp4'
    where name = '00000000-0000-0000-0000-00000000000b/theirs.mp4' returning 1$$,
  'users cannot move the files of others'
);

select * from finish();

rollback;
