import React, { useState } from 'react';
import { Crown, Users, Instagram, Sparkles } from 'lucide-react';
import { CLUB_SOCIALS, TEAM_ROSTER, Wing } from '../data/teamData';

export const TeamShowcase: React.FC = () => {
  const [selectedWing, setSelectedWing] = useState<'All' | Wing>('All');
  const [selectedDept, setSelectedDept] = useState<string>('All');

  const wingFiltered =
    selectedWing === 'All'
      ? TEAM_ROSTER
      : TEAM_ROSTER.filter((item) => item.wing === selectedWing);

  const visibleDepartments =
    selectedDept === 'All'
      ? wingFiltered
      : wingFiltered.filter((item) => item.department === selectedDept);

  const handleWingChange = (wing: 'All' | Wing) => {
    setSelectedWing(wing);
    setSelectedDept('All');
  };

  return (
    <section id="team" className="max-w-6xl mx-auto px-4 py-16 space-y-12">
      {/* Group Photo Spotlight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-5 space-y-5">
          <span className="u25-sticker bg-[#FF5500] text-[#0A0A0A] text-xs px-3 py-1 rounded-md -rotate-2">
            IIIT KOTTAYAM CHAPTER
          </span>
          <h2 className="font-display font-extrabold text-4xl sm:text-5xl leading-none text-white">
            THE PEOPLE BEHIND THE <span className="text-[#FF5500]">NOISE.</span>
          </h2>
          <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
            Nine teams across <strong className="text-white">Operations</strong> and{' '}
            <strong className="text-white">Content</strong> turning wild ideas into campus
            moments. Follow our journey live on Instagram.
          </p>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="border-2 border-white bg-[#141414] rounded-xl p-3 text-center">
              <div className="font-display font-extrabold text-2xl text-[#FF5500]">2</div>
              <div className="text-[11px] uppercase tracking-wider text-gray-400">Wings</div>
            </div>
            <div className="border-2 border-white bg-[#141414] rounded-xl p-3 text-center">
              <div className="font-display font-extrabold text-2xl text-white">9</div>
              <div className="text-[11px] uppercase tracking-wider text-gray-400">Teams</div>
            </div>
            <div className="border-2 border-white bg-[#141414] rounded-xl p-3 text-center">
              <div className="font-display font-extrabold text-2xl text-[#FF5500]">40+</div>
              <div className="text-[11px] uppercase tracking-wider text-gray-400">Builders</div>
            </div>
          </div>

          <a
            href={CLUB_SOCIALS.instagram}
            target="_blank"
            rel="noopener noreferrer"
            className="u25-btn inline-flex items-center gap-2 bg-[#FF5500] hover:bg-white text-[#0A0A0A] font-bold text-sm px-5 py-3 rounded-xl"
          >
            <Instagram className="w-4 h-4" />
            Follow {CLUB_SOCIALS.handle}
          </a>
        </div>

        {/* Framed Group Photo */}
        <div className="lg:col-span-7 relative group">
          <div className="u25-card bg-white p-2.5 rounded-2xl overflow-hidden">
            <img
              src="https://drive.google.com/file/d/1DvS9wEH3xXF2UAiYeaLPsO4BFhQJ3gGt/view?usp=drive_link"
              alt="Under25 Club IIIT Kottayam Team"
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

      {/* Interactive Filter Controls */}
      <div className="space-y-4 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/15 pb-4">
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
                      ? 'bg-[#FF5500] text-[#0A0A0A] border-white shadow-[3px_3px_0px_#FFFFFF]'
                      : 'bg-[#141414] text-white border-white/25 hover:border-[#FF5500]'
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
              className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border transition-colors ${
                selectedDept === 'All'
                  ? 'bg-white text-[#0A0A0A] border-white'
                  : 'bg-transparent text-gray-300 border-white/25 hover:border-[#FF5500]'
              }`}
            >
              All Teams
            </button>
            {wingFiltered.map((item) => (
              <button
                key={item.department}
                type="button"
                onClick={() => setSelectedDept(item.department)}
                className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider border transition-colors ${
                  selectedDept === item.department
                    ? 'bg-white text-[#0A0A0A] border-white'
                    : 'bg-transparent text-gray-300 border-white/25 hover:border-[#FF5500]'
                }`}
              >
                {item.department}
              </button>
            ))}
          </div>
        </div>

        {/* Team Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
          {visibleDepartments.map((dept) => (
            <div
              key={`${dept.wing}-${dept.department}`}
              className="u25-card bg-[#141414] rounded-2xl p-6 flex flex-col justify-between gap-5"
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-extrabold text-2xl text-white">
                    {dept.department}
                  </h3>
                  <span
                    className={`text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border ${
                      dept.wing === 'Operations'
                        ? 'border-[#FF5500] text-[#FF5500] bg-[#FF5500]/10'
                        : 'border-white text-white bg-white/10'
                    }`}
                  >
                    {dept.wing}
                  </span>
                </div>

                {/* Leads */}
                <div className="mb-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#FF5500] mb-2">
                    <Crown className="w-3.5 h-3.5" /> Lead{dept.leads.length > 1 ? 's' : ''}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {dept.leads.map((lead) => (
                      <span
                        key={lead}
                        className="bg-[#FF5500] text-[#0A0A0A] font-bold text-xs px-3 py-1.5 rounded-lg border border-black"
                      >
                        {lead}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Core Members */}
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-gray-400 mb-2">
                    <Users className="w-3.5 h-3.5" /> Core Members
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {dept.core.map((member) => (
                      <span
                        key={member}
                        className="bg-white/10 hover:bg-white hover:text-[#0A0A0A] text-gray-100 text-xs font-medium px-2.5 py-1 rounded-md border border-white/15 transition-colors"
                      >
                        {member}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};