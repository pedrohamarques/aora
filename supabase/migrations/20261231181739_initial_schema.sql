-- Profiles: the public part of an account. The email stays in auth.users.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text not null
    constraint profiles_username_format check (username = btrim(username) and char_length(username) >= 3),
  avatar_path text
);

-- "Ana" and "ana" are the same username.
create unique index profiles_username_key on public.profiles (lower(username));

create table public.videos (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title text not null constraint videos_title_length check (char_length(btrim(title)) >= 3),
  prompt text not null constraint videos_prompt_length check (char_length(btrim(prompt)) >= 10),
  video_path text not null,
  thumbnail_path text not null,
  created_at timestamptz not null default now()
);

create index videos_creator_id_idx on public.videos (creator_id);
create index videos_created_at_idx on public.videos (created_at desc);

-- Grants: what each API role may attempt. Row Level Security below decides on which rows.
revoke all on table public.profiles, public.videos from anon, authenticated;

grant select on table public.profiles to authenticated;
grant update (username, avatar_path) on table public.profiles to authenticated;

grant select, delete on table public.videos to authenticated;
-- created_at is left out, so nobody can choose their position in the feed.
grant insert (id, creator_id, title, prompt, video_path, thumbnail_path) on table public.videos to authenticated;
grant update (title, prompt, video_path, thumbnail_path) on table public.videos to authenticated;

grant all on table public.profiles, public.videos to service_role;

alter table public.profiles enable row level security;
alter table public.videos enable row level security;

create policy "Signed-in users can read profiles"
  on public.profiles for select to authenticated
  using (true);

create policy "Users can update their own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create policy "Signed-in users can read videos"
  on public.videos for select to authenticated
  using (true);

create policy "Users can add their own videos"
  on public.videos for insert to authenticated
  with check ((select auth.uid()) = creator_id);

create policy "Users can update their own videos"
  on public.videos for update to authenticated
  using ((select auth.uid()) = creator_id)
  with check ((select auth.uid()) = creator_id);

create policy "Users can delete their own videos"
  on public.videos for delete to authenticated
  using ((select auth.uid()) = creator_id);

-- Every new account gets a profile. Without a valid, free username, the sign-up fails.
create function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, username)
  values (new.id, btrim(new.raw_user_meta_data ->> 'username'));

  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
