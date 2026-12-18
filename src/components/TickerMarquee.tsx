import React from 'react';

const ITEMS = [
  'PLAY ⚡',
  'BELONG',
  'UNLOCK ✦',
  'UNDER25 IIIT KOTTAYAM',
  'MAKE CULTURE, BREAK IT',
  'SHOW UP IRL',
  'NO NPCS ALLOWED',
  'BUILT BY STUDENTS',
];

export const TickerMarquee: React.FC = () => {
  const repeated = [...ITEMS, ...ITEMS];

  return (
    <div className="w-full overflow-hidden bg-[#FF5500] text-[#0A0A0A] border-y-2 border-[#0A0A0A] dark:border-white py-3.5 -rotate-1 my-10 select-none transition-colors duration-300">
      <div className="u25-marquee-track gap-8 font-display font-extrabold text-base sm:text-xl tracking-wide">
        {repeated.map((text, idx) => (
          <span key={idx} className="flex items-center gap-8 whitespace-nowrap">
            <span>{text}</span>
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#0A0A0A] ring-2 ring-white" />
          </span>
        ))}
      </div>
    </div>
  );
};