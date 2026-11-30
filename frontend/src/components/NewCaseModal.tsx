import React, { useState } from 'react';
import { X, FolderPlus, Shield, User, FileText } from 'lucide-react';
import { createCase } from '../api/cases';
import { Case } from '../types';
import toast from 'react-hot-toast';

interface NewCaseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCaseCreated: (newCase: Case) => void;
}

export const NewCaseModal: React.FC<NewCaseModalProps> = ({
  isOpen,
  onClose,
  onCaseCreated,
}) => {
  const [title, setTitle] = useState('');
  const [investigator, setInvestigator] = useState('Agent Vikram Malhotra (CERT-In)');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'OPEN' | 'IN_PROGRESS'>('OPEN');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Please enter a case title');
      return;
    }

    setLoading(true);
    try {
      const created = await createCase({
        title,
        description,
        investigator,
        status,
      });
      toast.success(`Case ${created.id} initiated successfully!`, {
        icon: '🛡️',
        style: {
          background: '#090508',
          color: '#e2e8f0',
          border: '1px solid #FF303A',
        },
      });
      onCaseCreated(created);
      onClose();
      setTitle('');
      setDescription('');
    } catch {
      toast.error('Failed to create case');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg rounded-2xl border border-red-900/80 bg-[#090508] p-6 shadow-2xl backdrop-blur-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-red-950 pb-4">
          <div className="flex items-center space-x-3">
            <div className="rounded-xl bg-red-950/80 p-2 text-red-400 border border-red-800/80 shadow-[0_0_15px_rgba(255,48,58,0.25)]">
              <FolderPlus size={20} />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white font-mono">Initiate Forensic Investigation</h3>
              <p className="text-xs text-slate-400 font-sans">Open a new cryptographically secured case dossier</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-950 hover:text-white transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 font-mono">
              Case Title *
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Operation RedHawk: Cobalt Strike Infiltration"
                className="w-full rounded-xl bg-black border border-red-950 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 font-mono">
              Lead Investigator
            </label>
            <div className="relative flex items-center">
              <User size={16} className="absolute left-3.5 text-slate-500" />
              <input
                type="text"
                value={investigator}
                onChange={(e) => setInvestigator(e.target.value)}
                className="w-full rounded-xl bg-black border border-red-950 pl-10 pr-4 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 font-mono">
                Initial Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as 'OPEN' | 'IN_PROGRESS')}
                className="w-full rounded-xl bg-black border border-red-950 px-3 py-2.5 text-sm text-white focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 font-mono cursor-pointer"
              >
                <option value="OPEN">OPEN (Triage)</option>
                <option value="IN_PROGRESS">IN_PROGRESS (Active)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 font-mono">
                Ledger Chain
              </label>
              <div className="flex items-center h-[42px] rounded-xl bg-black border border-red-950 px-3 text-xs text-red-400 font-mono">
                <Shield size={14} className="mr-1.5 text-red-500" />
                <span>KhojX-DAG-v2</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5 font-mono">
              Case Brief & Objectives
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide context regarding attack vectors, suspect endpoints, or indicators of compromise..."
              className="w-full rounded-xl bg-black border border-red-950 px-4 py-2 text-sm text-white placeholder-slate-500 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 font-mono"
            />
          </div>

          <div className="mt-6 flex items-center justify-end space-x-3 border-t border-red-950 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-red-950 px-4 py-2 text-sm text-slate-300 hover:bg-red-950/40 transition-colors cursor-pointer font-mono"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-gradient-to-r from-red-700 via-red-600 to-red-800 hover:from-red-600 hover:to-red-700 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-red-600/30 focus:outline-none transition-all disabled:opacity-50 cursor-pointer font-mono"
            >
              {loading ? 'Creating...' : 'Create Case Dossier'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewCaseModal;
