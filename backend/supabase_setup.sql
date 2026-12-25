-- Plexar Sutra Supabase Schema Setup
-- Run this in your Supabase SQL Editor ONLY if your Supabase project does not
-- already have the profiles, works, tasks, and announcements tables.
--
-- Security: RLS is enabled on every table. The Express backend accesses these
-- tables securely using SUPABASE_SERVICE_ROLE_KEY.

CREATE TABLE IF NOT EXISTS public.profiles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'Member',
  title TEXT DEFAULT 'Team Member',
  bio TEXT DEFAULT '',
  joined TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.works (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  pillar TEXT NOT NULL,
  topic TEXT NOT NULL,
  owner_id TEXT NOT NULL,
  owner_name TEXT NOT NULL,
  date TEXT NOT NULL,
  notes TEXT DEFAULT '',
  file_name TEXT DEFAULT '',
  link TEXT DEFAULT '',
  status TEXT NOT NULL DEFAULT 'Pending',
  feedback TEXT DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  assignee_id TEXT NOT NULL,
  assignee_name TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'Medium',
  due TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.announcements (
  id TEXT PRIMARY KEY,
  text TEXT NOT NULL,
  by TEXT NOT NULL,
  date TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable Row Level Security (backend uses service_role key)
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.works ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

-- Grant table privileges to service_role (used securely by the Express backend)
GRANT USAGE ON SCHEMA public TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.profiles, public.works, public.tasks, public.announcements TO service_role;

-- Seed default team members (matches original app)
INSERT INTO public.profiles (id, name, email, password, role, title, bio, joined)
VALUES
  ('u-rahul', 'Sai Rahul', 'rahul@plexarsutra.com', 'rahul123', 'Admin', 'Team Leader', 'Project Lead & Quality Review Admin', '2026-01-10'),
  ('u-mohan', 'Mohan', 'mohan@plexarsutra.com', 'mohan123', 'Member', 'Team Member', 'Educational Categories & Course Research', '2026-01-12'),
  ('u-akash', 'Akash', 'akash@plexarsutra.com', 'akash123', 'Member', 'Team Member • Editor', 'Video Editing & Post-Production', '2026-01-12'),
  ('u-saraswathi', 'Saraswathi', 'saraswathi@plexarsutra.com', 'saraswathi123', 'Member', 'Team Member • Script Writer', 'Script Writing & Awareness Content', '2026-01-14'),
  ('u-rahul-editor', 'Rahul', 'rahul.editor@plexarsutra.com', 'rahuleditor123', 'Member', 'Team Member • Editor', 'Video & Content Editor — Editing & Post-Production', '2026-12-24')
ON CONFLICT (id) DO NOTHING;

-- Seed default announcement
INSERT INTO public.announcements (id, text, by, date)
VALUES (
  'a-welcome',
  'Welcome to the Plexar Sutra Team Workspace! Please upload your completed work under the Upload Work tab so Sai Rahul can review and approve deliverables.',
  'Sai Rahul (Team Leader)',
  '2026-12-24'
)
ON CONFLICT (id) DO NOTHING;
