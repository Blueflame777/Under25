import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LogIn, LogOut, Moon, Shield, Sun, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Navbar: React.FC = () => {
  const { profile, authError, signInWithCollegeGoogle, signOut } = useAuth();
  const [dark, setDark] = useState<boolean>(() => {
    const saved = localStorage.getItem('u25-theme');
    return saved ? saved === 'dark' : true;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('u25-theme', dark ? 'dark' : 'light');
  }, [dark]);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-[#0A0A0A] dark:border-white/15 bg-[#FAF8F5]/90 dark:bg-[#0A0A0A]/90 backdrop-blur-md transition-colors duration-300">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2.5 group">
          <img
            src="https://drive.google.com/thumbnail?id=1wdkJtSR43NEMfkN4RMUvarR1NtfoK7vt&sz=w1000"
            alt="Under25 Logo"
            referrerPolicy="no-referrer"
            className="w-9 h-9 rounded-full object-cover border-2 border-[#FF5500] transition-transform duration-300 group-hover:rotate-6"
          />
          <span className="font-display font-extrabold tracking-tight text-lg sm:text-xl text-[#0A0A0A] dark:text-white">
            UNDER25 <span className="text-[#FF5500]">IIITK</span>
          </span>
        </Link>

        <nav className="flex items-center gap-2.5 sm:gap-4">
          <a
            href="/#events"
            className="hidden sm:inline text-sm font-bold text-[#0A0A0A] dark:text-gray-200 hover:text-[#FF5500] dark:hover:text-[#FF5500] transition-colors"
          >
            Events
          </a>
          <a
            href="/#team"
            className="hidden sm:inline text-sm font-bold text-[#0A0A0A] dark:text-gray-200 hover:text-[#FF5500] dark:hover:text-[#FF5500] transition-colors"
          >
            Team
          </a>

          {/* Interactive Neo-Brutalist Day / Night Toggle */}
          <button
            type="button"
            onClick={() => setDark((d) => !d)}
            aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
            className="group relative inline-flex items-center gap-1.5 rounded-full border-2 border-[#0A0A0A] dark:border-white bg-white dark:bg-[#141414] px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#0A0A0A] dark:text-white shadow-[3px_3px_0px_#0A0A0A] dark:shadow-[3px_3px_0px_#FF5500] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5"
          >
            {dark ? (
              <>
                <Sun
                  size={15}
                  className="text-[#FF5500] transition-transform duration-300 group-hover:rotate-45"
                />
                <span className="hidden sm:inline">Day</span>
              </>
            ) : (
              <>
                <Moon
                  size={15}
                  className="text-[#FF5500] transition-transform duration-300 group-hover:-rotate-12"
                />
                <span className="hidden sm:inline">Night</span>
              </>
            )}
          </button>

          {profile ? (
            <>
              <Link to="/profile" className="btn-secondary text-sm py-1.5 px-3">
                <User size={16} />
                <span className="hidden sm:inline">{profile.full_name.split(' ')[0]}</span>
              </Link>
              {profile.is_admin && (
                <Link to="/admin" className="btn-primary text-sm py-1.5 px-3">
                  <Shield size={16} />
                  <span>Admin</span>
                </Link>
              )}
              <button
                onClick={signOut}
                className="rounded-xl p-2 text-red-600 dark:text-red-400 hover:bg-red-500/10 transition-colors"
                title="Sign Out"
              >
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <button onClick={signInWithCollegeGoogle} className="btn-primary text-sm py-1.5 px-3.5">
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