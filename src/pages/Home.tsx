import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Search, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { EventItem, TeamCategory, TeamMember } from '../types/database';
import { Countdown } from '../components/Countdown';

const TEAM_GROUPS: { category: TeamCategory; label: string }[] = [
  { category: 'Fellow', label: 'Under25 Fellow' },
  { category: 'Faculty Advisor', label: 'Faculty Advisor' },
  { category: 'Head', label: 'Core Heads (Operations & Content)' },
  { category: 'Lead', label: 'Leads' },
  { category: 'Sublead', label: 'Subleads' },
  { category: 'Crew', label: 'Crew' },
];

export const Home: React.FC = () => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  useEffect(() => {
    const fetchData = async () => {
      const [evRes, teamRes] = await Promise.all([
        supabase.from('events').select('*').order('event_date', { ascending: true }),
        supabase.from('team_members').select('*').order('display_order', { ascending: true }),
      ]);
      if (evRes.data) setEvents(evRes.data as EventItem[]);
      if (teamRes.data) setTeam(teamRes.data as TeamMember[]);
    };
    fetchData();
  }, []);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(events.map((e) => e.category)))],
    [events]
  );

  const now = Date.now();
  const filteredEvents = events.filter((e) => {
    const matchesSearch =
      e.title.toLowerCase().includes(search.toLowerCase()) ||
      e.description.toLowerCase().includes(search.toLowerCase());
    const matchesCat = category === 'All' || e.category === category;
    return matchesSearch && matchesCat;
  });

  const upcomingEvents = filteredEvents.filter((e) => new Date(e.event_date).getTime() >= now);
  const pastEvents = filteredEvents
    .filter((e) => new Date(e.event_date).getTime() < now)
    .reverse();
  const nextEvent = upcomingEvents[0];

  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-10">
      {/* HERO SECTION */}
      <section className="rounded-2xl border border-gray-200 dark:border-gray-800 bg-gradient-to-br from-yellow-400/15 via-transparent to-purple-500/10 p-8 md:p-12">
        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl space-y-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-yellow/20 px-3 py-1 text-xs font-bold uppercase tracking-wider text-yellow-600 dark:text-brand-yellow">
              <Sparkles size={14} /> Official Campus Portal
            </span>
            <h1 className="text-4xl font-black tracking-tight md:text-5xl">
              Under25 <span className="text-brand-yellow">IIIT Kottayam</span>
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Discover campus summits, creative workshops, competitions, galleries, and community memories—exclusively for IIIT Kottayam students.
            </p>
          </div>

          {nextEvent && (
            <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white/80 dark:bg-brand-card p-5 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-brand-yellow">Next Up</div>
              <div className="font-bold text-lg">{nextEvent.title}</div>
              <Countdown targetDate={nextEvent.event_date} />
              <Link to={`/events/${nextEvent.id}`} className="btn-primary w-full text-sm">
                View & Register
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* SEARCH & FILTERS */}
      <section id="events" className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-2xl font-extrabold">Upcoming Events</h2>
          <div className="flex flex-wrap gap-2">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-2.5 text-gray-400" />
              <input
                type="text"
                placeholder="Search events..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="input-field pl-9 w-56"
              />
            </div>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="input-field w-40"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        {upcomingEvents.length === 0 ? (
          <p className="rounded-xl border border-dashed border-gray-300 dark:border-gray-700 p-8 text-center text-gray-500">
            No upcoming events right now. Stay tuned!
          </p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {upcomingEvents.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-col overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-brand-card"
              >
                <img
                  src={ev.poster_url || 'https://placehold.co/600x340/15151C/FFD400?text=Under25+Event'}
                  alt={ev.title}
                  className="h-48 w-full object-cover"
                />
                <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                  <div className="space-y-2">
                    <span className="rounded bg-brand-yellow/20 px-2 py-0.5 text-xs font-bold text-yellow-700 dark:text-brand-yellow">
                      {ev.category}
                    </span>
                    <h3 className="text-xl font-bold">{ev.title}</h3>
                    <div className="space-y-1 text-sm text-gray-500 dark:text-gray-400">
                      <p className="flex items-center gap-1.5">
                        <Calendar size={14} /> {new Date(ev.event_date).toLocaleString()}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <MapPin size={14} /> {ev.venue}
                      </p>
                    </div>
                  </div>
                  <Link to={`/events/${ev.id}`} className="btn-primary w-full text-sm">
                    {ev.registration_open ? 'Register Now' : 'View Details'}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* PAST EVENTS */}
      <section className="space-y-6">
        <h2 className="text-2xl font-extrabold">Past Events</h2>
        {pastEvents.length === 0 ? (
          <p className="text-sm text-gray-500">Past events will appear here once completed.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pastEvents.map((ev) => (
              <div
                key={ev.id}
                className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-brand-card"
              >
                <img
                  src={ev.poster_url || 'https://placehold.co/600x340/15151C/FFFFFF?text=Past+Event'}
                  alt={ev.title}
                  className="h-44 w-full object-cover opacity-90"
                />
                <div className="p-4 space-y-2">
                  <div className="text-xs text-gray-400">
                    {new Date(ev.event_date).toLocaleDateString()}
                  </div>
                  <h3 className="font-bold text-lg">{ev.title}</h3>
                  <Link to={`/events/${ev.id}`} className="btn-secondary w-full text-sm">
                    View Details & Gallery
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* MEET THE TEAM */}
      <section id="team" className="space-y-8">
        <div>
          <h2 className="text-2xl font-extrabold">Meet the Team</h2>
          <p className="text-sm text-gray-500">The people powering Under25 at IIIT Kottayam.</p>
        </div>

        {TEAM_GROUPS.map(({ category: groupCat, label }) => {
          const members = team.filter((m) => m.category === groupCat);
          if (!members.length) return null;
          return (
            <div key={groupCat} className="space-y-4">
              <h3 className="text-lg font-bold text-yellow-600 dark:text-brand-yellow">{label}</h3>
              <div className="grid gap-5 grid-cols-2 sm:grid-cols-3 md:grid-cols-4">
                {members.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-brand-card p-4 text-center space-y-3"
                  >
                    <img
                      src={m.photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(m.name)}&background=FFD400&color=000`}
                      alt={m.name}
                      className="mx-auto h-24 w-24 rounded-full object-cover border-2 border-brand-yellow"
                    />
                    <div>
                      <div className="font-bold">{m.name}</div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">{m.role_title}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
};
