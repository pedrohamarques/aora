-- The app checks these too, but anyone with an account can call the API directly.
alter table public.profiles
  add constraint profiles_username_length check (char_length(username) <= 30);

alter table public.videos
  add constraint videos_title_max_length check (char_length(title) <= 100),
  add constraint videos_prompt_max_length check (char_length(prompt) <= 2000),
  -- A video points only at files in its creator's folder.
  add constraint videos_video_path_owner check (starts_with(video_path, creator_id::text || '/')),
  add constraint videos_thumbnail_path_owner check (starts_with(thumbnail_path, creator_id::text || '/'));

-- And the files have to be there when the video is added or changed.
alter policy "Users can add their own videos"
  on public.videos
  with check (
    (select auth.uid()) = creator_id
    and exists (select 1 from storage.objects where bucket_id = 'videos' and name = video_path)
    and exists (select 1 from storage.objects where bucket_id = 'thumbnails' and name = thumbnail_path)
  );

alter policy "Users can update their own videos"
  on public.videos
  with check (
    (select auth.uid()) = creator_id
    and exists (select 1 from storage.objects where bucket_id = 'videos' and name = video_path)
    and exists (select 1 from storage.objects where bucket_id = 'thumbnails' and name = thumbnail_path)
  );
