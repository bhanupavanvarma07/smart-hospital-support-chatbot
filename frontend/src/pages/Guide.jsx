import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Compass, Search, Phone, Navigation, 
  Users, MapPin, Plus, Trash2, Edit3
} from 'lucide-react';
import GlassCard from '../components/GlassCard';
import BorderGlow from '../components/BorderGlow/BorderGlow';
import GooeyNav from '../components/GooeyNav/GooeyNav';
import { useAuth } from '../contexts/AuthContext';

// Simulated hospital directory data
const CLINICS = [
  {
    id: 1,
    name: 'Cardiology Clinic',
    category: 'outpatient',
    floor: 'Floor 2, East Wing',
    wait: '15 mins',
    waitLevel: 'low',
    occupancy: 35,
    phone: 'Ext: 2410',
    directions: 'Take East elevators to the 2nd Floor, turn right, and walk past the reception desk.'
  },
  {
    id: 2,
    name: 'Pediatrics Department',
    category: 'inpatient',
    floor: 'Floor 1, West Wing',
    wait: '45 mins',
    waitLevel: 'medium',
    occupancy: 68,
    phone: 'Ext: 1150',
    directions: 'Located on the Ground Floor next to the main lobby entrance on the West corridor.'
  },
  {
    id: 3,
    name: 'Emergency Trauma Center',
    category: 'emergency',
    floor: 'Ground Floor, North Gate',
    wait: '5 mins',
    waitLevel: 'low',
    occupancy: 82,
    phone: 'Ext: 9111',
    directions: 'Dedicated North driveway access. Direct entrance from the emergency ambulance bay.'
  },
  {
    id: 4,
    name: 'General Radiology & MRI',
    category: 'diagnostics',
    floor: 'Basement Level 1',
    wait: '60 mins',
    waitLevel: 'high',
    occupancy: 90,
    phone: 'Ext: 0840',
    directions: 'Take the central service elevator down to Basement B1, follow signs to Imaging Services.'
  },
  {
    id: 5,
    name: 'Neurology Department',
    category: 'outpatient',
    floor: 'Floor 3, East Wing',
    wait: '20 mins',
    waitLevel: 'low',
    occupancy: 42,
    phone: 'Ext: 3120',
    directions: 'Take East elevators to the 3rd Floor, turn left, Neurology is at Suite 305.'
  },
  {
    id: 6,
    name: 'Orthopedics & Physiotherapy',
    category: 'outpatient',
    floor: 'Floor 2, West Wing',
    wait: '35 mins',
    waitLevel: 'medium',
    occupancy: 55,
    phone: 'Ext: 2880',
    directions: 'Take West elevators to the 2nd Floor, Suite 210 is immediately adjacent to the exit.'
  }
];

export default function Guide() {
  const { user } = useAuth();

  // Directory States backed by localStorage
  const [clinics, setClinics] = useState(() => {
    const saved = localStorage.getItem('smart_hospital_clinics');
    return saved ? JSON.parse(saved) : CLINICS;
  });
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [selectedClinic, setSelectedClinic] = useState(null);

  const guideCategories = ['all', 'outpatient', 'inpatient', 'emergency', 'diagnostics'];
  const gooeyNavItems = guideCategories.map(cat => ({
    label: cat,
    onClick: () => setCategory(cat)
  }));

  // Admin Modal States
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [editingClinic, setEditingClinic] = useState(null); // null means creating a new one, object means editing
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState('outpatient');
  const [formFloor, setFormFloor] = useState('');
  const [formWait, setFormWait] = useState('15 mins');
  const [formWaitLevel, setFormWaitLevel] = useState('low');
  const [formOccupancy, setFormOccupancy] = useState(30);
  const [formPhone, setFormPhone] = useState('Ext: ');
  const [formDirections, setFormDirections] = useState('');

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('smart_hospital_clinics', JSON.stringify(clinics));
  }, [clinics]);

  const isPrimaryAdmin = user?.role === 'admin' && user?.email === 'admin@smarthospital.com';

  const handleOpenCreateModal = () => {
    setEditingClinic(null);
    setFormName('');
    setFormCategory('outpatient');
    setFormFloor('');
    setFormWait('15 mins');
    setFormWaitLevel('low');
    setFormOccupancy(30);
    setFormPhone('Ext: ');
    setFormDirections('');
    setIsAdminModalOpen(true);
  };

  const handleOpenEditModal = (clinic) => {
    setEditingClinic(clinic);
    setFormName(clinic.name);
    setFormCategory(clinic.category);
    setFormFloor(clinic.floor);
    setFormWait(clinic.wait);
    setFormWaitLevel(clinic.waitLevel);
    setFormOccupancy(clinic.occupancy);
    setFormPhone(clinic.phone);
    setFormDirections(clinic.directions);
    setIsAdminModalOpen(true);
  };

  const handleSaveClinic = (e) => {
    e.preventDefault();
    if (!formName || !formFloor || !formDirections) return;

    if (editingClinic) {
      // Editing
      setClinics(prev => prev.map(c => c.id === editingClinic.id ? {
        ...c,
        name: formName,
        category: formCategory,
        floor: formFloor,
        wait: formWait,
        waitLevel: formWaitLevel,
        occupancy: parseInt(formOccupancy, 10) || 0,
        phone: formPhone,
        directions: formDirections
      } : c));
      
      // Update selected clinic if it was the one being edited
      if (selectedClinic && selectedClinic.id === editingClinic.id) {
        setSelectedClinic({
          id: editingClinic.id,
          name: formName,
          category: formCategory,
          floor: formFloor,
          wait: formWait,
          waitLevel: formWaitLevel,
          occupancy: parseInt(formOccupancy, 10) || 0,
          phone: formPhone,
          directions: formDirections
        });
      }
    } else {
      // Creating new
      const newClinic = {
        id: clinics.length > 0 ? Math.max(...clinics.map(c => c.id)) + 1 : 1,
        name: formName,
        category: formCategory,
        floor: formFloor,
        wait: formWait,
        waitLevel: formWaitLevel,
        occupancy: parseInt(formOccupancy, 10) || 0,
        phone: formPhone,
        directions: formDirections
      };
      setClinics(prev => [...prev, newClinic]);
    }

    setIsAdminModalOpen(false);
  };

  const handleDeleteClinic = (id, e) => {
    e.stopPropagation(); // prevent opening selected clinic drawer
    if (window.confirm('Are you sure you want to remove this hospital resource clinic from the database?')) {
      setClinics(prev => prev.filter(c => c.id !== id));
      if (selectedClinic && selectedClinic.id === id) {
        setSelectedClinic(null);
      }
    }
  };



  // Filtered Clinics
  const filteredClinics = clinics.filter(clinic => {
    const matchesSearch = clinic.name.toLowerCase().includes(search.toLowerCase()) ||
                          clinic.floor.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'all' || clinic.category === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="flex flex-col gap-8 pb-10">
      
      {/* Page Header */}
      <div className="border-b border-slate-200/50 dark:border-slate-800/80 pb-4">
        <h1 className="text-xl font-bold text-slate-900 dark:text-white font-sans flex items-center gap-2">
          <Compass className="w-5 h-5 text-brand-purple" />
          <span>Smart Hospital Resource Guide</span>
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Navigate floor guidelines, review live ward occupancies, and view patient walking directions.
        </p>
      </div>

      {/* Dynamic Administrative Banners */}
      {isPrimaryAdmin && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-400 text-xs flex items-center justify-between gap-4 font-sans shadow-sm"
        >
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 rounded-lg bg-emerald-500/20 dark:bg-emerald-500/10 flex items-center justify-center">
              <Plus className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </span>
            <div>
              <p className="font-bold text-emerald-800 dark:text-emerald-300">Designated Admin Mode Enabled</p>
              <p className="text-[10px] text-emerald-600/80 dark:text-emerald-400/85 mt-0.5 font-light">As the primary hospital guide manager, you have full clearance to edit wait times, live occupancies, and add new departments.</p>
            </div>
          </div>
          <button 
            onClick={handleOpenCreateModal}
            className="px-4 py-2 rounded-xl bg-emerald-600 dark:bg-emerald-500 text-white font-bold text-xs hover:opacity-95 shadow-md active:scale-95 transition-all whitespace-nowrap flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Register New Clinic</span>
          </button>
        </motion.div>
      )}

      {/* Ward Directory & Location Guide */}
      <div className="flex flex-col gap-6">
        
        <GlassCard className="p-6">
          <h2 className="text-sm font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-brand-blue" />
            <span>Interactive Ward & Floor Directory</span>
          </h2>

          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row gap-3 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-450 dark:text-slate-500" />
              <input
                type="text"
                placeholder="Search clinic or floor level..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm rounded-xl border border-slate-200/60 dark:border-slate-800 bg-white/40 dark:bg-slate-950/20 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-purple focus:border-brand-purple transition-all"
              />
            </div>
            
            {/* Category Filter Pills using GooeyNav */}
            <div className="flex items-center overflow-visible py-1">
              <GooeyNav
                items={gooeyNavItems}
                initialActiveIndex={guideCategories.indexOf(category)}
              />
            </div>
          </div>

          {/* Clinic Card List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredClinics.length > 0 ? (
              filteredClinics.map(clinic => (
                <BorderGlow
                  key={clinic.id}
                  onClick={() => setSelectedClinic(clinic)}
                  borderRadius={16}
                  className="cursor-pointer transition-all duration-300 group hover:shadow-md active:scale-98"
                  innerClassName="p-4 w-full h-full flex flex-col"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xs font-bold text-slate-800 dark:text-white group-hover:text-brand-purple transition-colors">
                      {clinic.name}
                    </h3>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                      clinic.waitLevel === 'low' 
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' 
                        : clinic.waitLevel === 'medium'
                        ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                        : 'bg-red-500/10 text-red-600 dark:text-red-400'
                    }`}>
                      {clinic.wait}
                    </span>
                  </div>

                  <p className="text-[11px] text-slate-555 dark:text-slate-400 font-sans flex items-center gap-1.5 mb-3">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span>{clinic.floor}</span>
                  </p>

                  {/* Occupancy Indicator */}
                  <div className="flex items-center justify-between text-[10px] font-sans text-slate-400 mb-1">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      <span>Live Occupancy</span>
                    </span>
                    <span>{clinic.occupancy}%</span>
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-slate-200/50 dark:bg-slate-850 overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        clinic.occupancy > 80 
                          ? 'bg-red-500' 
                          : clinic.occupancy > 50 
                          ? 'bg-amber-500' 
                          : 'bg-brand-blue'
                      }`}
                      style={{ width: `${clinic.occupancy}%` }}
                    ></div>
                  </div>

                  {/* Admin Actions Row */}
                  {isPrimaryAdmin && (
                    <div className="flex items-center justify-end gap-2 mt-4 pt-3 border-t border-slate-200/30 dark:border-slate-800/50">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenEditModal(clinic);
                        }}
                        className="p-1.5 rounded-lg bg-slate-100/60 dark:bg-slate-900/60 hover:bg-brand-purple hover:text-white text-slate-500 dark:text-slate-400 transition-all flex items-center justify-center hover:scale-105 active:scale-95"
                        title="Edit Clinic Specs"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => handleDeleteClinic(clinic.id, e)}
                        className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500 text-rose-600 dark:text-rose-400 hover:text-white transition-all flex items-center justify-center hover:scale-105 active:scale-95"
                        title="Delete Clinic"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </BorderGlow>
              ))
            ) : (
              <div className="col-span-full py-8 text-center text-slate-450 dark:text-slate-500 text-xs font-sans">
                No wards or clinics matched your filter query.
              </div>
            )}
          </div>
        </GlassCard>

        {/* Clinic Details Drawer (Inside Directory) */}
        <AnimatePresence>
          {selectedClinic && (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            >
              <GlassCard className="p-6 border border-brand-purple/20 relative">
                <button 
                  onClick={() => setSelectedClinic(null)}
                  className="absolute right-4 top-4 text-xs font-semibold text-slate-400 hover:text-slate-650 dark:hover:text-white"
                >
                  Close
                </button>

                <div className="flex items-center gap-2 mb-3">
                  <span className="px-2.5 py-0.5 rounded-lg bg-brand-indigo/10 text-brand-indigo text-[10px] font-bold uppercase">
                    {selectedClinic.category}
                  </span>
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white">
                    {selectedClinic.name} Navigation Specs
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4 text-xs font-sans">
                  <div className="p-3 rounded-xl bg-slate-100/40 dark:bg-slate-900/30 border border-slate-200/20">
                    <p className="text-[10px] text-slate-400 uppercase font-semibold mb-1">Ward Location</p>
                    <p className="text-slate-800 dark:text-slate-200 font-medium flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-brand-purple" />
                      <span>{selectedClinic.floor}</span>
                    </p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-100/40 dark:bg-slate-900/30 border border-slate-200/20">
                    <p className="text-[10px] text-slate-400 uppercase font-semibold mb-1">Contact Extensions</p>
                    <p className="text-slate-800 dark:text-slate-200 font-medium flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-brand-blue" />
                      <span>{selectedClinic.phone}</span>
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-100/30 dark:bg-slate-900/20 border border-slate-200/10 text-xs">
                  <div className="flex items-center gap-1.5 text-slate-800 dark:text-slate-200 font-bold mb-2">
                    <Navigation className="w-4 h-4 text-brand-purple" />
                    <span>Patient Walking Directions</span>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 font-sans font-light leading-relaxed">
                    {selectedClinic.directions}
                  </p>
                </div>
              </GlassCard>
            </motion.div>
          )}
        </AnimatePresence>

      </div>

      {/* Administrative Edit/Create Modal */}
      <AnimatePresence>
        {isAdminModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-lg overflow-hidden rounded-3xl border border-slate-200/60 dark:border-slate-800 bg-white/90 dark:bg-slate-950/95 shadow-2xl p-6 font-sans text-xs text-slate-805 dark:text-slate-200"
            >
              <div className="flex justify-between items-center mb-4 pb-3 border-b border-slate-200/50 dark:border-slate-800/80">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-brand-purple/10 text-brand-purple flex items-center justify-center">
                    <Compass className="w-4 h-4" />
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {editingClinic ? 'Modify Clinic Configuration' : 'Register New Hospital Resource'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAdminModalOpen(false)}
                  className="p-1 text-slate-400 hover:text-slate-650 dark:hover:text-white transition-colors"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleSaveClinic} className="flex flex-col gap-4">
                
                {/* Clinic Name */}
                <div className="flex flex-col gap-1.5 text-left">
                  <label className="font-semibold text-slate-700 dark:text-slate-350">Clinic / Ward Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Oncology Special Care Clinic"
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-purple focus:border-brand-purple transition-all text-xs"
                  />
                </div>

                {/* Category & Floor */}
                <div className="grid grid-cols-2 gap-3 text-left">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-semibold text-slate-700 dark:text-slate-350">Department Type</label>
                    <select
                      value={formCategory}
                      onChange={e => setFormCategory(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-850 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-brand-purple focus:border-brand-purple transition-all text-xs"
                    >
                      <option value="outpatient" className="dark:bg-slate-900">Outpatient</option>
                      <option value="inpatient" className="dark:bg-slate-900">Inpatient</option>
                      <option value="emergency" className="dark:bg-slate-900">Emergency</option>
                      <option value="diagnostics" className="dark:bg-slate-900">Diagnostics</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-semibold text-slate-700 dark:text-slate-350">Floor & Wing Location</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Floor 3, West Wing"
                      value={formFloor}
                      onChange={e => setFormFloor(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-purple focus:border-brand-purple transition-all text-xs"
                    />
                  </div>
                </div>

                {/* Wait Time, Severity & Occupancy */}
                <div className="grid grid-cols-3 gap-3 text-left">
                  <div className="flex flex-col gap-1.5">
                    <label className="font-semibold text-slate-700 dark:text-slate-350">Wait Duration</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 25 mins"
                      value={formWait}
                      onChange={e => setFormWait(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-purple focus:border-brand-purple transition-all text-xs"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-semibold text-slate-700 dark:text-slate-350">Wait Severity</label>
                    <select
                      value={formWaitLevel}
                      onChange={e => setFormWaitLevel(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-855 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-brand-purple focus:border-brand-purple transition-all text-xs"
                    >
                      <option value="low" className="dark:bg-slate-900">Low (Green)</option>
                      <option value="medium" className="dark:bg-slate-900">Medium (Amber)</option>
                      <option value="high" className="dark:bg-slate-900">High (Red)</option>
                    </select>
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="font-semibold text-slate-700 dark:text-slate-350">Live Occupancy (%)</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      required
                      value={formOccupancy}
                      onChange={e => setFormOccupancy(Math.min(100, Math.max(0, parseInt(e.target.value, 10) || 0)))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-805 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-brand-purple focus:border-brand-purple transition-all text-xs"
                    />
                  </div>
                </div>

                {/* Phone Contact */}
                <div className="flex flex-col gap-1.5 text-left font-sans">
                  <label className="font-semibold text-slate-700 dark:text-slate-350">Contact Extension</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ext: 3410"
                    value={formPhone}
                    onChange={e => setFormPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-purple focus:border-brand-purple transition-all text-xs"
                  />
                </div>

                {/* Walking Directions */}
                <div className="flex flex-col gap-1.5 text-left font-sans">
                  <label className="font-semibold text-slate-700 dark:text-slate-350">Patient Walking Directions</label>
                  <textarea
                    rows="3"
                    required
                    placeholder="Provide detailed, step-by-step pedestrian guide coordinates..."
                    value={formDirections}
                    onChange={e => setFormDirections(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-800 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-brand-purple focus:border-brand-purple transition-all font-sans text-xs"
                  />
                </div>

                {/* Submit Action Row */}
                <div className="flex justify-end gap-3 mt-4 pt-3 border-t border-slate-200/50 dark:border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => setIsAdminModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-600 dark:text-slate-300 font-bold transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-brand-blue to-brand-purple hover:opacity-95 text-white font-bold shadow-md active:scale-95 transition-all"
                  >
                    {editingClinic ? 'Save Changes' : 'Register Clinic'}
                  </button>
                </div>

              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
