-- Add builder-specific columns to profiles
-- tools: AI tools the builder uses (Cursor, Claude, v0, etc.)
-- projects_shipped: counter for shipped projects shown on profile

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS tools text[] DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS projects_shipped integer DEFAULT 0;

-- GIN index for tools array filtering on builder directory
CREATE INDEX IF NOT EXISTS profiles_tools_idx ON public.profiles USING GIN (tools);

-- GIN indexes for skills array filtering
CREATE INDEX IF NOT EXISTS profiles_skills_idx ON public.profiles USING GIN (skills);
CREATE INDEX IF NOT EXISTS projects_skills_idx ON public.projects USING GIN (skills_needed);
