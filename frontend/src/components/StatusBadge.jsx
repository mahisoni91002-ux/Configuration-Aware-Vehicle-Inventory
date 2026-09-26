import React from 'react';
import { CheckCircle2, Clock, Check, Truck, AlertTriangle } from 'lucide-react';

export const StatusBadge = ({ status, size = 'sm' }) => {
  const normStatus = (status || '').toUpperCase();

  const configs = {
    IN_STOCK: {
      label: 'In Stock',
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      icon: CheckCircle2,
      dot: 'bg-emerald-500',
    },
    RESERVED: {
      label: 'Reserved',
      bg: 'bg-amber-50 text-amber-700 border-amber-200',
      icon: Clock,
      dot: 'bg-amber-500',
    },
    SOLD: {
      label: 'Sold',
      bg: 'bg-slate-100 text-slate-600 border-slate-200',
      icon: Check,
      dot: 'bg-slate-400',
    },
    IN_TRANSIT: {
      label: 'In Transit',
      bg: 'bg-blue-50 text-blue-700 border-blue-200',
      icon: Truck,
      dot: 'bg-blue-500',
    },
    VALID: {
      label: 'Configuration Valid',
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-300 font-semibold',
      icon: CheckCircle2,
      dot: 'bg-emerald-500',
    },
    INVALID: {
      label: 'Configuration Invalid',
      bg: 'bg-rose-50 text-rose-700 border-rose-300 font-semibold',
      icon: AlertTriangle,
      dot: 'bg-rose-500',
    },
  };

  const item = configs[normStatus] || {
    label: normStatus || 'Unknown',
    bg: 'bg-slate-100 text-slate-700 border-slate-200',
    icon: Clock,
    dot: 'bg-slate-400',
  };

  const Icon = item.icon;
  const padding = size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';

  return (
    <span
      className={`inline-flex items-center space-x-1.5 rounded-full border ${item.bg} ${padding} font-medium transition-all`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`}></span>
      <span>{item.label}</span>
    </span>
  );
};

export default StatusBadge;
