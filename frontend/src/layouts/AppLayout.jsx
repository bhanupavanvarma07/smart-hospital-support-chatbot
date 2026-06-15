import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import GooeyNav from '../components/GooeyNav/GooeyNav';
import { LayoutDashboard, MessageSquarePlus, Ticket, HelpCircle, ShieldAlert, Compass } from 'lucide-react';
import Galaxy from '../components/Galaxy/Galaxy';
import SplashCursor from '../components/SplashCursor/SplashCursor';

export default function AppLayout() {
  const { isAuthenticated, loading } = useAuth();

  // If session is still loading, render a premium loading shimmer page
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-brand-darkBg flex items-center justify-center flex-col gap-4">
        {/* Loading Spinner */}
        <div className="relative flex items-center justify-center">
          <div className="w-12 h-12 rounded-full border-4 border-brand-blue/20 border-t-brand-purple animate-spin"></div>
          <div className="absolute w-6 h-6 rounded-full border-4 border-brand-purple/20 border-t-brand-blue animate-spin duration-700"></div>
        </div>
        <p className="text-slate-500 dark:text-slate-400 font-sans font-medium text-sm animate-pulse tracking-wider">Restoring Aura Session...</p>
      </div>
    );
  }

  // Redirect unauthorized users to login
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const location = useLocation();
  const { user } = useAuth();

  // Dynamic Global Announcement State
  const [announcement, setAnnouncement] = React.useState(null);

  React.useEffect(() => {
    const saved = localStorage.getItem('smart_hospital_global_announcement');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.active && parsed.message) {
        // Smart dismissal tracking using message string
        const dismissedMsg = sessionStorage.getItem('smart_hospital_announcement_dismissed_msg');
        if (dismissedMsg !== parsed.message) {
          setAnnouncement(parsed);
        } else {
          setAnnouncement(null);
        }
      } else {
        setAnnouncement(null);
      }
    } else {
      setAnnouncement(null);
    }
  }, [location.pathname]);

  const [splashEnabled, setSplashEnabled] = React.useState(() => {
    return localStorage.getItem('smart_hospital_splash_cursor_enabled') !== 'false';
  });

  React.useEffect(() => {
    const handleToggle = () => {
      setSplashEnabled(localStorage.getItem('smart_hospital_splash_cursor_enabled') !== 'false');
    };
    window.addEventListener('smart_hospital_splash_cursor_toggle', handleToggle);
    return () => {
      window.removeEventListener('smart_hospital_splash_cursor_toggle', handleToggle);
    };
  }, []);

  const links = [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/chat', label: 'Aura AI Support', icon: MessageSquarePlus },
    { to: '/tickets', label: 'My Tickets', icon: Ticket },
    { to: '/faq', label: 'FAQ Database', icon: HelpCircle },
    { to: '/guide', label: 'Hospital Guide', icon: Compass }
  ];

  if (user?.role === 'admin' && user?.email === 'admin@smarthospital.com') {
    links.push({ to: '/admin', label: 'Admin Console', icon: ShieldAlert });
  }

  const currentActiveIndex = Math.max(0, links.findIndex(link => location.pathname === link.to));

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-brand-darkBg text-slate-800 dark:text-slate-100 flex flex-col transition-colors duration-300 relative overflow-x-hidden">
      
      {/* Background Glass Highlights */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full glow-purple pointer-events-none opacity-60"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full glow-blue pointer-events-none opacity-60"></div>

      {/* Dynamic Background Galaxy Stars */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-25 dark:opacity-15">
        <Galaxy
          mouseRepulsion={true}
          mouseInteraction={true}
          density={1.2}
          glowIntensity={0.4}
          saturation={0.7}
          hueShift={240}
        />
      </div>

      {/* Splash Fluid Cursor Overlay */}
      {splashEnabled && <SplashCursor />}

      <Navbar />

      <div className="w-full max-w-7xl mx-auto flex flex-col flex-1 px-4 sm:px-6 lg:px-8 py-6 gap-6 relative z-10">
        
        {/* Dynamic Global Announcement Banner */}
        {announcement && (
          <div className={`p-4 rounded-2xl border text-xs flex items-center justify-between gap-4 font-sans shadow-md relative overflow-hidden transition-all duration-350 animate-pulse ${
            announcement.level === 'critical'
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400'
              : announcement.level === 'warning'
              ? 'bg-amber-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400'
              : 'bg-brand-blue/10 border-brand-blue/30 text-brand-blue dark:text-brand-accent'
          }`}>
            <div className="flex items-center gap-3">
              <span className="flex h-2 w-2 relative">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  announcement.level === 'critical' ? 'bg-rose-500' : announcement.level === 'warning' ? 'bg-amber-500' : 'bg-brand-blue'
                }`}></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${
                  announcement.level === 'critical' ? 'bg-rose-600' : announcement.level === 'warning' ? 'bg-amber-600' : 'bg-brand-blue'
                }`}></span>
              </span>
              <div>
                <span className="font-bold uppercase tracking-wider text-[10px] mr-2">
                  [{announcement.level} Alert]
                </span>
                <span className="font-medium">{announcement.message}</span>
              </div>
            </div>
            <button 
              onClick={() => {
                setAnnouncement(null);
                sessionStorage.setItem('smart_hospital_announcement_dismissed_msg', announcement.message);
              }}
              className="text-slate-400 hover:text-slate-600 dark:hover:text-white font-bold text-xs p-1 transition-colors"
              title="Dismiss Bulletin"
            >
              ✕
            </button>
          </div>
        )}

        {/* Horizontal Centered Gooey Navigation Hub */}
        <div className="w-full p-2 rounded-2xl border border-slate-200/50 dark:border-slate-800/80 bg-white/40 dark:bg-slate-950/20 backdrop-blur-md shadow-sm overflow-x-auto overflow-y-hidden scrollbar-none flex justify-center">
          <GooeyNav items={links} initialActiveIndex={currentActiveIndex} />
        </div>

        <main className="flex-1 min-w-0">
          {/* Children child page outlets */}
          <Outlet />
        </main>
      </div>

    </div>
  );
}
