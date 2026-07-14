import { useEffect, useState, useCallback } from 'react';
import { Radio, Wifi, Shield } from 'lucide-react';
import api from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatTime, getRiskColor } from '@/lib/utils';
import { useSocketEvents } from '@/hooks/useSocketEvents';
import { getSocket } from '@/services/socket';
import type { ActivityLog } from '@/types';

export default function LiveMonitoringPage() {
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [riskUpdates, setRiskUpdates] = useState<any[]>([]);
  const [connected, setConnected] = useState(true);

  const fetchData = useCallback(() => {
    api.get('/dashboard').then((res) => setActivities(res.data.recentActivity));
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  useSocketEvents(() => {
    fetchData();
  });

  useEffect(() => {
    const socket = getSocket();
    const onRisk = (data: { employeeName: string; riskScore: number; explanation: string }) => {
      setRiskUpdates((prev) => [data, ...prev].slice(0, 20));
    };
    const onActivity = (data: ActivityLog) => {
      setActivities((prev) => [{ ...data, _id: data._id || Math.random().toString() }, ...prev].slice(0, 30));
    };
    socket.on('risk:update', onRisk);
    socket.on('activity:new', onActivity);
    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    return () => {
      socket.off('risk:update', onRisk);
      socket.off('activity:new', onActivity);
      socket.off('connect');
      socket.off('disconnect');
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-3">
            <Radio className="w-7 h-7 text-primary" />
            Live Monitoring
          </h1>
          <p className="text-on-surface-variant text-sm mt-1">Real-time behavioral activity stream</p>
        </div>
        <div className={`flex items-center gap-2 px-4 py-2 rounded-full border ${connected ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-error/10 border-error/30 text-error'}`}>
          <Wifi className="w-4 h-4" />
          <span className="text-xs font-semibold uppercase tracking-wider">{connected ? 'Connected' : 'Disconnected'}</span>
          {connected && <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-primary" />
              Live Activity Stream
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 max-h-[600px] overflow-y-auto">
            {activities.map((act, i) => (
              <div
                key={act._id || i}
                className="flex items-center gap-4 p-3 rounded-lg border border-primary/5 hover:border-primary/20 transition-all event-slide-in"
                style={{ animationDelay: `${i * 50}ms` }}
              >
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary text-sm">
                  {act.employeeName?.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium">{act.employeeName}</p>
                  <p className="text-xs text-on-surface-variant">{act.action} · {act.module}</p>
                  <p className="text-[10px] text-on-surface-variant/60">{act.ip} · {act.device}</p>
                </div>
                <span className="text-[10px] text-on-surface-variant">{formatTime(act.timestamp)}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Risk Score Updates</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
            {riskUpdates.length === 0 ? (
              <p className="text-sm text-on-surface-variant text-center py-8">Waiting for risk updates...</p>
            ) : (
              riskUpdates.map((update, i) => (
                <div key={i} className="p-3 rounded-lg bg-surface-container-low/50 border border-primary/5 event-slide-in">
                  <p className="text-sm font-medium">{update.employeeName}</p>
                  <p className={`text-2xl font-bold font-[family-name:var(--font-numbers)] ${getRiskColor(update.riskScore)}`}>
                    {update.riskScore}
                  </p>
                  <Badge score={update.riskScore} variant="risk" className="mt-1" />
                  <p className="text-xs text-on-surface-variant mt-2">{update.explanation}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
