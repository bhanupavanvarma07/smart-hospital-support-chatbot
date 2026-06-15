import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import StatCard from '../components/StatCard';
import GlassCard from '../components/GlassCard';
import { 
  MessageSquare, 
  Ticket, 
  CheckCircle, 
  Plus, 
  Sparkles, 
  Clock, 
  ArrowRight,
  Bell,
  Activity,
  ChevronRight
} from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [tickets, setTickets] = useState([]);
  const [chatSession, setChatSession] = useState(null);
  
  // Custom pre-configured patient notifications
  const notifications = [
    { id: 1, text: 'Pediatric specialist Outpatient hours expanded starting Monday.', type: 'info', date: 'Today' },
    { id: 2, text: 'Billing invoices can now be settled securely via Apple Pay.', type: 'success', date: 'Yesterday' },
    { id: 3, text: 'Flu vaccination drive scheduled in Main lobby this Saturday.', type: 'warning', date: '2 days ago' }
  ];

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // Fetch user tickets
        const ticketsRes = await api.get('/tickets');
        if (ticketsRes.data.success) {
          setTickets(ticketsRes.data.data.slice(0, 3)); // show top 3
        }

        // Fetch active user chat session
        const chatRes = await api.get('/chat/history');
        if (chatRes.data.success && chatRes.data.data?.messages?.length > 0) {
          setChatSession(chatRes.data.data);
        }
      } catch (err) {
        console.error('Error compiling dashboard stats:', err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const totalTickets = tickets.length;
  const openCount = tickets.filter(t => t.status === 'Open' || t.status === 'In-Progress').length;
  const resolvedCount = tickets.filter(t => t.status === 'Resolved' || t.status === 'Closed').length;

  return (
    <div className="flex flex-col gap-6">
      
      {/* 1. Header Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-tr from-brand-blue via-brand-indigo to-brand-purple p-6 md:p-8 text-white shadow-xl shadow-brand-indigo/15">
        {/* Glow ambient background circles inside the banner */}
        <div className="absolute right-0 top-0 w-60 h-60 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute left-[30%] bottom-0 w-40 h-40 bg-brand-accent/25 rounded-full blur-2xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-brand-light text-xs font-semibold backdrop-blur-md border border-white/10">
              <Sparkles className="w-3.5 h-3.5" />
              Patient Portal Portal
            </span>
            <h1 className="text-3xl font-extrabold font-sans mt-3 tracking-wide">
              Hello, {user?.name || 'Valued Patient'}
            </h1>
            <p className="text-slate-200 text-xs sm:text-sm font-sans font-light mt-2 leading-relaxed">
              Your hospital experience, made digital and simple. Chat with Aura AI to resolve queries instantly, or escalate unresolved files directly to our staff coordinators.
            </p>
          </div>
          
          <button
            onClick={() => navigate('/chat')}
            type="button"
            className="flex-shrink-0 px-6 py-3.5 rounded-2xl bg-white text-brand-indigo hover:bg-slate-50 transition-all font-bold text-sm shadow-md shadow-slate-900/10 active:scale-95 flex items-center justify-center gap-2"
          >
            <span>Consult Aura AI</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2. Numeric StatCards Row */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="w-full h-24 rounded-2xl animate-shimmer"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <StatCard
            title="Active Tickets"
            value={openCount}
            icon={Ticket}
            color="indigo"
          />
          <StatCard
            title="Resolved Requests"
            value={resolvedCount}
            icon={CheckCircle}
            color="emerald"
          />
          <StatCard
            title="Total Messages Filed"
            value={chatSession?.messages?.length || 0}
            icon={MessageSquare}
            color="purple"
          />
        </div>
      )}

      {/* 3. Recent Chats & Ticket Summaries Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Tickets & History summaries */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          
          {/* A. Support Tickets Summary Card */}
          <GlassCard hoverEffect={false}>
            <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/80 pb-4 mb-4">
              <div>
                <h2 className="text-base font-bold text-slate-800 dark:text-white font-sans">Recent Support Tickets</h2>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">File requests and track coordinates</p>
              </div>
              <button
                onClick={() => navigate('/tickets')}
                className="p-1.5 rounded-lg border border-slate-200/50 dark:border-slate-800 text-brand-indigo hover:text-brand-purple dark:text-brand-accent transition-all text-xs font-semibold flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                <span>New Ticket</span>
              </button>
            </div>

            {loading ? (
              <div className="flex flex-col gap-3">
                {[1, 2].map(i => (
                  <div key={i} className="w-full h-12 rounded-xl animate-shimmer"></div>
                ))}
              </div>
            ) : tickets.length === 0 ? (
              <div className="text-center py-10 flex flex-col items-center justify-center gap-2">
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                  🎫
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-sans font-light">No support tickets created yet. Experience issue? File one now!</p>
              </div>
            ) : (
              <div className="flex flex-col gap-3 font-sans text-xs">
                {tickets.map(ticket => (
                  <div
                    key={ticket._id}
                    onClick={() => navigate(`/tickets?id=${ticket._id}`)}
                    className="group p-3.5 rounded-xl border border-slate-200/50 dark:border-slate-800 bg-white/30 dark:bg-slate-900/10 hover:bg-slate-100/50 dark:hover:bg-slate-800/40 transition-all duration-300 flex items-center justify-between cursor-pointer"
                  >
                    <div className="min-w-0">
                      <p className="font-bold text-slate-800 dark:text-white truncate">{ticket.title}</p>
                      <div className="flex items-center gap-2 mt-1 text-[10px] text-slate-400">
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 capitalize font-medium">{ticket.category}</span>
                        <span>•</span>
                        <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                        ticket.status === 'Open' ? 'bg-blue-500/10 text-blue-600' :
                        ticket.status === 'In-Progress' ? 'bg-amber-500/10 text-amber-600' :
                        ticket.status === 'Resolved' ? 'bg-emerald-500/10 text-emerald-600' :
                        'bg-slate-500/10 text-slate-600'
                      }`}>
                        {ticket.status}
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>

          {/* B. Recent Chat Session Resume */}
          <GlassCard hoverEffect={false}>
            <h2 className="text-base font-bold text-slate-800 dark:text-white border-b border-slate-200/50 dark:border-slate-800 pb-3 mb-4 font-sans">
              Recent AI Chat Session
            </h2>

            {loading ? (
              <div className="w-full h-20 rounded-xl animate-shimmer"></div>
            ) : !chatSession ? (
              <div className="text-center py-8 flex flex-col items-center justify-center gap-2">
                <p className="text-xs text-slate-500 dark:text-slate-400 font-sans font-light">No conversations logged yet. Ask Aura AI about schedules or location floor plans!</p>
                <Link
                  to="/chat"
                  className="mt-2 text-xs text-brand-indigo hover:text-brand-purple dark:text-brand-accent font-bold"
                >
                  Start Conversation &rarr;
                </Link>
              </div>
            ) : (
              <div className="p-4 rounded-xl border border-slate-200/50 dark:border-slate-800/80 bg-white/30 dark:bg-slate-900/10 flex items-center justify-between font-sans">
                <div className="min-w-0 flex-1 pr-4">
                  <span className="inline-flex items-center gap-1 text-[10px] text-brand-purple dark:text-brand-accent font-bold uppercase tracking-wider mb-1">
                    <MessageSquare className="w-3.5 h-3.5" />
                    {chatSession.summary}
                  </span>
                  <p className="text-slate-500 dark:text-slate-400 text-xs truncate italic">
                    "{chatSession.messages[chatSession.messages.length - 1]?.text}"
                  </p>
                  <span className="text-[10px] text-slate-400 mt-2 block">
                    Updated {new Date(chatSession.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <button
                  onClick={() => navigate('/chat')}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-brand-blue hover:opacity-95 shadow-md shadow-brand-blue/10 flex items-center gap-1.5 active:scale-95 transition-all flex-shrink-0"
                >
                  <span>Resume</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </GlassCard>

        </div>

        {/* Right Column: Dynamic hospital notification guidelines */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <GlassCard hoverEffect={false}>
            <div className="flex items-center gap-2 border-b border-slate-200/50 dark:border-slate-800 pb-3 mb-4">
              <Bell className="w-5 h-5 text-brand-purple" />
              <h2 className="text-base font-bold text-slate-800 dark:text-white font-sans">Care Broadcasts</h2>
            </div>

            <div className="flex flex-col gap-4 font-sans text-xs">
              {notifications.map(notif => (
                <div
                  key={notif.id}
                  className="p-3.5 rounded-xl border border-slate-200/40 dark:border-slate-800 bg-white/40 dark:bg-slate-900/20 relative"
                >
                  <span className="absolute top-3 right-3 text-[9px] text-slate-400 font-light">{notif.date}</span>
                  <div className="flex items-start gap-2.5 mt-1 pr-10">
                    <span className="text-sm mt-0.5">🔔</span>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed font-light">{notif.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>

      </div>

    </div>
  );
}
