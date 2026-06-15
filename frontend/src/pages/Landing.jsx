import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Activity, MessageSquare, ShieldCheck, HeartPulse, Sparkles, Clock, ArrowRight, Stethoscope } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';
import Galaxy from '../components/Galaxy/Galaxy';
import SplashCursor from '../components/SplashCursor/SplashCursor';
import SplashToggle from '../components/SplashToggle';


export default function Landing() {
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

  // Animation presets for simple entry states
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 25, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { type: 'spring', stiffness: 100 }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-brand-darkBg text-slate-800 dark:text-slate-100 flex flex-col transition-colors duration-300 relative overflow-x-hidden">
      
      {/* Background Graphic Ambient Spheres */}
      <div className="absolute top-[-10%] left-[-15%] w-[45rem] h-[45rem] rounded-full glow-purple pointer-events-none opacity-45"></div>
      <div className="absolute bottom-[10%] right-[-10%] w-[45rem] h-[45rem] rounded-full glow-blue pointer-events-none opacity-45"></div>

      {/* Dynamic Background Galaxy Stars */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-30 dark:opacity-20">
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

      {/* Top Navbar */}
      <nav className="sticky top-0 z-40 w-full border-b border-slate-200/50 dark:border-slate-800/80 bg-white/60 dark:bg-slate-950/60 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-gradient-to-tr from-brand-blue to-brand-purple text-white shadow-md">
                <HeartPulse className="w-5 h-5" />
              </div>
              <span className="text-lg font-bold font-sans tracking-wide dark:text-white">
                Aura <span className="font-light text-slate-500">Smart</span>
              </span>
            </div>
            
            <div className="flex items-center gap-4">
              <SplashToggle />
              <ThemeToggle />
              <Link
                to="/login"
                className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-brand-purple dark:hover:text-brand-accent transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/signup"
                className="hidden sm:inline-flex px-4 py-2 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-brand-blue to-brand-purple hover:opacity-95 transition-all shadow-md shadow-brand-blue/10"
              >
                Join Portal
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 relative z-10 flex-1 flex flex-col justify-center">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center"
        >
          {/* Hero Left Content */}
          <div className="lg:col-span-7 flex flex-col justify-center text-center lg:text-left">
            <motion.div
              variants={itemVariants}
              className="inline-flex items-center gap-2 px-3 py-1.5 self-center lg:self-start rounded-full bg-brand-indigo/10 border border-brand-indigo/20 text-brand-indigo dark:text-brand-accent text-xs font-semibold mb-6 shadow-sm"
            >
              <Sparkles className="w-4 h-4 text-brand-purple" />
              <span>Next-Gen Medical Patient Support</span>
            </motion.div>

            <motion.h1
              variants={itemVariants}
              className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-none text-slate-900 dark:text-white font-sans"
            >
              Intelligent Care, <br />
              <span className="bg-gradient-to-r from-brand-blue via-brand-indigo to-brand-purple bg-clip-text text-transparent">
                Available 24/7.
              </span>
            </motion.h1>

            <motion.p
              variants={itemVariants}
              className="mt-6 text-base sm:text-lg text-slate-500 dark:text-slate-400 max-w-xl mx-auto lg:mx-0 leading-relaxed font-sans font-light"
            >
              Navigate your hospital journey seamlessly with **Aura**, our intelligent patient care assistant. Book clinics, consult policies, manage invoices, and resolve support tickets in seconds.
            </motion.p>

            <motion.div
              variants={itemVariants}
              className="mt-10 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4"
            >
              <Link
                to="/signup"
                className="w-full sm:w-auto px-8 py-4 rounded-2xl text-center text-sm font-semibold text-white bg-gradient-to-r from-brand-blue via-brand-indigo to-brand-purple hover:shadow-lg hover:shadow-brand-blue/20 transition-all duration-300 hover:scale-[1.02] flex items-center justify-center gap-2"
              >
                <span>Launch Patient Portal</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/login"
                className="w-full sm:w-auto px-8 py-4 rounded-2xl text-center text-sm font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-950/20 backdrop-blur-md hover:bg-slate-100/60 dark:hover:bg-slate-900/60 transition-all duration-300"
              >
                Test AI Chat Demonstration
              </Link>
            </motion.div>
          </div>

          {/* Hero Right Graphics */}
          <motion.div
            variants={itemVariants}
            className="lg:col-span-5 relative flex justify-center lg:justify-end"
          >
            {/* Visual Glassmorphic Dashboard Card */}
            <div className="w-full max-w-md p-6 rounded-3xl bg-white/15 dark:bg-slate-950/25 backdrop-blur-lg relative shadow-2xl border border-white/20 dark:border-white/10">
              <div className="absolute -top-3 -right-3 w-12 h-12 bg-gradient-to-tr from-brand-purple to-brand-blue rounded-2xl flex items-center justify-center text-white shadow-lg animate-bounce">
                <Stethoscope className="w-6 h-6" />
              </div>

              {/* Fake AI Chat Header */}
              <div className="flex items-center gap-3 border-b border-slate-200/20 dark:border-slate-800/30 pb-4">
                <div className="w-10 h-10 rounded-2xl bg-brand-blue/10 border border-brand-blue/20 flex items-center justify-center text-brand-blue font-bold">
                  A
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white">Aura AI Support</h3>
                  <span className="text-[10px] text-emerald-500 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    Online
                  </span>
                </div>
              </div>

              {/* Chat Content Mock */}
              <div className="mt-4 flex flex-col gap-3 font-sans text-xs">
                <div className="bg-white/25 dark:bg-slate-900/35 backdrop-blur-xs border border-white/15 dark:border-white/5 p-3 rounded-2xl rounded-tl-none self-start max-w-[80%] text-slate-700 dark:text-slate-300">
                  Welcome to Smart Hospital support. How can I help you find directions, book appointments, or view visiting guidelines today?
                </div>
                <div className="bg-gradient-to-r from-brand-blue/80 to-brand-indigo/80 backdrop-blur-xs border border-white/15 text-white p-3 rounded-2xl rounded-tr-none self-end max-w-[80%] shadow-sm">
                  What are the visiting hours for the cardiology ward on the 2nd floor?
                </div>
                <div className="bg-white/25 dark:bg-slate-900/35 backdrop-blur-xs border border-white/15 dark:border-white/5 p-3 rounded-2xl rounded-tl-none self-start max-w-[80%] text-slate-700 dark:text-slate-300">
                  Cardiology is on the **2nd Floor**. Visiting hours are daily from **4:00 PM – 7:00 PM**. Please note a limit of 2 visitors at any patient bed. 
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </section>

      {/* Feature Cards Grid */}
      <section className="bg-white/40 dark:bg-slate-950/20 border-y border-slate-200/50 dark:border-slate-800/80 py-20 relative z-10 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold font-sans text-slate-900 dark:text-white">
              Complete Support Ecosystem
            </h2>
            <p className="mt-4 text-slate-500 dark:text-slate-400 font-light text-sm sm:text-base leading-relaxed">
              We compile automated diagnostics warnings, immediate administrative ticket escalations, and a searchable FAQs directory to deliver premium hospital hospitality.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <div className="glass-card p-6 rounded-2xl border border-white/40 dark:border-slate-800/80 flex flex-col gap-4">
              <div className="p-3 rounded-xl bg-brand-blue/10 text-brand-blue self-start">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Aura AI Powered Chat</h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm font-sans font-light leading-relaxed">
                Connect instantly with Aura. Receive precise directions, operational guidelines, and policy checks in milliseconds.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="glass-card p-6 rounded-2xl border border-white/40 dark:border-slate-800/80 flex flex-col gap-4">
              <div className="p-3 rounded-xl bg-brand-purple/10 text-brand-purple self-start">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Safe & Secure Portal</h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm font-sans font-light leading-relaxed">
                Protected by JSON Web Token authentication, preserving the privacy of patient files, invoices, and diagnostic booking histories.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="glass-card p-6 rounded-2xl border border-white/40 dark:border-slate-800/80 flex flex-col gap-4">
              <div className="p-3 rounded-xl bg-brand-indigo/10 text-brand-indigo self-start">
                <Activity className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-white">Direct Ticket Escapes</h3>
              <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm font-sans font-light leading-relaxed">
                Need manual coordination? Instantly file support tickets. Admins assign priorities, add logs, and resolve requests rapidly.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Metrics Banner */}
      <section className="py-20 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold font-sans text-brand-blue">24/7</p>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 font-sans font-light">Patient Assistance</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold font-sans text-brand-purple">&lt;12s</p>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 font-sans font-light">AI Response Latency</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold font-sans text-brand-indigo">99.8%</p>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 font-sans font-light">Accuracy Guidelines</p>
            </div>
            <div>
              <p className="text-3xl sm:text-4xl font-extrabold font-sans text-emerald-500">100%</p>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-2 font-sans font-light">Secure JWT Encrypted</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200/50 dark:border-slate-800/80 bg-white/40 dark:bg-slate-950/40 py-8 text-center text-xs text-slate-400 relative z-10 backdrop-blur-md">
        <p className="font-sans font-light">&copy; {new Date().getFullYear()} Smart Hospital Systems. Powered by Aura AI. All Rights Reserved.</p>
      </footer>

    </div>
  );
}
