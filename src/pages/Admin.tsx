import React, { useEffect, useState } from 'react';
import { Download, Plus, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { exportRegistrationsCSV, supabase, uploadImage } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import {
  CustomFormField,
  EventItem,
  EventWinner,
  ImportantLink,
  PointOfContact,
  Profile,
  Registration,
  TeamCategory,
  TeamMember,
} from '../types/database';

type Tab = 'events' | 'registrations' | 'winners' | 'team' | 'admins';

export const Admin: React.FC = () => {
  const { profile } = useAuth();
  const [tab, setTab] = useState<Tab>('events');

  const [events, setEvents] = useState<EventItem[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [allProfiles, setAllProfiles] = useState<Profile[]>([]);

  // Event Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Summit');
  const [eventDate, setEventDate] = useState('');
  const [venue, setVenue] = useState('');
  const [posterUrl, setPosterUrl] = useState('');
  const [regOpen, setRegOpen] = useState(true);
  const [isCompetition, setIsCompetition] = useState(false);
  const [customFields, setCustomFields] = useState<CustomFormField[]>([]);
  const [links, setLinks] = useState<ImportantLink[]>([]);
  const [pocs, setPocs] = useState<PointOfContact[]>([]);

  // Registrations State
  const [selectedEventId, setSelectedEventId] = useState('');
  const [registrations, setRegistrations] = useState<Registration[]>([]);

  // Winners State
  const [winners, setWinners] = useState<EventWinner[]>([]);
  const [wName, setWName] = useState('');
  const [wYear, setWYear] = useState('2nd Year');
  const [wPosition, setWPosition] = useState('1st Place');
  const [wPhoto, setWPhoto] = useState('');

  // Team Form State
  const [tName, setTName] = useState('');
  const [tRole, setTRole] = useState('');
  const [tCat, setTCat] = useState<TeamCategory>('Crew');
  const [tYear, setTYear] = useState('2026-27');
  const [tOrder, setTOrder] = useState(1);
  const [tPhoto, setTPhoto] = useState('');

  const loadBase = async () => {
    const [eRes, tRes, pRes] = await Promise.all([
      supabase.from('events').select('*').order('event_date', { ascending: false }),
      supabase.from('team_members').select('*').order('display_order'),
      supabase.from('profiles').select('*').order('full_name'),
    ]);
    if (eRes.data) {
      setEvents(eRes.data as EventItem[]);
      if (!selectedEventId && eRes.data[0]) setSelectedEventId(eRes.data[0].id);
    }
    if (tRes.data) setTeam(tRes.data as TeamMember[]);
    if (pRes.data) setAllProfiles(pRes.data as Profile[]);
  };

  useEffect(() => {
    loadBase();
  }, []);

  useEffect(() => {
    if (!selectedEventId) return;
    supabase
      .from('registrations')
      .select('*, profiles(full_name, email)')
      .eq('event_id', selectedEventId)
      .order('created_at', { ascending: false })
      .then(({ data }) => setRegistrations((data as Registration[]) || []));

    supabase
      .from('event_winners')
      .select('*')
      .eq('event_id', selectedEventId)
      .order('display_order')
      .then(({ data }) => setWinners((data as EventWinner[]) || []));
  }, [selectedEventId]);

  if (!profile?.is_admin) {
    return <div className="p-12 text-center font-bold text-red-500">Admin access required.</div>;
  }

  const resetEventForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setCategory('Summit');
    setEventDate('');
    setVenue('');
    setPosterUrl('');
    setRegOpen(true);
    setIsCompetition(false);
    setCustomFields([]);
    setLinks([]);
    setPocs([]);
  };

  const editEvent = (ev: EventItem) => {
    setEditingId(ev.id);
    setTitle(ev.title);
    setDescription(ev.description);
    setCategory(ev.category);
    setEventDate(new Date(ev.event_date).toISOString().slice(0, 16));
    setVenue(ev.venue);
    setPosterUrl(ev.poster_url || '');
    setRegOpen(ev.registration_open);
    setIsCompetition(ev.is_competition);
    setCustomFields(ev.custom_fields || []);
    setLinks(ev.important_links || []);
    setPocs(ev.pocs || []);
  };

  const saveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title,
      description,
      category,
      event_date: new Date(eventDate).toISOString(),
      venue,
      poster_url: posterUrl || null,
      registration_open: regOpen,
      is_competition: isCompetition,
      custom_fields: customFields,
      important_links: links,
      pocs,
    };
    const { error } = editingId
      ? await supabase.from('events').update(payload).eq('id', editingId)
      : await supabase.from('events').insert(payload);

    if (error) return alert(error.message);
    resetEventForm();
    loadBase();
    alert('Event saved!');
  };

  const deleteEvent = async (id: string) => {
    if (!confirm('Delete this event and all its registrations/gallery?')) return;
    await supabase.from('events').delete().eq('id', id);
    loadBase();
  };

  const toggleRegOpen = async (ev: EventItem) => {
    await supabase.from('events').update({ registration_open: !ev.registration_open }).eq('id', ev.id);
    loadBase();
  };

  const toggleCheckIn = async (reg: Registration) => {
    await supabase.from('registrations').update({ checked_in: !reg.checked_in }).eq('id', reg.id);
    setRegistrations((prev) =>
      prev.map((r) => (r.id === reg.id ? { ...r, checked_in: !r.checked_in } : r))
    );
  };

  const handleExportCSV = () => {
    const ev = events.find((e) => e.id === selectedEventId);
    const flatRows = registrations.map((r) => ({
      Name: r.profiles?.full_name || '',
      Email: r.profiles?.email || '',
      Checked_In: r.checked_in,
      Registered_At: new Date(r.created_at).toLocaleString(),
      ...r.responses,
    }));
    exportRegistrationsCSV(ev?.title || 'event', flatRows);
  };

  const addWinner = async (e: React.FormEvent) => {
    e.preventDefault();
    await supabase.from('event_winners').insert({
      event_id: selectedEventId,
      name: wName,
      year: wYear,
      position: wPosition,
      photo_url: wPhoto || null,
      display_order: winners.length + 1,
    });
    setWName('');
    setWPhoto('');
    const { data } = await supabase.from('event_winners').select('*').eq('event_id', selectedEventId).order('display_order');
    setWinners((data as EventWinner[]) || []);
  };

  const addTeamMember = async (e: React.FormEvent) => {
    e.preventDefault();
    await supabase.from('team_members').insert({
      name: tName,
      role_title: tRole,
      category: tCat,
      academic_year: tYear,
      display_order: tOrder,
      photo_url: tPhoto || null,
    });
    setTName('');
    setTRole('');
    setTPhoto('');
    loadBase();
  };

  const toggleAdminRole = async (user: Profile) => {
    if (user.id === profile.id) return alert("You can't demote yourself.");
    await supabase.from('profiles').update({ is_admin: !user.is_admin }).eq('id', user.id);
    loadBase();
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-black">Admin Control Panel</h1>
        <div className="flex flex-wrap gap-2">
          {(['events', 'registrations', 'winners', 'team', 'admins'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold capitalize ${
                tab === t ? 'bg-brand-yellow text-black' : 'bg-gray-200 dark:bg-brand-card'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* EVENTS TAB */}
      {tab === 'events' && (
        <div className="grid gap-8 lg:grid-cols-2">
          <form onSubmit={saveEvent} className="space-y-4 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-brand-card p-6">
            <h2 className="text-xl font-bold">{editingId ? 'Edit Event' : 'Create New Event'}</h2>
            <input required placeholder="Event Title" value={title} onChange={(e) => setTitle(e.target.value)} className="input-field" />
            <textarea required rows={3} placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} className="input-field" />

            <div className="grid grid-cols-2 gap-3">
              <input required placeholder="Category (e.g. Workshop)" value={category} onChange={(e) => setCategory(e.target.value)} className="input-field" />
              <input required placeholder="Venue" value={venue} onChange={(e) => setVenue(e.target.value)} className="input-field" />
            </div>
            <input required type="datetime-local" value={eventDate} onChange={(e) => setEventDate(e.target.value)} className="input-field" />

            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-400">Event Poster</label>
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) setPosterUrl(await uploadImage(f, 'posters'));
                }}
                className="input-field"
              />
              {posterUrl && <img src={posterUrl} alt="preview" className="h-24 rounded object-cover" />}
            </div>

            <div className="flex gap-6 text-sm">
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={regOpen} onChange={(e) => setRegOpen(e.target.checked)} />
                Registration Open
              </label>
              <label className="flex items-center gap-2">
                <input type="checkbox" checked={isCompetition} onChange={(e) => setIsCompetition(e.target.checked)} />
                Competition (Show Winners)
              </label>
            </div>

            {/* DYNAMIC CUSTOM REGISTRATION FIELDS */}
            <div className="space-y-2 border-t border-gray-700 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">Custom Registration Fields</span>
                <button
                  type="button"
                  onClick={() =>
                    setCustomFields([...customFields, { id: crypto.randomUUID(), label: '', type: 'text', required: true }])
                  }
                  className="text-xs text-brand-yellow flex items-center gap-1"
                >
                  <Plus size={14} /> Add Field
                </button>
              </div>
              {customFields.map((f, i) => (
                <div key={f.id} className="flex gap-2">
                  <input
                    placeholder="Field label (e.g. Team Name)"
                    value={f.label}
                    onChange={(e) => {
                      const copy = [...customFields];
                      copy[i].label = e.target.value;
                      setCustomFields(copy);
                    }}
                    className="input-field"
                  />
                  <select
                    value={f.type}
                    onChange={(e) => {
                      const copy = [...customFields];
                      copy[i].type = e.target.value as CustomFormField['type'];
                      setCustomFields(copy);
                    }}
                    className="input-field w-28"
                  >
                    <option value="text">Text</option>
                    <option value="number">Number</option>
                    <option value="url">URL</option>
                  </select>
                  <button type="button" onClick={() => setCustomFields(customFields.filter((_, idx) => idx !== i))} className="text-red-500">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>

            {/* IMPORTANT LINKS */}
            <div className="space-y-2 border-t border-gray-700 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">Important Links (WhatsApp, Rulebook, PPT)</span>
                <button type="button" onClick={() => setLinks([...links, { label: '', url: '' }])} className="text-xs text-brand-yellow flex items-center gap-1">
                  <Plus size={14} /> Add Link
                </button>
              </div>
              {links.map((l, i) => (
                <div key={i} className="flex gap-2">
                  <input placeholder="Label" value={l.label} onChange={(e) => { const c = [...links]; c[i].label = e.target.value; setLinks(c); }} className="input-field" />
                  <input placeholder="https://..." value={l.url} onChange={(e) => { const c = [...links]; c[i].url = e.target.value; setLinks(c); }} className="input-field" />
                  <button type="button" onClick={() => setLinks(links.filter((_, idx) => idx !== i))} className="text-red-500"><Trash2 size={16} /></button>
                </div>
              ))}
            </div>

            {/* POINTS OF CONTACT */}
            <div className="space-y-2 border-t border-gray-700 pt-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">Points of Contact (2–3 members)</span>
                <button type="button" onClick={() => setPocs([...pocs, { name: '', role: '', phone: '' }])} className="text-xs text-brand-yellow flex items-center gap-1">
                  <Plus size={14} /> Add POC
                </button>
              </div>
              {pocs.map((p, i) => (
                <div key={i} className="grid grid-cols-3 gap-2">
                  <input placeholder="Name" value={p.name} onChange={(e) => { const c = [...pocs]; c[i].name = e.target.value; setPocs(c); }} className="input-field" />
                  <input placeholder="Role" value={p.role} onChange={(e) => { const c = [...pocs]; c[i].role = e.target.value; setPocs(c); }} className="input-field" />
                  <div className="flex gap-1">
                    <input placeholder="Phone" value={p.phone} onChange={(e) => { const c = [...pocs]; c[i].phone = e.target.value; setPocs(c); }} className="input-field" />
                    <button type="button" onClick={() => setPocs(pocs.filter((_, idx) => idx !== i))} className="text-red-500"><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <button type="submit" className="btn-primary flex-1">{editingId ? 'Update Event' : 'Create Event'}</button>
              {editingId && <button type="button" onClick={resetEventForm} className="btn-secondary">Cancel</button>}
            </div>
          </form>

          {/* EXISTING EVENTS LIST */}
          <div className="space-y-3">
            <h2 className="text-xl font-bold">Existing Events ({events.length})</h2>
            {events.map((ev) => (
              <div key={ev.id} className="flex items-center justify-between rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-brand-card p-4">
                <div>
                  <div className="font-bold">{ev.title}</div>
                  <div className="text-xs text-gray-400">{new Date(ev.event_date).toLocaleDateString()} • {ev.venue}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => toggleRegOpen(ev)} className={`rounded px-2 py-1 text-xs font-bold ${ev.registration_open ? 'bg-green-500/20 text-green-500' : 'bg-gray-500/20 text-gray-400'}`}>
                    {ev.registration_open ? 'Open' : 'Closed'}
                  </button>
                  <button onClick={() => editEvent(ev)} className="btn-secondary text-xs py-1 px-2">Edit</button>
                  <button onClick={() => deleteEvent(ev.id)} className="text-red-500 p-1"><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REGISTRATIONS TAB */}
      {tab === 'registrations' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <select value={selectedEventId} onChange={(e) => setSelectedEventId(e.target.value)} className="input-field max-w-sm">
              {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.title}</option>)}
            </select>
            <button onClick={handleExportCSV} className="btn-primary text-sm">
              <Download size={16} /> Export CSV ({registrations.length})
            </button>
          </div>

          <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-100 dark:bg-brand-card text-xs uppercase">
                <tr>
                  <th className="p-3">Student</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Responses</th>
                  <th className="p-3">Check-In</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                {registrations.map((r) => (
                  <tr key={r.id}>
                    <td className="p-3 font-medium">{r.profiles?.full_name}</td>
                    <td className="p-3 text-gray-400">{r.profiles?.email}</td>
                    <td className="p-3 text-xs">{JSON.stringify(r.responses)}</td>
                    <td className="p-3">
                      <button onClick={() => toggleCheckIn(r)} className="inline-flex items-center gap-1 text-xs font-bold">
                        {r.checked_in ? <CheckCircle size={16} className="text-green-500" /> : <XCircle size={16} className="text-gray-400" />}
                        {r.checked_in ? 'Checked In' : 'Pending'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* WINNERS TAB */}
      {tab === 'winners' && (
        <div className="grid gap-8 md:grid-cols-2">
          <form onSubmit={addWinner} className="space-y-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-brand-card p-6">
            <h2 className="text-xl font-bold">Add Competition Winner</h2>
            <select value={selectedEventId} onChange={(e) => setSelectedEventId(e.target.value)} className="input-field">
              {events.map((ev) => <option key={ev.id} value={ev.id}>{ev.title}</option>)}
            </select>
            <input required placeholder="Winner Name" value={wName} onChange={(e) => setWName(e.target.value)} className="input-field" />
            <input required placeholder="Year (e.g. 3rd Year CSE)" value={wYear} onChange={(e) => setWYear(e.target.value)} className="input-field" />
            <input required placeholder="Position (1st, 2nd, Runner-up)" value={wPosition} onChange={(e) => setWPosition(e.target.value)} className="input-field" />
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => { const f = e.target.files?.[0]; if (f) setWPhoto(await uploadImage(f, 'winners')); }}
              className="input-field"
            />
            <button type="submit" className="btn-primary w-full">Save Winner</button>
          </form>

          <div className="space-y-3">
            <h2 className="text-xl font-bold">Saved Winners</h2>
            {winners.map((w) => (
              <div key={w.id} className="flex items-center justify-between rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-brand-card p-4">
                <div>
                  <span className="font-bold text-brand-yellow">{w.position}</span> — {w.name} ({w.year})
                </div>
                <button
                  onClick={async () => {
                    await supabase.from('event_winners').delete().eq('id', w.id);
                    setWinners(winners.filter((x) => x.id !== w.id));
                  }}
                  className="text-red-500"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TEAM TAB */}
      {tab === 'team' && (
        <div className="grid gap-8 md:grid-cols-2">
          <form onSubmit={addTeamMember} className="space-y-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-brand-card p-6">
            <h2 className="text-xl font-bold">Add Team Member</h2>
            <input required placeholder="Full Name" value={tName} onChange={(e) => setTName(e.target.value)} className="input-field" />
            <input required placeholder="Role Title (e.g. Head of Operations)" value={tRole} onChange={(e) => setTRole(e.target.value)} className="input-field" />
            <select value={tCat} onChange={(e) => setTCat(e.target.value as TeamCategory)} className="input-field">
              <option value="Fellow">Fellow</option>
              <option value="Faculty Advisor">Faculty Advisor</option>
              <option value="Head">Head (Ops / Content)</option>
              <option value="Lead">Lead</option>
              <option value="Sublead">Sublead</option>
              <option value="Crew">Crew</option>
            </select>
            <div className="grid grid-cols-2 gap-3">
              <input placeholder="Academic Year" value={tYear} onChange={(e) => setTYear(e.target.value)} className="input-field" />
              <input type="number" placeholder="Order" value={tOrder} onChange={(e) => setTOrder(Number(e.target.value))} className="input-field" />
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={async (e) => { const f = e.target.files?.[0]; if (f) setTPhoto(await uploadImage(f, 'team')); }}
              className="input-field"
            />
            <button type="submit" className="btn-primary w-full">Add Member</button>
          </form>

          <div className="space-y-3">
            <h2 className="text-xl font-bold">Current Team ({team.length})</h2>
            {team.map((m) => (
              <div key={m.id} className="flex items-center justify-between rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-brand-card p-3">
                <div>
                  <div className="font-bold">{m.name}</div>
                  <div className="text-xs text-gray-400">{m.category} • {m.role_title} ({m.academic_year})</div>
                </div>
                <button
                  onClick={async () => {
                    await supabase.from('team_members').delete().eq('id', m.id);
                    loadBase();
                  }}
                  className="text-red-500"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ADMINS HANDOVER TAB */}
      {tab === 'admins' && (
        <div className="space-y-3">
          <h2 className="text-xl font-bold">Manage Admin Access (Fellow Handover)</h2>
          <p className="text-sm text-gray-400">Promote incoming Fellows & Core Heads to Admin after they log in once.</p>
          <div className="grid gap-3 md:grid-cols-2">
            {allProfiles.map((u) => (
              <div key={u.id} className="flex items-center justify-between rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-brand-card p-4">
                <div>
                  <div className="font-bold">{u.full_name}</div>
                  <div className="text-xs text-gray-400">{u.email}</div>
                </div>
                <button
                  onClick={() => toggleAdminRole(u)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold ${
                    u.is_admin ? 'bg-red-500/20 text-red-500' : 'bg-brand-yellow text-black'
                  }`}
                >
                  {u.is_admin ? 'Revoke Admin' : 'Make Admin'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
