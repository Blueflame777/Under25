import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, KeyRound, Lock, LogIn, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

export const AdminLogin: React.FC = () => {
  const navigate = useNavigate();
  const { signInWithCollegeGoogle } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkExistingAdmin = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data: prof } = await supabase
        .from('profiles')
        .select('is_admin, role')
        .eq('id', user.id)
        .single();

      if (
        prof &&
        (prof.is_admin ||
          prof.role === 'editor' ||
          prof.role === 'admin' ||
          prof.role === 'super_admin')
      ) {
        navigate('/admin', { replace: true });
      }
    };
    checkExistingAdmin();
  }, [navigate]);

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const { data, error: signInErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInErr || !data.user) {
        setError(signInErr?.message || 'Invalid admin credentials.');
        setLoading(false);
        return;
      }

      const { data: prof, error: profErr } = await supabase
        .from('profiles')
        .select('is_admin, role')
        .eq('id', data.user.id)
        .single();

      const hasAccess =
        !profErr &&
        prof &&
        (prof.is_admin ||
          prof.role === 'editor' ||
          prof.role === 'admin' ||
          prof.role === 'super_admin');

      if (!hasAccess) {
        await supabase.auth.signOut();
        setError('This account does not have Admin or Editor privileges.');
        setLoading(false);
        return;
      }

      navigate('/admin', { replace: true });
    } catch {
      setError('Something went wrong while signing in.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-bold text-gray-600 dark:text-gray-400 hover:text-[#FF5500]"
      >
        <ArrowLeft size={16} /> Back to Portal
      </Link>

      <div className="u25-card rounded-3xl bg-white dark:bg-[#141414] p-7 sm:p-8 space-y-6">
        <div className="space-y-2">
          <span className="u25-sticker inline-flex items-center gap-1.5 rounded-md bg-[#FF5500] px-3 py-1 text-xs text-[#0A0A0A]">
            <ShieldCheck size={14} /> Restricted Area
          </span>
          <h1 className="font-display text-3xl font-extrabold text-[#0A0A0A] dark:text-white">
            ADMIN <span className="text-[#FF5500]">LOGIN</span>
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Authorized Under25 IIIT Kottayam Admins & Editors only.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border-2 border-red-600 bg-red-500/10 p-3 text-sm font-semibold text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        <form onSubmit={handlePasswordLogin} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@under25iiitk.club"
              className="input-field"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-300">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="input-field"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="u25-btn flex w-full items-center justify-center gap-2 rounded-xl bg-[#FF5500] py-3 text-sm font-extrabold text-[#0A0A0A] hover:bg-[#0A0A0A] hover:text-white dark:hover:bg-white dark:hover:text-[#0A0A0A] disabled:opacity-50"
          >
            <KeyRound size={16} />
            {loading ? 'Verifying...' : 'Sign In as Admin'}
          </button>
        </form>

        <div className="relative py-1">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t-2 border-[#0A0A0A]/10 dark:border-white/15" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-white dark:bg-[#141414] px-3 text-xs font-bold uppercase text-gray-500">
              Or promoted IIITK account
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={signInWithCollegeGoogle}
          className="btn-secondary w-full py-2.5 text-sm"
        >
          <LogIn size={16} />
          Continue with IIITK Google
        </button>

        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-gray-500 dark:text-gray-400">
          <Lock size={12} /> Role privileges are enforced server-side in Supabase.
        </p>
      </div>
    </div>
  );
};