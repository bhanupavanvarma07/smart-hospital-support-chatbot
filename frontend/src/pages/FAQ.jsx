import React, { useState, useEffect } from 'react';
import api from '../services/api';
import GlassCard from '../components/GlassCard';
import BorderGlow from '../components/BorderGlow/BorderGlow';
import GooeyNav from '../components/GooeyNav/GooeyNav';
import { HelpCircle, Search, ChevronDown, ChevronUp, AlertCircle, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function FAQ() {
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter & Search states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  
  // Track expanded cards
  const [expandedId, setExpandedId] = useState(null);

  const categories = ['All', 'General', 'Appointments', 'Billing', 'Emergency', 'Pharmacy'];
  const gooeyNavItems = categories.map(cat => ({
    label: cat,
    onClick: () => setSelectedCategory(cat)
  }));

  const fetchFAQs = async () => {
    setLoading(true);
    setError(null);
    try {
      const categoryParam = selectedCategory !== 'All' ? selectedCategory : '';
      const res = await api.get(`/faqs?category=${categoryParam}&search=${searchQuery}`);
      if (res.data.success) {
        setFaqs(res.data.data);
      }
    } catch (err) {
      console.error('FAQs fetch error:', err.message);
      setError('Could not retrieve FAQs. Check server connection.');
    } finally {
      setLoading(false);
    }
  };

  // Trigger queries on state updates
  useEffect(() => {
    fetchFAQs();
  }, [selectedCategory]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchFAQs();
  };

  const toggleExpand = (id) => {
    setExpandedId(prev => (prev === id ? null : id));
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* 1. Header welcome */}
      <div className="border-b border-slate-200/50 dark:border-slate-800/80 pb-4">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white font-sans flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-brand-purple" />
          <span>FAQ Knowledge Database</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Explore departmental policies, patient guidelines, and general directives</p>
      </div>

      {/* Global Error Banner */}
      {error && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs font-sans">
          <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
          <button onClick={fetchFAQs} className="ml-auto underline flex items-center gap-1">
            <RefreshCw className="w-3 h-3" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* 2. Search & Category Filters section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 font-sans text-xs">
        
        {/* Search input Form */}
        <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search keywords (e.g. ward, schedule, invoice)..."
            className="w-full pl-10 pr-20 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/40 dark:bg-slate-900/40 text-slate-800 dark:text-white placeholder:text-slate-400 outline-none focus:border-brand-indigo transition-colors"
          />
          <button
            type="submit"
            className="absolute right-2 top-1.5 px-3 py-1 rounded-lg text-white bg-brand-blue hover:opacity-95 text-[10px] font-bold"
          >
            Search
          </button>
        </form>

        {/* Category Filter Pills using GooeyNav */}
        <div className="flex items-center overflow-visible py-1">
          <GooeyNav
            items={gooeyNavItems}
            initialActiveIndex={categories.indexOf(selectedCategory)}
          />
        </div>

      </div>

      {/* 3. Expanded FAQs List */}
      <div className="flex flex-col gap-3 font-sans text-xs sm:text-sm">
        {loading ? (
          <div className="flex flex-col gap-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="w-full h-14 rounded-xl animate-shimmer"></div>
            ))}
          </div>
        ) : faqs.length === 0 ? (
          <div className="text-center py-16 flex flex-col items-center justify-center gap-2">
            <HelpCircle className="w-10 h-10 text-slate-400" />
            <p className="text-xs text-slate-500 dark:text-slate-400 font-sans font-light">No FAQs match your search parameters. Try another query.</p>
          </div>
        ) : (
          faqs.map(faq => {
            const isExpanded = expandedId === faq._id;
            return (
              <BorderGlow
                key={faq._id}
                borderRadius={16}
                className="overflow-hidden transition-all duration-300"
                innerClassName="w-full flex flex-col"
              >
                {/* Question title bar */}
                <button
                  onClick={() => toggleExpand(faq._id)}
                  type="button"
                  className="w-full p-4 flex items-center justify-between text-left text-slate-800 dark:text-white font-bold hover:bg-slate-100/30 dark:hover:bg-slate-800/10 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="px-1.5 py-0.5 rounded bg-brand-indigo/10 text-brand-purple dark:text-brand-accent text-[9px] font-bold uppercase select-none">
                      {faq.category}
                    </span>
                    <span>{faq.question}</span>
                  </div>
                  {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </button>

                {/* Expandable Answer content using framer-motion */}
                <AnimatePresence initial={false}>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: 'auto' }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.25, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="p-4 border-t border-slate-200/50 dark:border-slate-800 text-xs text-slate-550 dark:text-slate-400 font-light leading-relaxed bg-white/10 dark:bg-slate-950/10">
                        {faq.answer}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

              </BorderGlow>
            );
          })
        )}
      </div>

    </div>
  );
}
