import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle2, Ticket } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Registration } from '../types/database';

export const Profile: React.FC = () => {
  const { profile, signInWithCollegeGoogle } = useAuth();
  const [regs, setRegs] = useState<Registration[]>([]);

  useEffect(() => {
    if (!profile) return;
    supabase
      .from('registrations')
      .select('*, events(id, title, event_date, venue)')
      .eq('user_id', profile.id)
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        if (data) setRegs(data as Registration[]);
      });
  }, [profile]);

  if (!profile) {
    return (
      <div className="mx-auto max-w-md py-20 text-center space-y-4">
        <p>Please log in with your @iiitkottayam.ac.in account to view your profile.</p>
        <button onClick={signInWithCollegeGoogle} className="btn-primary">
          College Login
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10">
      <div className="flex items-center gap-4 rounded-2xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-brand-card p-6">
        <img
          src={profile.avatar_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.full_name)}&background=FFD400&color=000`}
          alt={profile.full_name}
          className="h-16 w-16 rounded-full border-2 border-brand-yellow"
        />
        <div>
          <h1 className="text-2xl font-extrabold">{profile.full_name}</h1>
          <p className="text-sm text-gray-400">{profile.email}</p>
        </div>
      </div>

      <section className="space-y-4">
        <h2 className="flex items-center gap-2 text-xl font-bold">
          <Ticket className="text-brand-yellow" /> My Registered Events & QR Passes
        </h2>

        {regs.length === 0 ? (
          <p className="text-gray-500 text-sm">You haven't registered for any events yet.</p>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {regs.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-4 rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-brand-card p-5"
              >
                <div className="space-y-1">
                  <Link to={`/events/${r.events?.id}`} className="font-bold text-lg hover:text-brand-yellow">
                    {r.events?.title}
                  </Link>
                  <p className="text-xs text-gray-400">
                    {r.events?.event_date && new Date(r.events.event_date).toLocaleString()}
                  </p>
                  <p className="text-xs text-gray-400">{r.events?.venue}</p>
                  {r.checked_in && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-green-500 pt-1">
                      <CheckCircle2 size={14} /> Checked In
                    </span>
                  )}
                </div>
                <div className="rounded-lg bg-white p-2">
                  <QRCodeSVG value={r.check_in_code} size={76} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
