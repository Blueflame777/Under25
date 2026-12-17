-- ============================================================================
-- UNDER25 IIIT KOTTAYAM - COMPLETE SUPABASE SCHEMA & SECURITY POLICIES
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. PROFILES TABLE (Synced automatically with Google Auth)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  batch_year TEXT,
  is_admin BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. HELPER FUNCTIONS FOR RLS
CREATE OR REPLACE FUNCTION public.is_college_user()
RETURNS BOOLEAN AS $$
  SELECT lower(split_part(auth.jwt() ->> 'email', '@', 2)) = 'iiitkottayam.ac.in';
$$ LANGUAGE sql STABLE;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND is_admin = TRUE
  );
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

-- 3. STRICT DOMAIN ENFORCEMENT TRIGGER ON AUTH.USERS
CREATE OR REPLACE FUNCTION public.enforce_iiitk_email_and_create_profile()
RETURNS TRIGGER AS $$
BEGIN
  IF lower(split_part(NEW.email, '@', 2)) <> 'iiitkottayam.ac.in' THEN
    RAISE EXCEPTION 'Access denied: Only @iiitkottayam.ac.in college emails are allowed.';
  END IF;

  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'full_name', split_part(NEW.email, '@', 1)),
    NEW.raw_user_meta_data ->> 'avatar_url'
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.enforce_iiitk_email_and_create_profile();

-- 4. TEAM MEMBERS TABLE
CREATE TABLE public.team_members (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  role_title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN ('Fellow', 'Faculty Advisor', 'Head', 'Lead', 'Sublead', 'Crew')
  ),
  photo_url TEXT,
  academic_year TEXT NOT NULL DEFAULT '2026-27',
  display_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. EVENTS TABLE
CREATE TABLE public.events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Community',
  poster_url TEXT,
  event_date TIMESTAMPTZ NOT NULL,
  venue TEXT NOT NULL,
  registration_open BOOLEAN NOT NULL DEFAULT TRUE,
  is_competition BOOLEAN NOT NULL DEFAULT FALSE,
  -- Array of { id, label, type: 'text'|'number'|'select'|'url', required, options?: string[] }
  custom_fields JSONB NOT NULL DEFAULT '[]'::jsonb,
  -- Array of { label, url }
  important_links JSONB NOT NULL DEFAULT '[]'::jsonb,
  -- Array of { name, role, phone }
  pocs JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. EVENT REGISTRATIONS TABLE
CREATE TABLE public.registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  responses JSONB NOT NULL DEFAULT '{}'::jsonb,
  check_in_code UUID NOT NULL DEFAULT gen_random_uuid(),
  checked_in BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(event_id, user_id)
);

-- 7. EVENT LIKES TABLE
CREATE TABLE public.event_likes (
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (event_id, user_id)
);

-- 8. EVENT COMMENTS TABLE
CREATE TABLE public.event_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  content TEXT NOT NULL CHECK (char_length(trim(content)) > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 9. EVENT GALLERY TABLE
CREATE TABLE public.event_gallery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  uploaded_by UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  caption TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10. COMPETITION WINNERS TABLE
CREATE TABLE public.event_winners (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  year TEXT NOT NULL,
  position TEXT NOT NULL,
  photo_url TEXT,
  display_order INT NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_gallery ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.event_winners ENABLE ROW LEVEL SECURITY;

-- Profiles
CREATE POLICY "Profiles readable by everyone" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id AND is_admin = (SELECT is_admin FROM public.profiles WHERE id = auth.uid()));
CREATE POLICY "Admins manage all profiles" ON public.profiles FOR UPDATE USING (public.is_admin());

-- Team Members
CREATE POLICY "Team readable by everyone" ON public.team_members FOR SELECT USING (true);
CREATE POLICY "Admins manage team" ON public.team_members FOR ALL USING (public.is_admin());

-- Events
CREATE POLICY "Events readable by everyone" ON public.events FOR SELECT USING (true);
CREATE POLICY "Admins manage events" ON public.events FOR ALL USING (public.is_admin());

-- Registrations
CREATE POLICY "Users view own registrations" ON public.registrations FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "College students register for open events" ON public.registrations FOR INSERT
  WITH CHECK (
    public.is_college_user()
    AND auth.uid() = user_id
    AND EXISTS (SELECT 1 FROM public.events WHERE id = event_id AND registration_open = TRUE)
  );
CREATE POLICY "Admins update/delete registrations" ON public.registrations FOR ALL USING (public.is_admin());

-- Likes
CREATE POLICY "Likes readable by everyone" ON public.event_likes FOR SELECT USING (true);
CREATE POLICY "College students toggle own likes" ON public.event_likes FOR INSERT WITH CHECK (public.is_college_user() AND auth.uid() = user_id);
CREATE POLICY "College students remove own likes" ON public.event_likes FOR DELETE USING (auth.uid() = user_id);

-- Comments
CREATE POLICY "Comments readable by everyone" ON public.event_comments FOR SELECT USING (true);
CREATE POLICY "College students add comments" ON public.event_comments FOR INSERT WITH CHECK (public.is_college_user() AND auth.uid() = user_id);
CREATE POLICY "Owners or admins delete comments" ON public.event_comments FOR DELETE USING (auth.uid() = user_id OR public.is_admin());

-- Gallery
CREATE POLICY "Gallery readable by everyone" ON public.event_gallery FOR SELECT USING (true);
CREATE POLICY "College students upload photos" ON public.event_gallery FOR INSERT WITH CHECK (public.is_college_user() AND auth.uid() = uploaded_by);
CREATE POLICY "Owners or admins delete photos" ON public.event_gallery FOR DELETE USING (auth.uid() = uploaded_by OR public.is_admin());

-- Winners
CREATE POLICY "Winners readable by everyone" ON public.event_winners FOR SELECT USING (true);
CREATE POLICY "Admins manage winners" ON public.event_winners FOR ALL USING (public.is_admin());

-- ============================================================================
-- STORAGE BUCKET & POLICIES
-- ============================================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('under25-media', 'under25-media', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Public media read" ON storage.objects
  FOR SELECT USING (bucket_id = 'under25-media');

CREATE POLICY "College students upload to gallery folder" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'under25-media'
    AND public.is_college_user()
    AND (storage.foldername(name))[1] = 'gallery'
  );

CREATE POLICY "Admins full media access" ON storage.objects
  FOR ALL USING (bucket_id = 'under25-media' AND public.is_admin());
