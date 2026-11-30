import React from 'react';
import { AlertCircle, AlertTriangle, Info, X } from 'lucide-react';

export interface AlertBannerProps {
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  message: string;
  onDismiss?: () => void;
  title?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({
  severity,
  message,
  onDismiss,
  title,
  actionLabel,
  onAction,
  className = '',
}) => {
  const severityConfig = {
    CRITICAL: {
      border: 'border-red-600/70 bg-red-950/30 text-red-200 shadow-[0_0_25px_rgba(255,30,45,0.25)]',
      icon: AlertCircle,
      iconColor: 'text-red-500 animate-pulse',
      badgeColor: 'bg-red-950/80 text-red-300 border-red-600/60',
      defaultTitle: 'CRITICAL THREAT DETECTED',
    },
    HIGH: {
      border: 'border-orange-500/50 bg-orange-950/30 text-orange-200',
      icon: AlertTriangle,
      iconColor: 'text-orange-400',
      badgeColor: 'bg-orange-950/60 text-orange-300 border-orange-500/40',
      defaultTitle: 'HIGH SEVERITY ALERT',
    },
    MEDIUM: {
      border: 'border-yellow-500/50 bg-yellow-950/30 text-yellow-200',
      icon: AlertTriangle,
      iconColor: 'text-yellow-400',
      badgeColor: 'bg-yellow-950/60 text-yellow-300 border-yellow-500/40',
      defaultTitle: 'SUSPICIOUS ACTIVITY FLAGGED',
    },
    LOW: {
      border: 'border-red-950/80 bg-black/80 text-slate-300',
      icon: Info,
      iconColor: 'text-red-400',
      badgeColor: 'bg-red-950/60 text-red-300 border-red-800/40',
      defaultTitle: 'FORENSIC ADVISORY',
    },
  }[severity];

  const Icon = severityConfig.icon;

  return (
    <div
      role="alert"
      className={`relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-xl border p-4 backdrop-blur-md shadow-lg transition-all animate-in fade-in duration-300 ${severityConfig.border} ${className}`}
    >
      <div className="flex items-start space-x-3.5 pr-4">
        <div className={`mt-0.5 shrink-0 rounded-lg p-1.5 border ${severityConfig.badgeColor}`}>
          <Icon className={`h-5 w-5 ${severityConfig.iconColor}`} />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-white">
              {title || severityConfig.defaultTitle}
            </span>
          </div>
          <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed font-sans">{message}</p>
        </div>
      </div>

      <div className="flex items-center space-x-3 shrink-0 self-end sm:self-center">
        {actionLabel && onAction && (
          <button
            onClick={onAction}
            className="rounded-lg bg-gradient-to-r from-red-700 via-red-600 to-red-800 hover:from-red-600 hover:to-red-700 border border-red-500/60 shadow-[0_0_15px_rgba(255,30,45,0.4)] px-3.5 py-1.5 text-xs font-mono font-bold text-white transition-all cursor-pointer"
          >
            {actionLabel}
          </button>
        )}
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
            aria-label="Dismiss alert"
          >
            <X size={16} />
          </button>
        )}
      </div>
    </div>
  );
};

export default AlertBanner;
