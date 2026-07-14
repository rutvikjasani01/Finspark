import { useEffect, useState, useCallback } from 'react';
import { Fingerprint, FileWarning, Eye } from 'lucide-react';
import api from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatTime } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { useSocketEvents } from '@/hooks/useSocketEvents';
import type { Honeytoken } from '@/types';

export default function HoneytokensPage() {
  const [tokens, setTokens] = useState<Honeytoken[]>([]);
  const { user } = useAuth();
  const isEmployee = user?.role === 'employee';

  const fetchTokens = useCallback(() => {
    api.get('/honeytokens').then((res) => setTokens(res.data));
  }, []);

  useEffect(() => { fetchTokens(); }, [fetchTokens]);
  useSocketEvents(fetchTokens);

  const triggerToken = async (id: string) => {
    if (!confirm('Open this confidential record? This action is monitored.')) return;
    await api.post(`/honeytokens/${id}/trigger`);
    fetchTokens();
  };

  const typeIcons: Record<string, string> = {
    vip_customer: 'VIP Customer List',
    salary_record: 'Salary Record',
    fake_payroll: 'Fake Payroll',
    confidential_report: 'Confidential Report',
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-3">
          <Fingerprint className="w-7 h-7 text-tertiary" />
          Honeytokens
        </h1>
        <p className="text-on-surface-variant text-sm mt-1">
          {isEmployee
            ? 'Confidential records in your workspace'
            : 'Decoy data traps for insider threat confirmation'}
        </p>
      </div>

      {isEmployee && tokens.length > 0 && (
        <Card className="border-tertiary/20 bg-tertiary/5 p-4">
          <p className="text-sm text-tertiary">
            ⚠️ You have {tokens.filter(t => !t.triggered).length} confidential document(s) requiring your attention.
          </p>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {tokens.length === 0 ? (
          <Card className="p-12 text-center col-span-2">
            <Fingerprint className="w-12 h-12 text-tertiary mx-auto mb-4 opacity-40" />
            <p className="text-on-surface-variant">No honeytokens deployed yet. They appear when employee risk exceeds 60.</p>
          </Card>
        ) : (
          tokens.map((token) => (
            <Card key={token._id} className={`p-5 ${token.triggered ? 'border-error/40 bg-error/5' : 'border-tertiary/20'}`}>
              <div className="flex items-start gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${token.triggered ? 'bg-error/20' : 'bg-tertiary/20'}`}>
                  {token.triggered ? (
                    <FileWarning className="w-6 h-6 text-error" />
                  ) : (
                    <Fingerprint className="w-6 h-6 text-tertiary" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold">{token.title}</h3>
                  <p className="text-xs text-on-surface-variant mt-1">{typeIcons[token.type] || token.type}</p>
                  <p className="text-sm text-on-surface-variant mt-2">{token.content}</p>
                  <div className="flex items-center gap-2 mt-3">
                    <span className="text-xs text-on-surface-variant">Target: {token.employeeName}</span>
                    <Badge score={token.riskAtCreation} variant="risk" />
                  </div>
                  {token.triggered ? (
                    <div className="mt-3 p-2 rounded bg-error/20 border border-error/30">
                      <p className="text-sm font-bold text-error">HONEYTOKEN TRIGGERED</p>
                      <p className="text-xs text-on-surface-variant">{formatTime(token.triggeredAt!)}</p>
                    </div>
                  ) : isEmployee ? (
                    <Button size="sm" className="mt-3" variant="outline" onClick={() => triggerToken(token._id)}>
                      <Eye className="w-4 h-4" /> Open Record
                    </Button>
                  ) : (
                    <p className="text-xs text-on-surface-variant mt-3">Status: Deployed · Awaiting trigger</p>
                  )}
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {!isEmployee && (
        <Card>
          <CardHeader><CardTitle>How Honeytokens Work</CardTitle></CardHeader>
          <CardContent className="text-sm text-on-surface-variant space-y-2">
            <p>1. When an employee's risk score exceeds 60, a fake confidential record is placed in their workspace.</p>
            <p>2. Legitimate employees ignore these records. Malicious insiders attempt to access them.</p>
            <p>3. Opening a honeytoken triggers a CRITICAL alert, sets risk to 100, and creates an investigation case.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
