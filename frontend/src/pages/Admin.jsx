import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import GlassCard from '../components/GlassCard';
import StatCard from '../components/StatCard';
import { 
  ShieldCheck, 
  Ticket, 
  Users, 
  Clock, 
  AlertCircle, 
  Trash2, 
  CheckCircle,
  FileText,
  Activity,
  Layers
} from 'lucide-react';
// Beautiful charting library Recharts components
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend
} from 'recharts';

export default function Admin() {
  const { user } = useAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // States populated by backend integrations
  const [users, setUsers] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  // Focus scopes
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [resolutionText, setResolutionText] = useState('');
  const [updatingTicket, setUpdatingTicket] = useState(false);
  const [activeTab, setActiveTab] = useState('tickets'); // 'tickets', 'users', or 'operations'

  // Operations and Broadcast console states
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastLevel, setBroadcastLevel] = useState('info');
  const [broadcastActive, setBroadcastActive] = useState(false);
  const [auditLogs, setAuditLogs] = useState([]);

  // Colors for Recharts Pie Graph mapping
  const COLORS = ['#2563EB', '#4F46E5', '#7C3AED', '#A78BFA', '#06B6D4'];

  const fetchAdminData = async () => {
    try {
      // 1. Gather all registered users
      const usersRes = await api.get('/admin/users');
      if (usersRes.data.success) {
        setUsers(usersRes.data.data);
      }

      // 2. Gather all tickets
      const ticketsRes = await api.get('/tickets');
      if (ticketsRes.data.success) {
        setTickets(ticketsRes.data.data);
      }

      // 3. Compile system charts & counters
      const analyticsRes = await api.get('/admin/analytics');
      if (analyticsRes.data.success) {
        setAnalytics(analyticsRes.data.data);
      }
    } catch (err) {
      console.error('Error fetching admin profiles:', err.message);
      setError(err.response?.data?.message || 'Access restricted. Administrator privileges required.');
    } finally {
      setLoading(false);
    }
  };

  const addAuditLog = (action, severity = 'Info') => {
    const saved = localStorage.getItem('smart_hospital_audit_logs');
    const logs = saved ? JSON.parse(saved) : [];
    const newLog = {
      id: `LOG-${Math.random().toString(36).substring(2, 6).toUpperCase()}`,
      timestamp: new Date().toLocaleTimeString(),
      action,
      actor: user?.email || 'admin@smarthospital.com',
      severity
    };
    const updated = [newLog, ...logs].slice(0, 50); // Keep last 50 logs
    localStorage.setItem('smart_hospital_audit_logs', JSON.stringify(updated));
    setAuditLogs(updated);
  };

  const handlePublishBroadcast = (e) => {
    e.preventDefault();
    const payload = {
      active: broadcastActive,
      message: broadcastMessage,
      level: broadcastLevel,
      timestamp: Date.now()
    };
    localStorage.setItem('smart_hospital_global_announcement', JSON.stringify(payload));
    addAuditLog(
      broadcastActive 
        ? `Published active global announcement: "${broadcastMessage.substring(0, 35)}..."` 
        : `Deactivated active global announcement`,
      broadcastActive ? (broadcastLevel === 'critical' ? 'Critical' : 'Warning') : 'Info'
    );
    alert('Broadcast settings saved and pushed to patient layout!');
  };

  useEffect(() => {
    fetchAdminData();

    // Load Broadcast Bulletin settings
    const savedBroadcast = localStorage.getItem('smart_hospital_global_announcement');
    if (savedBroadcast) {
      const parsed = JSON.parse(savedBroadcast);
      setBroadcastMessage(parsed.message || '');
      setBroadcastLevel(parsed.level || 'info');
      setBroadcastActive(parsed.active || false);
    }

    // Load or Seed Audit Logs
    const savedLogs = localStorage.getItem('smart_hospital_audit_logs');
    if (savedLogs) {
      setAuditLogs(JSON.parse(savedLogs));
    } else {
      const initialLogs = [
        { id: 'LOG-78A1', timestamp: '17:28:10', action: 'Admin session authenticated', actor: 'admin@smarthospital.com', severity: 'Info' },
        { id: 'LOG-29B4', timestamp: '15:10:45', action: 'Resolved support ticket TICKET-A093', actor: 'admin@smarthospital.com', severity: 'Info' },
        { id: 'LOG-55F2', timestamp: '12:40:22', action: 'Deindexed expired AI temporary sessions', actor: 'System Core', severity: 'Info' },
        { id: 'LOG-10X9', timestamp: '09:15:30', action: 'User registration: patient John Doe', actor: 'System Core', severity: 'Info' },
        { id: 'LOG-004C', timestamp: '08:00:00', action: 'Daily database backup successfully compiled', actor: 'Cron Service', severity: 'Info' },
      ];
      localStorage.setItem('smart_hospital_audit_logs', JSON.stringify(initialLogs));
      setAuditLogs(initialLogs);
    }
  }, []);

  const handleUpdateTicket = async (e) => {
    e.preventDefault();
    if (!selectedTicket) return;

    setUpdatingTicket(true);
    setError(null);

    try {
      const res = await api.put(`/tickets/${selectedTicket._id}`, {
        status: selectedTicket.status,
        resolution: resolutionText,
        priority: selectedTicket.priority
      });

      if (res.data.success) {
        addAuditLog(`Updated ticket status of TICKET-${selectedTicket._id.substring(selectedTicket._id.length - 6).toUpperCase()} to [${selectedTicket.status}] with priority [${selectedTicket.priority}]`, 'Info');
        // Refresh selected ticket in focus drawer
        setSelectedTicket(res.data.data);
        // Refresh listings
        await fetchAdminData();
        alert('Ticket successfully updated and resolution logged!');
      }
    } catch (err) {
      console.error('Ticket update failed:', err.message);
      setError('Failed to update ticket details.');
    } finally {
      setUpdatingTicket(false);
    }
  };

  const handleToggleUserRole = async (userId, currentRole) => {
    const nextRole = currentRole === 'admin' ? 'user' : 'admin';
    if (!window.confirm(`Are you sure you want to change this user's role to ${nextRole}?`)) return;

    setError(null);
    try {
      const res = await api.put(`/admin/users/${userId}`, { role: nextRole });
      if (res.data.success) {
        const u = users.find(userObj => userObj._id === userId);
        addAuditLog(`Toggled user role for "${u?.name || 'Unknown'}" (${u?.email || userId}) to ${nextRole}`, 'Warning');
        await fetchAdminData();
      }
    } catch (err) {
      console.error('Role update error:', err.message);
      setError(err.response?.data?.message || 'Role change failed.');
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm('WARNING: Deleting this user will permanently purge their account, chats, and tickets. Proceed?')) return;

    setError(null);
    try {
      const res = await api.delete(`/admin/users/${userId}`);
      if (res.data.success) {
        const u = users.find(userObj => userObj._id === userId);
        addAuditLog(`Permanently purged user account: "${u?.name || 'Unknown'}" (${u?.email || userId})`, 'Critical');
        await fetchAdminData();
      }
    } catch (err) {
      console.error('Delete user failed:', err.message);
      setError('Could not purge user.');
    }
  };

  const handleSelectTicket = (t) => {
    setSelectedTicket(t);
    setResolutionText(t.resolution || '');
  };

  // If user role is not admin or not the designated primary administrator, deny access immediately
  if (user?.role !== 'admin' || user?.email !== 'admin@smarthospital.com') {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center gap-4 max-w-md mx-auto">
        <div className="w-16 h-16 rounded-3xl bg-amber-500/10 dark:bg-amber-500/5 text-amber-500 flex items-center justify-center text-2xl font-bold border border-amber-500/20 shadow-lg shadow-amber-500/5 animate-pulse">
          🔒
        </div>
        <h2 className="text-xl font-bold font-sans text-slate-900 dark:text-white mt-2">Admin Console Restricted</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-sans font-light leading-relaxed">
          The Hospital Administration Console is secure and restricted. Only the designated primary administrator (<strong>admin@smarthospital.com</strong>) has access authorization.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      
      {/* 1. Header Banner */}
      <div className="border-b border-slate-200/50 dark:border-slate-800/80 pb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white font-sans flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-brand-purple" />
            <span>Hospital Administration Console</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Manage portal accounts, review live AI usage, and resolve patient support tickets</p>
        </div>

        {/* Console tabs */}
        <div className="flex items-center gap-2 font-sans text-xs bg-slate-100 dark:bg-slate-900 p-1 rounded-xl self-start">
          <button
            onClick={() => setActiveTab('tickets')}
            className={`px-4 py-2 rounded-lg font-bold transition-all ${
              activeTab === 'tickets' 
                ? 'bg-white dark:bg-slate-800 text-brand-purple shadow-sm'
                : 'text-slate-550 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            Resolution Center ({tickets.length})
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-lg font-bold transition-all ${
              activeTab === 'users' 
                ? 'bg-white dark:bg-slate-800 text-brand-purple shadow-sm'
                : 'text-slate-550 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            User Profiles ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('operations')}
            className={`px-4 py-2 rounded-lg font-bold transition-all ${
              activeTab === 'operations' 
                ? 'bg-white dark:bg-slate-800 text-brand-purple shadow-sm'
                : 'text-slate-550 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
            }`}
          >
            System Broadcasts & Logs
          </button>
        </div>
      </div>

      {/* Global Error Banner */}
      {error && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-sans">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 2. Numerical metrics row */}
      {!loading && analytics && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <StatCard
            title="Total Tickets"
            value={analytics.summary.tickets.total}
            icon={Ticket}
            color="blue"
          />
          <StatCard
            title="Active Files"
            value={analytics.summary.tickets.open + analytics.summary.tickets.inProgress}
            icon={Layers}
            color="indigo"
          />
          <StatCard
            title="Active Accounts"
            value={analytics.summary.users.total}
            icon={Users}
            color="purple"
          />
          <StatCard
            title="Avg AI Latency"
            value={`${analytics.summary.chats.averageResponseTimeMs}ms`}
            icon={Clock}
            color="emerald"
          />
        </div>
      )}

      {/* 3. Recharts Graphics Dashboard */}
      {!loading && analytics && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Curved Area trends chart */}
          <GlassCard hoverEffect={false} className="lg:col-span-8 flex flex-col gap-4">
            <h2 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-sans flex items-center gap-1.5">
              <Activity className="w-4.5 h-4.5 text-brand-purple" />
              <span>Patient Engagement & Tickets Trends</span>
            </h2>
            <div className="h-64 font-sans text-xs">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analytics.charts.weeklyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="chatsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7C3AED" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#7C3AED" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="ticketsGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563EB" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.2} />
                  <XAxis dataKey="day" stroke="#94a3b8" />
                  <YAxis stroke="#94a3b8" />
                  <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }} />
                  <Legend />
                  <Area type="monotone" name="AI Conversations" dataKey="activeChats" stroke="#7C3AED" strokeWidth={2} fillOpacity={1} fill="url(#chatsGrad)" />
                  <Area type="monotone" name="Resolved Tickets" dataKey="resolvedTickets" stroke="#10B981" strokeWidth={2} fillOpacity={0} />
                  <Area type="monotone" name="Active Tickets" dataKey="openTickets" stroke="#2563EB" strokeWidth={2} fillOpacity={1} fill="url(#ticketsGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>

          {/* Pie Distribution graph */}
          <GlassCard hoverEffect={false} className="lg:col-span-4 flex flex-col gap-4 items-center justify-between text-center">
            <h2 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-widest font-sans self-start flex items-center gap-1.5">
              <Layers className="w-4.5 h-4.5 text-brand-purple" />
              <span>Inquiries Categories Distribution</span>
            </h2>
            <div className="w-full h-48 font-sans text-[10px] flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.charts.ticketCategories}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {analytics.charts.ticketCategories.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1e293b', border: 'none', borderRadius: '12px', color: '#fff' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            
            {/* Category distribution legend */}
            <div className="flex flex-wrap items-center justify-center gap-3 font-sans text-[10px] text-slate-500">
              {analytics.charts.ticketCategories.map((cat, index) => (
                <span key={cat.name} className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                  <span>{cat.name} ({cat.value})</span>
                </span>
              ))}
            </div>
          </GlassCard>
        </div>
      )}

      {/* 4. Active console panels layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Users list, Tickets list, or Broadcast Manager */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {activeTab === 'operations' ? (
            /* BROADCAST MANAGER PANEL */
            <GlassCard hoverEffect={false}>
              <h2 className="text-base font-bold text-slate-800 dark:text-white border-b border-slate-200/50 dark:border-slate-800 pb-3 mb-4 font-sans flex items-center gap-2">
                <span>📢</span>
                <span>Global System Broadcast Manager</span>
              </h2>

              <form onSubmit={handlePublishBroadcast} className="flex flex-col gap-4 font-sans text-xs">
                
                {/* Message input */}
                <div className="flex flex-col gap-1.5 text-left">
                  <label className="font-semibold text-slate-700 dark:text-slate-350">Broadcast Alert Message</label>
                  <textarea
                    rows={3}
                    value={broadcastMessage}
                    onChange={e => setBroadcastMessage(e.target.value)}
                    required
                    placeholder="Enter announcement details (e.g. West Wing elevators undergoing emergency inspection from 2 PM to 4 PM today)..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-purple focus:border-brand-purple transition-all text-xs"
                  ></textarea>
                </div>

                {/* Level and Status Active Toggle */}
                <div className="grid grid-cols-2 gap-4 text-left">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-semibold text-slate-700 dark:text-slate-350">Alert Severity Level</label>
                    <select
                      value={broadcastLevel}
                      onChange={e => setBroadcastLevel(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-850 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-brand-purple focus:border-brand-purple transition-all text-xs font-semibold"
                    >
                      <option value="info">Info (Blue Capsule)</option>
                      <option value="warning">Warning (Amber Capsule)</option>
                      <option value="critical">Critical (Red Capsule)</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="font-semibold text-slate-700 dark:text-slate-350">Active Broadcast Bulletin</label>
                    <div className="flex items-center h-10">
                      <button
                        type="button"
                        onClick={() => setBroadcastActive(!broadcastActive)}
                        className={`w-12 h-6 flex items-center rounded-full p-1 cursor-pointer transition-all duration-300 ${
                          broadcastActive ? 'bg-brand-purple justify-end' : 'bg-slate-300 dark:bg-slate-800 justify-start'
                        }`}
                      >
                        <span className="w-4 h-4 rounded-full bg-white shadow-md"></span>
                      </button>
                      <span className="ml-2 font-bold text-slate-750 dark:text-slate-300">
                        {broadcastActive ? 'Active (Displaying)' : 'Disabled (Hidden)'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Prefilled Templates Row */}
                <div className="flex flex-col gap-2 border-t border-slate-200/30 dark:border-slate-800/50 pt-3 text-left">
                  <span className="font-semibold text-slate-400 text-[10px] uppercase tracking-wider">Quick Preset Bulletins</span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setBroadcastMessage('West Wing elevators are undergoing scheduled inspection today between 2:00 PM and 4:00 PM. Please utilize East Wing elevators.');
                        setBroadcastLevel('warning');
                        setBroadcastActive(true);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100/70 dark:bg-slate-900/75 border border-slate-200/50 dark:border-slate-800 text-[10px] text-slate-650 dark:text-slate-300 font-semibold hover:border-brand-purple/40 hover:bg-brand-purple/5 transition-all text-left"
                    >
                      Elevator Maintenance (Warning)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setBroadcastMessage('Emergency warning: Extreme atmospheric event in region. Hospital standard emergency operating procedures are active.');
                        setBroadcastLevel('critical');
                        setBroadcastActive(true);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100/70 dark:bg-slate-900/75 border border-slate-200/50 dark:border-slate-800 text-[10px] text-slate-655 dark:text-slate-300 font-semibold hover:border-brand-purple/40 hover:bg-brand-purple/5 transition-all text-left"
                    >
                      Emergency Protocol (Critical)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setBroadcastMessage('The annual hospital health wellness program has launched! Walk-in clinics are open at Outpatient Room 102.');
                        setBroadcastLevel('info');
                        setBroadcastActive(true);
                      }}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100/70 dark:bg-slate-900/75 border border-slate-200/50 dark:border-slate-800 text-[10px] text-slate-655 dark:text-slate-300 font-semibold hover:border-brand-purple/40 hover:bg-brand-purple/5 transition-all text-left"
                    >
                      Wellness Bulletin (Info)
                    </button>
                  </div>
                </div>

                {/* Publish Button */}
                <button
                  type="submit"
                  className="w-full py-2.5 mt-2 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-indigo to-brand-purple hover:opacity-95 transition-all shadow-md flex items-center justify-center gap-2 active:scale-95"
                >
                  <span>📢</span>
                  <span>Save Broadcast Bulletin & Sync</span>
                </button>

              </form>
            </GlassCard>
          ) : activeTab === 'users' ? (
            /* USER MANAGEMENT PANEL */
            <GlassCard hoverEffect={false}>
              <h2 className="text-base font-bold text-slate-800 dark:text-white border-b border-slate-200/50 dark:border-slate-800 pb-3 mb-4 font-sans">
                Patient & Admin Profiles
              </h2>
              {loading ? (
                <div className="w-full h-24 rounded-xl animate-shimmer"></div>
              ) : (
                <div className="flex flex-col gap-3 font-sans text-xs">
                  {users.map(u => (
                    <div
                      key={u._id}
                      className="p-3.5 rounded-xl border border-slate-200/50 dark:border-slate-800 bg-white/40 dark:bg-slate-900/10 flex items-center justify-between"
                    >
                      <div className="min-w-0 pr-4">
                        <p className="font-bold text-slate-850 dark:text-white flex items-center gap-1.5">
                          <span>{u.name}</span>
                          <span className={`px-1.5 py-0.2 rounded text-[8px] font-bold tracking-wider uppercase ${
                            u.role === 'admin' ? 'bg-purple-500/10 text-purple-600' : 'bg-slate-500/10 text-slate-655'
                          }`}>{u.role}</span>
                        </p>
                        <p className="text-[10px] text-slate-400 mt-1 truncate">{u.email}</p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleToggleUserRole(u._id, u.role)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-brand-purple/30 hover:bg-brand-purple/5 text-brand-purple transition-all font-semibold"
                          title="Toggle Role Admin/User"
                        >
                          Shift Role
                        </button>
                        <button
                          onClick={() => handleDeleteUser(u._id)}
                          className="p-2 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 border border-transparent hover:border-red-500/20 transition-all"
                          title="Purge Profile"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </GlassCard>
          ) : (
            /* TICKETS RESOLUTION PANEL */
            <GlassCard hoverEffect={false}>
              <h2 className="text-base font-bold text-slate-800 dark:text-white border-b border-slate-200/50 dark:border-slate-800 pb-3 mb-4 font-sans">
                Review System Tickets
              </h2>
              {loading ? (
                <div className="w-full h-24 rounded-xl animate-shimmer"></div>
              ) : (
                <div className="flex flex-col gap-3 font-sans text-xs">
                  {tickets.map(t => {
                    const isSelected = selectedTicket?._id === t._id;
                    return (
                      <div
                        key={t._id}
                        onClick={() => handleSelectTicket(t)}
                        className={`p-3.5 rounded-xl border transition-all duration-300 flex items-center justify-between cursor-pointer hover:scale-[1.01] ${
                          isSelected
                            ? 'border-brand-purple bg-brand-purple/5 shadow-sm shadow-brand-purple/5'
                            : 'border-slate-200/50 dark:border-slate-800 bg-white/40 dark:bg-slate-900/10 hover:bg-slate-100/50 dark:hover:bg-slate-800/40'
                        }`}
                      >
                        <div className="min-w-0 pr-4">
                          <p className={`font-bold truncate ${isSelected ? 'text-brand-purple' : 'text-slate-800 dark:text-white'}`}>
                            {t.title}
                          </p>
                          <div className="flex items-center gap-3 mt-1.5 text-[10px] text-slate-400">
                            <span className="font-semibold text-slate-655 dark:text-slate-350">{t.userId?.name || 'Unknown Patient'}</span>
                            <span>•</span>
                            <span className="capitalize">{t.category}</span>
                            <span>•</span>
                            <span className={`font-bold uppercase ${
                              t.priority === 'Urgent' ? 'text-red-500' :
                              t.priority === 'High' ? 'text-amber-500' : 'text-slate-500'
                            }`}>{t.priority}</span>
                          </div>
                        </div>

                        <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          t.status === 'Open' ? 'bg-blue-500/10 text-blue-650' :
                          t.status === 'In-Progress' ? 'bg-amber-500/10 text-amber-650' :
                          t.status === 'Resolved' ? 'bg-emerald-500/10 text-emerald-650' :
                          'bg-slate-500/10 text-slate-550'
                        }`}>
                          {t.status}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </GlassCard>
          )}

        </div>

        {/* Right Side: Administrative Resolution Editor or Terminal Logs */}
        <div className="lg:col-span-5">
          {activeTab === 'operations' ? (
            /* Terminal Operations Logs Console */
            <GlassCard hoverEffect={false} className="border border-white/40 dark:border-slate-800">
              <div className="flex flex-col gap-3 font-mono text-[10px]">
                
                {/* Simulated Log Header */}
                <div className="flex justify-between items-center border-b border-slate-200/50 dark:border-slate-800 pb-2.5">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                    <span className="font-bold text-slate-500 dark:text-slate-400 ml-2 font-mono uppercase tracking-wider">system_operations_audit.log</span>
                  </div>
                  <button
                    onClick={() => {
                      if (window.confirm('Clear all local audit logs console history?')) {
                        localStorage.removeItem('smart_hospital_audit_logs');
                        setAuditLogs([]);
                      }
                    }}
                    className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 text-[9px] hover:text-red-500 transition-colors font-sans font-semibold"
                  >
                    Clear Console
                  </button>
                </div>

                {/* Operations logs viewer */}
                <div className="h-[350px] overflow-y-auto pr-1 flex flex-col gap-2 font-sans select-text scrollbar-thin text-left">
                  {auditLogs.length > 0 ? (
                    auditLogs.map(log => (
                      <div key={log.id} className="p-2.5 rounded bg-slate-50/50 dark:bg-slate-950/40 border border-slate-200/10 flex flex-col gap-0.5 leading-normal">
                        <div className="flex justify-between items-center text-[8px] text-slate-400 font-mono">
                          <span>[{log.timestamp}] {log.id}</span>
                          <span className={`px-1.5 py-0.2 rounded font-bold tracking-wider text-[7px] uppercase ${
                            log.severity === 'Critical' ? 'bg-red-500/15 text-red-500' :
                            log.severity === 'Warning' ? 'bg-amber-500/15 text-amber-500' :
                            'bg-blue-500/15 text-blue-500'
                          }`}>{log.severity}</span>
                        </div>
                        <p className="text-[10px] text-slate-800 dark:text-slate-355 mt-1 font-semibold">{log.action}</p>
                        <span className="text-[8px] text-slate-455 dark:text-slate-500 font-mono mt-0.5">Operator: {log.actor}</span>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center text-slate-455 dark:text-slate-500 py-12 font-sans">
                      📟
                      <p className="text-[10px] mt-1 font-light">No console operations recorded yet.</p>
                    </div>
                  )}
                </div>

              </div>
            </GlassCard>
          ) : selectedTicket ? (
            <GlassCard hoverEffect={false} className="border border-white/40 dark:border-slate-800">
              <div className="flex flex-col gap-4 font-sans text-xs sm:text-sm">
                
                {/* Header */}
                <div>
                  <span className="text-[10px] text-brand-purple dark:text-brand-accent font-bold uppercase tracking-wider font-sans">
                    Ticket ID: {selectedTicket._id.substring(selectedTicket._id.length - 8).toUpperCase()}
                  </span>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mt-1 leading-snug">
                    {selectedTicket.title}
                  </h3>
                  <p className="text-[10px] text-slate-400 mt-1">Submitted by {selectedTicket.userId?.name || 'Unknown Patient'} ({selectedTicket.userId?.email || 'N/A'})</p>
                </div>

                {/* Description details */}
                <div className="text-xs">
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Patient details logs</span>
                  <p className="p-3.5 rounded-xl border border-slate-200/40 dark:border-slate-800 bg-white/40 dark:bg-slate-900/10 text-slate-655 dark:text-slate-350 leading-relaxed font-light mt-1">
                    {selectedTicket.description}
                  </p>
                </div>

                {/* Form editor */}
                <form onSubmit={handleUpdateTicket} className="flex flex-col gap-4 font-sans text-xs border-t border-slate-200/50 dark:border-slate-800 pt-4">
                  
                  {/* Status & Priority select */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1.5">
                      <label className="font-semibold text-slate-700 dark:text-slate-300">Update Status</label>
                      <select
                        value={selectedTicket.status}
                        onChange={e => setSelectedTicket({...selectedTicket, status: e.target.value})}
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/45 dark:bg-slate-900/40 text-slate-850 dark:text-white outline-none focus:border-brand-indigo font-bold capitalize"
                      >
                        <option value="Open">Open</option>
                        <option value="In-Progress">In-Progress</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="font-semibold text-slate-700 dark:text-slate-300">Set Priority</label>
                      <select
                        value={selectedTicket.priority}
                        onChange={e => setSelectedTicket({...selectedTicket, priority: e.target.value})}
                        className="w-full px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/45 dark:bg-slate-900/40 text-slate-855 dark:text-white outline-none focus:border-brand-indigo"
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Urgent">Urgent</option>
                      </select>
                    </div>
                  </div>

                  {/* Resolution Textarea */}
                  <div className="flex flex-col gap-1.5">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">Resolution & staff reply</label>
                    <textarea
                      rows={4}
                      value={resolutionText}
                      onChange={e => setResolutionText(e.target.value)}
                      placeholder="Write resolution logs, special arrangements, or follow-up instructions..."
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-slate-800 dark:text-white placeholder:text-slate-400 outline-none focus:border-brand-indigo resize-none"
                    ></textarea>
                  </div>

                  {/* Save button */}
                  <button
                    type="submit"
                    disabled={updatingTicket}
                    className="w-full py-2.5 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-indigo to-brand-purple hover:opacity-95 transition-all shadow-md flex items-center justify-center gap-2 active:scale-95"
                  >
                    {updatingTicket ? (
                      <span className="w-5 h-5 rounded-full border-2 border-white/20 border-t-white animate-spin"></span>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        <span>Log Resolution & Update</span>
                      </>
                    )}
                  </button>
                </form>

              </div>
            </GlassCard>
          ) : (
            <div className="hidden lg:flex flex-col items-center justify-center p-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl h-64 text-center select-none text-slate-400">
              🎫
              <p className="text-xs font-sans mt-2 font-light">Select a support ticket from the list to display operational coordinates, change priorities, and submit resolutions.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
