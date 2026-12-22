export type UserRole = 'member' | 'admin' | 'super_admin';

export type TeamCategory =
  | 'Faculty Advisor'
  | 'Fellow'
  | 'Head'
  | 'Lead'
  | 'Sublead'
  | 'Crew';

export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  is_admin: boolean;
  role?: UserRole;
}

export interface EventLink {
  label: string;
  url: string;
}

export interface EventWinner {
  position: string;
  name: string;
  details?: string;
}

export interface EventMedia {
  type: 'photo' | 'video' | 'album';
  url: string;
  caption?: string;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  category: string;
  event_date: string;
  venue: string;
  poster_url?: string | null;
  registration_open?: boolean;
  status?: 'auto' | 'upcoming' | 'live' | 'past';
  deadline?: string | null;
  deadline_label?: string | null;
  original_deadline?: string | null;
  deadline_extended?: boolean;
  important_links?: EventLink[];
  winners?: EventWinner[];
  media_gallery?: EventMedia[];
  created_at?: string;
}

export interface TeamMember {
  id: string;
  name: string;
  role_title: string;
  category: TeamCategory;
  wing?: string | null;
  department?: string | null;
  badge?: string | null;
  photo_url?: string | null;
  display_order: number;
}

export interface SiteSettings {
  id: number;
  announcement_text: string;
  hero_badge: string;
  hero_tagline: string;
  group_photo_url: string;
  logo_url: string;
  instagram_url: string;
  instagram_handle: string;
  stat_wings: string;
  stat_teams: string;
  stat_builders: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: 1,
  announcement_text: '',
  hero_badge: 'Official Campus Portal',
  hero_tagline:
    'Discover campus summits, creative workshops, competitions, galleries, and community memories—built by students, exclusively for IIIT Kottayam.',
  group_photo_url:
    'https://drive.google.com/thumbnail?id=1DvS9wEH3xXF2UAiYeaLPsO4BFhQJ3gGt&sz=w1600',
  logo_url:
    'https://drive.google.com/thumbnail?id=1wdkJtSR43NEMfkN4RMUvarR1NtfoK7vt&sz=w1000',
  instagram_url: 'https://www.instagram.com/under25iiitkottayam?utm_source=ig_web_button_share_sheet&cnvx=ZDNlZDc0MzIxNw==',
  instagram_handle: '@under25iiitk',
  stat_wings: '2',
  stat_teams: '9',
  stat_builders: '50+',
};
export interface Profile extends UserProfile {
  avatar_url?: string | null;
  created_at?: string;
}

export interface Registration {
  id: string;
  event_id: string;
  user_id: string;
  check_in_code: string;
  checked_in: boolean;
  created_at?: string;
  events?: EventItem;
}