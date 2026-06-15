import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import ThemeToggle from './ThemeToggle';
import SplashToggle from './SplashToggle';
import { LogOut, Activity, User as UserIcon } from 'lucide-react';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="sticky top-0 z-40 w-full border-b border-slate-200/60 dark:border-slate-800 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-2">
            <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center gap-2 group">
              <div className="p-2.5 rounded-xl bg-gradient-to-tr from-brand-blue to-brand-purple text-white shadow-md shadow-brand-blue/20 group-hover:scale-105 transition-transform duration-300">
                <Activity className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-slate-900 via-brand-indigo to-brand-purple dark:from-white dark:via-brand-accent dark:to-purple-400 bg-clip-text text-transparent font-sans tracking-wide">
                Aura <span className="font-light text-slate-500 dark:text-slate-400">Smart</span>
              </span>
            </Link>
          </div>

          {/* Right Nav Utilities */}
          <div className="flex items-center gap-4">
            <SplashToggle />
            <ThemeToggle />

            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {/* User Avatar Circle */}
                <div className="hidden md:flex flex-col items-end leading-none">
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{user?.name}</span>
                  <span className="text-[10px] text-slate-500 capitalize">{user?.role}</span>
                </div>
                
                {/* Profile Avatar Icon */}
                <div className="relative group">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-blue/10 to-brand-purple/10 border border-brand-indigo/20 flex items-center justify-center text-brand-purple dark:text-brand-accent font-bold cursor-default select-none shadow-sm">
                    {user?.name ? user.name.charAt(0).toUpperCase() : <UserIcon className="w-4 h-4" />}
                  </div>
                </div>

                {/* Log Out Button */}
                <button
                  onClick={handleLogout}
                  className="flex items-center justify-center p-2.5 rounded-xl text-slate-500 hover:text-red-500 hover:bg-red-500/10 dark:text-slate-400 dark:hover:text-red-400 transition-all duration-300 hover:scale-105 active:scale-95 border border-transparent hover:border-red-500/20"
                  title="Sign Out"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-brand-purple dark:hover:text-brand-accent transition-colors duration-300"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="px-4 py-2 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-brand-blue to-brand-purple hover:from-brand-blue/90 hover:to-brand-purple/90 transition-all duration-300 shadow-md shadow-brand-blue/15 hover:shadow-lg hover:shadow-brand-blue/20 hover:scale-105 active:scale-95"
                >
                  Join Portal
                </Link>
              </div>
            )}
          </div>

        </div>
      </div>
    </nav>
  );
}
