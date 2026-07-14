import { useEffect, useState, useCallback } from 'react';
import { Users, Monitor, AlertTriangle, UserX, TrendingUp } from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler } from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';
import api from '@/services/api';
import { KpiCard } from '@/components/ui/kpi-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatTime } from '@/lib/utils';
import { useSocketEvents } from '@/hooks/useSocketEvents';
import type { DashboardData } from '@/types';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);

  const fetchDashboard = useCallback(() => {
    api.get('/dashboard').then((res) => setData(res.data)).catch(console.error);
  }, []);

  useEffect(() => { fetchDashboard(); }, [fetchDashboard]);
  useSocketEvents(fetchDashboard);

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const { kpis, recentAlerts, recentActivity, departmentRisk, riskTrend } = data;

  const lineData = {
    labels: riskTrend.map((r) => r._id.slice(5)),
    datasets: [{
      label: 'Avg Risk Score',
      data: riskTrend.map((r) => Math.round(r.avgScore)),
      borderColor: '#7dd3fc',
      backgroundColor: 'rgba(125, 211, 252, 0.1)',
      fill: true,
      tension: 0.4,
    }],
  };

  const barData = {
    labels: departmentRisk.map((d) => d._id),
    datasets: [{
      label: 'Department Risk',
      data: departmentRisk.map((d) => Math.round(d.avgRisk)),
      backgroundColor: departmentRisk.map((d) =>
        d.avgRisk > 70 ? 'rgba(255, 107, 107, 0.7)' : d.avgRisk > 30 ? 'rgba(251, 191, 36, 0.7)' : 'rgba(52, 211, 153, 0.7)'
      ),
      borderRadius: 8,
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: 'rgba(125, 211, 252, 0.05)' }, ticks: { color: '#a0b4c4' } },
      y: { grid: { color: 'rgba(125, 211, 252, 0.05)' }, ticks: { color: '#a0b4c4' } },
    },
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-on-surface">SOC Dashboard</h1>
        <p className="text-on-surface-variant text-sm mt-1">Real-time behavioral threat intelligence</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Active Employees" value={kpis.activeEmployees} icon={Users} />
        <KpiCard title="Active Sessions" value={kpis.activeSessions} icon={Monitor} trend="Live connections" />
        <KpiCard title="Threats Today" value={kpis.threatsToday} icon={AlertTriangle} variant="danger" />
        <KpiCard title="High Risk" value={kpis.highRiskEmployees} icon={UserX} variant="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Employee Risk Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <Line data={lineData} options={chartOptions} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Department Risk</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <Bar data={barData} options={chartOptions} />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Alerts</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 max-h-80 overflow-y-auto">
            {recentAlerts.length === 0 ? (
              <p className="text-on-surface-variant text-sm">No alerts yet</p>
            ) : (
              recentAlerts.map((alert) => (
                <div key={alert._id} className="flex items-start gap-3 p-3 rounded-lg bg-surface-container-low/50 border border-primary/5 event-slide-in">
                  <div className="w-2 h-2 rounded-full bg-error mt-2 pulse-alert" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{alert.title}</p>
                    <p className="text-xs text-on-surface-variant mt-0.5">{alert.employeeName}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge score={alert.riskScore} variant="risk" />
                      <span className="text-[10px] text-on-surface-variant">{formatTime(alert.createdAt)}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Live Activity Feed</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 max-h-80 overflow-y-auto">
            {recentActivity.map((act) => (
              <div key={act._id} className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-primary/5 transition-colors event-slide-in">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                  {act.employeeName.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">
                    <span className="font-medium">{act.employeeName}</span>
                    <span className="text-on-surface-variant"> — {act.action}</span>
                  </p>
                  <p className="text-[10px] text-on-surface-variant">{act.module} · {formatTime(act.timestamp)}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
