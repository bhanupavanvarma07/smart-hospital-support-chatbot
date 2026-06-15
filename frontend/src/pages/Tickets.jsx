import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';
import GlassCard from '../components/GlassCard';
import BorderGlow from '../components/BorderGlow/BorderGlow';
import { 
  Ticket, 
  Plus, 
  X, 
  CheckCircle, 
  AlertCircle,
  FileText,
  Clock,
  MessageSquare,
  ShieldCheck,
  FolderOpen
} from 'lucide-react';

export default function Tickets() {
  const { user } = useAuth();
  const location = useLocation();

  // Load selected ticket ID from query param if available (resumed from Dashboard clicks)
  const queryParams = new URLSearchParams(location.search);
  const initialSelectedId = queryParams.get('id');

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Form state
  const [showForm, setShowForm] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formCategory, setFormCategory] = useState('General');
  const [formPriority, setFormPriority] = useState('Medium');
  const [formDesc, setFormDesc] = useState('');
  const [formSuccess, setFormSuccess] = useState(null);
  const [formLoading, setFormLoading] = useState(false);

  // Selected Ticket details state
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [updatingPriority, setUpdatingPriority] = useState(false);

  const categories = ['Billing', 'Medical records', 'Appointment', 'Technical', 'General'];
  const priorities = ['Low', 'Medium', 'High', 'Urgent'];

  const fetchTickets = async () => {
    try {
      const res = await api.get('/tickets');
      if (res.data.success) {
        setTickets(res.data.data);
        
        // If an initial ticket ID was referenced, open its details pane on load
        if (initialSelectedId) {
          const match = res.data.data.find(t => t._id === initialSelectedId);
          if (match) setSelectedTicket(match);
        }
      }
    } catch (err) {
      console.error('Error fetching tickets:', err.message);
      setError('Could not load tickets. Please refresh.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, [initialSelectedId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!formTitle || !formDesc) {
      setError('Please fill in both title and description details');
      return;
    }

    setFormLoading(true);
    setFormSuccess(null);
    setError(null);

    try {
      const res = await api.post('/tickets', {
        title: formTitle,
        description: formDesc,
        category: formCategory,
        priority: formPriority
      });

      if (res.data.success) {
        setFormSuccess('Support ticket created successfully!');
        // Reset inputs
        setFormTitle('');
        setFormDesc('');
        setFormCategory('General');
        setFormPriority('Medium');
        
        // Reload list
        await fetchTickets();
        
        // Slide close after short delay
        setTimeout(() => {
          setShowForm(false);
          setFormSuccess(null);
        }, 1500);
      }
    } catch (err) {
      console.error('Create ticket error:', err.message);
      setError(err.response?.data?.message || 'Failed to submit ticket.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleUpdatePriority = async (newPriority) => {
    if (!selectedTicket) return;
    setUpdatingPriority(true);
    setError(null);

    try {
      const res = await api.put(`/tickets/${selectedTicket._id}`, {
        priority: newPriority
      });
      if (res.data.success) {
        setSelectedTicket(res.data.data);
        await fetchTickets();
      }
    } catch (err) {
      console.error('Priority update error:', err.message);
      setError(err.response?.data?.message || 'Could not update priority.');
    } finally {
      setUpdatingPriority(false);
    }
  };

  const handleDelete = async (ticketId) => {
    if (!window.confirm('Are you sure you want to delete this ticket?')) return;
    setError(null);

    try {
      const res = await api.delete(`/tickets/${ticketId}`);
      if (res.data.success) {
        setSelectedTicket(null);
        await fetchTickets();
      }
    } catch (err) {
      console.error('Delete error:', err.message);
      setError('Delete operation failed.');
    }
  };

  return (
    <div className="flex flex-col gap-6 relative">
      
      {/* 1. Main Header */}
      <div className="flex items-center justify-between border-b border-slate-200/50 dark:border-slate-800/80 pb-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white font-sans flex items-center gap-2">
            <Ticket className="w-5 h-5 text-brand-purple" />
            <span>Support Ticket System</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Submit inquiries and check coordinates with hospital coordinators</p>
        </div>

        <button
          onClick={() => {
            setShowForm(!showForm);
            setSelectedTicket(null);
          }}
          className="px-4 py-2.5 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-brand-blue to-brand-purple hover:opacity-95 transition-all flex items-center gap-1.5 active:scale-95 shadow-md shadow-brand-blue/15"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showForm ? 'Cancel Ticket' : 'File Ticket'}</span>
        </button>
      </div>

      {/* Global Error message Banner */}
      {error && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-sans">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 2. Page Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* A. Left column: Tickets List or Create Form */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {showForm ? (
            /* CREATE TICKET CARD FORM */
            <GlassCard hoverEffect={false} className="border border-brand-indigo/10 shadow-lg">
              <h2 className="text-base font-bold text-slate-800 dark:text-white border-b border-slate-200/50 dark:border-slate-800 pb-3 mb-4 font-sans">
                Submit Support Inquiry
              </h2>

              {formSuccess && (
                <div className="flex items-center gap-2 p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs font-sans mb-4">
                  <CheckCircle className="w-4.5 h-4.5" />
                  <span>{formSuccess}</span>
                </div>
              )}

              <form onSubmit={handleCreate} className="flex flex-col gap-4 font-sans text-xs sm:text-sm">
                
                {/* Title */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Brief Title Summary</label>
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={e => setFormTitle(e.target.value)}
                    placeholder="e.g. Booking dispute, missing lab reports"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-slate-800 dark:text-white placeholder:text-slate-400 outline-none focus:border-brand-indigo"
                  />
                </div>

                {/* Category & Priority Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">Inquiry Category</label>
                    <select
                      value={formCategory}
                      onChange={e => setFormCategory(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-slate-800 dark:text-white outline-none focus:border-brand-indigo capitalize"
                    >
                      {categories.map(cat => (
                        <option key={cat} value={cat} className="dark:bg-slate-950 dark:text-white">{cat}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="font-semibold text-slate-700 dark:text-slate-300">Severity Priority</label>
                    <select
                      value={formPriority}
                      onChange={e => setFormPriority(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-slate-800 dark:text-white outline-none focus:border-brand-indigo"
                    >
                      {priorities.map(prio => (
                        <option key={prio} value={prio} className="dark:bg-slate-950 dark:text-white">{prio}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Description details */}
                <div className="flex flex-col gap-1.5">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">Detailed Description</label>
                  <textarea
                    required
                    rows={4}
                    value={formDesc}
                    onChange={e => setFormDesc(e.target.value)}
                    placeholder="Provide patient IDs, dates, and names of consult specialists to expedite resolution."
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-slate-800 dark:text-white placeholder:text-slate-400 outline-none focus:border-brand-indigo resize-none"
                  ></textarea>
                </div>

                {/* Submit button */}
                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full mt-2 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-brand-blue to-brand-purple hover:opacity-95 transition-all shadow-md flex items-center justify-center gap-2"
                >
                  {formLoading ? (
                    <span className="w-5 h-5 rounded-full border-2 border-white/20 border-t-white animate-spin"></span>
                  ) : (
                    <span>Submit Inquiry Ticket</span>
                  )}
                </button>
              </form>
            </GlassCard>
          ) : (
            /* TICKETS LIST PANEL */
            <GlassCard hoverEffect={false}>
              <h2 className="text-base font-bold text-slate-800 dark:text-white border-b border-slate-200/50 dark:border-slate-800 pb-3 mb-4 font-sans">
                Active Ticket Inquiries
              </h2>

              {loading ? (
                <div className="flex flex-col gap-4">
                  {[1, 2].map(i => (
                    <div key={i} className="w-full h-16 rounded-xl animate-shimmer"></div>
                  ))}
                </div>
              ) : tickets.length === 0 ? (
                <div className="text-center py-14 flex flex-col items-center justify-center gap-2">
                  <FolderOpen className="w-10 h-10 text-slate-400" />
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-sans font-light">No support tickets found. Everything is smooth!</p>
                </div>
              ) : (
                <div className="flex flex-col gap-3 font-sans text-xs">
                  {tickets.map(ticket => {
                    const isSelected = selectedTicket?._id === ticket._id;
                    return (
                      <BorderGlow
                        key={ticket._id}
                        onClick={() => setSelectedTicket(ticket)}
                        borderRadius={12}
                        glowIntensity={isSelected ? 1.5 : 1.0}
                        glowColor={isSelected ? "260 80 55" : "220 80 50"}
                        colors={isSelected ? ['#7C3AED', '#A78BFA', '#F472B6'] : ['#2563EB', '#7C3AED', '#A78BFA']}
                        className="cursor-pointer transition-all duration-300 hover:scale-[1.01] overflow-hidden"
                        innerClassName="p-4 w-full h-full flex items-center justify-between"
                      >
                        <div className="min-w-0 pr-4">
                          <p className={`font-bold truncate ${isSelected ? 'text-brand-indigo dark:text-brand-accent' : 'text-slate-800 dark:text-white'}`}>
                            {ticket.title}
                          </p>
                          <div className="flex items-center gap-3 mt-1.5 text-[10px] text-slate-400">
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800/80 capitalize font-medium">{ticket.category}</span>
                            <span>Priority: <strong className={`font-semibold ${
                              ticket.priority === 'Urgent' ? 'text-red-500' :
                              ticket.priority === 'High' ? 'text-amber-500' :
                              ticket.priority === 'Medium' ? 'text-blue-500' : 'text-slate-500'
                            }`}>{ticket.priority}</strong></span>
                            <span>•</span>
                            <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                          </div>
                        </div>

                        <span className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] border flex-shrink-0 ${
                          ticket.status === 'Open' ? 'bg-blue-500/10 border-blue-500/20 text-blue-600' :
                          ticket.status === 'In-Progress' ? 'bg-amber-500/10 border-amber-500/20 text-amber-600' :
                          ticket.status === 'Resolved' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-600' :
                          'bg-slate-500/10 border-slate-500/20 text-slate-600'
                        }`}>
                          {ticket.status}
                        </span>
                      </BorderGlow>
                    );
                  })}
                </div>
              )}
            </GlassCard>
          )}

        </div>

        {/* B. Right Column: Selected Ticket Details Panel */}
        <div className="lg:col-span-5">
          {selectedTicket ? (
            <GlassCard hoverEffect={false} className="border border-white/40 dark:border-slate-800 relative">
              
              {/* Close Button */}
              <button
                onClick={() => setSelectedTicket(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="flex flex-col gap-5 font-sans">
                
                {/* Header title */}
                <div className="pr-8">
                  <span className="text-[10px] text-brand-purple dark:text-brand-accent font-bold uppercase tracking-wider font-sans">
                    Ticket ID: {selectedTicket._id.substring(selectedTicket._id.length - 8).toUpperCase()}
                  </span>
                  <h3 className="text-base font-bold text-slate-950 dark:text-white mt-1 leading-snug">
                    {selectedTicket.title}
                  </h3>
                </div>

                {/* Badges block */}
                <div className="grid grid-cols-2 gap-3 text-xs border-y border-slate-200/50 dark:border-slate-800 py-3.5">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] text-slate-400">Current Status</span>
                    <span className="font-semibold text-slate-800 dark:text-white capitalize">{selectedTicket.status}</span>
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[10px] text-slate-400">Department Area</span>
                    <span className="font-semibold text-slate-800 dark:text-white">{selectedTicket.category}</span>
                  </div>
                </div>

                {/* Description content */}
                <div className="text-xs">
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block mb-1">Details description</span>
                  <p className="p-3.5 rounded-xl border border-slate-200/40 dark:border-slate-800/80 bg-white/40 dark:bg-slate-900/10 text-slate-600 dark:text-slate-350 leading-relaxed font-light">
                    {selectedTicket.description}
                  </p>
                </div>

                {/* Resolution response */}
                <div className="text-xs">
                  <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider block mb-1">Hospital Staff Resolution</span>
                  {selectedTicket.resolution ? (
                    <div className="p-3.5 rounded-xl border border-emerald-500/10 bg-emerald-500/5 text-slate-700 dark:text-slate-300 leading-relaxed font-light">
                      <p className="font-bold text-emerald-600 dark:text-emerald-400 mb-1 flex items-center gap-1">
                        <CheckCircle className="w-3.5 h-3.5" />
                        <span>Resolved Details:</span>
                      </p>
                      {selectedTicket.resolution}
                    </div>
                  ) : (
                    <div className="p-3.5 rounded-xl border border-slate-200/50 dark:border-slate-800 bg-slate-100/50 dark:bg-slate-900/20 text-slate-500 italic font-sans font-light">
                      Awaiting evaluation by outpatient coordinators. Support staff will respond within 24 hours.
                    </div>
                  )}
                </div>

                {/* Change priority controls (if ticket is still active/open) */}
                {selectedTicket.status !== 'Resolved' && selectedTicket.status !== 'Closed' && (
                  <div className="text-xs border-t border-slate-200/50 dark:border-slate-800 pt-4 flex flex-col gap-2">
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Configure Priority</span>
                    <div className="flex gap-2">
                      {priorities.map(prio => (
                        <button
                          key={prio}
                          onClick={() => handleUpdatePriority(prio)}
                          disabled={updatingPriority || selectedTicket.priority === prio}
                          className={`flex-1 py-1.5 rounded-lg border font-semibold text-[10px] transition-all ${
                            selectedTicket.priority === prio
                              ? 'border-brand-purple/30 bg-brand-purple/10 text-brand-purple dark:text-brand-accent'
                              : 'border-slate-200/50 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500'
                          }`}
                        >
                          {prio}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Delete/Purge ticket */}
                <div className="border-t border-slate-200/50 dark:border-slate-800 pt-4 flex justify-end">
                  <button
                    onClick={() => handleDelete(selectedTicket._id)}
                    className="text-xs text-red-500 hover:text-red-600 font-bold transition-all px-3 py-1.5 rounded-xl hover:bg-red-500/10"
                  >
                    Discard Ticket
                  </button>
                </div>

              </div>
            </GlassCard>
          ) : (
            <div className="hidden lg:flex flex-col items-center justify-center p-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl h-64 text-center select-none text-slate-400">
              🎫
              <p className="text-xs font-sans mt-2 font-light">Select a support ticket from the list to display resolution profiles, priority adjusters, and coordinates.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
