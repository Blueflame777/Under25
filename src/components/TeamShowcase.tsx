import React, { useEffect, useState } from 'react';
import { Crown, Users, Instagram, Sparkles, UserRound } from 'lucide-react';
import {
  LEADERSHIP,
  MemberEntry,
  TEAM_ROSTER,
  Wing,
} from '../data/teamData';
import { supabase } from '../lib/supabase';
import {
  DEFAULT_SITE_SETTINGS,
  SiteSettings,
  TeamMember,
} from '../types/database';
import { toDirectImageUrl } from '../utils/media';

interface NormalizedMember {
  name: string;
  role: string;
  photo?: string;
}

const normalizeMember = (entry: MemberEntry, fallbackRole: string): NormalizedMember => {
  if (typeof entry === 'string') {
    return { name: entry, role: fallbackRole };
  }
  return {
    name: entry.name,
    role: entry.role || fallbackRole,
    photo: entry.photo,
  };
};

const getFallbackAvatar = (name: string) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(
    name
  )}&background=FF5500&color=0A0A0A&bold=true&size=128`;

export const TeamShowcase: React.FC<{ settings?: SiteSettings }> = ({
  settings = DEFAULT_SITE_SETTINGS,
}) => {
  const [selectedWing, setSelectedWing] = useState<'All' | Wing>('All');
  const [selectedDept, setSelectedDept] = useState<string>('All');
  const [dbMembers, setDbMembers] = useState<TeamMember[]>([]);

  useEffect(() => {
    supabase
      .from('team_members')
      .select('*')
      .order('display_order', { ascending: true })
      .then(({ data }) => {
        if (data) setDbMembers(data as TeamMember[]);
      });
  }, []);

  // Build Leadership cards (preferring live DB entries if added via Admin Portal)
  const dbLeaders = dbMembers.filter(
    (m) =>
      m.category === 'Faculty Advisor' ||
      m.category === 'Fellow' ||
      m.category === 'Head'
  );

  const leadersToDisplay =
    dbLeaders.length > 0
      ? dbLeaders.map((m) => ({
          role: m.role_title,
          badge: m.badge || m.category.toUpperCase(),
          name: m.name,
          photo: m.photo_url ? toDirectImageUrl(m.photo_url, 1000) : '',
        }))
      : LEADERSHIP;

  // Build Wing/Department roster (merge DB members on top of static fallback if needed)
  const dbDeptMembers = dbMembers.filter(
    (m) => m.category === 'Lead' || m.category === 'Sublead' || m.category === 'Crew'
  );

  const effectiveRoster =
    dbDeptMembers.length > 0
      ? Array.from(
          dbDeptMembers.reduce((map, m) => {
            const deptName = m.department || 'Core';
            const wingName: Wing =
              m.wing === 'Content' ? 'Content' : 'Operations';
            const key = `${wingName}__${deptName}`;
            if (!map.has(key)) {
              map.set(key, {
                wing: wingName,
                department: deptName,
                leads: [] as MemberEntry[],
                core: [] as MemberEntry[],
              });
            }
            const bucket = map.get(key)!;
            const entry: MemberEntry = {
              name: m.name,
              role: m.role_title,
              photo: m.photo_url ? toDirectImageUrl(m.photo_url, 400) : undefined,
            };
            if (m.category === 'Lead' || m.category === 'Sublead') {
              bucket.leads.push(entry);
            } else {
              bucket.core.push(entry);
            }
            return map;
          }, new Map<string, { wing: Wing; department: string; leads: MemberEntry[]; core: MemberEntry[] }>())
        ).map(([, val]) => val)
      : TEAM_ROSTER;

  const wingFiltered =
    selectedWing === 'All'
      ? effectiveRoster
      : effectiveRoster.filter((item) => item.wing === selectedWing);

  const visibleDepartments =
    selectedDept === 'All'
      ? wingFiltered
      : wingFiltered.filter((item) => item.department === selectedDept);

  const handleWingChange = (wing: 'All' | Wing) => {
    setSelectedWing(wing);
    setSelectedDept('All');
  };

  return (
    <section id="team" className="max-w-6xl mx-auto px-4 py-16 space-y-16">
      {/* 1. Group Photo Spotlight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 space-y-5">
          <span className="u25-sticker bg-[#FF5500] text-[#0A0A0A] text-xs px-3 py-1 rounded-md -rotate-2">
            IIIT KOTTAYAM CHAPTER
          </span>
          <h2 className="font-display font-extrabold text-4xl sm:text-5xl leading-none text-[#0A0A0A] dark:text-white">
            THE PEOPLE BEHIND THE <span className="text-[#FF5500]">NOISE.</span>
          </h2>
          <p className="text-gray-700 dark:text-gray-300 text-sm sm:text-base leading-relaxed">
            Nine teams across <strong className="text-[#0A0A0A] dark:text-white">Operations</strong> and{' '}
            <strong className="text-[#0A0A0A] dark:text-white">Content</strong> turning wild ideas into campus
            moments. Follow our journey live on Instagram.
          </p>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="border-2 border-[#0A0A0A] dark:border-white bg-white dark:bg-[#141414] shadow-[4px_4px_0px_#0A0A0A] dark:shadow-none rounded-xl p-3 text-center">
              <div className="font-display font-extrabold text-2xl text-[#FF5500]">
                {settings.stat_wings}
              </div>
              <div className="text-[11px] uppercase tracking-wider text-gray-600 dark:text-gray-400 font-bold">
                Wings
              </div>
            </div>
            <div className="border-2 border-[#0A0A0A] dark:border-white bg-white dark:bg-[#141414] shadow-[4px_4px_0px_#0A0A0A] dark:shadow-none rounded-xl p-3 text-center">
              <div className="font-display font-extrabold text-2xl text-[#0A0A0A] dark:text-white">
                {settings.stat_teams}
              </div>
              <div className="text-[11px] uppercase tracking-wider text-gray-600 dark:text-gray-400 font-bold">
                Teams
              </div>
            </div>
            <div className="border-2 border-[#0A0A0A] dark:border-white bg-white dark:bg-[#141414] shadow-[4px_4px_0px_#0A0A0A] dark:shadow-none rounded-xl p-3 text-center">
              <div className="font-display font-extrabold text-2xl text-[#FF5500]">
                {settings.stat_builders}
              </div>
              <div className="text-[11px] uppercase tracking-wider text-gray-600 dark:text-gray-400 font-bold">
                Builders
              </div>
            </div>
          </div>

          <a
            href={settings.instagram_url}
            target="_blank"
            rel="noopener noreferrer"
            className="u25-btn inline-flex items-center gap-2 bg-[#FF5500] hover:bg-[#0A0A0A] hover:text-white dark:hover:bg-white dark:hover:text-[#0A0A0A] text-[#0A0A0A] font-bold text-sm px-5 py-3 rounded-xl"
          >
            <Instagram className="w-4 h-4" />
            Follow {settings.instagram_handle}
          </a>
        </div>

        {/* Framed Group Photo */}
        <div className="lg:col-span-7 relative group">
          <div className="u25-card bg-white p-2.5 rounded-2xl overflow-hidden">
            <img
              src={toDirectImageUrl(settings.group_photo_url, 1600)}
              alt="Under25 Club IIIT Kottayam Team"
              referrerPolicy="no-referrer"
              className="w-full h-[290px] sm:h-[380px] object-cover rounded-xl transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="flex items-center justify-between pt-2.5 px-2 text-[#0A0A0A]">
              <span className="font-display font-extrabold text-sm tracking-wide">
                UNDER25 × IIIT KOTTAYAM
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#FF5500] flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> Core & Leads
              </span>
            </div>
          </div>
          <span className="u25-sticker bg-white text-[#0A0A0A] text-[11px] px-3 py-1 rounded-md absolute -top-3 -right-2 rotate-3 hidden sm:inline-block">
            THE SQUAD ⚡
          </span>
        </div>
      </div>

      {/* 2. Leadership Spotlight */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b-2 border-[#0A0A0A]/15 dark:border-white/15 pb-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#FF5500]">
              Chapter Leadership
            </span>
            <h3 className="font-display text-3xl font-extrabold text-[#0A0A0A] dark:text-white">
              LEADING THE CHAPTER
            </h3>
          </div>
          <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
            Advisor • Fellow • Wing Heads
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {leadersToDisplay.map((leader, index) => (
            <div
              key={`${leader.role}-${index}`}
              className="u25-card bg-white dark:bg-[#141414] rounded-2xl overflow-hidden flex flex-col group"
            >
              <div className="relative h-64 w-full bg-[#FAF8F5] dark:bg-[#1E1E1E] border-b-2 border-[#0A0A0A]/15 dark:border-white/15 overflow-hidden">
                {leader.photo ? (
                  <img
                    src={leader.photo}
                    alt={leader.name || leader.role}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="h-full w-full flex flex-col items-center justify-center p-6 text-center">
                    <div className="w-16 h-16 rounded-full border-2 border-dashed border-[#0A0A0A]/30 dark:border-white/25 flex items-center justify-center">
                      <UserRound className="w-7 h-7 text-gray-400 dark:text-gray-500" />
                    </div>
                  </div>
                )}

                <span className="u25-sticker bg-[#FF5500] text-[#0A0A0A] text-[10px] px-2.5 py-0.5 rounded-md absolute top-3 left-3">
                  {leader.badge}
                </span>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-center">
                <div className="font-display font-extrabold text-lg leading-tight text-[#0A0A0A] dark:text-white min-h-[1.75rem]">
                  {leader.name}
                </div>
                <div className="text-xs font-bold uppercase tracking-wider text-[#FF5500] mt-1">
                  {leader.role}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Wing & Department Roster */}
      <div className="space-y-4 pt-2">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[#0A0A0A]/15 dark:border-white/15 pb-4">
          <div className="flex items-center gap-2">
            {(['All', 'Operations', 'Content'] as const).map((wing) => {
              const active = selectedWing === wing;
              return (
                <button
                  key={wing}
                  type="button"
                  onClick={() => handleWingChange(wing)}
                  className={`px-4 py-2 rounded-xl font-bold text-sm border-2 transition-all ${
                    active
                      ? 'bg-[#FF5500] text-[#0A0A0A] border-[#0A0A0A] dark:border-white shadow-[3px_3px_0px_#0A0A0A] dark:shadow-[3px_3px_0px_#FFFFFF]'
                      : 'bg-white dark:bg-[#141414] text-[#0A0A0A] dark:text-white border-[#0A0A0A]/25 dark:border-white/25 hover:border-[#FF5500]'
                  }`}
                >
                  {wing === 'All' ? 'All Wings' : `${wing} Wing`}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedDept('All')}
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border-2 transition-colors ${
                selectedDept === 'All'
                  ? 'bg-[#0A0A0A] text-white border-[#0A0A0A] dark:bg-white dark:text-[#0A0A0A] dark:border-white'
                  : 'bg-white dark:bg-transparent text-gray-700 dark:text-gray-300 border-[#0A0A0A]/20 dark:border-white/25 hover:border-[#FF5500]'
              }`}
            >
              All Teams
            </button>
            {wingFiltered.map((item) => (
              <button
                key={item.department}
                type="button"
                onClick={() => setSelectedDept(item.department)}
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border-2 transition-colors ${
                  selectedDept === item.department
                    ? 'bg-[#0A0A0A] text-white border-[#0A0A0A] dark:bg-white dark:text-[#0A0A0A] dark:border-white'
                    : 'bg-white dark:bg-transparent text-gray-700 dark:text-gray-300 border-[#0A0A0A]/20 dark:border-white/25 hover:border-[#FF5500]'
                }`}
              >
                {item.department}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
          {visibleDepartments.map((dept) => {
            const leads = (dept.leads as MemberEntry[]).map((entry) =>
              normalizeMember(entry, `${dept.department} Lead`)
            );
            const coreMembers = (dept.core as MemberEntry[]).map((entry) =>
              normalizeMember(entry, `${dept.department} Core`)
            );

            return (
              <div
                key={`${dept.wing}-${dept.department}`}
                className="u25-card bg-white dark:bg-[#141414] rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="font-display font-extrabold text-2xl text-[#0A0A0A] dark:text-white">
                      {dept.department}
                    </h3>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border-2 ${
                        dept.wing === 'Operations'
                          ? 'border-[#FF5500] text-[#FF5500] bg-[#FF5500]/10'
                          : 'border-[#0A0A0A] text-[#0A0A0A] bg-[#0A0A0A]/5 dark:border-white dark:text-white dark:bg-white/10'
                      }`}
                    >
                      {dept.wing}
                    </span>
                  </div>

                  {leads.length > 0 && (
                    <div className="mb-5">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FF5500] mb-2.5">
                        <Crown className="w-3.5 h-3.5" /> Lead{leads.length > 1 ? 's' : ''}
                      </div>
                      <div className="space-y-2">
                        {leads.map((lead) => (
                          <div
                            key={lead.name}
                            className="flex items-center gap-3 bg-[#FF5500] text-[#0A0A0A] px-3 py-2 rounded-xl border-2 border-[#0A0A0A] shadow-[2px_2px_0px_#0A0A0A]"
                          >
                            <img
                              src={lead.photo || getFallbackAvatar(lead.name)}
                              alt={lead.name}
                              referrerPolicy="no-referrer"
                              className="w-9 h-9 rounded-full object-cover object-top border-2 border-[#0A0A0A] bg-white shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="font-bold text-sm leading-tight truncate">
                                {lead.name}
                              </div>
                              <div className="text-[11px] font-semibold opacity-80 truncate">
                                {lead.role}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {coreMembers.length > 0 && (
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2.5">
                        <Users className="w-3.5 h-3.5" /> Core Members
                      </div>
                      <div className="grid grid-cols-1 gap-2">
                        {coreMembers.map((member) => (
                          <div
                            key={member.name}
                            className="flex items-center gap-2.5 bg-[#FAF8F5] dark:bg-white/5 hover:bg-[#FF5500]/15 dark:hover:bg-white/15 px-2.5 py-2 rounded-xl border border-[#0A0A0A]/15 dark:border-white/15 transition-all"
                          >
                            <img
                              src={member.photo || getFallbackAvatar(member.name)}
                              alt={member.name}
                              referrerPolicy="no-referrer"
                              className="w-8 h-8 rounded-full object-cover object-top border border-[#FF5500] shrink-0"
                            />
                            <div className="min-w-0">
                              <div className="font-semibold text-xs text-[#0A0A0A] dark:text-white leading-tight truncate">
                                {member.name}
                              </div>
                              <div className="text-[10px] text-gray-600 dark:text-gray-400 truncate">
                                {member.role}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};