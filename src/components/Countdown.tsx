import React, { useEffect, useState } from 'react';

export const Countdown: React.FC<{ targetDate: string }> = ({ targetDate }) => {
  const calc = () => {
    const diff = new Date(targetDate).getTime() - Date.now();
    if (diff <= 0) return null;
    return {
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      mins: Math.floor((diff / (1000 * 60)) % 60),
      secs: Math.floor((diff / 1000) % 60),
    };
  };

  const [timeLeft, setTimeLeft] = useState(calc);

  useEffect(() => {
    const id = setInterval(() => setTimeLeft(calc()), 1000);
    return () => clearInterval(id);
  }, [targetDate]);

  if (!timeLeft) return <span className="text-xs font-semibold text-green-500">Event Live / Started</span>;

  return (
    <div className="flex gap-2 text-center">
      {Object.entries(timeLeft).map(([label, value]) => (
        <div key={label} className="rounded-lg bg-black/80 dark:bg-brand-dark border border-gray-800 px-2.5 py-1.5 min-w-[52px]">
          <div className="text-base font-bold text-brand-yellow">{String(value).padStart(2, '0')}</div>
          <div className="text-[10px] uppercase tracking-wider text-gray-400">{label}</div>
        </div>
      ))}
    </div>
  );
};
