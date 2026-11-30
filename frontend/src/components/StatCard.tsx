import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: {
    value: number;
    isUpward: boolean;
    label?: string;
  };
  accentColor?: 'cyan' | 'green' | 'yellow' | 'red' | 'purple';
  subtitle?: string;
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  trend,
  accentColor = 'red',
  subtitle,
  className = '',
}) => {
  const accentStyles = {
    cyan: {
      border: 'hover:border-red-600/60',
      iconBg: 'bg-red-950/70 text-red-400 border-red-700/60 shadow-[0_0_12px_rgba(255,30,45,0.3)]',
      glow: 'hover:shadow-[0_0_25px_rgba(255,30,45,0.25)]',
    },
    green: {
      border: 'hover:border-emerald-500/50',
      iconBg: 'bg-emerald-950/40 text-emerald-400 border-emerald-500/30',
      glow: 'hover:shadow-[0_0_20px_rgba(16,185,129,0.15)]',
    },
    yellow: {
      border: 'hover:border-amber-500/50',
      iconBg: 'bg-amber-950/40 text-amber-400 border-amber-500/30',
      glow: 'hover:shadow-[0_0_20px_rgba(245,158,11,0.15)]',
    },
    red: {
      border: 'hover:border-red-500/70',
      iconBg: 'bg-red-950/80 text-red-400 border-red-600/70 shadow-[0_0_15px_rgba(255,30,45,0.4)]',
      glow: 'hover:shadow-[0_0_25px_rgba(255,30,45,0.3)]',
    },
    purple: {
      border: 'hover:border-red-600/60',
      iconBg: 'bg-red-950/70 text-red-300 border-red-700/60 shadow-[0_0_12px_rgba(255,30,45,0.3)]',
      glow: 'hover:shadow-[0_0_20px_rgba(255,30,45,0.2)]',
    },
  }[accentColor];

  return (
    <div
      className={`glass-card relative overflow-hidden rounded-xl p-5 transition-all duration-300 border border-red-950/80 bg-[#080507] ${accentStyles.border} ${accentStyles.glow} ${className}`}
    >
      {/* Background radial gradient accent */}
      <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-red-950/20 blur-xl" />

      <div className="flex items-start justify-between">
        <div className="space-y-1">
          <p className="text-xs font-mono font-medium uppercase tracking-wider text-slate-400">{title}</p>
          <div className="flex items-baseline space-x-2">
            <h3 className="font-mono text-2xl font-bold tracking-tight text-white lg:text-3xl">
              {value}
            </h3>
          </div>
        </div>

        <div className={`rounded-xl border p-2.5 transition-colors ${accentStyles.iconBg}`}>
          <Icon size={22} />
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs">
        {trend && (
          <div
            className={`flex items-center space-x-1 font-semibold font-mono ${
              trend.isUpward
                ? accentColor === 'red'
                  ? 'text-red-400'
                  : 'text-emerald-400'
                : 'text-slate-400'
            }`}
          >
            {trend.isUpward ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            <span>
              {trend.isUpward ? '+' : '-'}
              {trend.value}%
            </span>
            {trend.label && <span className="font-normal text-slate-500 font-sans">{trend.label}</span>}
          </div>
        )}

        {subtitle && (
          <span className="truncate text-slate-500 font-mono text-[11px] ml-auto">
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
};

export default StatCard;
