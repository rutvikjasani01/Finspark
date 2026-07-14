import { useEffect, useState } from 'react';
import { ScrollText, Hash, Copy, Check } from 'lucide-react';
import api from '@/services/api';
import { Card } from '@/components/ui/card';
import { formatTime } from '@/lib/utils';
import type { AuditLog } from '@/types';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    api.get('/audit').then((res) => setLogs(res.data));
  }, []);

  const copyHash = (hash: string) => {
    navigator.clipboard.writeText(hash);
    setCopied(hash);
    setTimeout(() => setCopied(null), 2000);
  };

  const actionColors: Record<string, string> = {
    LOGIN: 'text-emerald-400',
    LOGOUT: 'text-on-surface-variant',
    ALERT_CREATED: 'text-error',
    CASE_CLOSED: 'text-primary',
    HONEYTOKEN_TRIGGERED: 'text-error',
    SEED_COMPLETE: 'text-tertiary',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-3">
          <ScrollText className="w-7 h-7 text-primary" />
          Audit Logs
        </h1>
        <p className="text-on-surface-variant text-sm mt-1">Tamper-evident activity trail with SHA256 integrity hashes</p>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-primary/10 text-on-surface-variant text-xs uppercase tracking-wider">
                <th className="text-left p-4">Timestamp</th>
                <th className="text-left p-4">Action</th>
                <th className="text-left p-4">Actor</th>
                <th className="text-left p-4">Target</th>
                <th className="text-left p-4">Details</th>
                <th className="text-left p-4">SHA256 Hash</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log._id} className="border-b border-primary/5 hover:bg-primary/5 transition-colors">
                  <td className="p-4 text-on-surface-variant whitespace-nowrap">{formatTime(log.timestamp)}</td>
                  <td className={`p-4 font-semibold ${actionColors[log.action] || 'text-primary'}`}>{log.action}</td>
                  <td className="p-4">{log.actor}</td>
                  <td className="p-4 text-on-surface-variant">{log.target || '—'}</td>
                  <td className="p-4 text-on-surface-variant max-w-xs truncate">{log.details}</td>
                  <td className="p-4">
                    <button
                      onClick={() => copyHash(log.hash)}
                      className="flex items-center gap-1 text-xs font-mono text-on-surface-variant hover:text-primary transition-colors"
                    >
                      <Hash className="w-3 h-3" />
                      {log.hash.slice(0, 12)}...
                      {copied === log.hash ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
