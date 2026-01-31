-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Table for Daily Plans (metadata for the day)
create table if not exists daily_plans (
  id uuid primary key default uuid_generate_v4(),
  date date not null unique,
  theme text,
  guide_notes text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Table for Content Items (The 3 images + 5 videos per day)
create table if not exists content_items (
  id uuid primary key default uuid_generate_v4(),
  day_id uuid references daily_plans(id) on delete cascade,
  type text not null check (type in ('image', 'video')),
  title text,
  description text, -- idea or prompt
  copy text, -- caption
  script text, -- for videos
  video_type text, -- for videos (showcase, etc)
  media_urls text[], -- array of image/video URLs
  status text default 'draft', -- draft, generated, scheduled, published
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Table for Avatar/Model settings
create table if not exists app_settings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id),
  social_config jsonb default '{}'::jsonb,
  business_config jsonb default '{}'::jsonb,
  avatar_urls text[] default '{}',
  updated_at timestamp with time zone default timezone('utc'::text, now())
);

-- RLS Policies (Simple start)
alter table daily_plans enable row level security;
alter table content_items enable row level security;
alter table app_settings enable row level security;

create policy "Enable all access for authenticated users" on daily_plans for all using (auth.role() = 'authenticated');
create policy "Enable all access for authenticated users" on content_items for all using (auth.role() = 'authenticated');
create policy "Enable all access for authenticated users" on app_settings for all using (auth.role() = 'authenticated');
