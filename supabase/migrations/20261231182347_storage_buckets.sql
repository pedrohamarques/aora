-- Public-read buckets: anyone with a file's URL can open it. 50 MiB is the free plan's limit per file.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('videos', 'videos', true, 52428800, array['video/mp4', 'video/quicktime']),
  ('thumbnails', 'thumbnails', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']);

-- Each user writes only inside the folder named after their id: <user id>/<file name>.
-- Reading through the public URL does not use these policies. The select policy covers the API,
-- so users can list, replace and delete their own files, and cannot list those of others.
create policy "Users can see their own files"
  on storage.objects for select to authenticated
  using (
    bucket_id in ('videos', 'thumbnails')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users can upload to their own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id in ('videos', 'thumbnails')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users can replace their own files"
  on storage.objects for update to authenticated
  using (
    bucket_id in ('videos', 'thumbnails')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  )
  with check (
    bucket_id in ('videos', 'thumbnails')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

create policy "Users can delete their own files"
  on storage.objects for delete to authenticated
  using (
    bucket_id in ('videos', 'thumbnails')
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );
