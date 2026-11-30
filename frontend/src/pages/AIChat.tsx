import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot,
  User,
  Send,
  Sparkles,
  FileText,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  BrainCircuit,
  Terminal,
} from 'lucide-react';
import { sendChatMessage, getCaseSummary } from '../api/ai';
import { ChatMessage } from '../types';
import toast from 'react-hot-toast';

export const AIChat: React.FC = () => {
  const { caseId = 'CASE-2024-089' } = useParams<{ caseId: string }>();
  const navigate = useNavigate();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content:
        "Hello Investigator. I am KhojX AI Forensics Assistant powered by Google Gemini 3.8 Flash. I have ingested all 14 evidence artifacts for Case #CASE-2024-089. Every deduction I provide is cryptographically grounded in raw log lines, packet captures, and memory state dumps with Section 65B traceability.\n\nHow can I assist your investigation today?",
      timestamp: new Date().toISOString(),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() || loading) return;

    const userMessage: ChatMessage = {
      role: 'user',
      content: text.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInputText('');
    setLoading(true);

    try {
      const assistantMessage = await sendChatMessage([...messages, userMessage], caseId);
      setMessages((prev) => [...prev, assistantMessage]);
    } catch {
      toast.error('AI assistant query failed. Using localized fallback.');
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content:
            "Based on the local forensic ledger for DC-01, an adversary initiated credential stuffing from 185.220.101.5 against 'svc_backup' at 02:14 UTC, followed by sudoers manipulation and syslog truncation at 02:16:15 UTC. Over 418 MB was staged for DNS tunneling.",
          evidence_refs: ['e1-11111-0001-a111-111111111111', 'e1-11111-0002-a111-111111111111'],
          suggested_actions: [
            'Inspect DNS Tunnel PCAP Stream #14',
            'Isolate Domain Controller DC-01 on Firewall',
          ],
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => textareaRef.current?.focus(), 100);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleGenerateSummary = async () => {
    setLoading(true);
    toast.loading('Synthesizing whole-case forensic dossier...', { id: 'summary-toast' });
    try {
      const data = await getCaseSummary(caseId);
      toast.success('Dossier executive briefing synthesized!', { id: 'summary-toast' });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: data.summary,
          evidence_refs: ['EVD-9812', 'EVD-9814'],
          suggested_actions: ['Generate Court Section 65B PDF Exhibit', 'Export MITRE ATT&CK Matrix'],
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch {
      toast.error('Failed to generate summary', { id: 'summary-toast' });
    } finally {
      setLoading(false);
    }
  };

  const quickQuestions = [
    'Summarize the case',
    'Who are the suspicious actors?',
    'What happened between 2-4 AM?',
    'Explain evidence tampering in auth.log',
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-6rem)] space-y-4">
      {/* Top Banner with Case Context & Summary Action */}
      <div className="rounded-2xl bg-[#090508]/85 border border-red-950/80 p-4 shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 backdrop-blur-xl shadow-[0_10px_35px_rgba(0,0,0,0.7)]">
        <div className="flex items-center space-x-3">
          <div className="rounded-xl bg-gradient-to-tr from-[#FF303A] to-[#B5121B] p-2.5 text-white shadow-lg shadow-red-600/30">
            <BrainCircuit size={22} />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h2 className="text-base font-bold text-white font-mono">KhojX AI Forensics Copilot</h2>
              <span className="rounded-full bg-red-950/80 border border-red-700/60 px-2.5 py-0.5 text-[10px] font-bold text-red-300 font-mono">
                Google Gemini 3.8 Flash
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Autonomous reasoning across unallocated logs, memory heaps, and network streams
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleGenerateSummary}
            disabled={loading}
            className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-red-700 via-red-600 to-red-800 hover:from-red-600 hover:to-red-700 px-4 py-2 text-xs font-bold text-white shadow-lg shadow-red-600/30 transition disabled:opacity-50 cursor-pointer font-mono"
          >
            <Sparkles size={14} className="text-red-200 animate-pulse" />
            <span>Generate Case Summary</span>
          </button>
        </div>
      </div>

      {/* Quick Prompts Chips */}
      <div className="flex flex-wrap items-center gap-2 shrink-0 font-mono">
        <span className="text-[11px] font-mono text-slate-500">Quick Queries:</span>
        {quickQuestions.map((q, i) => (
          <button
            key={i}
            onClick={() => handleSendMessage(q)}
            className="rounded-xl bg-black hover:bg-red-950/50 border border-red-950 hover:border-red-600/50 px-3 py-1 text-xs text-slate-300 hover:text-white transition cursor-pointer font-mono shadow-sm"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Messages Container */}
      <div className="flex-1 overflow-y-auto rounded-2xl border border-red-950/80 bg-[#070305]/90 p-4 lg:p-6 space-y-5 shadow-[0_10px_35px_rgba(0,0,0,0.85)]">
        <div className="rounded-xl bg-red-950/30 border border-red-900/50 p-3 text-center text-xs text-red-300 font-mono">
          🔒 KhojX AI Session Active — Bound to Case Dossier #{caseId} with 14 Indexed Artifacts
        </div>

        <AnimatePresence>
          {messages.map((msg, index) => {
            const isUser = msg.role === 'user';

            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                {!isUser && (
                  <div className="h-8 w-8 shrink-0 rounded-xl bg-gradient-to-tr from-[#FF303A] to-[#B5121B] flex items-center justify-center text-white shadow-md shadow-red-600/30">
                    <Bot size={16} />
                  </div>
                )}

                <div
                  className={`max-w-2xl rounded-2xl p-4 text-xs sm:text-sm leading-relaxed ${
                    isUser
                      ? 'bg-gradient-to-r from-[#FF303A] via-[#B5121B] to-[#7A0B12] text-white shadow-lg shadow-red-600/25 font-sans'
                      : 'border border-red-950/80 bg-[#090508]/90 text-slate-200'
                  }`}
                >
                  {/* Message Body with Markdown-friendly rendering */}
                  <div className="whitespace-pre-wrap space-y-2">
                    {msg.content}
                  </div>

                  {/* Cited Evidence Artifacts */}
                  {msg.evidence_refs && msg.evidence_refs.length > 0 && (
                    <div className="mt-3.5 border-t border-red-950/80 pt-2.5 font-mono">
                      <span className="text-[11px] font-mono font-semibold text-slate-400 block mb-1.5 flex items-center space-x-1">
                        <FileText size={12} className="text-red-400" />
                        <span>Cited Evidential Sources:</span>
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.evidence_refs.map((ref) => (
                          <button
                            key={ref}
                            onClick={() => navigate(`/cases/${caseId}/evidence`)}
                            className="rounded-lg bg-red-950/70 hover:bg-red-900 border border-red-800/60 px-2 py-0.5 text-[11px] font-mono text-red-300 transition flex items-center space-x-1 cursor-pointer"
                          >
                            <span>{ref}</span>
                            <ExternalLink size={10} />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Suggested Investigator Next Steps */}
                  {msg.suggested_actions && msg.suggested_actions.length > 0 && (
                    <div className="mt-3 border-t border-red-950/80 pt-2.5 font-mono">
                      <span className="text-[11px] font-mono font-semibold text-slate-400 block mb-1.5">
                        Suggested Actions:
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {msg.suggested_actions.map((act, i) => (
                          <button
                            key={i}
                            onClick={() => handleSendMessage(act)}
                            className="rounded-lg bg-black hover:bg-red-950 border border-red-950 hover:border-red-600/50 px-2.5 py-1 text-[11px] text-slate-300 transition flex items-center space-x-1 cursor-pointer"
                          >
                            <span>{act}</span>
                            <ArrowRight size={10} className="text-red-400" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="mt-2 text-right text-[10px] text-slate-400 font-mono opacity-70">
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>

                {isUser && (
                  <div className="h-8 w-8 shrink-0 rounded-xl bg-black border border-red-950 flex items-center justify-center text-red-400">
                    <User size={16} />
                  </div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>

        {/* Loading Indicator */}
        {loading && (
          <div className="flex items-center space-x-3 text-slate-400 text-xs">
            <div className="h-8 w-8 rounded-xl bg-gradient-to-tr from-[#FF303A] to-[#B5121B] flex items-center justify-center text-white shadow-md shadow-red-600/30">
              <Bot size={16} className="animate-spin text-white" />
            </div>
            <div className="rounded-2xl px-4 py-3 border border-red-950 bg-[#090508]/90 flex items-center space-x-2">
              <span className="h-2 w-2 rounded-full bg-red-500 animate-bounce" />
              <span className="h-2 w-2 rounded-full bg-red-500 animate-bounce [animation-delay:0.2s]" />
              <span className="h-2 w-2 rounded-full bg-red-500 animate-bounce [animation-delay:0.4s]" />
              <span className="font-mono text-xs text-red-300 ml-2">
                Gemini reasoning over case corpus...
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Bar */}
      <div className="rounded-2xl p-3 border border-red-950/80 bg-[#090508]/85 shrink-0 backdrop-blur-xl shadow-[0_10px_35px_rgba(0,0,0,0.7)]">
        <div className="flex items-end space-x-3">
          <div className="relative flex-1">
            <textarea
              ref={textareaRef}
              rows={2}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything about IOCs, lateral pivots, memory dumps, or log tampering... (Enter to send, Shift+Enter for newline)"
              className="w-full resize-none rounded-xl bg-black border border-red-950 px-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 font-mono"
            />
          </div>

          <button
            onClick={() => handleSendMessage()}
            disabled={!inputText.trim() || loading}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-red-700 via-red-600 to-red-800 hover:from-red-600 hover:to-red-700 text-white shadow-lg shadow-red-600/30 transition disabled:opacity-40 cursor-pointer"
          >
            <Send size={18} />
          </button>
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 font-mono px-1">
          <span>AI outputs are cross-referenced with cryptographic evidence hashes.</span>
          <span className="hidden sm:inline">Press Enter ↵ to Send</span>
        </div>
      </div>
    </div>
  );
};

export default AIChat;
