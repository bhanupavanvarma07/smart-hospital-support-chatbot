import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import Galaxy from '../components/Galaxy/Galaxy';
import SplashCursor from '../components/SplashCursor/SplashCursor';


export default function AuthLayout() {
  const { isAuthenticated, loading } = useAuth();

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

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-brand-darkBg flex items-center justify-center flex-col gap-4">
        <div className="w-10 h-10 rounded-full border-4 border-brand-blue/20 border-t-brand-purple animate-spin"></div>
        <p className="text-slate-500 dark:text-slate-400 font-sans text-sm animate-pulse">Loading Aura Session...</p>
      </div>
    );
  }

  // Already logged in users are redirected to their dashboard automatically
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-brand-darkBg text-slate-800 dark:text-slate-100 flex flex-col transition-colors duration-300 relative overflow-x-hidden">
      
      {/* Background Graphic elements */}
      <div className="absolute top-0 right-[10%] w-[35rem] h-[35rem] rounded-full glow-purple pointer-events-none opacity-40"></div>
      <div className="absolute bottom-[5%] left-[5%] w-[35rem] h-[35rem] rounded-full glow-blue pointer-events-none opacity-40"></div>

      {/* Dynamic Background Galaxy Stars */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-25 dark:opacity-15">
        <Galaxy
          mouseRepulsion={true}
          mouseInteraction={true}
          density={1.5}
          glowIntensity={0.5}
          saturation={0.8}
          hueShift={240}
        />
      </div>

      {/* Splash Fluid Cursor Overlay */}
      {splashEnabled && <SplashCursor />}

      <Navbar />

      <div className="flex-1 flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8 relative z-10">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>

    </div>
  );
}
