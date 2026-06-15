import React from 'react';
import BorderGlow from './BorderGlow/BorderGlow';

export default function StatCard({ title, value, icon: Icon, trend, trendType = 'up', color = 'blue' }) {
  // Map color names to dynamic tailwind styles
  const colorMaps = {
    blue: {
      bg: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
      border: 'border-blue-500/20'
    },
    purple: {
      bg: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
      border: 'border-purple-500/20'
    },
    indigo: {
      bg: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
      border: 'border-indigo-500/20'
    },
    emerald: {
      bg: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
      border: 'border-emerald-500/20'
    },
    rose: {
      bg: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
      border: 'border-rose-500/20'
    }
  };

  const selectedColor = colorMaps[color] || colorMaps.blue;

  return (
    <BorderGlow
      borderRadius={16}
      className="relative overflow-hidden"
      innerClassName="p-6 flex items-center gap-4 w-full h-full"
    >
      {/* Icon Backdrop */}
      <div className={`p-3 rounded-2xl ${selectedColor.bg} border ${selectedColor.border} flex-shrink-0`}>
        <Icon className="w-6 h-6" />
      </div>

      {/* Numerical Data */}
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider truncate">
          {title}
        </p>
        <p className="text-2xl font-bold font-sans text-slate-900 dark:text-white mt-0.5">
          {value}
        </p>
      </div>

      {/* Trend Percentage badge */}
      {trend && (
        <span
          className={`absolute top-4 right-4 text-xs font-semibold px-2 py-0.5 rounded-full ${
            trendType === 'up'
              ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
              : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
          }`}
        >
          {trend}
        </span>
      )}
    </BorderGlow>
  );
}
