import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calendar, MapPin, Search, Sparkles } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { EventItem, TeamCategory, TeamMember } from '../types/database';
import { Countdown } from '../components/Countdown';
import { TickerMarquee } from '../components/TickerMarquee';
import { PillarCards } from '../components/PillarCards';
import { TeamShowcase } from '../components/TeamShowcase';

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
    <div className="overflow-x-hidden pb-16">
      {/* 1. HERO SECTION */}
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-4">
        <section className="u25-card relative overflow-hidden rounded-3xl bg-white dark:bg-[#141414] p-7 sm:p-10 md:p-12">
          <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
            <div className="max-w-xl space-y-5">
              <div className="flex flex-wrap items-center gap-3">
                <span className="u25-sticker inline-flex items-center gap-1.5 rounded-md bg-[#FF5500] px-3 py-1 text-xs text-[#0A0A0A] -rotate-1">
                  <Sparkles size={14} /> Official Campus Portal
                </span>
                <span className="rounded-full border-2 border-[#0A0A0A]/20 dark:border-white/20 bg-[#FAF8F5] dark:bg-white/5 px-3 py-1 text-xs font-bold text-[#0A0A0A] dark:text-gray-300">
                  Play • Belong • Unlock
                </span>
              </div>

              <h1 className="font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-[#0A0A0A] dark:text-white sm:text-5xl md:text-6xl">
                UNDER25 <span className="text-[#FF5500]">IIIT KOTTAYAM</span>
              </h1>

              <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300 sm:text-base">
                Discover campus summits, creative workshops, competitions, galleries, and community
                memories—built by students, exclusively for IIIT Kottayam.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href="#events"
                  className="u25-btn inline-flex items-center gap-2 rounded-xl bg-[#FF5500] px-5 py-3 text-sm font-bold text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white dark:hover:bg-white dark:hover:text-[#0A0A0A]"
                >
                  Explore Events <ArrowRight size={16} />
                </a>
                <a
                  href="#team"
                  className="u25-btn inline-flex items-center gap-2 rounded-xl bg-[#0A0A0A] text-white dark:bg-white dark:text-[#0A0A0A] px-5 py-3 text-sm font-bold hover:bg-[#FF5500] hover:text-[#0A0A0A]"
                >
                  Meet the Squad
                </a>
              </div>
            </div>

            {nextEvent ? (
              <div className="u25-card-darkshadow w-full md:w-80 rounded-2xl bg-[#FAF8F5] dark:bg-white p-5 text-[#0A0A0A] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="rounded-md bg-[#FF5500] px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-[#0A0A0A]">
                    Next Up
                  </span>
                  <span className="text-xs font-bold uppercase text-gray-600">
                    {nextEvent.category}
                  </span>
                </div>
                <div className="font-display text-xl font-extrabold leading-tight">
                  {nextEvent.title}
                </div>
                <div className="rounded-xl bg-[#0A0A0A] p-3 text-white">
                  <Countdown targetDate={nextEvent.event_date} />
                </div>
                <Link
                  to={`/events/${nextEvent.id}`}
                  className="u25-btn block w-full rounded-xl bg-[#FF5500] py-2.5 text-center text-sm font-bold text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white"
                >
                  View & Register
                </Link>
              </div>
            ) : (
              <div className="hidden md:flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#0A0A0A]/30 dark:border-white/25 bg-[#FAF8F5] dark:bg-[#0A0A0A]/60 p-6 text-center w-64">
                <img
                  src="https://drive.google.com/thumbnail?id=1wdkJtSR43NEMfkN4RMUvarR1NtfoK7vt&sz=w1000"
                  alt="Under25 IIIT Kottayam"
                  referrerPolicy="no-referrer"
                  className="h-28 w-28 rounded-full object-cover border-2 border-[#FF5500] mb-3"
                />
                <span className="font-display text-sm font-extrabold tracking-wide text-[#0A0A0A] dark:text-white">
                  MAKE CULTURE.
                </span>
                <span className="text-xs font-bold uppercase tracking-widest text-[#FF5500]">
                  BREAK IT.
                </span>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* 2. FULL-WIDTH KINETIC MARQUEE */}
      <TickerMarquee />

      {/* 3. INTERACTIVE PILLAR CARDS */}
      <PillarCards />

      {/* 4. EVENTS & PAST EVENTS */}
      <div className="mx-auto max-w-6xl space-y-16 px-4 py-10">
        {/* SEARCH & UPCOMING EVENTS */}
        <section id="events" className="space-y-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b-2 border-[#0A0A0A]/15 dark:border-white/15 pb-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#FF5500]">
                What&apos;s Happening
              </span>
              <h2 className="font-display text-3xl font-extrabold text-[#0A0A0A] dark:text-white">
                UPCOMING EVENTS
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search
                  size={16}
                  className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400"
                />
                <input
                  type="text"
                  placeholder="Search events..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-56 rounded-xl border-2 border-[#0A0A0A]/25 dark:border-white/25 bg-white dark:bg-[#141414] py-2 !pl-10 pr-3 text-sm text-[#0A0A0A] dark:text-white placeholder-gray-500 dark:placeholder-gray-400 outline-none focus:border-[#FF5500]"
                />
              </div>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-40 rounded-xl border-2 border-[#0A0A0A]/25 dark:border-white/25 bg-white dark:bg-[#141414] px-3 py-2 text-sm font-medium text-[#0A0A0A] dark:text-white outline-none focus:border-[#FF5500]"
              >
                {categories.map((c) => (
                  <option
                    key={c}
                    value={c}
                    className="bg-white text-[#0A0A0A] dark:bg-[#141414] dark:text-white"
                  >
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {upcomingEvents.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-[#0A0A0A]/25 dark:border-white/20 bg-white/80 dark:bg-[#141414]/60 p-10 text-center">
              <p className="font-display text-lg font-bold text-[#0A0A0A] dark:text-white">
                No upcoming events right now.
              </p>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                Something loud is cooking—stay tuned on Instagram!
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {upcomingEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="u25-card flex flex-col overflow-hidden rounded-2xl bg-white dark:bg-[#141414]"
                >
                  <img
                    src={
                      ev.poster_url ||
                      'https://placehold.co/600x340/141414/FF5500?text=Under25+Event'
                    }
                    alt={ev.title}
                    className="h-48 w-full object-cover border-b-2 border-[#0A0A0A]/15 dark:border-white/15"
                  />
                  <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                    <div className="space-y-2.5">
                      <span className="inline-block rounded-md bg-[#FF5500] px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-[#0A0A0A]">
                        {ev.category}
                      </span>
                      <h3 className="font-display text-xl font-extrabold text-[#0A0A0A] dark:text-white">
                        {ev.title}
                      </h3>
                      <div className="space-y-1 text-sm text-gray-700 dark:text-gray-300">
                        <p className="flex items-center gap-1.5">
                          <Calendar size={14} className="text-[#FF5500]" />{' '}
                          {new Date(ev.event_date).toLocaleString()}
                        </p>
                        <p className="flex items-center gap-1.5">
                          <MapPin size={14} className="text-[#FF5500]" /> {ev.venue}
                        </p>
                      </div>
                    </div>
                    <Link
                      to={`/events/${ev.id}`}
                      className="u25-btn block w-full rounded-xl bg-[#0A0A0A] text-white dark:bg-white dark:text-[#0A0A0A] py-2.5 text-center text-sm font-bold hover:bg-[#FF5500] hover:text-[#0A0A0A]"
                    >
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
          <div className="border-b-2 border-[#0A0A0A]/15 dark:border-white/15 pb-3">
            <span className="text-xs font-bold uppercase tracking-widest text-gray-600 dark:text-gray-400">
              The Archive
            </span>
            <h2 className="font-display text-3xl font-extrabold text-[#0A0A0A] dark:text-white">
              PAST EVENTS
            </h2>
          </div>

          {pastEvents.length === 0 ? (
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Past events will appear here once completed.
            </p>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {pastEvents.map((ev) => (
                <div
                  key={ev.id}
                  className="u25-card overflow-hidden rounded-2xl bg-white dark:bg-[#141414]"
                >
                  <img
                    src={
                      ev.poster_url ||
                      'https://placehold.co/600x340/141414/FFFFFF?text=Past+Event'
                    }
                    alt={ev.title}
                    className="h-44 w-full object-cover opacity-95 border-b-2 border-[#0A0A0A]/15 dark:border-white/15"
                  />
                  <div className="p-4 space-y-3">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#FF5500]">
                      {new Date(ev.event_date).toLocaleDateString()}
                    </div>
                    <h3 className="font-display font-extrabold text-lg text-[#0A0A0A] dark:text-white">
                      {ev.title}
                    </h3>
                    <Link
                      to={`/events/${ev.id}`}
                      className="block w-full rounded-xl border-2 border-[#0A0A0A]/25 dark:border-white/25 bg-transparent py-2 text-center text-sm font-bold text-[#0A0A0A] dark:text-white transition-colors hover:border-[#FF5500] hover:bg-[#FF5500] hover:text-[#0A0A0A]"
                    >
                      View Details & Gallery
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* 5. TEAM SHOWCASE (GROUP PHOTO + LEADS & CORE FILTER) */}
      <TeamShowcase />

      {/* 6. DYNAMIC SUPABASE TEAM MEMBERS (FELLOW / FACULTY ADVISOR / ADMIN-ADDED) */}
      {team.length > 0 && (
        <section className="mx-auto max-w-6xl px-4 pt-6 space-y-8">
          <div className="border-t-2 border-[#0A0A0A]/15 dark:border-white/15 pt-10">
            <span className="text-xs font-bold uppercase tracking-widest text-[#FF5500]">
              Campus Leadership & Spotlights
            </span>
            <h2 className="font-display text-3xl font-extrabold text-[#0A0A0A] dark:text-white">
              FEATURED MEMBERS
            </h2>
          </div>

          {TEAM_GROUPS.map(({ category: groupCat, label }) => {
            const members = team.filter((m) => m.category === groupCat);
            if (!members.length) return null;
            return (
              <div key={groupCat} className="space-y-4">
                <h3 className="font-display text-lg font-extrabold uppercase tracking-wide text-[#FF5500]">
                  {label}
                </h3>
                <div className="grid gap-5 grid-cols-2 sm:grid-cols-3 md:grid-cols-4">
                  {members.map((m) => (
                    <div
                      key={m.id}
                      className="u25-card rounded-2xl bg-white dark:bg-[#141414] p-4 text-center space-y-3"
                    >
                      <img
                        src={
                          m.photo_url ||
                          `https://ui-avatars.com/api/?name=${encodeURIComponent(
                            m.name
                          )}&background=FF5500&color=0A0A0A&bold=true`
                        }
                        alt={m.name}
                        className="mx-auto h-24 w-24 rounded-full object-cover border-2 border-[#FF5500]"
                      />
                      <div>
                        <div className="font-bold text-[#0A0A0A] dark:text-white">{m.name}</div>
                        <div className="text-xs text-gray-600 dark:text-gray-400">
                          {m.role_title}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
};