import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  ShieldAlert,
  Hash,
  Scan,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Lock,
  FileCode,
  FileCheck2,
} from 'lucide-react';
import { cyberAudio } from '../../utils/cyberAudio';

export const IntegrityChamberSection: React.FC = () => {
  const [isTampered, setIsTampered] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [verificationStage, setVerificationStage] = useState<number>(3); // 1: Collected, 2: Hash Generated, 3: Verified

  const originalHash = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
  const tamperedHash = 'a9f24b4298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852e118';

  const currentHash = isTampered ? tamperedHash : originalHash;
  const isMatch = !isTampered;

  const handleSimulateTamper = () => {
    cyberAudio.playScanTone();
    setIsScanning(true);
    setTimeout(() => {
      setIsTampered(!isTampered);
      setIsScanning(false);
      if (!isTampered) {
        cyberAudio.playChirp(280, 0.2, 'sawtooth');
      } else {
        cyberAudio.playVerifySuccess();
      }
    }, 700);
  };

  const handleRecompute = () => {
    cyberAudio.playScanTone();
    setIsScanning(true);
    setVerificationStage(1);
    setTimeout(() => {
      setVerificationStage(2);
      cyberAudio.playChirp(600, 0.05);
      setTimeout(() => {
        setVerificationStage(3);
        setIsScanning(false);
        setIsTampered(false);
        cyberAudio.playVerifySuccess();
      }, 600);
    }, 600);
  };

  return (
    <section id="integrity" className="relative py-28 px-4 sm:px-6 lg:px-8 bg-[#070A12] overflow-hidden">
      <div className="max-w-6xl mx-auto space-y-16">
        {/* Section Header */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-400 text-xs font-mono">
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            <span>CRYPTOGRAPHIC CHAIN OF CUSTODY</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            “Verify Before You{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
              Investigate.”
            </span>
          </h2>

          <p className="text-base sm:text-lg text-slate-400 font-light">
            In digital forensics, an unverified log is inadmissible hearsay. Khoj AI seals every artifact
            at the moment of collection with SHA-256 cryptographic hashing to guarantee courtroom admissibility.
          </p>
        </div>

        {/* Verification Chamber Container */}
        <div className="relative rounded-3xl bg-gradient-to-b from-slate-900/90 via-[#0B1120] to-slate-950 border border-slate-800 p-6 sm:p-10 shadow-[0_0_60px_rgba(0,0,0,0.8)] backdrop-blur-2xl">
          {/* Subtle chamber glow */}
          <div
            className={`absolute inset-0 rounded-3xl opacity-20 blur-3xl pointer-events-none transition-all duration-700 ${
              isMatch ? 'bg-emerald-500/30' : 'bg-red-500/30'
            }`}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Artifact File in Scanning Chamber */}
            <div className="lg:col-span-5 relative">
              <div className="rounded-2xl bg-slate-950 border border-slate-800 p-6 relative overflow-hidden group">
                {/* Scanning laser beam animation */}
                <div
                  className={`absolute left-0 right-0 h-1 shadow-[0_0_15px] pointer-events-none transition-opacity ${
                    isScanning ? 'opacity-100' : 'opacity-40 animate-scanner'
                  } ${
                    isMatch
                      ? 'bg-cyan-400 shadow-cyan-400'
                      : 'bg-red-500 shadow-red-500'
                  }`}
                />

                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                    <div className="flex items-center space-x-2">
                      <FileCode className="w-4 h-4 text-cyan-400" />
                      <span className="font-mono text-xs text-slate-200">
                        var_log_auth_seized.log
                      </span>
                    </div>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                      429 KB
                    </span>
                  </div>

                  {/* Sample content in chamber */}
                  <div className="font-mono text-[10px] text-slate-400 space-y-1.5 leading-relaxed bg-slate-900/50 p-3 rounded-lg border border-slate-800/80">
                    <div>[02:14:03] sshd: Failed login for admin from 198.51.100.44</div>
                    <div className={isTampered ? 'text-red-400 bg-red-950/40 px-1 rounded' : ''}>
                      [02:15:44] sudo: dev_vikram: COMMAND=/bin/bash
                    </div>
                    <div className={isTampered ? 'text-red-400 font-bold bg-red-950/60 px-1 rounded' : 'text-slate-500'}>
                      {isTampered
                        ? '[TAMPERED OFFSET 0x0041F0: rm -rf /var/log/syslog*]'
                        : '[SEALED RAW SYSLOG BLOCK OFFSET 0x0041F0]'}
                    </div>
                  </div>

                  {/* Tamper Simulation Toggle */}
                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={handleSimulateTamper}
                      disabled={isScanning}
                      className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-all flex items-center space-x-1.5 cursor-pointer ${
                        isTampered
                          ? 'bg-red-950/60 text-red-300 border-red-500/50 hover:bg-red-900/60'
                          : 'bg-slate-900 text-slate-300 border-slate-700 hover:border-amber-500/50 hover:text-amber-300'
                      }`}
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{isTampered ? 'Attacker Modified (Click to revert)' : 'Simulate Anti-Forensic Tamper'}</span>
                    </button>

                    <button
                      onClick={handleRecompute}
                      disabled={isScanning}
                      className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-cyan-300 hover:border-cyan-500/50 transition-all cursor-pointer"
                      title="Recompute Hash"
                    >
                      <RotateCcw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin text-cyan-400' : ''}`} />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: 3 Forensic Verification States */}
            <div className="lg:col-span-7 space-y-6">
              {/* Three Stages Pills */}
              <div className="grid grid-cols-3 gap-3">
                <div
                  className={`p-3 rounded-xl border text-center transition-all ${
                    verificationStage >= 1
                      ? 'bg-cyan-950/40 border-cyan-500/40 text-cyan-300'
                      : 'bg-slate-950/40 border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="font-mono text-xs font-bold">STAGE 01</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">Evidence Collected</div>
                </div>

                <div
                  className={`p-3 rounded-xl border text-center transition-all ${
                    verificationStage >= 2
                      ? 'bg-violet-950/40 border-violet-500/40 text-violet-300'
                      : 'bg-slate-950/40 border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="font-mono text-xs font-bold">STAGE 02</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">SHA-256 Generated</div>
                </div>

                <div
                  className={`p-3 rounded-xl border text-center transition-all ${
                    verificationStage >= 3
                      ? isMatch
                        ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                        : 'bg-red-950/40 border-red-500/40 text-red-300'
                      : 'bg-slate-950/40 border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="font-mono text-xs font-bold">STAGE 03</div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {isMatch ? 'Integrity Passed' : 'Seal Compromised'}
                  </div>
                </div>
              </div>

              {/* Cryptographic Comparison Block */}
              <div className="rounded-2xl bg-slate-950 border border-slate-800 p-5 space-y-4 font-mono">
                {/* Original Benchmark Hash */}
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span className="flex items-center space-x-1.5 text-slate-300">
                      <Lock className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Original Ingestion Hash (Sealed in Merkle Ledger):</span>
                    </span>
                    <span className="text-[10px] text-emerald-400 font-semibold">AUTHENTIC</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-slate-900/90 border border-slate-800 text-xs text-cyan-300 break-all select-all">
                    {originalHash}
                  </div>
                </div>

                {/* Current Verification Hash */}
                <div>
                  <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
                    <span className="flex items-center space-x-1.5 text-slate-300">
                      <Hash className="w-3.5 h-3.5 text-slate-400" />
                      <span>Present Computed Verification Digest:</span>
                    </span>
                    <span
                      className={`text-[10px] font-semibold ${
                        isMatch ? 'text-emerald-400' : 'text-red-400 animate-pulse'
                      }`}
                    >
                      {isMatch ? 'MATCH (100% IDENTICAL)' : 'MISMATCH DETECTED'}
                    </span>
                  </div>
                  <div
                    className={`p-2.5 rounded-lg border text-xs break-all select-all transition-colors ${
                      isMatch
                        ? 'bg-slate-900/90 border-slate-800 text-emerald-300'
                        : 'bg-red-950/60 border-red-500/50 text-red-300'
                    }`}
                  >
                    {currentHash}
                  </div>
                </div>

                {/* Final Verdict Banner */}
                <div
                  className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                    isMatch
                      ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-300 shadow-[0_0_20px_rgba(34,197,94,0.15)]'
                      : 'bg-red-950/40 border-red-500/50 text-red-300 shadow-[0_0_20px_rgba(239,68,68,0.2)]'
                  }`}
                >
                  <div className="flex items-center space-x-2.5">
                    {isMatch ? (
                      <ShieldCheck className="w-5 h-5 text-emerald-400" />
                    ) : (
                      <ShieldAlert className="w-5 h-5 text-red-400 animate-pulse" />
                    )}
                    <div>
                      <div className="text-xs font-bold font-mono">
                        {isMatch
                          ? 'VERIFIED: Cryptographic Chain Intact'
                          : 'TAMPER ALERT: Evidence Alteration Flagged'}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        {isMatch
                          ? 'Zero byte mutation since initial forensic seizure.'
                          : 'Byte differential at offset 0x0041F0 indicates post-incident tampering.'}
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
                    {isMatch ? 'SEC 65B READY' : 'INVALIDATED'}
                  </span>
                </div>
              </div>

              {/* Subtle note */}
              <p className="text-xs text-slate-500 font-mono italic">
                * Cryptographic hashes mathematically guarantee detection of unauthorized changes to forensic
                evidence files, safeguarding the judicial chain of custody.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default IntegrityChamberSection;
