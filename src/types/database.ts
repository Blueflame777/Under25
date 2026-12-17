export interface Profile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string | null;
  batch_year: string | null;
  is_admin: boolean;
}

export type TeamCategory =
  | 'Fellow'
  | 'Faculty Advisor'
  | 'Head'
  | 'Lead'
  | 'Sublead'
  | 'Crew';

export interface TeamMember {
  id: string;
  name: string;
  role_title: string;
  category: TeamCategory;
  photo_url: string | null;
  academic_year: string;
  display_order: number;
}

export interface CustomFormField {
  id: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'url';
  required: boolean;
  options?: string[];
}

export interface ImportantLink {
  label: string;
  url: string;
}

export interface PointOfContact {
  name: string;
  role: string;
  phone: string;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  category: string;
  poster_url: string | null;
  event_date: string;
  venue: string;
  registration_open: boolean;
  is_competition: boolean;
  custom_fields: CustomFormField[];
  important_links: ImportantLink[];
  pocs: PointOfContact[];
  created_at: string;
}

export interface Registration {
  id: string;
  event_id: string;
  user_id: string;
  responses: Record<string, string>;
  check_in_code: string;
  checked_in: boolean;
  created_at: string;
  profiles?: Pick<Profile, 'full_name' | 'email'>;
  events?: Pick<EventItem, 'id' | 'title' | 'event_date' | 'venue'>;
}

export interface EventComment {
  id: string;
  event_id: string;
  user_id: string;
  content: string;
  created_at: string;
  profiles?: Pick<Profile, 'full_name' | 'avatar_url'>;
}

export interface GalleryPhoto {
  id: string;
  event_id: string;
  uploaded_by: string;
  image_url: string;
  caption: string | null;
  created_at: string;
  profiles?: Pick<Profile, 'full_name'>;
}

export interface EventWinner {
  id: string;
  event_id: string;
  name: string;
  year: string;
  position: string;
  photo_url: string | null;
  display_order: number;
}
