import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Mail, CheckCircle2, AlertCircle, ArrowLeft } from 'lucide-react';
import GlassCard from '../components/GlassCard';

export default function ForgotPassword() {
  const { simulateReset } = useAuth();
  
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);

    try {
      const msg = await simulateReset(email);
      setSuccessMsg(msg);
      setLoading(false);
    } catch (err) {
      setErrorMsg(err.message || 'Simulated dispatch failed.');
      setLoading(false);
    }
  };

  return (
    <GlassCard hoverEffect={false} className="border border-white/40 dark:border-slate-800 shadow-xl">
      <div className="flex flex-col gap-6">
        
        {/* Title Header */}
        <div className="text-center">
          <h2 className="text-2xl font-bold font-sans text-slate-900 dark:text-white">Recover Password</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 font-light">We will simulate sending a secure reset token</p>
        </div>

        {/* Global Success Alert */}
        {successMsg && (
          <div className="flex items-start gap-2.5 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-sans leading-relaxed">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
            <div>
              <p className="font-bold">Simulated Dispatch Complete</p>
              <p className="mt-0.5">{successMsg}</p>
            </div>
          </div>
        )}

        {/* Global Error Banner */}
        {errorMsg && (
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-sans">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form Body */}
        {!successMsg ? (
          <form onSubmit={handleSubmit} className="flex flex-col gap-4 font-sans text-sm">
            <div className="flex flex-col gap-1.5">
              <label className="font-semibold text-slate-700 dark:text-slate-300">Registered Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:border-brand-indigo transition-colors"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-blue to-brand-purple hover:opacity-95 transition-all shadow-md shadow-brand-blue/15 hover:scale-[1.01] active:scale-95 flex items-center justify-center gap-2"
            >
              {loading ? (
                <span className="w-5 h-5 rounded-full border-2 border-white/20 border-t-white animate-spin"></span>
              ) : (
                <span>Simulate Token Dispatch</span>
              )}
            </button>
          </form>
        ) : (
          <div className="flex flex-col gap-2 text-center text-xs text-slate-400">
            <p>Mock testing: Try signing in with password `patient123` or `admin123` on login shortcuts!</p>
          </div>
        )}

        {/* Return to login redirect link */}
        <Link
          to="/login"
          className="flex items-center justify-center gap-1.5 text-xs text-slate-500 hover:text-brand-indigo dark:text-slate-400 dark:hover:text-brand-accent transition-colors font-semibold"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Sign In</span>
        </Link>

      </div>
    </GlassCard>
  );
}
