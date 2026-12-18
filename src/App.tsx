import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Instagram } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/Navbar';
import { Home } from './pages/Home';
import { EventDetail } from './pages/EventDetail';
import { Profile } from './pages/Profile';
import { Admin } from './pages/Admin';
import { CLUB_SOCIALS } from './data/teamData';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col text-[#0A0A0A] dark:text-white transition-colors duration-300">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/events/:id" element={<EventDetail />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/admin" element={<Admin />} />
            </Routes>
          </main>
          <footer className="border-t-2 border-[#0A0A0A] dark:border-white/15 bg-white dark:bg-[#0A0A0A] py-8 px-4 mt-12 transition-colors duration-300">
            <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <img
                  src="https://drive.google.com/thumbnail?id=1wdkJtSR43NEMfkN4RMUvarR1NtfoK7vt&sz=w1000"
                  alt="Under25 IIIT Kottayam"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border-2 border-[#FF5500]"
                />
                <div>
                  <p className="font-display font-extrabold text-sm tracking-wide text-[#0A0A0A] dark:text-white">
                    UNDER25 CLUB • <span className="text-[#FF5500]">IIIT KOTTAYAM</span>
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">Play. Belong. Unlock.</p>
                </div>
              </div>

              <a
                href={CLUB_SOCIALS.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="u25-btn inline-flex items-center gap-2 bg-[#FF5500] hover:bg-[#0A0A0A] hover:text-white dark:bg-white dark:hover:bg-[#FF5500] text-[#0A0A0A] font-bold text-xs px-4 py-2.5 rounded-xl"
              >
                <Instagram className="w-4 h-4" />
                {CLUB_SOCIALS.handle}
              </a>
            </div>
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;