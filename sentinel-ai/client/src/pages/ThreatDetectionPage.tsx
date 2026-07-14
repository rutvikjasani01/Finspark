import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ExternalLink } from 'lucide-react';
import api from '@/services/api';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatTime } from '@/lib/utils';
import { useSocketEvents } from '@/hooks/useSocketEvents';
import type { Alert } from '@/types';

export default function ThreatDetectionPage() {
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const fetchAlerts = useCallback(() => {
    api.get('/alerts').then((res) => setAlerts(res.data));
  }, []);

  useEffect(() => { fetchAlerts(); }, [fetchAlerts]);
  useSocketEvents(fetchAlerts);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-3">
          <AlertTriangle className="w-7 h-7 text-error" />
          Threat Detection
        </h1>
        <p className="text-on-surface-variant text-sm mt-1">AI-detected insider threats and behavioral anomalies</p>
      </div>

      <div className="grid gap-4">
        {alerts.length === 0 ? (
          <Card className="p-12 text-center">
            <Shield className="w-12 h-12 text-primary mx-auto mb-4 opacity-40" />
            <p className="text-on-surface-variant">No threats detected. System monitoring active.</p>
          </Card>
        ) : (
          alerts.map((alert) => (
            <Card key={alert._id} className={`p-5 ${alert.riskScore > 70 ? 'border-error/30 pulse-alert' : ''}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${alert.type === 'honeytoken' ? 'bg-error/20 border border-error/30' : 'bg-amber-500/20 border border-amber-500/30'}`}>
                    <AlertTriangle className={`w-6 h-6 ${alert.type === 'honeytoken' ? 'text-error' : 'text-amber-400'}`} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-lg">{alert.title}</h3>
                    <p className="text-sm text-on-surface-variant mt-1">{alert.employeeName}</p>
                    <p className="text-sm mt-2 leading-relaxed">{alert.description}</p>
                    <div className="flex items-center gap-3 mt-3">
                      <Badge score={alert.riskScore} variant="risk" />
                      <Badge label={alert.severity} variant="status" />
                      <Badge label={alert.status} variant="status" />
                      <span className="text-xs text-on-surface-variant">{formatTime(alert.createdAt)}</span>
                    </div>
                    {alert.explanation && (
                      <div className="mt-3 p-3 rounded-lg bg-tertiary/10 border border-tertiary/20">
                        <p className="text-xs font-medium text-tertiary uppercase tracking-wider mb-1">AI Explanation</p>
                        <p className="text-sm">{alert.explanation}</p>
                      </div>
                    )}
                  </div>
                </div>
                <Link to={`/employees/${alert.userId}`} className="text-primary hover:text-primary/80">
                  <ExternalLink className="w-5 h-5" />
                </Link>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

function Shield(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" />
    </svg>
  );
}
