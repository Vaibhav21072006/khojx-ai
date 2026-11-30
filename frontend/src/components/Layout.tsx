import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate, useParams } from 'react-router-dom';
import Sidebar from './Sidebar';
import NewCaseModal from './NewCaseModal';
import { ShieldAlert, Activity, Menu } from 'lucide-react';
import { Case } from '../types';

export const Layout: React.FC = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [newCaseModalOpen, setNewCaseModalOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams<{ caseId?: string }>();

  const urlMatch = location.pathname.match(/\/cases\/([^/]+)/);
  const currentCaseId = params.caseId || (urlMatch ? urlMatch[1] : 'CASE-2024-089');

  const handleCaseCreated = (newCase: Case) => {
    navigate(`/cases/${newCase.id}/evidence`);
  };

  // Determine current page title
  const getPageInfo = () => {
    if (location.pathname === '/') return { title: 'Security Operations & Forensics Overview', section: 'SOC Dashboard' };
    if (location.pathname.includes('/evidence')) return { title: 'Evidence Vault & Tamper Verification', section: 'Evidence Ingestion' };
    if (location.pathname.includes('/timeline')) return { title: 'Unified Incident Chronology & MITRE Map', section: 'Attack Timeline' };
    if (location.pathname.includes('/graph')) return { title: 'Graph Relationship & Lateral Movement Visualizer', section: 'Incident Graph' };
    if (location.pathname.includes('/ai')) return { title: 'Autonomous Forensics Agent (Google Gemini)', section: 'AI Copilot' };
    if (location.pathname.includes('/report')) return { title: 'Courtroom-Admissible Dossier Generator', section: 'Forensic Reports' };
    return { title: 'Forensics Investigation', section: 'Operations' };
  };

  const { title, section } = getPageInfo();

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#050508] text-slate-100">
      {/* Mobile Sidebar Overlay */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/80 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar for Desktop & Mobile Drawer */}
      <div
        className={`fixed inset-y-0 left-0 z-50 flex h-full transform transition-transform duration-300 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <Sidebar
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed(!collapsed)}
          onOpenNewCaseModal={() => {
            setNewCaseModalOpen(true);
            setMobileMenuOpen(false);
          }}
        />
      </div>

      {/* Main Content Container */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        {/* Top Header Bar */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-red-950/70 bg-[#080507]/95 px-4 lg:px-6 backdrop-blur-md z-20">
          <div className="flex items-center space-x-3 min-w-0">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-lg p-2 text-slate-400 hover:bg-red-950/40 hover:text-white lg:hidden cursor-pointer"
            >
              <Menu size={20} />
            </button>

            <div className="min-w-0">
              <div className="flex items-center space-x-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-red-400 font-semibold">
                  {section}
                </span>
                <span className="text-red-950">•</span>
                <span className="hidden sm:inline-block font-mono text-xs text-slate-400">
                  {currentCaseId}
                </span>
              </div>
              <h1 className="truncate text-sm sm:text-base font-bold text-white tracking-tight font-mono">
                {title}
              </h1>
            </div>
          </div>

          {/* Right Header Badges and Actions */}
          <div className="flex items-center space-x-3 shrink-0">
            {/* Live Threat Telemetry Badge */}
            <div className="hidden md:flex items-center space-x-2 rounded-full bg-black border border-red-950/80 px-3 py-1 text-xs">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              <span className="font-mono text-[11px] text-slate-300">SOC ENGINE: ARMED</span>
            </div>

            {/* AI Status */}
            <div className="hidden sm:flex items-center space-x-1.5 rounded-full bg-red-950/60 border border-red-700/60 px-3 py-1 text-xs text-red-300 font-medium font-mono">
              <Activity size={13} className="text-red-500 animate-pulse" />
              <span>Gemini 3.8 Flash</span>
            </div>

            {/* Quick Case Button */}
            <button
              onClick={() => setNewCaseModalOpen(true)}
              className="flex items-center space-x-1.5 rounded-lg bg-gradient-to-r from-red-700 via-red-600 to-red-800 hover:from-red-600 hover:to-red-700 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg shadow-red-600/30 transition-all font-mono cursor-pointer"
            >
              <span>+ New Case</span>
            </button>
          </div>
        </header>

        {/* Dynamic Route Content Area with Custom Scrollbar */}
        <main className="relative flex-1 overflow-y-auto p-4 lg:p-6 bg-[#050505]">
          {/* Subtle Ambient Red Telemetry Background for All Pages */}
          <div
            className="fixed inset-0 pointer-events-none opacity-25 bg-cover bg-center mix-blend-screen z-0"
            style={{ backgroundImage: "url('/images/forensic-bg.png')" }}
          />
          <div className="relative z-10">
            <Outlet />
          </div>
        </main>
      </div>

      {/* New Case Creation Modal */}
      <NewCaseModal
        isOpen={newCaseModalOpen}
        onClose={() => setNewCaseModalOpen(false)}
        onCaseCreated={handleCaseCreated}
      />
    </div>
  );
};

export default Layout;
