import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  History,
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  Tag,
  ArrowRight,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Search,
  Filter,
  Calendar,
  Crosshair,
  FileText,
} from 'lucide-react';
import { getIncidentEvents } from '../api/analysis';
import { IncidentEvent } from '../types';

export const Timeline: React.FC = () => {
  const { caseId = 'CASE-2024-089' } = useParams<{ caseId: string }>();
  const navigate = useNavigate();

  const [eventsList, setEventsList] = useState<IncidentEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSeverity, setSelectedSeverity] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');

  useEffect(() => {
    getIncidentEvents(caseId)
      .then((data: IncidentEvent[]) => setEventsList(data))
      .catch((err: unknown) => console.error(err))
      .finally(() => setLoading(false));
  }, [caseId]);

  // Sort chronologically ascending
  const events = [...eventsList].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );

  const severityColors: Record<string, { badge: string; dot: string; border: string }> = {
    CRITICAL: {
      badge: 'bg-red-950/80 text-red-200 border-red-600',
      dot: 'bg-red-500 shadow-[0_0_12px_rgba(255,48,58,0.8)]',
      border: 'border-red-600/50 hover:border-red-500',
    },
    HIGH: {
      badge: 'bg-red-950/60 text-red-300 border-red-700/60',
      dot: 'bg-red-600 shadow-[0_0_10px_rgba(255,48,58,0.5)]',
      border: 'border-red-900/60 hover:border-red-600',
    },
    MEDIUM: {
      badge: 'bg-amber-950/50 text-amber-300 border-amber-600/50',
      dot: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]',
      border: 'border-amber-900/40 hover:border-amber-600',
    },
    LOW: {
      badge: 'bg-emerald-950/40 text-emerald-300 border-emerald-600/40',
      dot: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]',
      border: 'border-emerald-900/40 hover:border-emerald-600',
    },
  };

  const filteredEvents = events.filter((evt) => {
    const matchesSev = severityFilter === 'ALL' || evt.severity === severityFilter;
    const matchesType = typeFilter === 'ALL' || evt.event_type === typeFilter;
    const matchesSearch =
      evt.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      evt.actor.toLowerCase().includes(searchQuery.toLowerCase()) ||
      evt.target.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (evt.mitre_technique && evt.mitre_technique.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesSev && matchesType && matchesSearch;
  });

  const uniqueTypes = Array.from(new Set(events.map((e) => e.event_type)));

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-red-950/40 via-[#0a0507] to-black border border-red-950/80 p-5 shadow-[0_4px_25px_rgba(0,0,0,0.8)] backdrop-blur-xl">
        <div>
          <div className="flex items-center space-x-2">
            <span className="font-mono text-xs uppercase tracking-wider text-red-400 font-bold flex items-center space-x-1.5">
              <History size={13} className="text-red-500" />
              <span>Forensic Chronology & Kill Chain</span>
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-1 tracking-tight font-sans">
            Incident Attack Timeline
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Reconstructed sequence of attacker events correlated across multiple evidence vectors and MITRE ATT&CK techniques.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <span className="rounded-xl bg-black border border-red-950 px-3.5 py-2 font-mono text-xs text-red-300 font-semibold shadow-sm">
            {events.length} Correlated Events
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="rounded-2xl bg-[#090508]/85 border border-red-950/80 p-4 flex flex-wrap items-center justify-between gap-3 backdrop-blur-xl shadow-[0_10px_35px_rgba(0,0,0,0.7)]">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-2.5 text-slate-500" />
            <input
              type="text"
              placeholder="Search actors, targets, techniques..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-52 sm:w-72 rounded-xl bg-black border border-red-950 pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-red-500 focus:outline-none font-mono"
            />
          </div>

          <select
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="rounded-xl bg-black border border-red-950 px-3 py-1.5 text-xs text-slate-300 focus:border-red-500 focus:outline-none font-mono"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical Only</option>
            <option value="HIGH">High Severity</option>
            <option value="MEDIUM">Medium Severity</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-xl bg-black border border-red-950 px-3 py-1.5 text-xs text-slate-300 focus:border-red-500 focus:outline-none font-mono"
          >
            <option value="ALL">All Event Types</option>
            {uniqueTypes.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="text-xs text-slate-400 font-mono">
          Showing <span className="text-red-400 font-bold">{filteredEvents.length}</span> of {events.length} events
        </div>
      </div>

      {/* Vertical Interactive Timeline */}
      <div className="relative pl-6 md:pl-10">
        {/* Main Vertical Spine Line */}
        <div className="absolute left-[17px] md:left-[33px] top-4 bottom-4 w-0.5 bg-gradient-to-b from-[#FF303A] via-[#B5121B] to-red-950/40" />

        <div className="space-y-6">
          <AnimatePresence>
            {filteredEvents.map((event, index) => {
              const sev = event.severity || 'MEDIUM';
              const style = severityColors[sev] || severityColors.MEDIUM;
              const isExpanded = expandedId === event.id;

              return (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, x: -15 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25, delay: index * 0.05 }}
                  className="relative group"
                >
                  {/* Glowing Node Dot on Timeline */}
                  <div
                    className={`absolute -left-[23px] md:-left-[39px] top-5 h-4 w-4 rounded-full border-2 border-black ${style.dot} transition-transform group-hover:scale-125 z-10`}
                  />

                  {/* Main Event Card */}
                  <div
                    className={`rounded-2xl border ${style.border} bg-[#090508]/85 p-5 transition-all duration-200 hover:border-red-500/60 hover:shadow-[0_10px_35px_rgba(255,48,58,0.15)] backdrop-blur-xl`}
                  >
                    {/* Header Row */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-red-950/80 pb-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-slate-400">
                          #{String(index + 1).padStart(2, '0')}
                        </span>

                        <span
                          className={`rounded-md border px-2 py-0.5 text-[11px] font-mono font-bold uppercase tracking-wider ${style.badge}`}
                        >
                          {event.event_type}
                        </span>

                        {event.mitre_id && (
                          <span className="rounded-md bg-red-950/60 border border-red-800/50 px-2 py-0.5 text-[11px] font-mono text-red-300 flex items-center space-x-1">
                            <Tag size={11} />
                            <span>{event.mitre_id}</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center space-x-2 font-mono text-xs text-red-400">
                        <Calendar size={13} className="text-slate-500" />
                        <span>{new Date(event.timestamp).toUTCString()}</span>
                      </div>
                    </div>

                    {/* Actor -> Target Vector Banner */}
                    <div className="mt-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3 rounded-xl bg-black/80 p-3 border border-red-950 font-mono">
                      <div className="flex items-center space-x-2 min-w-0">
                        <span className="text-[10px] uppercase font-bold text-slate-500 font-mono">
                          ACTOR:
                        </span>
                        <span className="font-mono text-xs font-semibold text-red-400 truncate">
                          {event.actor}
                        </span>
                      </div>

                      <div className="hidden md:flex items-center text-slate-600 px-2">
                        <ArrowRight size={16} className="text-red-500" />
                      </div>

                      <div className="flex items-center space-x-2 min-w-0">
                        <span className="text-[10px] uppercase font-bold text-slate-500 font-mono">
                          TARGET:
                        </span>
                        <span className="font-mono text-xs font-semibold text-red-200 truncate">
                          {event.target}
                        </span>
                      </div>
                    </div>

                    {/* Event Description */}
                    <p className="mt-3 text-sm text-slate-200 leading-relaxed font-sans">
                      {event.description}
                    </p>

                    {/* MITRE Technique Info if present */}
                    {event.mitre_technique && (
                      <div className="mt-2 text-xs text-slate-400 flex items-center space-x-1.5 font-mono">
                        <Crosshair size={13} className="text-red-400 shrink-0" />
                        <span>
                          <strong className="text-slate-300 font-medium">MITRE ATT&CK:</strong>{' '}
                          {event.mitre_technique}
                        </span>
                      </div>
                    )}

                    {/* Linked Evidence Badges */}
                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-red-950 pt-3">
                      <div className="flex flex-wrap items-center gap-1.5 font-mono">
                        <span className="text-[11px] font-mono text-slate-400 mr-1 flex items-center space-x-1">
                          <FileText size={12} className="text-red-400" />
                          <span>Chain Evidence:</span>
                        </span>
                        {event.evidence_ids.map((id) => (
                          <button
                            key={id}
                            onClick={() => navigate(`/cases/${caseId}/evidence`)}
                            className="rounded-lg bg-red-950/60 hover:bg-red-900 border border-red-800/60 px-2.5 py-0.5 font-mono text-xs text-red-300 transition flex items-center space-x-1 shadow-sm cursor-pointer"
                            title="Inspect Evidence Artifact"
                          >
                            <span>{id}</span>
                            <ExternalLink size={10} />
                          </button>
                        ))}
                      </div>

                      {/* Expand Details Trigger */}
                      {event.details && (
                        <button
                          onClick={() => setExpandedId(isExpanded ? null : event.id)}
                          className="flex items-center space-x-1 text-xs text-slate-400 hover:text-white transition cursor-pointer font-mono"
                        >
                          <span>{isExpanded ? 'Hide Forensic Data' : 'Deep Forensic Data'}</span>
                          {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                      )}
                    </div>

                    {/* Expandable Technical Details Drawer */}
                    {isExpanded && event.details && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-3 rounded-xl bg-black/90 p-3 border border-red-950 text-xs font-mono space-y-1.5"
                      >
                        {Object.entries(event.details).map(([k, v]) => (
                          <div key={k} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px]">
                            <span className="text-slate-400 font-semibold">{k}:</span>
                            <span className="text-red-300 truncate max-w-sm">{String(v)}</span>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default Timeline;
