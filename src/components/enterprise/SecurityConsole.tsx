import React, { useState } from 'react';
import {
  Shield,
  ShieldCheck,
  Key,
  Activity,
  Copy,
  RefreshCw,
  Check,
  Zap,
} from 'lucide-react';

interface AuditLogEntry {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  ipAddress: string;
  status: 'allowed' | 'challenged' | 'blocked';
  digest: string;
}

function generateCryptoSandboxToken(): string {
  const bytes = new Uint8Array(12);
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = (Date.now() + i * 37) % 256;
    }
  }
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `ss_sandbox_demo_${hex}`;
}

export const SecurityConsole: React.FC = () => {
  const [apiKey, setApiKey] = useState<string>('ss_sandbox_demo_48f93a10c92bb8401e7c4a12');
  const [copiedKey, setCopiedKey] = useState<boolean>(false);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);
  const [rateLimitUsage, setRateLimitUsage] = useState<number>(42);
  const [statusFilter, setStatusFilter] = useState<'all' | 'allowed' | 'blocked'>('all');
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([
    {
      id: 'log-1',
      timestamp: '10:24:12 AM',
      actor: 'candidate:user-001',
      action: 'EXPORT_VERIFIABLE_SKILL_PASSPORT',
      ipAddress: '192.168.1.1 (Encrypted Egress)',
      status: 'allowed',
      digest: 'SHA256:7a4b...e019',
    },
    {
      id: 'log-2',
      timestamp: '10:21:45 AM',
      actor: 'agent:planner-01',
      action: 'DECOMPOSE_TASK_DEPENDENCIES',
      ipAddress: 'mesh:internal-worker',
      status: 'allowed',
      digest: 'SHA256:39f2...81cc',
    },
    {
      id: 'log-3',
      timestamp: '10:18:02 AM',
      actor: 'recruiter:org-tier1',
      action: 'BLIND_CANDIDATE_SEARCH_QUERY',
      ipAddress: '104.28.19.4',
      status: 'allowed',
      digest: 'SHA256:10de...44aa',
    },
    {
      id: 'log-4',
      timestamp: '10:04:19 AM',
      actor: 'guest:unauthenticated',
      action: 'FIRESTORE_WRITE_BLOCKED',
      ipAddress: '45.12.98.2',
      status: 'blocked',
      digest: 'SHA256:f812...90aa',
    },
  ]);

  const handleCopyKey = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(apiKey);
        setCopiedKey(true);
        setCopyFeedback(null);
        setTimeout(() => setCopiedKey(false), 2000);
      } else {
        setCopyFeedback('Clipboard permission unavailable in this browser context.');
        setTimeout(() => setCopyFeedback(null), 3000);
      }
    } catch {
      setCopyFeedback('Could not access clipboard. Select and copy the sandbox token manually.');
      setTimeout(() => setCopyFeedback(null), 3000);
    }
  };

  const handleRegenerateKey = () => {
    const newKey = generateCryptoSandboxToken();
    setApiKey(newKey);
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setAuditLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        timestamp: now,
        actor: 'developer:sandbox-console',
        action: 'SANDBOX_TOKEN_ROTATED',
        ipAddress: 'localhost (TLS Session)',
        status: 'allowed',
        digest: `SHA256:${newKey.slice(-8)}`,
      },
      ...prev,
    ]);
  };

  const handleSimulateRateProbe = () => {
    const nextUsage = rateLimitUsage >= 95 ? 12 : Math.min(100, rateLimitUsage + 8);
    const isBlocked = nextUsage >= 95;
    setRateLimitUsage(nextUsage);
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    setAuditLogs((prev) => [
      {
        id: `log-${Date.now()}`,
        timestamp: now,
        actor: 'sandbox:rate-probe',
        action: isBlocked ? 'RATE_LIMIT_THRESHOLD_CHALLENGED' : 'API_HEALTH_PROBE_VERIFIED',
        ipAddress: '127.0.0.1 (Loopback)',
        status: isBlocked ? 'blocked' : 'allowed',
        digest: `QUOTA:${nextUsage}%`,
      },
      ...prev,
    ]);
  };

  const filteredLogs = auditLogs.filter((entry) =>
    statusFilter === 'all' ? true : entry.status === statusFilter
  );

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-indigo-950/40 via-slate-900/60 to-slate-900/80 border border-indigo-500/20 backdrop-blur-xl">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-cyan-600/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Shield className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-2xl font-bold tracking-tight text-white">
                Enterprise Zero-Trust Security & API Sandbox
              </h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                UID-SCOPED RBAC
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              Cryptographic provenance sandbox, interactive audit stream filtering, and Web Crypto token rotation simulation.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-xs font-mono text-slate-400">SECURITY POSTURE</p>
            <p className="text-2xl font-bold font-mono text-emerald-400">98 / 100</p>
          </div>
          <div className="w-px h-10 bg-slate-800" />
          <div className="text-right">
            <p className="text-xs font-mono text-slate-400">TRANSPORT</p>
            <p className="text-2xl font-bold font-mono text-cyan-400">TLS 1.3</p>
          </div>
        </div>
      </div>

      {/* Grid: Developer API Sandbox vs Live Audit Trail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Developer API Sandbox */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-md">
            <h3 className="text-sm font-bold text-white mb-2 flex items-center gap-2">
              <Key className="w-4 h-4 text-cyan-400" />
              Developer Sandbox Token Governance
            </h3>
            <p className="text-xs text-slate-400 mb-4">
              Test client-side sandbox credential rotation and quota throttling. Production Gemini keys stay strictly server-side.
            </p>

            <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs mb-3">
              <span className="text-[10px] text-slate-500 block mb-1">SANDBOX DEMO TOKEN (NON-PRODUCTION):</span>
              <div className="flex items-center justify-between gap-2">
                <span className="text-cyan-300 truncate">{apiKey}</span>
                <button
                  type="button"
                  onClick={handleCopyKey}
                  className="text-slate-400 hover:text-white cursor-pointer shrink-0 flex items-center gap-1 text-[11px]"
                  title="Copy Sandbox Token"
                  aria-label="Copy Sandbox Token"
                >
                  {copiedKey ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400" />
                      <span className="text-emerald-400 font-sans font-semibold">Copied!</span>
                    </>
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>

            {copyFeedback && (
              <p className="text-[11px] text-amber-300 mb-3">{copyFeedback}</p>
            )}

            <div className="flex gap-2 mb-6">
              <button
                type="button"
                onClick={handleRegenerateKey}
                className="flex-1 py-2 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Rotate Sandbox Token
              </button>
              <button
                type="button"
                onClick={handleSimulateRateProbe}
                className="py-2 px-3 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 border border-indigo-500/30 text-xs text-indigo-300 font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <Zap className="w-3.5 h-3.5 text-cyan-400" /> Probe Quota
              </button>
            </div>

            {/* Rate Limiting */}
            <div className="space-y-2 border-t border-slate-800 pt-4 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Rate Limit Quota (10k req/day):</span>
                <span className={`font-mono font-bold tabular-nums ${rateLimitUsage >= 90 ? 'text-rose-400' : 'text-indigo-400'}`}>
                  {rateLimitUsage}% Used
                </span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${rateLimitUsage >= 90 ? 'bg-rose-500' : 'bg-indigo-500'}`}
                  style={{ width: `${rateLimitUsage}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Real-time Zero-Trust Audit Stream */}
        <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/60 border border-slate-800 backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              Cryptographic Audit Stream
            </h3>
            <div className="flex items-center gap-1.5">
              {(['all', 'allowed', 'blocked'] as const).map((filterKey) => (
                <button
                  key={filterKey}
                  type="button"
                  onClick={() => setStatusFilter(filterKey)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-mono uppercase cursor-pointer transition-all ${
                    statusFilter === filterKey
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {filterKey}
                </button>
              ))}
              <span className="text-xs font-mono text-emerald-400 hidden sm:flex items-center gap-1 ml-2">
                <ShieldCheck className="w-3.5 h-3.5" /> Active Guard
              </span>
            </div>
          </div>

          <div className="space-y-2.5 font-mono text-xs max-h-72 overflow-y-auto pr-1">
            {filteredLogs.map((log) => (
              <div
                key={log.id}
                className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-slate-400 text-[11px]">{log.timestamp}</span>
                    <span className="text-white font-semibold">{log.action}</span>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    Actor: {log.actor} • IP: {log.ipAddress}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-500">{log.digest}</span>
                  <span
                    className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                      log.status === 'allowed'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/30'
                    }`}
                  >
                    {log.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
