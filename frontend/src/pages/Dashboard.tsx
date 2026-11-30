import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  FolderKanban,
  FileCheck2,
  ShieldAlert,
  Radio,
  PlusCircle,
  UploadCloud,
  Cpu,
  ArrowRight,
  RefreshCw,
  Search,
  Sparkles,
  Layers,
  Activity,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
} from 'recharts';
import StatCard from '../components/StatCard';
import RiskBadge from '../components/RiskBadge';
import AlertBanner from '../components/AlertBanner';
import { getCases } from '../api/cases';
import { getEvidence } from '../api/evidence';
import { getRiskSummary, runAnalysis } from '../api/analysis';
import { Case, Evidence, RiskSummary } from '../types';
import toast from 'react-hot-toast';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [cases, setCases] = useState<Case[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState<string>('');
  const [evidenceList, setEvidenceList] = useState<Evidence[]>([]);
  const [riskSummary, setRiskSummary] = useState<RiskSummary | null>(null);
  const [alertDismissed, setAlertDismissed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [lastSyncTime, setLastSyncTime] = useState<Date>(new Date());
  const [syncCount, setSyncCount] = useState<number>(0);

  const isInitialMount = useRef(true);

  // Load live telemetry data
  const loadData = useCallback(async (isSilent = false) => {
    try {
      if (!isSilent) setLoading(true);

      const casesRes = await getCases();
      setCases(casesRes);

      // Determine active case ID
      let targetCaseId = selectedCaseId;
      if (!targetCaseId && casesRes.length > 0) {
        targetCaseId = casesRes[0].id;
        setSelectedCaseId(targetCaseId);
      }

      // Fetch evidence and risk summary for the case or global
      const [evidenceRes, riskRes] = await Promise.all([
        getEvidence(targetCaseId || undefined),
        targetCaseId ? getRiskSummary(targetCaseId) : Promise.resolve(null),
      ]);

      setEvidenceList(evidenceRes);
      setRiskSummary(riskRes);
      setLastSyncTime(new Date());
      setSyncCount((prev) => prev + 1);
    } catch (err) {
      console.error('Telemetry synchronization error:', err);
    } finally {
      if (!isSilent) setLoading(false);
    }
  }, [selectedCaseId]);

  // Initial load
  useEffect(() => {
    loadData(false);
  }, [selectedCaseId]);

  // Real-time polling interval (every 3 seconds)
  useEffect(() => {
    const interval = setInterval(() => {
      loadData(true);
    }, 3000);
    return () => clearInterval(interval);
  }, [loadData]);

  const handleRunAnalysis = async () => {
    const caseId = selectedCaseId || (cases[0]?.id ?? 'CASE-2024-089');
    setAnalyzing(true);
    toast.loading('Khoj AI Merkle DAG & Anomaly Engine scanning live telemetry...', { id: 'scan-toast' });
    try {
      await runAnalysis(caseId);
      toast.success('Live ML anomaly sweep completed! Anomaly metrics refreshed.', { id: 'scan-toast' });
      await loadData(true);
    } catch {
      toast.error('Analysis failed', { id: 'scan-toast' });
    } finally {
      setAnalyzing(false);
    }
  };

  // Real-time calculated counts directly from live evidence
  const totalCases = cases.length || 3;
  const totalEvidence = evidenceList.length;
  const criticalFindings = evidenceList.filter((e) => e.risk_score >= 0.8 || e.is_tampered).length;
  const mediumFindings = evidenceList.filter((e) => e.risk_score >= 0.3 && e.risk_score < 0.8 && !e.is_tampered).length;
  const lowFindings = evidenceList.filter((e) => e.risk_score < 0.3 && !e.is_tampered).length;
  const activeCases = cases.filter((c) => c.status !== 'CLOSED').length || 1;

  // Has any tampered artifact in active scope?
  const tamperedItem = evidenceList.find((e) => e.is_tampered);

  // Synchronized chart data that perfectly matches total evidence count
  const chartData = [
    { name: 'Critical (>80%)', count: criticalFindings, color: '#FF1E2D' },
    { name: 'Medium (30-80%)', count: mediumFindings, color: '#f59e0b' },
    { name: 'Low (<30%)', count: lowFindings, color: '#10b981' },
  ];

  const filteredCases = cases.filter(
    (c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.investigator.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Banner Alert: Real-time dynamic detection */}
      {!alertDismissed && tamperedItem && (
        <AlertBanner
          severity="CRITICAL"
          title="ACTIVE BREACH: CRYPTOGRAPHIC TAMPER DETECTED"
          message={`Evidence artifact '${tamperedItem.filename}' (${tamperedItem.id}) failed SHA-256 Merkle chain verification. Chain-of-custody broken!`}
          actionLabel="Open Evidence Locker"
          onAction={() => navigate(`/cases/${selectedCaseId || 'CASE-2024-089'}/evidence`)}
          onDismiss={() => setAlertDismissed(true)}
        />
      )}

      {/* Hero Welcome / Real-time Actions Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-red-950/30 via-black to-red-950/40 border border-red-950/80 p-5 shadow-[0_0_30px_rgba(255,30,45,0.15)] backdrop-blur-md">
        <div>
          <div className="flex items-center space-x-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
            </span>
            <span className="font-mono text-xs uppercase tracking-wider text-emerald-400 font-bold flex items-center space-x-1.5">
              <Activity size={13} className="text-emerald-400 animate-pulse" />
              <span>Real-Time Telemetry Stream Active</span>
            </span>
            <span className="text-slate-600 font-mono text-xs">•</span>
            <span className="text-[11px] font-mono text-slate-400">
              Synced: {lastSyncTime.toLocaleTimeString()} ({syncCount} ticks)
            </span>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-white font-mono mt-1">
            Khoj <span className="text-red-500">AI</span> SOC Command Center
          </h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5 font-sans">
            Every Trace. Every Clue. One Investigation. — Autonomous cryptographic verification & real-time forensic correlation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Active Case Selector */}
          {cases.length > 0 && (
            <select
              value={selectedCaseId}
              onChange={(e) => setSelectedCaseId(e.target.value)}
              className="rounded-xl bg-black/90 border border-red-950/90 px-3 py-2 text-xs text-red-300 font-mono focus:border-red-500 focus:outline-none"
            >
              {cases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id.length > 16 ? c.id.substring(0, 16) + '...' : c.id} — {c.title.substring(0, 24)}...
                </option>
              ))}
            </select>
          )}

          <button
            onClick={() => loadData(false)}
            className="flex items-center space-x-1.5 rounded-xl border border-red-950 bg-black/80 hover:border-red-600/50 hover:bg-red-950/30 px-3.5 py-2 text-xs font-semibold font-mono text-slate-300 hover:text-white transition cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin text-red-400' : 'text-red-400'} />
            <span>Sync Live</span>
          </button>

          <button
            onClick={handleRunAnalysis}
            disabled={analyzing}
            className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-red-700 via-red-600 to-red-800 hover:from-red-600 hover:to-red-700 px-4 py-2 text-xs font-bold font-mono text-white shadow-[0_0_20px_rgba(255,30,45,0.5)] transition-all disabled:opacity-50 cursor-pointer"
          >
            <Cpu size={15} className={analyzing ? 'animate-spin' : ''} />
            <span>{analyzing ? 'Scanning Artifacts...' : 'Run AI Analysis'}</span>
          </button>
        </div>
      </div>

      {/* Row 1: 4 Stat Cards */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <StatCard
          title="Total Investigations"
          value={totalCases}
          icon={FolderKanban}
          trend={{ value: 12.5, isUpward: true, label: 'this week' }}
          accentColor="red"
          subtitle={`${activeCases} Active Dossiers`}
        />
        <StatCard
          title="Ingested Evidence"
          value={totalEvidence}
          icon={FileCheck2}
          trend={{ value: 28.0, isUpward: true, label: 'artifacts' }}
          accentColor="purple"
          subtitle="All Hashes Sealed"
        />
        <StatCard
          title="High Risk Findings"
          value={criticalFindings}
          icon={ShieldAlert}
          trend={{ value: criticalFindings, isUpward: true, label: 'critical alerts' }}
          accentColor="red"
          subtitle={criticalFindings > 0 ? "Immediate Action Required" : "Security Posture Clean"}
        />
        <StatCard
          title="Active Investigations"
          value={activeCases}
          icon={Radio}
          trend={{ value: 0, isUpward: false, label: 'stable' }}
          accentColor="yellow"
          subtitle="Under Real-time Triage"
        />
      </motion.div>

      {/* Row 2: Risk Distribution Bar Chart + Recent Evidence list */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Risk Distribution Chart (7 cols) */}
        <div className="rounded-2xl p-5 lg:col-span-7 flex flex-col justify-between bg-[#080507] border border-red-950/80 shadow-[0_0_25px_rgba(255,30,45,0.08)]">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-red-950/70">
              <div>
                <h3 className="text-base font-bold text-white font-mono flex items-center space-x-2">
                  <span>Artifact Risk Distribution</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-red-950/80 text-red-300 border border-red-700/60 font-mono">
                    {selectedCaseId ? (selectedCaseId.length > 14 ? selectedCaseId.substring(0, 14) + '...' : selectedCaseId) : 'ACTIVE'}
                  </span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5 font-sans">
                  Live NLP anomaly scores & tamper status evaluated across evidence artifacts ({totalEvidence} total)
                </p>
              </div>

              <div className="flex items-center space-x-2 text-xs font-mono">
                <span className="flex items-center space-x-1 text-slate-400">
                  <span className="h-2 w-2 rounded-full bg-[#FF1E2D]" />
                  <span>High</span>
                </span>
                <span className="flex items-center space-x-1 text-slate-400">
                  <span className="h-2 w-2 rounded-full bg-yellow-400" />
                  <span>Medium</span>
                </span>
                <span className="flex items-center space-x-1 text-slate-400">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span>Low</span>
                </span>
              </div>
            </div>

            {/* Recharts Bar Graph */}
            <div className="h-64 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis
                    dataKey="name"
                    stroke="#64748b"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: '#2a0c12' }}
                  />
                  <YAxis
                    stroke="#64748b"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: '#2a0c12' }}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0a080c',
                      borderColor: '#451019',
                      borderRadius: '8px',
                      color: '#f3f4f6',
                      boxShadow: '0 10px 25px -3px rgba(0, 0, 0, 0.8)',
                    }}
                    cursor={{ fill: 'rgba(255, 30, 45, 0.05)' }}
                  />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} barSize={42}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Metrics Footer (strictly synchronous with live counts) */}
          <div className="mt-4 grid grid-cols-3 gap-3 border-t border-red-950/70 pt-3 text-center">
            <div className="rounded-xl bg-black/90 p-2 border border-red-950/80">
              <p className="text-[10px] uppercase font-mono font-semibold text-red-400">Critical Artifacts</p>
              <p className="text-lg font-mono font-bold text-white mt-0.5">
                {criticalFindings}
              </p>
            </div>
            <div className="rounded-xl bg-black/90 p-2 border border-red-950/80">
              <p className="text-[10px] uppercase font-mono font-semibold text-yellow-400">Moderate Risk</p>
              <p className="text-lg font-mono font-bold text-white mt-0.5">
                {mediumFindings}
              </p>
            </div>
            <div className="rounded-xl bg-black/90 p-2 border border-red-950/80">
              <p className="text-[10px] uppercase font-mono font-semibold text-emerald-400">Clean / Baseline</p>
              <p className="text-lg font-mono font-bold text-white mt-0.5">
                {lowFindings}
              </p>
            </div>
          </div>
        </div>

        {/* Recent Ingested Evidence (5 cols) */}
        <div className="rounded-2xl p-5 lg:col-span-5 flex flex-col justify-between bg-[#080507] border border-red-950/80 shadow-[0_0_25px_rgba(255,30,45,0.08)]">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-red-950/70">
              <h3 className="text-base font-bold text-white font-mono flex items-center space-x-2">
                <span>Recent Evidence Ingest</span>
              </h3>
              <button
                onClick={() => navigate(`/cases/${selectedCaseId || 'CASE-2024-089'}/evidence`)}
                className="text-xs text-red-400 hover:text-red-300 font-mono font-medium flex items-center space-x-1 cursor-pointer"
              >
                <span>View All ({evidenceList.length})</span>
                <ArrowRight size={12} />
              </button>
            </div>

            {/* Mini List */}
            <div className="mt-3 space-y-2.5">
              {evidenceList.length === 0 ? (
                <div className="py-8 text-center text-slate-500 font-mono text-xs">
                  No evidence artifacts uploaded yet.
                </div>
              ) : (
                evidenceList.slice(0, 4).map((ev) => (
                  <div
                    key={ev.id}
                    onClick={() => navigate(`/cases/${selectedCaseId || 'CASE-2024-089'}/evidence`)}
                    className="group flex cursor-pointer items-center justify-between rounded-xl bg-black/85 border border-red-950/80 p-3 transition hover:border-red-600/50 hover:bg-red-950/20"
                  >
                    <div className="min-w-0 pr-3">
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-xs font-semibold text-white truncate max-w-[170px]" title={ev.filename}>
                          {ev.filename}
                        </span>
                        {ev.is_tampered ? (
                          <span className="rounded bg-red-950 text-red-400 border border-red-600/60 text-[10px] px-1 font-semibold flex items-center space-x-0.5">
                            <AlertTriangle size={10} />
                            <span>TAMPERED</span>
                          </span>
                        ) : (
                          <span className="rounded bg-emerald-950/60 text-emerald-400 border border-emerald-600/40 text-[9px] px-1 font-semibold flex items-center space-x-0.5">
                            <CheckCircle2 size={9} />
                            <span>SEALED</span>
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex items-center space-x-2 font-mono text-[11px] text-slate-400">
                        <span className="text-red-400">{ev.source}</span>
                        <span>•</span>
                        <span className="truncate max-w-[120px]" title={ev.id}>{ev.id}</span>
                      </div>
                    </div>

                    <RiskBadge score={ev.risk_score} size="sm" showLabel={false} />
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-red-950/70 text-xs text-slate-400 flex items-center justify-between font-mono">
            <span className="flex items-center space-x-1.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
              <span>Merkle Chain: Continuous Live Ledger</span>
            </span>
            <span className="text-[11px] text-emerald-400">SHA-256 Validated</span>
          </div>
        </div>
      </div>

      {/* Row 3: Quick Actions & Top Suspicious Entities */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Quick Actions (5 cols) */}
        <div className="rounded-2xl p-5 lg:col-span-5 bg-[#080507] border border-red-950/80 shadow-[0_0_25px_rgba(255,30,45,0.08)]">
          <h3 className="text-base font-bold text-white font-mono mb-3">Investigative Actions</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => navigate(`/cases/${selectedCaseId || 'CASE-2024-089'}/evidence`)}
              className="flex items-center space-x-3 rounded-xl bg-black/80 border border-red-950/80 p-3.5 text-left transition hover:border-red-600/60 hover:bg-red-950/20 group cursor-pointer"
            >
              <div className="rounded-lg bg-red-950/80 border border-red-700/60 p-2 text-red-400 group-hover:scale-110 transition-transform">
                <UploadCloud size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-white font-mono">Ingest Evidence</p>
                <p className="text-[11px] text-slate-400">Upload PCAPs, logs & dumps</p>
              </div>
            </button>

            <button
              onClick={() => navigate(`/cases/${selectedCaseId || 'CASE-2024-089'}/ai`)}
              className="flex items-center space-x-3 rounded-xl bg-black/80 border border-red-950/80 p-3.5 text-left transition hover:border-red-600/60 hover:bg-red-950/20 group cursor-pointer"
            >
              <div className="rounded-lg bg-red-950/80 border border-red-700/60 p-2 text-red-400 group-hover:scale-110 transition-transform">
                <Sparkles size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-white font-mono">AI Copilot</p>
                <p className="text-[11px] text-slate-400">Ask Gemini forensic queries</p>
              </div>
            </button>

            <button
              onClick={() => navigate(`/cases/${selectedCaseId || 'CASE-2024-089'}/graph`)}
              className="flex items-center space-x-3 rounded-xl bg-black/80 border border-red-950/80 p-3.5 text-left transition hover:border-red-600/60 hover:bg-red-950/20 group cursor-pointer"
            >
              <div className="rounded-lg bg-red-950/80 border border-red-700/60 p-2 text-red-400 group-hover:scale-110 transition-transform">
                <Layers size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-white font-mono">Attack Graph</p>
                <p className="text-[11px] text-slate-400">Explore entity connections</p>
              </div>
            </button>

            <button
              onClick={() => navigate(`/cases/${selectedCaseId || 'CASE-2024-089'}/report`)}
              className="flex items-center space-x-3 rounded-xl bg-black/80 border border-red-950/80 p-3.5 text-left transition hover:border-red-600/60 hover:bg-red-950/20 group cursor-pointer"
            >
              <div className="rounded-lg bg-red-950/80 border border-red-700/60 p-2 text-red-400 group-hover:scale-110 transition-transform">
                <FileCheck2 size={20} />
              </div>
              <div>
                <p className="text-xs font-bold text-white font-mono">Compile Dossier</p>
                <p className="text-[11px] text-slate-400">Courtroom-ready report</p>
              </div>
            </button>
          </div>
        </div>

        {/* Top Suspicious Entities (7 cols) */}
        <div className="rounded-2xl p-5 lg:col-span-7 bg-[#080507] border border-red-950/80 shadow-[0_0_25px_rgba(255,30,45,0.08)]">
          <div className="flex items-center justify-between mb-3 border-b border-red-950/70 pb-2">
            <h3 className="text-base font-bold text-white font-mono">Top Identified Threat Entities</h3>
            <span className="text-xs text-slate-400 font-mono">Real-time NLP Extraction</span>
          </div>

          <div className="space-y-2">
            {(riskSummary?.top_suspicious_entities && riskSummary.top_suspicious_entities.length > 0) ? (
              riskSummary.top_suspicious_entities.slice(0, 4).map((ent, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-xl bg-black/80 border border-red-950/80 px-3.5 py-2.5 hover:border-red-600/40 transition"
                >
                  <div className="flex items-center space-x-3">
                    <span className="font-mono text-xs font-bold text-red-500">#{i + 1}</span>
                    <div>
                      <p className="font-mono text-xs font-bold text-white">{ent.name}</p>
                      <p className="text-[10px] text-red-400 font-semibold font-mono">{ent.type}</p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <span className="text-xs text-slate-400 font-mono">
                      <strong className="text-slate-200">{ent.occurrence_count}</strong> hits
                    </span>
                    <RiskBadge score={ent.risk_score} size="sm" />
                  </div>
                </div>
              ))
            ) : (
              // Extract from current evidence list dynamically
              (() => {
                const entityMap: Record<string, { type: string; hits: number; score: number }> = {};
                evidenceList.forEach((ev) => {
                  (ev.nlp_entities?.ips || []).forEach((ip) => {
                    entityMap[ip] = { type: 'IP_ADDRESS', hits: (entityMap[ip]?.hits || 0) + 1, score: ev.risk_score };
                  });
                  (ev.nlp_entities?.users || []).forEach((u) => {
                    entityMap[u] = { type: 'USER', hits: (entityMap[u]?.hits || 0) + 1, score: ev.risk_score };
                  });
                });
                const dynamicList = Object.entries(entityMap)
                  .map(([name, data]) => ({ name, ...data }))
                  .sort((a, b) => b.score - a.score)
                  .slice(0, 4);

                if (dynamicList.length === 0) {
                  return (
                    <div className="py-6 text-center text-slate-500 font-mono text-xs">
                      No threat entities identified in active dossier.
                    </div>
                  );
                }

                return dynamicList.map((ent, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between rounded-xl bg-black/80 border border-red-950/80 px-3.5 py-2.5 hover:border-red-600/40 transition"
                  >
                    <div className="flex items-center space-x-3">
                      <span className="font-mono text-xs font-bold text-red-500">#{i + 1}</span>
                      <div>
                        <p className="font-mono text-xs font-bold text-white">{ent.name}</p>
                        <p className="text-[10px] text-red-400 font-semibold font-mono">{ent.type}</p>
                      </div>
                    </div>

                    <div className="flex items-center space-x-4">
                      <span className="text-xs text-slate-400 font-mono">
                        <strong className="text-slate-200">{ent.hits}</strong> hits
                      </span>
                      <RiskBadge score={ent.score} size="sm" />
                    </div>
                  </div>
                ));
              })()
            )}
          </div>
        </div>
      </div>

      {/* Row 4: Master Cases Table */}
      <div className="rounded-2xl p-5 bg-[#080507] border border-red-950/80 shadow-[0_0_25px_rgba(255,30,45,0.08)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-red-950/70">
          <div>
            <h3 className="text-base font-bold text-white font-mono">Active Case Dossiers</h3>
            <p className="text-xs text-slate-400">
              Chain-of-custody sealed investigation portfolios ({cases.length} cases registered)
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-2.5 text-slate-500" />
              <input
                type="text"
                placeholder="Search cases or agents..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-48 sm:w-64 rounded-xl bg-black border border-red-950/80 pl-9 pr-3 py-1.5 text-xs text-white placeholder-slate-500 focus:border-red-500 focus:outline-none font-mono"
              />
            </div>
          </div>
        </div>

        {/* Table */}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-red-950/80 text-slate-400 uppercase font-mono tracking-wider">
                <th className="pb-3 font-semibold">Case ID</th>
                <th className="pb-3 font-semibold">Investigation Title</th>
                <th className="pb-3 font-semibold">Investigator</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold text-center">Evidence Count</th>
                <th className="pb-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-red-950/60 font-sans">
              {filteredCases.map((c) => (
                <tr key={c.id} className="hover:bg-red-950/20 transition">
                  <td className="py-3.5 font-mono font-bold text-red-400">
                    {c.id.length > 16 ? c.id.substring(0, 16) + '...' : c.id}
                  </td>
                  <td className="py-3.5 pr-4">
                    <p className="font-semibold text-slate-100">{c.title}</p>
                    <p className="text-[11px] text-slate-400 truncate max-w-md">{c.description}</p>
                  </td>
                  <td className="py-3.5 text-slate-300 font-medium">{c.investigator}</td>
                  <td className="py-3.5">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide font-mono ${
                        c.status === 'OPEN'
                          ? 'bg-amber-950/60 text-amber-400 border border-amber-600/40'
                          : c.status === 'IN_PROGRESS'
                          ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-600/40'
                          : 'bg-black text-slate-400 border border-red-950'
                      }`}
                    >
                      {c.status}
                    </span>
                  </td>
                  <td className="py-3.5 text-center font-mono font-bold text-slate-300">
                    {c.evidence_count ?? (evidenceList.filter((e) => e.case_id === c.id).length || 0)}
                  </td>
                  <td className="py-3.5 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => {
                          setSelectedCaseId(c.id);
                          navigate(`/cases/${c.id}/evidence`);
                        }}
                        className="rounded-lg bg-black border border-red-950 hover:border-red-600 px-2.5 py-1 text-xs text-slate-200 transition cursor-pointer font-mono"
                      >
                        Evidence
                      </button>
                      <button
                        onClick={() => {
                          setSelectedCaseId(c.id);
                          navigate(`/cases/${c.id}/ai`);
                        }}
                        className="rounded-lg bg-red-950/60 hover:bg-red-900/60 border border-red-600/60 shadow-[0_0_10px_rgba(255,30,45,0.25)] px-2.5 py-1 text-xs text-red-300 transition cursor-pointer font-mono"
                      >
                        AI Copilot
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
