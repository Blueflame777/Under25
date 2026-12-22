import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  Clock,
  ExternalLink,
  Image as ImageIcon,
  Link2,
  Loader2,
  LogOut,
  Pencil,
  Plus,
  Save,
  Settings,
  Shield,
  Trash2,
  Trophy,
  Upload,
  Users,
  X,
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import {
  DEFAULT_SITE_SETTINGS,
  EventItem,
  EventLink,
  EventMedia,
  EventWinner,
  SiteSettings,
  TeamCategory,
  TeamMember,
  UserProfile,
  UserRole,
} from '../types/database';
import { resolveEventStatus, toDirectImageUrl } from '../utils/media';

type AdminTab = 'events' | 'team' | 'content' | 'access';

const EMPTY_EVENT_FORM = {
  title: '',
  category: 'Summit',
  status: 'auto' as 'auto' | 'upcoming' | 'live' | 'past',
  event_date: '',
  deadline: '',
  deadline_label: 'Registration Deadline',
  original_deadline: '',
  deadline_extended: false,
  venue: '',
  poster_url: '',
  description: '',
  important_links: [] as EventLink[],
  winners: [] as EventWinner[],
  media_gallery: [] as EventMedia[],
};

const EMPTY_TEAM_FORM = {
  name: '',
  role_title: '',
  category: 'Crew' as TeamCategory,
  wing: 'Operations',
  department: 'Events',
  badge: '',
  photo_url: '',
  display_order: 10,
};

const toDateTimeLocal = (iso: string) => {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
    d.getHours()
  )}:${pad(d.getMinutes())}`;
};

export const Admin: React.FC = () => {
  const navigate = useNavigate();
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [currentRole, setCurrentRole] = useState<UserRole>('member');
  const [adminName, setAdminName] = useState('Admin');

  const [tab, setTab] = useState<AdminTab>('events');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Data states
  const [events, setEvents] = useState<EventItem[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [users, setUsers] = useState<UserProfile[]>([]);

  // Event form state
  const [editingEventId, setEditingEventId] = useState<string | null>(null);
  const [eventForm, setEventForm] = useState(EMPTY_EVENT_FORM);
  const [savingEvent, setSavingEvent] = useState(false);
  const [uploadingPoster, setUploadingPoster] = useState(false);

  // Quick Extend Deadline drawer state
  const [extendingEventId, setExtendingEventId] = useState<string | null>(null);
  const [extendDraftDate, setExtendDraftDate] = useState('');
  const [extendDraftLabel, setExtendDraftLabel] = useState('Registration Deadline');
  const [updatingDeadline, setUpdatingDeadline] = useState(false);

  // Team form state
  const [editingTeamId, setEditingTeamId] = useState<string | null>(null);
  const [teamForm, setTeamForm] = useState(EMPTY_TEAM_FORM);
  const [savingTeam, setSavingTeam] = useState(false);

  // Content saving state
  const [savingContent, setSavingContent] = useState(false);

  const canDelete = currentRole === 'admin' || currentRole === 'super_admin';
  const isSuperAdmin = currentRole === 'super_admin';

  const flash = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice(null), 4000);
  };

  const loadAllData = async (role: UserRole) => {
    const [evRes, tmRes, setRes] = await Promise.all([
      supabase.from('events').select('*').order('event_date', { ascending: false }),
      supabase.from('team_members').select('*').order('display_order', { ascending: true }),
      supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
    ]);

    if (evRes.data) setEvents(evRes.data as EventItem[]);
    if (tmRes.data) setTeam(tmRes.data as TeamMember[]);
    if (setRes.data) setSiteSettings({ ...DEFAULT_SITE_SETTINGS, ...setRes.data });

    if (role === 'super_admin') {
      const { data: profs } = await supabase
        .from('profiles')
        .select('id, email, full_name, is_admin, role')
        .order('full_name', { ascending: true });
      if (profs) setUsers(profs as UserProfile[]);
    }
  };

  useEffect(() => {
    const init = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        navigate('/admin/login', { replace: true });
        return;
      }

      const { data: prof } = await supabase
        .from('profiles')
        .select('full_name, is_admin, role')
        .eq('id', user.id)
        .single();

      const resolvedRole: UserRole =
        prof?.role === 'super_admin' || prof?.role === 'admin'
          ? prof.role
          : prof?.is_admin
          ? 'super_admin'
          : 'member';

      if (resolvedRole === 'member') {
        navigate('/admin/login', { replace: true });
        return;
      }

      setCurrentRole(resolvedRole);
      setAdminName(prof?.full_name || user.email || 'Admin');
      await loadAllData(resolvedRole);
      setCheckingAuth(false);
    };

    init();
  }, [navigate]);

  // --- EVENT HANDLERS ---
  const startEditEvent = (ev: EventItem) => {
    setEditingEventId(ev.id);
    setEventForm({
      title: ev.title,
      category: ev.category || 'Summit',
      status: ev.status || 'auto',
      event_date: toDateTimeLocal(ev.event_date),
      deadline: ev.deadline ? toDateTimeLocal(ev.deadline) : '',
      deadline_label: ev.deadline_label || 'Registration Deadline',
      original_deadline: ev.original_deadline || '',
      deadline_extended: Boolean(ev.deadline_extended),
      venue: ev.venue || '',
      poster_url: ev.poster_url || '',
      description: ev.description || '',
      important_links: Array.isArray(ev.important_links) ? ev.important_links : [],
      winners: Array.isArray(ev.winners) ? ev.winners : [],
      media_gallery: Array.isArray(ev.media_gallery) ? ev.media_gallery : [],
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetEventForm = () => {
    setEditingEventId(null);
    setEventForm(EMPTY_EVENT_FORM);
  };

  const handlePosterUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      flash('err', 'Please select a valid image file.');
      return;
    }

    setUploadingPoster(true);
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
    const filePath = `posters/${Date.now()}-${cleanName}`;

    const { error } = await supabase.storage
      .from('event-media')
      .upload(filePath, file, { cacheControl: '3600', upsert: false });

    if (error) {
      setUploadingPoster(false);
      flash('err', `Poster upload failed: ${error.message}`);
      return;
    }

    const { data } = supabase.storage.from('event-media').getPublicUrl(filePath);
    setEventForm((prev) => ({ ...prev, poster_url: data.publicUrl }));
    setUploadingPoster(false);
    flash('ok', 'Poster uploaded from device!');
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingEvent(true);

    const existingEvent = editingEventId
      ? events.find((ev) => ev.id === editingEventId)
      : undefined;

    const parsedDeadline = eventForm.deadline ? new Date(eventForm.deadline) : null;
    const newDeadlineIso =
      parsedDeadline && !Number.isNaN(parsedDeadline.getTime())
        ? parsedDeadline.toISOString()
        : null;

    let finalOriginalDeadline: string | null = existingEvent?.original_deadline || null;
    let finalDeadlineExtended = Boolean(existingEvent?.deadline_extended);

    if (!newDeadlineIso) {
      finalOriginalDeadline = null;
      finalDeadlineExtended = false;
    } else if (existingEvent?.deadline) {
      const prevMs = new Date(existingEvent.deadline).getTime();
      const nextMs = new Date(newDeadlineIso).getTime();
      if (nextMs > prevMs) {
        finalOriginalDeadline = existingEvent.original_deadline || existingEvent.deadline;
        finalDeadlineExtended = true;
      }
    }

    const payload = {
      title: eventForm.title.trim(),
      category: eventForm.category.trim() || 'Event',
      status: eventForm.status,
      event_date: new Date(eventForm.event_date).toISOString(),
      deadline: newDeadlineIso,
      deadline_label: eventForm.deadline_label.trim() || 'Registration Deadline',
      original_deadline: finalOriginalDeadline,
      deadline_extended: finalDeadlineExtended,
      venue: eventForm.venue.trim(),
      poster_url: eventForm.poster_url.trim() || null,
      description: eventForm.description.trim(),
      registration_open: false,
      important_links: eventForm.important_links.filter((l) => l.label.trim() && l.url.trim()),
      winners: eventForm.winners.filter((w) => w.name.trim()),
      media_gallery: eventForm.media_gallery.filter((m) => m.url.trim()),
    };

    const res = editingEventId
      ? await supabase.from('events').update(payload).eq('id', editingEventId)
      : await supabase.from('events').insert(payload);

    setSavingEvent(false);

    if (res.error) {
      flash('err', `Could not save event: ${res.error.message}`);
      return;
    }

    flash(
      'ok',
      editingEventId
        ? finalDeadlineExtended && existingEvent?.deadline !== newDeadlineIso
          ? 'Event updated & deadline extended!'
          : 'Event updated successfully!'
        : 'New event published!'
    );
    resetEventForm();
    await loadAllData(currentRole);
  };

  // --- QUICK EXTEND / UPDATE DEADLINE HANDLERS ---
  const openExtendPanel = (ev: EventItem) => {
    if (extendingEventId === ev.id) {
      setExtendingEventId(null);
      return;
    }
    setExtendingEventId(ev.id);
    setExtendDraftDate(ev.deadline ? toDateTimeLocal(ev.deadline) : '');
    setExtendDraftLabel(ev.deadline_label || 'Registration Deadline');
  };

  const applyDeadlineUpdate = async (
    ev: EventItem,
    newDeadlineIso: string | null,
    newLabel?: string
  ) => {
    setUpdatingDeadline(true);

    let nextOriginal: string | null = ev.original_deadline || null;
    let nextExtended = Boolean(ev.deadline_extended);

    if (!newDeadlineIso) {
      nextOriginal = null;
      nextExtended = false;
    } else if (ev.deadline) {
      const prevMs = new Date(ev.deadline).getTime();
      const nextMs = new Date(newDeadlineIso).getTime();
      if (nextMs > prevMs) {
        nextOriginal = ev.original_deadline || ev.deadline;
        nextExtended = true;
      }
    }

    const labelToSave =
      (newLabel ?? ev.deadline_label ?? 'Registration Deadline').trim() ||
      'Registration Deadline';

    const { error } = await supabase
      .from('events')
      .update({
        deadline: newDeadlineIso,
        deadline_label: labelToSave,
        original_deadline: nextOriginal,
        deadline_extended: nextExtended,
      })
      .eq('id', ev.id);

    setUpdatingDeadline(false);

    if (error) {
      flash('err', `Could not update deadline: ${error.message}`);
      return;
    }

    if (editingEventId === ev.id) {
      setEventForm((prev) => ({
        ...prev,
        deadline: newDeadlineIso ? toDateTimeLocal(newDeadlineIso) : '',
        deadline_label: labelToSave,
        original_deadline: nextOriginal || '',
        deadline_extended: nextExtended,
      }));
    }

    setExtendingEventId(null);
    flash(
      'ok',
      !newDeadlineIso
        ? 'Deadline removed.'
        : nextExtended
        ? 'Deadline extended!'
        : 'Deadline saved!'
    );
    await loadAllData(currentRole);
  };

  const handleQuickAddDays = async (ev: EventItem, days: number) => {
    const existingMs = ev.deadline ? new Date(ev.deadline).getTime() : NaN;
    const baseMs =
      !Number.isNaN(existingMs) && existingMs > Date.now()
        ? existingMs
        : Date.now();
    const nextIso = new Date(baseMs + days * 24 * 60 * 60 * 1000).toISOString();
    await applyDeadlineUpdate(ev, nextIso, extendDraftLabel);
  };

  const handleCustomDeadlineSave = async (ev: EventItem) => {
    if (!extendDraftDate) {
      flash('err', 'Please pick a valid deadline date and time.');
      return;
    }
    const parsed = new Date(extendDraftDate);
    if (Number.isNaN(parsed.getTime())) {
      flash('err', 'Invalid date format.');
      return;
    }
    await applyDeadlineUpdate(ev, parsed.toISOString(), extendDraftLabel);
  };

  const handleDeleteEvent = async (id: string, title: string) => {
    if (!canDelete) return;
    if (!window.confirm(`Delete "${title}" permanently?`)) return;

    const { error } = await supabase.from('events').delete().eq('id', id);
    if (error) {
      flash('err', error.message);
      return;
    }
    if (editingEventId === id) resetEventForm();
    if (extendingEventId === id) setExtendingEventId(null);
    flash('ok', 'Event deleted.');
    await loadAllData(currentRole);
  };

  // --- TEAM HANDLERS ---
  const startEditTeam = (m: TeamMember) => {
    setEditingTeamId(m.id);
    setTeamForm({
      name: m.name,
      role_title: m.role_title,
      category: m.category,
      wing: m.wing || 'Leadership',
      department: m.department || 'Core',
      badge: m.badge || '',
      photo_url: m.photo_url || '',
      display_order: m.display_order ?? 10,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetTeamForm = () => {
    setEditingTeamId(null);
    setTeamForm(EMPTY_TEAM_FORM);
  };

  const handleSaveTeam = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingTeam(true);

    const payload = {
      name: teamForm.name.trim(),
      role_title: teamForm.role_title.trim(),
      category: teamForm.category,
      wing: teamForm.wing.trim(),
      department: teamForm.department.trim(),
      badge: teamForm.badge.trim(),
      photo_url: teamForm.photo_url.trim() || null,
      display_order: Number(teamForm.display_order) || 10,
    };

    const res = editingTeamId
      ? await supabase.from('team_members').update(payload).eq('id', editingTeamId)
      : await supabase.from('team_members').insert(payload);

    setSavingTeam(false);

    if (res.error) {
      flash('err', `Could not save member: ${res.error.message}`);
      return;
    }

    flash('ok', editingTeamId ? 'Team member updated!' : 'Team member added!');
    resetTeamForm();
    await loadAllData(currentRole);
  };

  const handleDeleteTeam = async (id: string, name: string) => {
    if (!window.confirm(`Remove ${name} from the team?`)) return;
    const { error } = await supabase.from('team_members').delete().eq('id', id);
    if (error) {
      flash('err', error.message);
      return;
    }
    if (editingTeamId === id) resetTeamForm();
    flash('ok', 'Team member removed.');
    await loadAllData(currentRole);
  };

  // --- SITE CONTENT HANDLER ---
  const handleSaveContent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingContent(true);

    const { error } = await supabase.from('site_settings').upsert({
      ...siteSettings,
      id: 1,
      updated_at: new Date().toISOString(),
    });

    setSavingContent(false);
    if (error) {
      flash('err', `Failed to save site content: ${error.message}`);
      return;
    }
    flash('ok', 'Website content updated live!');
  };

  // --- ROLE ACCESS HANDLER ---
  const handleRoleChange = async (userId: string, newRole: UserRole) => {
    if (!isSuperAdmin) return;
    const isStaff = newRole !== 'member';
    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole, is_admin: isStaff })
      .eq('id', userId);

    if (error) {
      flash('err', error.message);
      return;
    }
    flash('ok', 'User privilege updated!');
    await loadAllData(currentRole);
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    navigate('/admin/login', { replace: true });
  };

  if (checkingAuth) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-20 text-center font-display text-xl font-bold">
        Verifying admin privileges...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 space-y-8">
      {/* Admin Header */}
      <div className="u25-card rounded-3xl bg-white dark:bg-[#141414] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="u25-sticker bg-[#FF5500] text-[#0A0A0A] text-[10px] px-2.5 py-0.5 rounded-md">
              {currentRole.replace('_', ' ')}
            </span>
            <span className="text-xs font-bold text-gray-500 dark:text-gray-400">
              Signed in as {adminName}
            </span>
          </div>
          <h1 className="font-display text-3xl font-extrabold text-[#0A0A0A] dark:text-white">
            UNDER25 <span className="text-[#FF5500]">ADMIN PORTAL</span>
          </h1>
        </div>

        <button
          onClick={handleSignOut}
          className="btn-secondary text-sm self-start sm:self-auto"
        >
          <LogOut size={16} /> Sign Out
        </button>
      </div>

      {/* Feedback Banner */}
      {notice && (
        <div
          className={`rounded-2xl border-2 px-4 py-3 text-sm font-bold ${
            notice.type === 'ok'
              ? 'border-green-600 bg-green-500/15 text-green-800 dark:text-green-300'
              : 'border-red-600 bg-red-500/15 text-red-700 dark:text-red-300'
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2.5 border-b-2 border-[#0A0A0A]/15 dark:border-white/15 pb-4">
        {[
          { id: 'events' as AdminTab, label: 'Events, Winners & Media', icon: Calendar },
          { id: 'team' as AdminTab, label: 'Team Members', icon: Users },
          { id: 'content' as AdminTab, label: 'Website Content', icon: Settings },
          ...(isSuperAdmin
            ? [{ id: 'access' as AdminTab, label: 'User Access & Roles', icon: Shield }]
            : []),
        ].map(({ id, label, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 rounded-xl border-2 px-4 py-2.5 text-sm font-bold transition-all ${
                active
                  ? 'bg-[#FF5500] text-[#0A0A0A] border-[#0A0A0A] dark:border-white shadow-[3px_3px_0px_#0A0A0A] dark:shadow-[3px_3px_0px_#FFFFFF]'
                  : 'bg-white dark:bg-[#141414] text-[#0A0A0A] dark:text-white border-[#0A0A0A]/25 dark:border-white/25 hover:border-[#FF5500]'
              }`}
            >
              <Icon size={16} />
              {label}
            </button>
          );
        })}
      </div>

      {/* ========================================================= */}
      {/* TAB 1: EVENTS, WINNERS, IMPORTANT LINKS & MEDIA GALLERY    */}
      {/* ========================================================= */}
      {tab === 'events' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Event Form */}
          <form
            onSubmit={handleSaveEvent}
            className="lg:col-span-7 u25-card rounded-3xl bg-white dark:bg-[#141414] p-6 space-y-5"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-extrabold text-[#0A0A0A] dark:text-white">
                {editingEventId ? 'Edit Event' : 'Add New Event (Live, Upcoming, or Past)'}
              </h2>
              {editingEventId && (
                <button
                  type="button"
                  onClick={resetEventForm}
                  className="text-xs font-bold uppercase text-[#FF5500] hover:underline"
                >
                  + Create New Instead
                </button>
              )}
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase">Event Title *</label>
                <input
                  required
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  placeholder="e.g., Under25 Campus Summit 2026"
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase">Category *</label>
                <input
                  required
                  value={eventForm.category}
                  onChange={(e) => setEventForm({ ...eventForm, category: e.target.value })}
                  placeholder="Summit, Workshop, Jam, Competition"
                  className="input-field"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase">Date & Time *</label>
                <input
                  type="datetime-local"
                  required
                  value={eventForm.event_date}
                  onChange={(e) => setEventForm({ ...eventForm, event_date: e.target.value })}
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase">Event Status</label>
                <select
                  value={eventForm.status}
                  onChange={(e) =>
                    setEventForm({
                      ...eventForm,
                      status: e.target.value as 'auto' | 'upcoming' | 'live' | 'past',
                    })
                  }
                  className="input-field"
                >
                  <option value="auto">Auto (by date)</option>
                  <option value="live">Live Happening Now</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="past">Past Event (Archive)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase">Venue *</label>
                <input
                  required
                  value={eventForm.venue}
                  onChange={(e) => setEventForm({ ...eventForm, venue: e.target.value })}
                  placeholder="Main Auditorium, IIITK"
                  className="input-field"
                />
              </div>
            </div>

            {/* OPTIONAL DEADLINE & EXTENSION SECTION */}
            <div className="rounded-2xl border-2 border-[#0A0A0A]/15 dark:border-white/15 bg-[#FAF8F5]/60 dark:bg-white/5 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#FF5500]">
                  <Clock size={15} /> Deadline (Optional)
                </span>
                {eventForm.deadline && (
                  <button
                    type="button"
                    onClick={() =>
                      setEventForm({
                        ...eventForm,
                        deadline: '',
                        original_deadline: '',
                        deadline_extended: false,
                      })
                    }
                    className="text-[11px] font-bold uppercase text-red-500 hover:underline"
                  >
                    Clear Deadline
                  </button>
                )}
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-gray-600 dark:text-gray-400">
                    Deadline Date &amp; Time
                  </label>
                  <input
                    type="datetime-local"
                    value={eventForm.deadline}
                    onChange={(e) => setEventForm({ ...eventForm, deadline: e.target.value })}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-bold uppercase text-gray-600 dark:text-gray-400">
                    Deadline Label
                  </label>
                  <input
                    value={eventForm.deadline_label}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, deadline_label: e.target.value })
                    }
                    placeholder="e.g., Registration Deadline"
                    className="input-field"
                  />
                </div>
              </div>

              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                Moving an existing deadline to a later date automatically marks it as{' '}
                <strong>Extended</strong> on the website and keeps the original date crossed out.
              </p>

              {eventForm.deadline_extended && eventForm.original_deadline && (
                <p className="text-[11px] font-bold text-[#FF5500]">
                  Previously extended from{' '}
                  {new Date(eventForm.original_deadline).toLocaleString()}.
                </p>
              )}
            </div>

            <div className="space-y-2.5">
              <label className="mb-1 block text-xs font-bold uppercase">
                Poster Image (Paste Link or Upload from Device)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  value={eventForm.poster_url}
                  onChange={(e) => setEventForm({ ...eventForm, poster_url: e.target.value })}
                  placeholder="https://drive.google.com/file/d/.../view?usp=sharing"
                  className="input-field flex-1"
                />
                <label
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-[#0A0A0A] dark:border-white bg-[#FAF8F5] dark:bg-white/10 px-4 py-2 text-xs font-extrabold uppercase tracking-wider text-[#0A0A0A] dark:text-white cursor-pointer hover:bg-[#FF5500] hover:text-[#0A0A0A] transition-colors shrink-0 ${
                    uploadingPoster ? 'opacity-60 pointer-events-none' : ''
                  }`}
                >
                  {uploadingPoster ? (
                    <>
                      <Loader2 size={14} className="animate-spin" /> Uploading...
                    </>
                  ) : (
                    <>
                      <Upload size={14} /> Upload from Device
                    </>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePosterUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {eventForm.poster_url && (
                <div className="relative inline-block">
                  <img
                    src={toDirectImageUrl(eventForm.poster_url, 600)}
                    alt="Poster preview"
                    referrerPolicy="no-referrer"
                    className="h-24 w-44 rounded-xl border-2 border-[#0A0A0A]/20 dark:border-white/20 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setEventForm({ ...eventForm, poster_url: '' })}
                    className="absolute -top-2 -right-2 rounded-full bg-red-600 p-1 text-white shadow"
                    title="Remove poster"
                  >
                    <X size={12} />
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase">Description *</label>
              <textarea
                required
                rows={4}
                value={eventForm.description}
                onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                placeholder="Full event details, schedule highlights, rules, or recap..."
                className="input-field"
              />
            </div>

            {/* IMPORTANT LINKS BUILDER */}
            <div className="rounded-2xl border-2 border-[#0A0A0A]/15 dark:border-white/15 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#FF5500]">
                  <Link2 size={15} /> Important Links (Forms, Rulebook, Full Drive Album)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setEventForm({
                      ...eventForm,
                      important_links: [...eventForm.important_links, { label: '', url: '' }],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-[#FF5500] px-2.5 py-1 text-xs font-bold text-[#0A0A0A]"
                >
                  <Plus size={13} /> Add Link
                </button>
              </div>

              {eventForm.important_links.map((link, idx) => (
                <div key={idx} className="grid sm:grid-cols-12 gap-2 items-center">
                  <input
                    value={link.label}
                    onChange={(e) => {
                      const next = [...eventForm.important_links];
                      next[idx] = { ...next[idx], label: e.target.value };
                      setEventForm({ ...eventForm, important_links: next });
                    }}
                    placeholder="Button Label (e.g. Google Photos Album)"
                    className="input-field sm:col-span-5"
                  />
                  <input
                    value={link.url}
                    onChange={(e) => {
                      const next = [...eventForm.important_links];
                      next[idx] = { ...next[idx], url: e.target.value };
                      setEventForm({ ...eventForm, important_links: next });
                    }}
                    placeholder="https://..."
                    className="input-field sm:col-span-6"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEventForm({
                        ...eventForm,
                        important_links: eventForm.important_links.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg justify-self-end"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            {/* WINNERS ANNOUNCEMENT BUILDER */}
            <div className="rounded-2xl border-2 border-[#0A0A0A]/15 dark:border-white/15 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#FF5500]">
                  <Trophy size={15} /> Winners Announcement
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setEventForm({
                      ...eventForm,
                      winners: [
                        ...eventForm.winners,
                        { position: '1st Place', name: '', details: '' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-[#FF5500] px-2.5 py-1 text-xs font-bold text-[#0A0A0A]"
                >
                  <Plus size={13} /> Add Winner
                </button>
              </div>

              {eventForm.winners.map((win, idx) => (
                <div key={idx} className="grid sm:grid-cols-12 gap-2 items-center">
                  <input
                    value={win.position}
                    onChange={(e) => {
                      const next = [...eventForm.winners];
                      next[idx] = { ...next[idx], position: e.target.value };
                      setEventForm({ ...eventForm, winners: next });
                    }}
                    placeholder="1st Place"
                    className="input-field sm:col-span-3"
                  />
                  <input
                    value={win.name}
                    onChange={(e) => {
                      const next = [...eventForm.winners];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setEventForm({ ...eventForm, winners: next });
                    }}
                    placeholder="Winner / Team Name"
                    className="input-field sm:col-span-4"
                  />
                  <input
                    value={win.details || ''}
                    onChange={(e) => {
                      const next = [...eventForm.winners];
                      next[idx] = { ...next[idx], details: e.target.value };
                      setEventForm({ ...eventForm, winners: next });
                    }}
                    placeholder="Batch / Prize / Note"
                    className="input-field sm:col-span-4"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEventForm({
                        ...eventForm,
                        winners: eventForm.winners.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg justify-self-end"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            {/* PHOTOS & VIDEOS GALLERY BUILDER */}
            <div className="rounded-2xl border-2 border-[#0A0A0A]/15 dark:border-white/15 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#FF5500]">
                  <ImageIcon size={15} /> Event Photos, Videos & Album Links
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setEventForm({
                      ...eventForm,
                      media_gallery: [
                        ...eventForm.media_gallery,
                        { type: 'photo', url: '', caption: '' },
                      ],
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-[#FF5500] px-2.5 py-1 text-xs font-bold text-[#0A0A0A]"
                >
                  <Plus size={13} /> Add Media
                </button>
              </div>
              <p className="text-[11px] text-gray-500 dark:text-gray-400">
                Paste normal Google Drive share links (set to &quot;Anyone with the link&quot;),
                YouTube URLs, or Google Photos album links.
              </p>

              {eventForm.media_gallery.map((item, idx) => (
                <div key={idx} className="grid sm:grid-cols-12 gap-2 items-center">
                  <select
                    value={item.type}
                    onChange={(e) => {
                      const next = [...eventForm.media_gallery];
                      next[idx] = {
                        ...next[idx],
                        type: e.target.value as 'photo' | 'video' | 'album',
                      };
                      setEventForm({ ...eventForm, media_gallery: next });
                    }}
                    className="input-field sm:col-span-3"
                  >
                    <option value="photo">Photo</option>
                    <option value="video">Video</option>
                    <option value="album">Album Link</option>
                  </select>
                  <input
                    value={item.url}
                    onChange={(e) => {
                      const next = [...eventForm.media_gallery];
                      next[idx] = { ...next[idx], url: e.target.value };
                      setEventForm({ ...eventForm, media_gallery: next });
                    }}
                    placeholder="Drive / YouTube / Google Photos URL"
                    className="input-field sm:col-span-5"
                  />
                  <input
                    value={item.caption || ''}
                    onChange={(e) => {
                      const next = [...eventForm.media_gallery];
                      next[idx] = { ...next[idx], caption: e.target.value };
                      setEventForm({ ...eventForm, media_gallery: next });
                    }}
                    placeholder="Caption (optional)"
                    className="input-field sm:col-span-3"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEventForm({
                        ...eventForm,
                        media_gallery: eventForm.media_gallery.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-2 text-red-500 hover:bg-red-500/10 rounded-lg justify-self-end"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={savingEvent || uploadingPoster}
              className="u25-btn flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF5500] py-3 text-sm font-extrabold text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white dark:hover:bg-white dark:hover:text-[#0A0A0A] disabled:opacity-50"
            >
              <Save size={16} />
              {savingEvent
                ? 'Saving...'
                : editingEventId
                ? 'Update Event'
                : 'Publish Event'}
            </button>
          </form>

          {/* Existing Events List */}
          <div className="lg:col-span-5 space-y-4">
            <h3 className="font-display text-xl font-extrabold text-[#0A0A0A] dark:text-white">
              All Events ({events.length})
            </h3>
            <div className="space-y-3">
              {events.map((ev) => {
                const status = resolveEventStatus(ev.event_date, ev.status);
                const deadlinePassed =
                  Boolean(ev.deadline) &&
                  new Date(ev.deadline as string).getTime() < Date.now();
                const isExtendOpen = extendingEventId === ev.id;

                return (
                  <div
                    key={ev.id}
                    className="u25-card rounded-2xl bg-white dark:bg-[#141414] p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                          <span
                            className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                              status === 'live'
                                ? 'bg-red-500 text-white'
                                : status === 'upcoming'
                                ? 'bg-[#FF5500] text-[#0A0A0A]'
                                : 'bg-gray-200 dark:bg-white/15 text-gray-800 dark:text-gray-200'
                            }`}
                          >
                            {status}
                          </span>
                          {ev.deadline_extended && ev.deadline && (
                            <span className="rounded-md bg-[#0A0A0A] text-[#FF5500] dark:bg-[#FF5500] dark:text-[#0A0A0A] px-2 py-0.5 text-[10px] font-extrabold uppercase">
                              Extended
                            </span>
                          )}
                          {ev.winners && ev.winners.length > 0 && (
                            <span className="text-[10px] font-bold text-[#FF5500]">
                              🏆 {ev.winners.length} Winner(s)
                            </span>
                          )}
                        </div>
                        <div className="font-bold text-sm text-[#0A0A0A] dark:text-white truncate">
                          {ev.title}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {new Date(ev.event_date).toLocaleDateString()} • {ev.venue}
                        </div>
                        {ev.deadline && (
                          <div
                            className={`mt-1 flex items-center gap-1 text-[11px] font-bold ${
                              deadlinePassed
                                ? 'text-red-500'
                                : 'text-[#FF5500]'
                            }`}
                          >
                            <Clock size={12} />
                            <span>
                              {ev.deadline_label || 'Deadline'}:{' '}
                              {new Date(ev.deadline).toLocaleString()}
                              {deadlinePassed ? ' (Closed)' : ''}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openExtendPanel(ev)}
                          className={`rounded-lg p-2 transition-colors ${
                            isExtendOpen
                              ? 'bg-[#FF5500] text-[#0A0A0A]'
                              : 'text-[#0A0A0A] dark:text-white hover:bg-[#FF5500]/15'
                          }`}
                          title={ev.deadline ? 'Extend / Edit Deadline' : 'Add Deadline'}
                        >
                          <Clock size={15} />
                        </button>
                        <Link
                          to={`/events/${ev.id}`}
                          className="rounded-lg p-2 hover:bg-[#FF5500]/15"
                          title="Open Event Page"
                        >
                          <ExternalLink size={15} />
                        </Link>
                        <button
                          type="button"
                          onClick={() => startEditEvent(ev)}
                          className="rounded-lg p-2 text-[#FF5500] hover:bg-[#FF5500]/15"
                          title="Edit Event"
                        >
                          <Pencil size={15} />
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => handleDeleteEvent(ev.id, ev.title)}
                            className="rounded-lg p-2 text-red-500 hover:bg-red-500/15"
                            title="Delete Event"
                          >
                            <Trash2 size={15} />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* QUICK EXTEND / ADD DEADLINE DRAWER */}
                    {isExtendOpen && (
                      <div className="rounded-xl border-2 border-[#FF5500] bg-[#FAF8F5] dark:bg-white/5 p-3 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#FF5500]">
                            {ev.deadline ? 'Extend Deadline' : 'Add Deadline'}
                          </span>
                          <button
                            type="button"
                            onClick={() => setExtendingEventId(null)}
                            className="text-gray-500 hover:text-[#0A0A0A] dark:hover:text-white"
                          >
                            <X size={14} />
                          </button>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {[1, 3, 7].map((days) => (
                            <button
                              key={days}
                              type="button"
                              disabled={updatingDeadline}
                              onClick={() => handleQuickAddDays(ev, days)}
                              className="rounded-lg border-2 border-[#0A0A0A] dark:border-white bg-white dark:bg-[#141414] px-2.5 py-1 text-[11px] font-extrabold hover:bg-[#FF5500] hover:text-[#0A0A0A] disabled:opacity-50"
                            >
                              +{days} Day{days > 1 ? 's' : ''}
                            </button>
                          ))}
                          {ev.deadline && (
                            <button
                              type="button"
                              disabled={updatingDeadline}
                              onClick={() => applyDeadlineUpdate(ev, null)}
                              className="rounded-lg border-2 border-red-500/40 px-2.5 py-1 text-[11px] font-bold text-red-500 hover:bg-red-500/10 disabled:opacity-50"
                            >
                              Remove
                            </button>
                          )}
                        </div>

                        <input
                          value={extendDraftLabel}
                          onChange={(e) => setExtendDraftLabel(e.target.value)}
                          placeholder="Label (e.g., Registration Deadline)"
                          className="input-field text-xs py-1.5"
                        />

                        <div className="flex gap-2">
                          <input
                            type="datetime-local"
                            value={extendDraftDate}
                            onChange={(e) => setExtendDraftDate(e.target.value)}
                            className="input-field text-xs py-1.5 flex-1"
                          />
                          <button
                            type="button"
                            disabled={updatingDeadline || !extendDraftDate}
                            onClick={() => handleCustomDeadlineSave(ev)}
                            className="rounded-xl bg-[#FF5500] px-3 py-1.5 text-xs font-extrabold text-[#0A0A0A] border-2 border-[#0A0A0A] disabled:opacity-50 shrink-0"
                          >
                            {updatingDeadline ? 'Saving...' : 'Save'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: TEAM MEMBERS MANAGER                               */}
      {/* ========================================================= */}
      {tab === 'team' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleSaveTeam}
            className="lg:col-span-5 u25-card rounded-3xl bg-white dark:bg-[#141414] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-extrabold text-[#0A0A0A] dark:text-white">
                {editingTeamId ? 'Edit Member' : 'Add Team Member'}
              </h2>
              {editingTeamId && (
                <button
                  type="button"
                  onClick={resetTeamForm}
                  className="text-xs font-bold uppercase text-[#FF5500]"
                >
                  + Add New
                </button>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase">Full Name *</label>
              <input
                required
                value={teamForm.name}
                onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })}
                placeholder="e.g., Theertha S"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase">Designation / Title *</label>
              <input
                required
                value={teamForm.role_title}
                onChange={(e) => setTeamForm({ ...teamForm, role_title: e.target.value })}
                placeholder="e.g., Campus Fellow, Design Lead, Technical Core"
                className="input-field"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase">Category</label>
                <select
                  value={teamForm.category}
                  onChange={(e) =>
                    setTeamForm({ ...teamForm, category: e.target.value as TeamCategory })
                  }
                  className="input-field"
                >
                  <option value="Faculty Advisor">Faculty Advisor</option>
                  <option value="Fellow">Campus Fellow</option>
                  <option value="Head">Wing Head</option>
                  <option value="Lead">Team Lead</option>
                  <option value="Sublead">Sublead</option>
                  <option value="Crew">Core / Crew</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase">Wing</label>
                <select
                  value={teamForm.wing}
                  onChange={(e) => setTeamForm({ ...teamForm, wing: e.target.value })}
                  className="input-field"
                >
                  <option value="Leadership">Leadership</option>
                  <option value="Operations">Operations</option>
                  <option value="Content">Content</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase">Department</label>
                <input
                  value={teamForm.department}
                  onChange={(e) => setTeamForm({ ...teamForm, department: e.target.value })}
                  placeholder="Design, Technical, Media..."
                  className="input-field"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase">Sort Order</label>
                <input
                  type="number"
                  value={teamForm.display_order}
                  onChange={(e) =>
                    setTeamForm({ ...teamForm, display_order: Number(e.target.value) })
                  }
                  className="input-field"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold uppercase">
                Photo URL (Google Drive share link or direct URL)
              </label>
              <input
                value={teamForm.photo_url}
                onChange={(e) => setTeamForm({ ...teamForm, photo_url: e.target.value })}
                placeholder="https://drive.google.com/file/d/.../view"
                className="input-field"
              />
            </div>

            <button
              type="submit"
              disabled={savingTeam}
              className="u25-btn flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF5500] py-3 text-sm font-extrabold text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white dark:hover:bg-white dark:hover:text-[#0A0A0A]"
            >
              <Save size={16} />
              {savingTeam ? 'Saving...' : editingTeamId ? 'Update Member' : 'Add Member'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-4">
            <h3 className="font-display text-xl font-extrabold text-[#0A0A0A] dark:text-white">
              Live Database Roster ({team.length})
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Members added here appear live on the homepage without changing code.
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              {team.map((m) => (
                <div
                  key={m.id}
                  className="u25-card rounded-2xl bg-white dark:bg-[#141414] p-3.5 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={
                        m.photo_url
                          ? toDirectImageUrl(m.photo_url, 400)
                          : `https://ui-avatars.com/api/?name=${encodeURIComponent(
                              m.name
                            )}&background=FF5500&color=0A0A0A&bold=true`
                      }
                      alt={m.name}
                      referrerPolicy="no-referrer"
                      className="h-11 w-11 rounded-full object-cover object-top border-2 border-[#FF5500] shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="font-bold text-sm text-[#0A0A0A] dark:text-white truncate">
                        {m.name}
                      </div>
                      <div className="text-xs text-[#FF5500] font-semibold truncate">
                        {m.role_title}
                      </div>
                      <div className="text-[10px] text-gray-500 uppercase">
                        {m.wing || m.category} {m.department ? `• ${m.department}` : ''}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEditTeam(m)}
                      className="rounded-lg p-1.5 text-[#FF5500] hover:bg-[#FF5500]/15"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTeam(m.id, m.name)}
                      className="rounded-lg p-1.5 text-red-500 hover:bg-red-500/15"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 3: EDITABLE WEBSITE CONTENT                           */}
      {/* ========================================================= */}
      {tab === 'content' && (
        <form
          onSubmit={handleSaveContent}
          className="u25-card max-w-3xl rounded-3xl bg-white dark:bg-[#141414] p-6 sm:p-8 space-y-5"
        >
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[#0A0A0A] dark:text-white">
              Live Website Content
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Update banners, club photos, stats, and social links without editing code.
            </p>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase">
              Top Announcement Banner (leave blank to hide)
            </label>
            <input
              value={siteSettings.announcement_text}
              onChange={(e) =>
                setSiteSettings({ ...siteSettings, announcement_text: e.target.value })
              }
              placeholder="e.g., 🔥 Registrations for Under25 Summit close Friday!"
              className="input-field"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase">Hero Sticker Badge</label>
              <input
                value={siteSettings.hero_badge}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, hero_badge: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase">Instagram Handle</label>
              <input
                value={siteSettings.instagram_handle}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, instagram_handle: e.target.value })
                }
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase">Hero Tagline</label>
            <textarea
              rows={3}
              value={siteSettings.hero_tagline}
              onChange={(e) =>
                setSiteSettings({ ...siteSettings, hero_tagline: e.target.value })
              }
              className="input-field"
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase">
                Group Photo Link (Google Drive or URL)
              </label>
              <input
                value={siteSettings.group_photo_url}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, group_photo_url: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase">
                Club Logo Link (Google Drive or URL)
              </label>
              <input
                value={siteSettings.logo_url}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, logo_url: e.target.value })
                }
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold uppercase">Instagram URL</label>
            <input
              value={siteSettings.instagram_url}
              onChange={(e) =>
                setSiteSettings({ ...siteSettings, instagram_url: e.target.value })
              }
              className="input-field"
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase">Wings Stat</label>
              <input
                value={siteSettings.stat_wings}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, stat_wings: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase">Teams Stat</label>
              <input
                value={siteSettings.stat_teams}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, stat_teams: e.target.value })
                }
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase">Builders Stat</label>
              <input
                value={siteSettings.stat_builders}
                onChange={(e) =>
                  setSiteSettings({ ...siteSettings, stat_builders: e.target.value })
                }
                className="input-field"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingContent}
            className="u25-btn inline-flex items-center gap-2 rounded-xl bg-[#FF5500] px-6 py-3 text-sm font-extrabold text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white dark:hover:bg-white dark:hover:text-[#0A0A0A]"
          >
            <Save size={16} />
            {savingContent ? 'Saving...' : 'Save Website Content'}
          </button>
        </form>
      )}

      {/* ========================================================= */}
      {/* TAB 4: USER ACCESS & ROLES (SUPER ADMIN ONLY)             */}
      {/* ========================================================= */}
      {tab === 'access' && isSuperAdmin && (
        <div className="u25-card rounded-3xl bg-white dark:bg-[#141414] p-6 space-y-5">
          <div>
            <h2 className="font-display text-2xl font-extrabold text-[#0A0A0A] dark:text-white">
              User Access & Privileges
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Assign roles: <strong>Super Admin</strong> (full access + manage user roles),{' '}
              <strong>Admin</strong> (add, edit &amp; delete events, winners, team &amp; website content),
              or <strong>Member</strong> (student view-only).
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b-2 border-[#0A0A0A]/15 dark:border-white/15 text-xs uppercase text-gray-500">
                  <th className="py-3 pr-4">Name</th>
                  <th className="py-3 pr-4">Email</th>
                  <th className="py-3">Access Level</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0A0A0A]/10 dark:divide-white/10">
                {users.map((u) => {
                  const roleValue: UserRole =
                    u.role === 'super_admin' || u.role === 'admin' || u.role === 'member'
                      ? u.role
                      : u.is_admin
                      ? 'admin'
                      : 'member';
                  return (
                    <tr key={u.id}>
                      <td className="py-3 pr-4 font-bold text-[#0A0A0A] dark:text-white">
                        {u.full_name || '—'}
                      </td>
                      <td className="py-3 pr-4 text-gray-600 dark:text-gray-400">{u.email}</td>
                      <td className="py-3">
                        <select
                          value={roleValue}
                          onChange={(e) =>
                            handleRoleChange(u.id, e.target.value as UserRole)
                          }
                          className="input-field max-w-[180px]"
                        >
                          <option value="member">Member (View Only)</option>
                          <option value="admin">Admin</option>
                          <option value="super_admin">Super Admin</option>
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};