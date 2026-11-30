import React, { useState } from 'react';
import { Evidence } from '../types';
import RiskBadge from './RiskBadge';
import { 
  FileText, 
  Copy, 
  Check, 
  ShieldAlert, 
  ShieldCheck, 
  Clock, 
  Terminal, 
  Globe, 
  User, 
  Eye, 
  Fingerprint,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import toast from 'react-hot-toast';
import { formatDistanceToNow, parseISO } from 'date-fns';

interface EvidenceCardProps {
  evidence: Evidence;
  onInspect?: (evidence: Evidence) => void;
  onVerify?: (id: string) => void;
  className?: string;
}

export const EvidenceCard: React.FC<EvidenceCardProps> = ({
  evidence,
  onInspect,
  onVerify,
  className = '',
}) => {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const copyHash = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(evidence.sha256_hash);
    setCopied(true);
    toast.success('SHA-256 Hash copied to clipboard', {
      icon: '📋',
      style: {
        background: '#090508',
        color: '#e2e8f0',
        border: '1px solid #FF303A',
      },
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const formattedDate = React.useMemo(() => {
    try {
      return formatDistanceToNow(parseISO(evidence.uploaded_at), { addSuffix: true });
    } catch {
      return evidence.uploaded_at;
    }
  }, [evidence.uploaded_at]);

  const ipCount = evidence.nlp_entities?.ips?.length || 0;
  const userCount = evidence.nlp_entities?.users?.length || 0;
  const commandCount = evidence.nlp_entities?.commands?.length || 0;
  const domainCount = evidence.nlp_entities?.domains?.length || 0;

  const sourceColors: Record<string, string> = {
    AUTH_LOG: 'bg-red-950/60 text-red-300 border-red-800/60',
    ENDPOINT: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60',
    NETWORK: 'bg-red-950/80 text-red-200 border-red-600/60',
    CLOUD_AUDIT: 'bg-zinc-900 text-slate-300 border-zinc-700',
    MEMORY_DUMP: 'bg-amber-950/60 text-amber-300 border-amber-800/60',
  };

  return (
    <div
      className={`relative overflow-hidden rounded-xl border border-red-950/80 bg-[#090508]/85 p-5 transition-all duration-300 hover:border-red-500/50 hover:shadow-[0_4px_25px_rgba(255,48,58,0.15)] backdrop-blur-xl ${
        evidence.is_tampered ? 'border-red-500/60 bg-red-950/20 shadow-[0_0_20px_rgba(255,48,58,0.25)]' : ''
      } ${className}`}
    >
      {/* Tamper Warning Banner if tampered */}
      {evidence.is_tampered && (
        <div className="mb-3 flex items-center justify-between rounded-lg bg-red-950/80 border border-red-500/60 px-3 py-1.5 text-xs text-red-200 font-mono">
          <div className="flex items-center space-x-1.5 font-bold">
            <ShieldAlert size={14} className="text-red-400 animate-pulse" />
            <span>TAMPER DETECTED: Cryptographic signature mismatch</span>
          </div>
          {onVerify && (
            <button
              onClick={() => onVerify(evidence.id)}
              className="text-xs font-bold text-red-300 underline hover:text-white cursor-pointer"
            >
              Verify
            </button>
          )}
        </div>
      )}

      {/* Header Row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start space-x-3 min-w-0">
          <div
            className={`mt-0.5 rounded-lg p-2.5 ${
              evidence.is_tampered
                ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                : 'bg-red-950/60 text-red-400 border border-red-800/60 shadow-[0_0_12px_rgba(255,48,58,0.2)]'
            }`}
          >
            <FileText size={20} />
          </div>

          <div className="min-w-0">
            <h4 className="truncate font-mono text-sm font-semibold text-slate-100" title={evidence.filename}>
              {evidence.filename}
            </h4>
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span
                className={`rounded border px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wide ${
                  sourceColors[evidence.source] || 'bg-black text-slate-300 border-red-950'
                }`}
              >
                {evidence.source}
              </span>

              <span className="flex items-center space-x-1 text-xs text-slate-400 font-mono">
                <Clock size={12} />
                <span>{formattedDate}</span>
              </span>

              {evidence.file_size_bytes && (
                <span className="text-xs text-slate-500 font-mono">
                  {(evidence.file_size_bytes / 1024).toFixed(1)} KB
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="shrink-0 flex items-center space-x-2">
          <RiskBadge score={evidence.risk_score} size="sm" />
        </div>
      </div>

      {/* SHA-256 Hash Row */}
      <div className="mt-4 flex items-center justify-between rounded-lg bg-black/80 px-3 py-2 border border-red-950 font-mono text-xs text-slate-400">
        <div className="flex items-center space-x-2 min-w-0">
          <Fingerprint size={14} className="shrink-0 text-red-400" />
          <span className="truncate text-slate-300 font-mono text-[11px]">
            {evidence.sha256_hash.substring(0, 16)}...{evidence.sha256_hash.substring(evidence.sha256_hash.length - 12)}
          </span>
        </div>

        <button
          onClick={copyHash}
          className="ml-2 flex items-center space-x-1 rounded px-2 py-0.5 text-[11px] text-slate-400 hover:bg-red-950 hover:text-red-400 transition-colors cursor-pointer"
          title="Copy full SHA-256 hash"
        >
          {copied ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      {/* NLP Entities Extracted Chips */}
      <div className="mt-3.5 flex flex-wrap items-center gap-1.5 font-mono">
        {ipCount > 0 && (
          <span className="inline-flex items-center space-x-1 rounded-md bg-red-950/60 border border-red-800/50 px-2 py-0.5 text-[11px] text-red-300 font-mono">
            <Globe size={11} />
            <span>{ipCount} IPs</span>
          </span>
        )}
        {userCount > 0 && (
          <span className="inline-flex items-center space-x-1 rounded-md bg-black border border-white/[0.1] px-2 py-0.5 text-[11px] text-slate-300 font-mono">
            <User size={11} />
            <span>{userCount} Users</span>
          </span>
        )}
        {commandCount > 0 && (
          <span className="inline-flex items-center space-x-1 rounded-md bg-amber-950/40 border border-amber-800/40 px-2 py-0.5 text-[11px] text-amber-300 font-mono">
            <Terminal size={11} />
            <span>{commandCount} Commands</span>
          </span>
        )}
        {domainCount > 0 && (
          <span className="inline-flex items-center space-x-1 rounded-md bg-emerald-950/40 border border-emerald-800/40 px-2 py-0.5 text-[11px] text-emerald-300 font-mono">
            <Globe size={11} />
            <span>{domainCount} Domains</span>
          </span>
        )}
      </div>

      {/* Expandable Preview Section */}
      {evidence.content_preview && (
        <div className="mt-3.5">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center space-x-1 text-xs text-slate-400 hover:text-red-400 font-mono transition-colors cursor-pointer"
          >
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            <span>{expanded ? 'Hide Log Snapshot' : 'View Log Snapshot'}</span>
          </button>

          {expanded && (
            <div className="mt-2 rounded-lg bg-black/80 p-3 border border-red-950 font-mono text-[11px] text-slate-300 whitespace-pre-wrap leading-relaxed max-h-48 overflow-y-auto">
              {evidence.content_preview}
            </div>
          )}
        </div>
      )}

      {/* Card Footer Actions */}
      <div className="mt-4 flex items-center justify-between border-t border-red-950 pt-3 text-xs font-mono">
        <div className="flex items-center space-x-1.5 text-slate-400">
          {evidence.is_tampered ? (
            <span className="flex items-center space-x-1 text-red-400 font-semibold">
              <ShieldAlert size={14} />
              <span>Tampered</span>
            </span>
          ) : (
            <span className="flex items-center space-x-1 text-emerald-400 font-medium">
              <ShieldCheck size={14} />
              <span>Chain of Custody Intact</span>
            </span>
          )}
        </div>

        <div className="flex items-center space-x-2">
          {onInspect && (
            <button
              onClick={() => onInspect(evidence)}
              className="flex items-center space-x-1 rounded-md bg-red-950/50 hover:bg-red-900/60 border border-red-700/50 px-2.5 py-1 text-red-200 hover:text-white transition-colors cursor-pointer shadow-[0_0_10px_rgba(255,48,58,0.15)]"
            >
              <Eye size={12} />
              <span>Inspect</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default EvidenceCard;
