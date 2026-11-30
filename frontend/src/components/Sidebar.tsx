import React, { useState, useEffect } from 'react';
import { NavLink, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  LayoutDashboard,
  Shield,
  ShieldAlert,
  FileSearch,
  History,
  Share2,
  Bot,
  FileCheck,
  ChevronDown,
  Plus,
  ChevronLeft,
  ChevronRight,
  FolderLock,
  Sparkles,
} from 'lucide-react';
import { getCases } from '../api/cases';
import { Case } from '../types';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  onOpenNewCaseModal: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  collapsed,
  onToggleCollapse,
  onOpenNewCaseModal,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams<{ caseId?: string }>();

  // Extract active case ID from URL if present
  const urlMatch = location.pathname.match(/\/cases\/([^/]+)/);
  const activeCaseId = params.caseId || (urlMatch ? urlMatch[1] : 'CASE-2024-089');

  const [cases, setCases] = useState<Case[]>([]);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    getCases().then((data) => setCases(data));
  }, []);

  const activeCase = cases.find((c) => c.id === activeCaseId) || cases[0];

  const handleCaseChange = (caseId: string) => {
    setDropdownOpen(false);
    const pathParts = location.pathname.split('/');
    if (pathParts.length > 3) {
      const subPage = pathParts[3];
      navigate(`/cases/${caseId}/${subPage}`);
    } else {
      navigate(`/cases/${caseId}/evidence`);
    }
  };

  const navItems = [
    {
      to: '/',
      label: 'Cinematic Showcase',
      icon: Sparkles,
      badge: 'Cinema',
    },
    {
      to: '/dashboard',
      label: 'SOC Dashboard',
      icon: LayoutDashboard,
      exact: true,
    },
    {
      to: `/cases/${activeCaseId}/evidence`,
      label: 'Evidence Locker',
      icon: FileSearch,
    },
    {
      to: `/cases/${activeCaseId}/timeline`,
      label: 'Attack Timeline',
      icon: History,
    },
    {
      to: `/cases/${activeCaseId}/graph`,
      label: 'Incident Graph',
      icon: Share2,
    },
    {
      to: `/cases/${activeCaseId}/ai`,
      label: 'AI Forensics Copilot',
      icon: Bot,
      badge: 'Gemini',
    },
    {
      to: `/cases/${activeCaseId}/report`,
      label: 'Courtroom Reports',
      icon: FileCheck,
    },
  ];

  return (
    <aside
      className={`relative flex flex-col border-r border-red-950/70 bg-[#050508] transition-all duration-300 z-30 select-none ${
        collapsed ? 'w-20' : 'w-72'
      }`}
    >
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-red-950/70 px-4">
        <div className="flex items-center space-x-3 overflow-hidden">
          <img
            src="/khoj_icon.png"
            alt="KhojX AI Logo"
            className="h-9 w-9 shrink-0 rounded-xl object-cover border border-red-500/60 shadow-[0_0_15px_rgba(255,30,45,0.45)]"
          />
          {!collapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-mono text-base font-extrabold tracking-wider text-white">
                Khoj<span className="text-red-500">X AI</span>
              </span>
              <span className="text-[9px] uppercase tracking-widest text-red-400 font-semibold truncate">
                Forensics Engine
              </span>
            </div>
          )}
        </div>

        {/* Toggle Collapse Button */}
        <button
          onClick={onToggleCollapse}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-950/40 hover:text-red-400 transition-colors cursor-pointer"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      {/* Active Case Selector */}
      <div className="border-b border-red-950/70 p-3">
        {!collapsed ? (
          <div className="relative">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 flex items-center space-x-1">
                <FolderLock size={12} className="text-red-400" />
                <span>Active Dossier</span>
              </span>
              <button
                onClick={onOpenNewCaseModal}
                className="flex items-center space-x-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-red-400 hover:bg-red-950/60 transition-colors cursor-pointer"
                title="Create New Case"
              >
                <Plus size={12} />
                <span>New</span>
              </button>
            </div>

            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex w-full items-center justify-between rounded-xl border border-red-950/80 bg-black/80 px-3 py-2 text-left text-xs transition hover:border-red-600/50 hover:bg-red-950/20 cursor-pointer"
            >
              <div className="min-w-0 pr-2">
                <div className="flex items-center space-x-2">
                  <span className="font-mono font-bold text-red-400 text-xs">
                    {activeCase?.id || activeCaseId}
                  </span>
                  <span
                    className={`h-2 w-2 rounded-full ${
                      activeCase?.status === 'OPEN'
                        ? 'bg-amber-400'
                        : activeCase?.status === 'IN_PROGRESS'
                        ? 'bg-emerald-400'
                        : 'bg-slate-500'
                    }`}
                  />
                </div>
                <p className="truncate text-slate-300 font-medium text-[11px] mt-0.5">
                  {activeCase?.title || 'Apex Financial Infiltration'}
                </p>
              </div>
              <ChevronDown
                size={14}
                className={`shrink-0 text-slate-400 transition-transform ${
                  dropdownOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {dropdownOpen && (
              <div className="absolute left-0 right-0 top-full mt-1.5 z-50 max-h-60 overflow-y-auto rounded-xl border border-red-900/70 bg-[#070508] p-1.5 shadow-2xl backdrop-blur-md">
                {cases.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => handleCaseChange(c.id)}
                    className={`flex w-full flex-col rounded-lg p-2 text-left transition-colors cursor-pointer ${
                      c.id === activeCaseId
                        ? 'bg-red-950/60 border border-red-600/50 text-white'
                        : 'text-slate-300 hover:bg-red-950/30'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-red-400">{c.id}</span>
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-black text-slate-400 border border-red-950">
                        {c.status}
                      </span>
                    </div>
                    <span className="truncate text-xs text-slate-200 mt-0.5">{c.title}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="flex justify-center">
            <button
              onClick={() => onToggleCollapse()}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-black border border-red-950 text-red-400 hover:border-red-600/50 cursor-pointer"
              title={`Active Case: ${activeCaseId}`}
            >
              <FolderLock size={18} />
            </button>
          </div>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1.5 p-3 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? location.pathname === item.to
            : location.pathname.startsWith(item.to);

          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={`group flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'bg-red-950/50 text-red-300 border border-red-600/50 shadow-[0_0_15px_rgba(255,30,45,0.25)]'
                  : 'text-slate-400 hover:bg-red-950/20 hover:text-slate-100'
              } ${collapsed ? 'justify-center px-2' : 'justify-between'}`}
              title={collapsed ? item.label : undefined}
            >
              <div className="flex items-center space-x-3 min-w-0">
                <Icon
                  size={19}
                  className={`shrink-0 transition-colors ${
                    isActive ? 'text-red-500' : 'text-slate-400 group-hover:text-red-300'
                  }`}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </div>

              {!collapsed && item.badge && (
                <span className="rounded-full bg-red-950/80 border border-red-700/60 px-2 py-0.5 text-[10px] font-semibold text-red-300">
                  {item.badge}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Integrity & System Status Footer */}
      <div className="border-t border-red-950/70 p-3">
        {!collapsed ? (
          <div className="rounded-xl bg-black/90 border border-red-950/80 p-3">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-slate-400 font-mono text-[11px] flex items-center space-x-1">
                <Shield size={12} className="text-emerald-400" />
                <span>DAG LEDGER</span>
              </span>
              <span className="flex items-center space-x-1 text-emerald-400 font-semibold text-[11px]">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                <span>ONLINE</span>
              </span>
            </div>
            <p className="text-[10px] text-slate-500 font-mono truncate">
              SHA-256 Merkle Root: 0x9f8e...3b12
            </p>
          </div>
        ) : (
          <div className="flex justify-center">
            <span className="relative flex h-3 w-3">
              <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
            </span>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;
