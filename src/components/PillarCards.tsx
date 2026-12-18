import React from 'react';
import { ArrowUpRight } from 'lucide-react';

const PILLARS = [
  {
    tag: '01 / PLAY',
    title: 'Make Culture. Break It.',
    desc: 'Jam sessions, creative sprints, pop-ups, and loud campus nights built by students—not boring committees.',
    badge: 'SHOW UP IRL',
    cardStyle: 'u25-card-darkshadow bg-[#FF5500] text-[#0A0A0A]',
    badgeStyle: 'bg-white text-[#0A0A0A] rotate-3',
    pillStyle: 'bg-black/15 text-[#0A0A0A]',
  },
  {
    tag: '02 / BELONG',
    title: 'Find Your Crew Across Batches.',
    desc: 'Meet designers, developers, filmmakers, marketers, and storytellers across Operations & Content at IIITK.',
    badge: 'NO NPCS ALLOWED',
    cardStyle: 'u25-card bg-white text-[#0A0A0A] dark:u25-card-darkshadow dark:bg-white dark:text-[#0A0A0A]',
    badgeStyle: 'bg-[#FF5500] text-white -rotate-2',
    pillStyle: 'bg-black/10 text-[#0A0A0A]',
  },
  {
    tag: '03 / UNLOCK',
    title: 'Do The Work. Level Up.',
    desc: 'Run real events, collaborate with brands, ship creative projects, and turn campus energy into proof-of-work.',
    badge: 'LEVEL UP',
    cardStyle: 'u25-card bg-[#0A0A0A] text-white dark:bg-[#141414]',
    badgeStyle: 'bg-[#FF5500] text-[#0A0A0A] rotate-2',
    pillStyle: 'bg-white/15 text-[#FF5500]',
  },
];

export const PillarCards: React.FC = () => {
  return (
    <section className="max-w-6xl mx-auto px-4 py-10">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {PILLARS.map((card) => (
          <a
            key={card.tag}
            href="#team"
            className={`${card.cardStyle} rounded-2xl p-6 flex flex-col justify-between min-h-[250px] group`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-5">
                <span className={`text-xs font-bold tracking-widest uppercase px-3 py-1 rounded-full ${card.pillStyle}`}>
                  {card.tag}
                </span>
                <span className={`u25-sticker text-[10px] px-2.5 py-0.5 rounded-md ${card.badgeStyle}`}>
                  {card.badge}
                </span>
              </div>
              <h3 className="font-display font-extrabold text-2xl leading-tight mb-3">
                {card.title}
              </h3>
              <p className="text-sm font-medium leading-relaxed opacity-90">
                {card.desc}
              </p>
            </div>
            <div className="mt-6 text-xs font-bold uppercase tracking-wider flex items-center gap-1 group-hover:translate-x-1.5 transition-transform">
              Meet the crew <ArrowUpRight className="w-4 h-4" />
            </div>
          </a>
        ))}
      </div>
    </section>
  );
};