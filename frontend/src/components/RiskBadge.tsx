import React from 'react';
import { ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';

interface RiskBadgeProps {
  score: number; // 0 to 1
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({
  score,
  size = 'md',
  showLabel = true,
  className = '',
}) => {
  // Normalize score between 0 and 1
  const normalized = Math.max(0, Math.min(1, score));
  const percentage = Math.round(normalized * 100);

  let colorClasses = '';
  let dotColor = '';
  let label = 'Low Risk';
  let Icon = ShieldCheck;

  if (normalized >= 0.8) {
    colorClasses = 'bg-red-950/70 text-red-400 border-red-500/40 shadow-[0_0_12px_rgba(239,68,68,0.25)]';
    dotColor = 'bg-red-400 animate-ping';
    label = 'Critical Risk';
    Icon = ShieldAlert;
  } else if (normalized >= 0.6) {
    colorClasses = 'bg-orange-950/70 text-orange-400 border-orange-500/40 shadow-[0_0_12px_rgba(249,115,22,0.2)]';
    dotColor = 'bg-orange-400';
    label = 'High Risk';
    Icon = ShieldAlert;
  } else if (normalized >= 0.3) {
    colorClasses = 'bg-yellow-950/70 text-yellow-400 border-yellow-500/40 shadow-[0_0_12px_rgba(245,158,11,0.2)]';
    dotColor = 'bg-yellow-400';
    label = 'Medium Risk';
    Icon = AlertTriangle;
  } else {
    colorClasses = 'bg-emerald-950/70 text-emerald-400 border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.2)]';
    dotColor = 'bg-emerald-400';
    label = 'Low Risk';
    Icon = ShieldCheck;
  }

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1.5',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-medium',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-semibold',
  }[size];

  const iconSizes = {
    sm: 12,
    md: 14,
    lg: 16,
  }[size];

  return (
    <span
      className={`inline-flex items-center rounded-full border backdrop-blur-sm transition-all duration-200 ${colorClasses} ${sizeClasses} ${className}`}
      title={`Calculated Risk Score: ${percentage}%`}
    >
      <span className="relative flex h-2 w-2">
        <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${dotColor}`} />
        <span className={`relative inline-flex rounded-full h-2 w-2 ${dotColor.replace(' animate-ping', '')}`} />
      </span>
      <Icon size={iconSizes} className="shrink-0" />
      <span className="font-mono font-bold tracking-tight">{percentage}%</span>
      {showLabel && <span className="opacity-80 font-sans">{label}</span>}
    </span>
  );
};

export default RiskBadge;
