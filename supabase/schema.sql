-- NEXA Supabase schema — run in Supabase SQL Editor

create extension if not exists "uuid-ossp";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  alias text not null,
  ghost_id text unique not null,
  bio text default '',
  avatar_url text,
  stealth_mode boolean default false,
  always_rotate_ghost boolean default false,
  onboarding_complete boolean default false,
  created_at timestamptz default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles(id) on delete cascade,
  sender text not null,
  text text not null,
  audience text not null default 'public',
  expiry text not null default 'none',
  expires_at timestamptz,
  media jsonb default '[]'::jsonb,
  media_urls jsonb default '[]'::jsonb,
  tags text[] default '{}',
  likes int default 0,
  reposts int default 0,
  saves int default 0,
  comments jsonb default '[]'::jsonb,
  created_at timestamptz default now()
);

create table if not exists public.follows (
  follower_id uuid references public.profiles(id) on delete cascade,
  following_ghost_id text not null,
  created_at timestamptz default now(),
  primary key (follower_id, following_ghost_id)
);

create table if not exists public.pulses (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles(id) on delete cascade,
  pulse_key text not null,
  title text not null,
  description text not null,
  media_url text,
  expires_at timestamptz not null,
  created_at timestamptz default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  text text not null,
  unread boolean default true,
  created_at timestamptz default now()
);

alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.follows enable row level security;
alter table public.pulses enable row level security;
alter table public.notifications enable row level security;

create table if not exists public.bookmarks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  post_id uuid references public.posts(id) on delete cascade,
  created_at timestamptz default now(),
  unique(user_id, post_id)
);

create table if not exists public.communities (
  id uuid primary key default gen_random_uuid(),
  name text unique not null,
  description text not null,
  is_private boolean default true,
  created_at timestamptz default now()
);

create table if not exists public.community_members (
  community_id uuid references public.communities(id) on delete cascade,
  user_id uuid references public.profiles(id) on delete cascade,
  role text default 'member',
  created_at timestamptz default now(),
  primary key (community_id, user_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid references public.profiles(id) on delete cascade,
  receiver_id uuid references public.profiles(id) on delete cascade,
  content text not null,
  is_encrypted boolean default true,
  created_at timestamptz default now()
);

alter table public.bookmarks enable row level security;
alter table public.communities enable row level security;
alter table public.community_members enable row level security;
alter table public.messages enable row level security;

create policy "Profiles strictly viewable by owner only"
  on public.profiles for select using (auth.uid() = id);

create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

create policy "Public posts are viewable"
  on public.posts for select using (
    audience = 'public' or author_id = auth.uid()
  );

create policy "Users can insert own posts"
  on public.posts for insert with check (auth.uid() = author_id);

create policy "Users can update own posts"
  on public.posts for update using (auth.uid() = author_id);

create policy "Users can delete own posts"
  on public.posts for delete using (auth.uid() = author_id);

create policy "Follows viewable by owner"
  on public.follows for select using (follower_id = auth.uid());

create policy "Users manage own follows"
  on public.follows for insert with check (follower_id = auth.uid());

create policy "Users delete own follows"
  on public.follows for delete using (follower_id = auth.uid());

create policy "Active pulses viewable"
  on public.pulses for select using (expires_at > now());

create policy "Users insert own pulses"
  on public.pulses for insert with check (auth.uid() = author_id);

create policy "Own notifications"
  on public.notifications for all using (user_id = auth.uid());

create policy "Own bookmarks"
  on public.bookmarks for all using (user_id = auth.uid());

create policy "Viewable communities"
  on public.communities for select using (not is_private or exists (
    select 1 from public.community_members where community_id = id and user_id = auth.uid()
  ));

create policy "Own messages"
  on public.messages for all using (sender_id = auth.uid() or receiver_id = auth.uid());

-- Storage bucket: create "media" as public
insert into storage.buckets (id, name, public) values ('media', 'media', true) on conflict do nothing;

create policy "Media viewable by everyone" on storage.objects for select using (bucket_id = 'media');
create policy "Users can upload media" on storage.objects for insert with check (bucket_id = 'media' and auth.role() = 'authenticated');

-- Post Comments (High Performance)
create table if not exists public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references public.posts(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete cascade,
  author_ghost_id text not null,
  content text not null,
  is_op boolean default false,
  created_at timestamptz default now()
);

-- Indexing for fast queries
create index if not exists post_comments_post_id_idx on public.post_comments(post_id);
create index if not exists post_comments_created_at_idx on public.post_comments(created_at desc);

alter table public.post_comments enable row level security;
create policy "Comments viewable by everyone" on public.post_comments for select using (true);
create policy "Users can insert comments" on public.post_comments for insert with check (auth.uid() = author_id);
create policy "Users can delete own comments" on public.post_comments for delete using (auth.uid() = author_id);

-- Content Reporting System (Flags)
create table if not exists public.content_flags (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  target_type text not null check (target_type in ('post', 'comment')),
  target_id uuid not null,
  reason text not null,
  status text default 'pending',
  created_at timestamptz default now()
);

alter table public.content_flags enable row level security;
create policy "Users can insert flags" on public.content_flags for insert with check (auth.uid() = reporter_id);
-- Viewing flags typically restricted to admins, hiding from public:
create policy "Admins view flags" on public.content_flags for select using (false);
