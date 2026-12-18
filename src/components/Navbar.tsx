import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogIn, LogOut, Moon, Shield, Sun, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { profile, authError, signInWithCollegeGoogle, signOut } = useAuth();
  const [dark, setDark] = useState(true);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 dark:border-gray-800 bg-white/90 dark:bg-brand-dark/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2 font-black tracking-tight text-xl">
          <img
  src="https://drive.google.com/thumbnail?id=1wdkJtSR43NEMfkN4RMUvarR1NtfoK7vt&sz=w1000"
  alt="Under25 Logo"
  referrerPolicy="no-referrer"
  className="w-9 h-9 rounded-full object-cover border-2 border-[#FF5500]"
/>
        <span className="rounded bg-brand-yellow px-2 py-0.5 text-black">U25</span>
        <span>IIIT Kottayam</span>
        </Link>

        <nav className="flex items-center gap-3">
          <a href="/#events" className="hidden sm:inline text-sm font-medium hover:text-brand-yellow">
            Events
          </a>
          <a href="/#team" className="hidden sm:inline text-sm font-medium hover:text-brand-yellow">
            Team
          </a>

          <button
            onClick={() => setDark((d) => !d)}
            className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
            aria-label="Toggle theme"
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {profile ? (
            <>
              <Link to="/profile" className="btn-secondary text-sm py-1.5">
                <User size={16} />
                <span className="hidden sm:inline">{profile.full_name.split(' ')[0]}</span>
              </Link>
              {profile.is_admin && (
                <Link to="/admin" className="btn-primary text-sm py-1.5">
                  <Shield size={16} />
                  <span>Admin</span>
                </Link>
              )}
              <button onClick={signOut} className="rounded-lg p-2 text-red-500 hover:bg-red-500/10" title="Sign Out">
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <button onClick={signInWithCollegeGoogle} className="btn-primary text-sm py-1.5">
              <LogIn size={16} />
              <span>College Login</span>
            </button>
          )}
        </nav>
      </div>

      {authError && (
        <div className="bg-red-600 px-4 py-2 text-center text-sm font-medium text-white">
          {authError}
        </div>
      )}
    </header>
  );
};
