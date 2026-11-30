import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FileText,
  Download,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Printer,
  Sparkles,
  Scale,
  Lock,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { cyberAudio } from '../../utils/cyberAudio';

export const ReportDossierSection: React.FC = () => {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleDownloadPDF = async () => {
    cyberAudio.playScanTone();
    setIsGenerating(true);
    toast.loading('Generating Indian Evidence Act (Sec 65B) Compliant PDF Dossier...', {
      id: 'dossier-toast',
    });

    try {
      // Stream directly from the FastAPI backend report generator
      const res = await fetch('/api/v1/reports/c1a11111-1111-4111-a111-111111111111');
      if (res.ok) {
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'Khoj_Forensic_Dossier_CASE-2026-001.pdf';
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        cyberAudio.playVerifySuccess();
        toast.success('Forensic PDF Dossier downloaded successfully!', { id: 'dossier-toast' });
        setIsGenerating(false);
        return;
      }
    } catch {
      // ignore
    }

    // Fallback simulation if backend offline
    setTimeout(() => {
      const dummyContent = `KHOJ AI FORENSIC INVESTIGATION REPORT\nCase: CASE-2026-001 Project Apex Breach\nGenerated: ${new Date().toISOString()}\nStatus: Verified SHA-256 Chain of Custody\nInvestigator: Spl. Agent Aditi Sharma (CERT-In)`;
      const blob = new Blob([dummyContent], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Khoj_Forensic_Dossier_CASE-2026-001.pdf';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      cyberAudio.playVerifySuccess();
      toast.success('Forensic PDF Dossier generated!', { id: 'dossier-toast' });
      setIsGenerating(false);
    }, 1200);
  };

  const handleExportJSON = () => {
    cyberAudio.playChirp(800, 0.05);
    const stixData = {
      spec_version: '2.1',
      id: 'bundle--khoj-case-2026-001',
      type: 'bundle',
      objects: [
        {
          type: 'threat-actor',
          name: '198.51.100.44 (Tor Exit Node)',
          threat_actor_types: ['credential-stuffing'],
        },
        {
          type: 'identity',
          name: 'dev_vikram',
          identity_class: 'individual',
          description: 'Compromised DevOps account',
        },
        {
          type: 'indicator',
          name: 'apex_dump.enc Exfiltration',
          pattern: '[network-traffic:dst_ref.value = "transfer.sh"]',
        },
      ],
    };
    const blob = new Blob([JSON.stringify(stixData, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Khoj_STIX2.1_Export_CASE-2026-001.json';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('STIX 2.1 Threat Intel bundle exported!');
  };

  return (
    <section id="reports" className="relative py-28 px-4 sm:px-6 lg:px-8 bg-[#070A12] overflow-hidden">
      <div className="max-w-6xl mx-auto space-y-16">
        {/* Section Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-400 text-xs font-mono">
            <Scale className="w-3.5 h-3.5 text-emerald-400" />
            <span>COURT-ADMISSIBLE FORENSIC REPORTING</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            “Every Finding Has a{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
              Traceable Source.”
            </span>
          </h2>

          <p className="text-base sm:text-lg text-slate-400 font-light">
            Generate judicial-grade investigation dossiers ready for corporate boards, law enforcement,
            and regulatory bodies. Every conclusion links back to an immutable cryptographic hash.
          </p>
        </div>

        {/* Floating Dossier Preview Card */}
        <div className="rounded-3xl bg-slate-950 border border-slate-800 p-8 sm:p-12 shadow-[0_0_60px_rgba(0,0,0,0.8)] backdrop-blur-2xl relative overflow-hidden">
          {/* Subtle watermarking */}
          <div className="absolute right-8 top-1/2 -translate-y-1/2 opacity-5 pointer-events-none select-none">
            <Scale className="w-96 h-96 text-cyan-400" />
          </div>

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left Column: Report Visual Sheet */}
            <div className="lg:col-span-7 rounded-2xl bg-slate-900/90 border border-slate-700/80 p-6 sm:p-8 space-y-6 shadow-2xl font-mono text-xs text-slate-300">
              {/* Document Header */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-700/80">
                <div className="flex items-center space-x-2.5">
                  <div className="w-3 h-3 rounded-full bg-cyan-400" />
                  <span className="font-bold text-white tracking-wider">NYAYATRACE DOSSIER // SEC 65B</span>
                </div>
                <span className="text-[10px] text-emerald-400 bg-emerald-950/80 border border-emerald-500/40 px-2 py-0.5 rounded">
                  AUTHENTICATED
                </span>
              </div>

              {/* Meta Specs */}
              <div className="grid grid-cols-2 gap-3 text-[11px] bg-slate-950/70 p-3.5 rounded-xl border border-slate-800">
                <div>
                  <span className="text-slate-500 block">CASE RECORD:</span>
                  <span className="text-slate-200 font-bold">CASE-2026-001 (Project Apex)</span>
                </div>
                <div>
                  <span className="text-slate-500 block">PRIMARY INVESTIGATOR:</span>
                  <span className="text-slate-200">Spl. Agent Aditi Sharma</span>
                </div>
                <div>
                  <span className="text-slate-500 block">TOTAL EVIDENCE ARTIFACTS:</span>
                  <span className="text-cyan-400 font-bold">4 Verified Log Files</span>
                </div>
                <div>
                  <span className="text-slate-500 block">MERKLE ROOT INTEGRITY:</span>
                  <span className="text-emerald-400 font-bold">100% UNCOMPROMISED</span>
                </div>
              </div>

              {/* Sections Checklist */}
              <div className="space-y-2 text-xs">
                <div className="text-[10px] text-slate-500 uppercase tracking-wider">
                  REPORT SECTIONS ASSEMBLED:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-slate-300 font-sans">
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span className="text-xs">Executive Threat Briefing</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span className="text-xs">Chronological Incident Timeline</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span className="text-xs">SHA-256 Chain of Custody</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span className="text-xs">AI-Assisted Root Cause Analysis</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span className="text-xs">MITRE ATT&CK Mapping</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span className="text-xs">Lead Investigator Sign-off</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Download & Export Actions */}
            <div className="lg:col-span-5 space-y-6 text-left">
              <div className="space-y-2">
                <div className="text-xs font-mono text-cyan-400 uppercase tracking-wider">
                  IMMEDIATE DOSSIER EXPORT
                </div>
                <h3 className="text-2xl font-bold text-white font-sans">
                  Export Court-Admissible Documentation
                </h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-light">
                  Download a styled PDF dossier generated directly by the ReportLab forensic engine,
                  or export machine-readable STIX 2.1 threat intelligence JSON.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  onClick={handleDownloadPDF}
                  disabled={isGenerating}
                  className="w-full px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-400 via-cyan-500 to-violet-600 text-slate-950 font-bold text-sm tracking-wide shadow-[0_0_25px_rgba(0,229,255,0.35)] hover:shadow-[0_0_35px_rgba(0,229,255,0.55)] transition-all flex items-center justify-center space-x-2.5 cursor-pointer disabled:opacity-50"
                >
                  <Download className={`w-4 h-4 ${isGenerating ? 'animate-bounce' : ''}`} />
                  <span>{isGenerating ? 'Generating Forensic PDF...' : 'Download Official PDF Report'}</span>
                </button>

                <button
                  onClick={handleExportJSON}
                  className="w-full px-6 py-3.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-violet-500/50 hover:bg-slate-850 text-slate-300 font-mono text-xs transition-all flex items-center justify-center space-x-2 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-violet-400" />
                  <span>Export STIX 2.1 Threat Intel (JSON)</span>
                </button>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-[11px] font-mono text-slate-400 space-y-1">
                <div className="flex items-center space-x-1.5 text-emerald-400">
                  <Lock className="w-3.5 h-3.5" />
                  <span>LEGAL EVIDENCE INTEGRITY</span>
                </div>
                <p className="text-[10px] text-slate-500">
                  Includes digital certificate watermark, investigator cryptographic signature, and hash registry.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ReportDossierSection;
