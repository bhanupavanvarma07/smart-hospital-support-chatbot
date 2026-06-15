import React from 'react';
import { motion } from 'framer-motion';

export default function GlassCard({ children, className = '', hoverEffect = true, onClick = null }) {
  const CardContent = (
    <div
      onClick={onClick}
      className={`glass-card p-6 rounded-2xl transition-all duration-300 ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {children}
    </div>
  );

  // If hover effect is desired, wrap in motion.div for dynamic entry and hover scaling
  if (hoverEffect) {
    return (
      <motion.div
        whileHover={{ y: -4, scale: 1.01, boxShadow: '0 12px 40px 0 rgba(31, 38, 135, 0.08)' }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        {CardContent}
      </motion.div>
    );
  }

  return CardContent;
}
