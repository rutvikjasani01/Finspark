import { useEffect, useState } from 'react';
import { BarChart3, Users, AlertTriangle, TrendingUp } from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import api from '@/services/api';
import { KpiCard } from '@/components/ui/kpi-card';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default function LeadershipPage() {
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    api.get('/dashboard/leadership').then((res) => setData(res.data));
  }, []);

  if (!data) {
    return <div className="flex justify-center h-64 items-center"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  const deptData = {
    labels: data.departmentBreakdown.map((d: any) => d._id),
    datasets: [{
      data: data.departmentBreakdown.map((d: any) => d.count),
      backgroundColor: ['#7dd3fc', '#c8a0f0', '#34d399', '#fbbf24', '#ff6b6b', '#88b4cc', '#a0b4c4', '#0e4d6e'],
    }],
  };

  const riskData = {
    labels: data.departmentBreakdown.map((d: any) => d._id),
    datasets: [{
      label: 'Avg Risk',
      data: data.departmentBreakdown.map((d: any) => Math.round(d.avgRisk)),
      backgroundColor: 'rgba(125, 211, 252, 0.7)',
      borderRadius: 8,
    }],
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-3">
          <BarChart3 className="w-7 h-7 text-primary" />
          Leadership Dashboard
        </h1>
        <p className="text-on-surface-variant text-sm mt-1">Executive security overview</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total Employees" value={data.totalEmployees} icon={Users} />
        <KpiCard title="Threat Count" value={data.threatCount} icon={AlertTriangle} variant="danger" />
        <KpiCard title="High Risk" value={data.highRiskEmployees} icon={AlertTriangle} variant="warning" />
        <KpiCard title="Avg Risk Score" value={data.averageRisk} icon={TrendingUp} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Employees by Department</CardTitle></CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center">
              <Doughnut data={deptData} options={{ maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { color: '#a0b4c4' } } } }} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Department Risk Levels</CardTitle></CardHeader>
          <CardContent>
            <div className="h-64">
              <Bar data={riskData} options={{
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: { ticks: { color: '#a0b4c4' }, grid: { color: 'rgba(125,211,252,0.05)' } },
                  y: { ticks: { color: '#a0b4c4' }, grid: { color: 'rgba(125,211,252,0.05)' }, max: 100 },
                },
              }} />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="p-5">
        <p className="text-sm text-on-surface-variant">Monthly Incidents</p>
        <p className="text-4xl font-bold text-error font-[family-name:var(--font-numbers)] mt-1">{data.monthlyIncidents}</p>
      </Card>
    </div>
  );
}
