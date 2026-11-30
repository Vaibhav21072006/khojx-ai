import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  FileCheck,
  Download,
  Share2,
  Printer,
  Shield,
  CheckCircle2,
  FileText,
  Clock,
  Layers,
  Sparkles,
  ExternalLink,
  Eye,
  FileSpreadsheet,
  FileCode,
  Copy,
  X,
  Fingerprint,
} from 'lucide-react';
import toast from 'react-hot-toast';

interface ReportHistoryItem {
  id: string;
  name: string;
  type: string;
  generated_at: string;
  size: string;
  hash: string;
  status: 'VERIFIED' | 'PENDING';
}

export const Reports: React.FC = () => {
  const { caseId = 'CASE-2024-089' } = useParams<{ caseId: string }>();

  const [generating, setGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState<string>('');
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState('COURT_ADMISSIBLE');

  // Report Sections Checklist
  const [sections, setSections] = useState({
    executiveSummary: true,
    chainOfCustody: true,
    cryptoHashes: true,
    mitreKillchain: true,
    threatActors: true,
    chronologicalTimeline: true,
    technicalRemediation: true,
  });

  const [history, setHistory] = useState<ReportHistoryItem[]>([
    {
      id: 'REP-8901',
      name: `KhojX_Forensics_Exhibit_CASE-2024-089_Final.pdf`,
      type: 'Courtroom Admissible Dossier',
      generated_at: '2024-10-12T15:20:00Z',
      size: '4.8 MB',
      hash: '9f8e718293bd40a92f801bcde8812e105f7789a4cd891823abce128919af0129',
      status: 'VERIFIED',
    },
    {
      id: 'REP-8902',
      name: `CERT-In_Incident_Notification_ApexFin.pdf`,
      type: 'Statutory Regulatory Report',
      generated_at: '2024-10-12T16:00:00Z',
      size: '2.1 MB',
      hash: '3bc1029481aa098fbdd76291aebc87129038471203948bcaeff7819203847120',
      status: 'VERIFIED',
    },
    {
      id: 'REP-8903',
      name: `STIX_TAXII_IOC_Package_2024089.json`,
      type: 'STIX 2.1 Threat Intel Feed',
      generated_at: '2024-10-12T16:15:00Z',
      size: '640 KB',
      hash: '89aef0192837bcda891028374829103847128930491820938471203847192038',
      status: 'VERIFIED',
    },
  ]);

  const toggleSection = (key: keyof typeof sections) => {
    setSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleGenerateReport = async () => {
    setGenerating(true);

    const steps = [
      'Validating SHA-256 Merkle root hashes across 14 artifacts...',
      'Synthesizing MITRE ATT&CK techniques & kill chain mapping...',
      'Compiling witness timestamps and tamper-proof custody log...',
      'Applying digital cryptographic seal to PDF exhibit...',
    ];

    for (let i = 0; i < steps.length; i++) {
      setGenerationStep(steps[i]);
      await new Promise((r) => setTimeout(r, 650));
    }

    const newId = `REP-${Math.floor(8904 + Math.random() * 90)}`;
    const newReport: ReportHistoryItem = {
      id: newId,
      name: `KhojX_Investigation_${caseId}_${Date.now()}.pdf`,
      type:
        selectedFormat === 'COURT_ADMISSIBLE'
          ? 'Courtroom Admissible Dossier'
          : selectedFormat === 'CERT_IN'
          ? 'CERT-In Regulatory Notice'
          : 'Executive Security Briefing',
      generated_at: new Date().toISOString(),
      size: '5.2 MB',
      hash: 'b78a9c018274ef91823746192038472910384719203847192038471920384719',
      status: 'VERIFIED',
    };

    setHistory([newReport, ...history]);
    setGenerating(false);
    setGenerationStep('');
    setShowPreviewModal(true);
    toast.success('Forensic Report compiled with cryptographic seal!', {
      icon: '📜',
      style: { background: '#090508', color: '#e2e8f0', border: '1px solid #FF303A' },
    });
  };

  const copyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    toast.success('Report verification hash copied!', { icon: '📋' });
  };

  const handleDownload = (name: string) => {
    const dummyContent = `KHOJX AI FORENSIC REPORT\nCase: ${caseId}\nTimestamp: ${new Date().toISOString()}\nStatus: SEALED & ADMISSIBLE UNDER SECTION 65B`;
    const element = document.createElement('a');
    const file = new Blob([dummyContent], { type: 'application/pdf' });
    element.href = URL.createObjectURL(file);
    element.download = name;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast.success(`Downloaded ${name}`);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl bg-gradient-to-r from-red-950/40 via-[#0a0507] to-black border border-red-950/80 p-5 shadow-[0_4px_25px_rgba(0,0,0,0.8)] backdrop-blur-xl">
        <div>
          <div className="flex items-center space-x-2">
            <span className="font-mono text-xs uppercase tracking-wider text-red-400 font-bold flex items-center space-x-1.5">
              <Shield size={13} className="text-red-500" />
              <span>Court-Admissible Legal Artifacts // Section 65B</span>
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white mt-1 tracking-tight font-sans">
            Forensic Dossier & Report Generator
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Export cryptographic chain-of-custody documentation, timeline exhibits, and LLM-synthesized executive briefs.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowPreviewModal(true)}
            className="flex items-center space-x-2 rounded-xl border border-red-950 bg-black/80 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-red-950/40 hover:text-white transition cursor-pointer font-mono"
          >
            <Eye size={14} className="text-red-400" />
            <span>Preview Template</span>
          </button>
        </div>
      </div>

      {/* Generation Config and Preview Split */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Report Configuration & Checklist (7 cols) */}
        <div className="rounded-2xl bg-[#090508]/85 border border-red-950/80 p-5 lg:col-span-7 space-y-5 backdrop-blur-xl shadow-[0_10px_35px_rgba(0,0,0,0.7)]">
          <h3 className="text-base font-bold text-white flex items-center space-x-2 font-mono">
            <FileText size={18} className="text-red-400" />
            <span>Report Configuration & Modules</span>
          </h3>

          {/* Format Selector */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 font-mono">
              Select Output Specification
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 font-mono">
              {[
                { id: 'COURT_ADMISSIBLE', label: 'Court Exhibit', sub: 'Section 65B Certified' },
                { id: 'CERT_IN', label: 'CERT-In Incident', sub: '6-Hour Statutory Notice' },
                { id: 'EXECUTIVE', label: 'Executive Brief', sub: 'C-Suite Impact Summary' },
              ].map((fmt) => (
                <button
                  key={fmt.id}
                  onClick={() => setSelectedFormat(fmt.id)}
                  className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                    selectedFormat === fmt.id
                      ? 'border-red-500 bg-red-950/40 text-white shadow-[0_0_15px_rgba(255,48,58,0.25)]'
                      : 'border-red-950 bg-black/80 text-slate-400 hover:border-red-600/50 hover:text-slate-200'
                  }`}
                >
                  <p className="font-bold text-xs">{fmt.label}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{fmt.sub}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Sections Checklist */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 font-mono">
              Dossier Modules to Include
            </label>
            <div className="space-y-2">
              {[
                { key: 'executiveSummary', label: 'Executive Threat Briefing & Attack Overview', req: true },
                { key: 'chainOfCustody', label: 'Cryptographic Chain of Custody & Investigator Signatures', req: true },
                { key: 'cryptoHashes', label: 'SHA-256 Merkle Ledger Evidence Integrity Table', req: false },
                { key: 'mitreKillchain', label: 'MITRE ATT&CK Matrix & Technique Correlation', req: false },
                { key: 'threatActors', label: 'Threat Actor Geolocation & Network C2 Infrastructure', req: false },
                { key: 'chronologicalTimeline', label: 'Detailed Attack Chronology with Time-stamped Actions', req: false },
                { key: 'technicalRemediation', label: 'Immediate Remediation & Containment Prescriptions', req: false },
              ].map((item) => (
                <div
                  key={item.key}
                  onClick={() => toggleSection(item.key as keyof typeof sections)}
                  className="flex items-center justify-between rounded-xl bg-black/80 border border-red-950/80 p-3 hover:bg-red-950/20 cursor-pointer transition select-none"
                >
                  <div className="flex items-center space-x-3">
                    <div
                      className={`h-4 w-4 rounded border flex items-center justify-center transition ${
                        sections[item.key as keyof typeof sections]
                          ? 'bg-red-600 border-red-500 text-white shadow-[0_0_8px_rgba(255,48,58,0.5)]'
                          : 'border-red-950 bg-black'
                      }`}
                    >
                      {sections[item.key as keyof typeof sections] && <CheckCircle2 size={13} />}
                    </div>
                    <span className="text-xs text-slate-200 font-medium">{item.label}</span>
                  </div>

                  {item.req && (
                    <span className="rounded bg-red-950/60 border border-red-800/60 px-2 py-0.5 text-[10px] font-mono text-red-300">
                      Required
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Generate Button with progress states */}
          <div className="pt-2">
            <button
              onClick={handleGenerateReport}
              disabled={generating}
              className="w-full rounded-xl bg-gradient-to-r from-red-700 via-red-600 to-red-800 hover:from-red-600 hover:to-red-700 py-3 text-sm font-bold text-white shadow-lg shadow-red-600/30 transition disabled:opacity-50 flex items-center justify-center space-x-2 cursor-pointer font-mono"
            >
              <Sparkles size={16} className="text-red-200 animate-pulse" />
              <span>{generating ? generationStep || 'Compiling Dossier...' : 'Generate Sealed Forensic Report'}</span>
            </button>
          </div>
        </div>

        {/* Right: Preview Card & Quick Export Options (5 cols) */}
        <div className="rounded-2xl bg-[#090508]/85 border border-red-950/80 p-5 lg:col-span-5 flex flex-col justify-between space-y-4 backdrop-blur-xl shadow-[0_10px_35px_rgba(0,0,0,0.7)]">
          <div>
            <h3 className="text-base font-bold text-white mb-2 font-mono">Exhibit Template Preview</h3>
            <p className="text-xs text-slate-400 mb-4">
              Formatted according to Indian Evidence Act Section 65B & ISO/IEC 27037 digital evidence standards.
            </p>

            {/* Document visual mockup */}
            <div className="rounded-xl border border-red-950 bg-black/90 p-4 font-mono text-[11px] text-slate-300 space-y-3 relative overflow-hidden shadow-inner">
              <div className="flex items-center justify-between border-b border-red-950 pb-2">
                <span className="font-bold text-red-400">KHOJX AI SECTION 65B EVIDENCE REPORT</span>
                <span className="text-[10px] text-slate-500">REF: {caseId}</span>
              </div>

              <div>
                <span className="text-slate-500">SUBJECT:</span> Apex Financial Ransomware Infiltration<br />
                <span className="text-slate-500">INVESTIGATOR:</span> Spl. Examiner Vikram Malhotra<br />
                <span className="text-slate-500">CHAIN OF CUSTODY:</span> 14 Artifacts Verified<br />
                <span className="text-slate-500">TAMPER ALARM:</span> 1 Item Flagged (EVD-9812)
              </div>

              <div className="rounded bg-[#050203] p-2 border border-red-950 text-[10px] text-slate-400 break-all">
                // CRYPTOGRAPHIC MERKLE ROOT //<br />
                0x9f8e718293bd40a92f801bcde8812e105f7789a4cd891823abce128919af0129
              </div>

              <div className="flex items-center space-x-2 pt-1 text-[10px] text-emerald-400">
                <Shield size={12} />
                <span>Digitally Sealed & Certified by KhojX AI Core</span>
              </div>
            </div>
          </div>

          {/* Quick Export formats */}
          <div className="border-t border-red-950 pt-3 font-mono">
            <span className="text-[11px] font-mono text-slate-400 block mb-2">Export Formats:</span>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleDownload(`KhojX_${caseId}_Export.pdf`)}
                className="flex items-center justify-center space-x-1.5 rounded-xl bg-black hover:bg-red-950/60 border border-red-950 p-2 text-xs text-slate-200 transition cursor-pointer"
              >
                <Download size={13} className="text-red-400" />
                <span>PDF Exhibit</span>
              </button>
              <button
                onClick={() => handleDownload(`KhojX_${caseId}_IOCs.json`)}
                className="flex items-center justify-center space-x-1.5 rounded-xl bg-black hover:bg-red-950/60 border border-red-950 p-2 text-xs text-slate-200 transition cursor-pointer"
              >
                <FileCode size={13} className="text-red-400" />
                <span>JSON / STIX</span>
              </button>
              <button
                onClick={() => handleDownload(`KhojX_${caseId}_Timeline.csv`)}
                className="flex items-center justify-center space-x-1.5 rounded-xl bg-black hover:bg-red-950/60 border border-red-950 p-2 text-xs text-slate-200 transition cursor-pointer"
              >
                <FileSpreadsheet size={13} className="text-emerald-400" />
                <span>CSV Timeline</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Report History Table */}
      <div className="rounded-2xl bg-[#090508]/85 border border-red-950/80 p-5 backdrop-blur-xl shadow-[0_10px_35px_rgba(0,0,0,0.7)]">
        <div className="flex items-center justify-between pb-4 border-b border-red-950">
          <div>
            <h3 className="text-base font-bold text-white font-mono">Generated Reports Archive</h3>
            <p className="text-xs text-slate-400">
              Historical sealed dossiers available for law enforcement and legal audit
            </p>
          </div>
          <span className="font-mono text-xs text-red-400">{history.length} Sealed Exhibits</span>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-red-950 text-slate-500 uppercase tracking-wider text-[11px]">
                <th className="pb-3 font-semibold">Report ID</th>
                <th className="pb-3 font-semibold">Dossier Name</th>
                <th className="pb-3 font-semibold">Type</th>
                <th className="pb-3 font-semibold">Generated</th>
                <th className="pb-3 font-semibold">SHA-256 Seal</th>
                <th className="pb-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-red-950/40">
              {history.map((rep) => (
                <tr key={rep.id} className="hover:bg-red-950/20 transition">
                  <td className="py-3.5 font-mono font-bold text-red-400">{rep.id}</td>
                  <td className="py-3.5 font-mono font-semibold text-white">{rep.name}</td>
                  <td className="py-3.5 text-slate-300 font-sans">{rep.type}</td>
                  <td className="py-3.5 font-mono text-[11px] text-slate-400">
                    {new Date(rep.generated_at).toLocaleDateString()} {new Date(rep.generated_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </td>
                  <td className="py-3.5 font-mono text-[11px] text-slate-400">
                    <div className="flex items-center space-x-1">
                      <span>{rep.hash.substring(0, 10)}...</span>
                      <button
                        onClick={() => copyHash(rep.hash)}
                        className="text-slate-500 hover:text-red-400 p-0.5 cursor-pointer"
                        title="Copy Seal Hash"
                      >
                        <Copy size={12} />
                      </button>
                    </div>
                  </td>
                  <td className="py-3.5 text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => setShowPreviewModal(true)}
                        className="rounded-lg bg-black hover:bg-red-950 border border-red-950 px-2.5 py-1 text-slate-200 transition cursor-pointer"
                      >
                        View
                      </button>
                      <button
                        onClick={() => handleDownload(rep.name)}
                        className="flex items-center space-x-1 rounded-lg bg-red-950/60 hover:bg-red-900 border border-red-700/60 px-2.5 py-1 text-red-300 transition cursor-pointer shadow-sm"
                      >
                        <Download size={12} />
                        <span>Download</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Full Courtroom Exhibit Preview Modal */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in">
          <div className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-2xl border border-red-900/80 bg-[#090508] p-6 shadow-2xl backdrop-blur-2xl">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-red-950 pb-4 shrink-0 font-mono">
              <div className="flex items-center space-x-2">
                <Shield size={20} className="text-red-400" />
                <h3 className="text-lg font-bold text-white font-mono">
                  EXHIBIT KHOJ-2024-089 // DIGITAL FORENSIC DOSSIER
                </h3>
              </div>
              <button
                onClick={() => setShowPreviewModal(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-red-950 hover:text-white cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Document Content Reader */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6 font-mono text-xs text-slate-300 bg-black/80 rounded-xl border border-red-950 my-4 leading-relaxed">
              <div className="text-center border-b border-red-950 pb-4">
                <h2 className="text-base font-bold text-white">REPUBLIC OF INDIA / CERT-In FORENSIC LABS</h2>
                <p className="text-slate-400 text-[11px]">CERTIFICATE OF EVIDENCE UNDER SECTION 65B OF INDIAN EVIDENCE ACT & SECTION 63 BSA</p>
                <p className="text-red-400 font-bold mt-1">CASE REFERENCE: {caseId}</p>
              </div>

              <div>
                <h4 className="text-red-400 font-bold text-sm mb-1 uppercase tracking-wider">
                  1. Executive Brief & Forensic Summary
                </h4>
                <p>
                  On 12 October 2024, KhojX AI initiated automated continuous monitoring and ingested 14 digital evidence items following suspected ransomware staging at Apex Financial Corp. Multi-source correlation identified external infiltration originating from IP address 185.220.101.5, which executed credential brute-forcing against perimeter SSH bastions. Following breach, local service account APEX-CORP\svc_backup was leveraged to execute in-memory LSASS credential harvesting and active defense evasion via syslog deletion.
                </p>
              </div>

              <div>
                <h4 className="text-red-400 font-bold text-sm mb-1 uppercase tracking-wider">
                  2. Chain of Custody & Evidence Tamper Verification
                </h4>
                <table className="w-full text-left text-[11px] border border-red-950">
                  <thead>
                    <tr className="bg-red-950/40 border-b border-red-950 text-slate-400">
                      <th className="p-2">Artifact ID</th>
                      <th className="p-2">Filename</th>
                      <th className="p-2">Source</th>
                      <th className="p-2">Integrity Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-red-950/60">
                    <tr>
                      <td className="p-2 text-red-400">EVD-9812</td>
                      <td className="p-2">var_log_auth_corrupted.log</td>
                      <td className="p-2">AUTH_LOG</td>
                      <td className="p-2 text-red-400 font-bold">TAMPERED (Hash mismatch)</td>
                    </tr>
                    <tr>
                      <td className="p-2 text-red-400">EVD-9813</td>
                      <td className="p-2">mimikatz_dump_memory.raw</td>
                      <td className="p-2">MEMORY_DUMP</td>
                      <td className="p-2 text-emerald-400 font-bold">VERIFIED (Sealed)</td>
                    </tr>
                    <tr>
                      <td className="p-2 text-red-400">EVD-9814</td>
                      <td className="p-2">pcap_dns_tunnel_exfil.pcap</td>
                      <td className="p-2">NETWORK</td>
                      <td className="p-2 text-emerald-400 font-bold">VERIFIED (Sealed)</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div>
                <h4 className="text-red-400 font-bold text-sm mb-1 uppercase tracking-wider">
                  3. MITRE ATT&CK Framework Mapping
                </h4>
                <p>
                  - T1078.003: Valid Accounts (Compromised svc_backup SSH credentials)<br />
                  - T1070.002: Indicator Removal on Host (Tampered /var/log/syslog)<br />
                  - T1003.001: OS Credential Dumping (LSASS memory injected by PowerShell)<br />
                  - T1048.003: Exfiltration Over DNS (418.5 MB tunnel to c2-exfil-node.darkops.io)<br />
                  - T1486: Data Encrypted for Impact (Staged LockBit 3.0 DLL at C:\Windows\Temp)
                </p>
              </div>

              <div className="border-t border-red-950 pt-3 flex justify-between items-center text-[11px] text-slate-500">
                <span>DIGITAL SIGNATURE: 0x89a19c...fe91a0</span>
                <span>VERIFIED BY KHOJX AI v3.8</span>
              </div>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center justify-between border-t border-red-950 pt-4 shrink-0 font-mono">
              <span className="font-mono text-xs text-slate-400">
                Cryptographic Seal: Merkle DAG Block #84912
              </span>
              <div className="flex space-x-2">
                <button
                  onClick={() => setShowPreviewModal(false)}
                  className="rounded-xl border border-red-950 px-4 py-2 text-xs text-slate-300 hover:bg-red-950/40 transition cursor-pointer"
                >
                  Close
                </button>
                <button
                  onClick={() => {
                    handleDownload(`KhojX_${caseId}_Exhibit.pdf`);
                    setShowPreviewModal(false);
                  }}
                  className="rounded-xl bg-gradient-to-r from-red-700 to-red-600 hover:from-red-600 hover:to-red-500 px-4 py-2 text-xs font-bold text-white transition flex items-center space-x-1.5 shadow-lg shadow-red-600/30 cursor-pointer"
                >
                  <Download size={14} />
                  <span>Download Signed PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
