# Under25 IIIT Kottayam Portal

Centralized campus portal for Under25 IIIT Kottayam built with React, Vite, TypeScript, Tailwind CSS, and Supabase.

## Quick Start

1. Run `supabase/schema.sql` in your Supabase SQL Editor.
2. Enable Google Auth in Supabase and configure Google Cloud OAuth credentials.
3. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Install dependencies and start dev server:
   ```bash
   npm install
   npm run dev
   ```
5. Log in once with your `@iiitkottayam.ac.in` account, then promote yourself to Admin in Supabase SQL Editor:
   ```sql
   UPDATE public.profiles SET is_admin = TRUE WHERE email = 'yourname@iiitkottayam.ac.in';
   ```
