import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Clock, Calendar, Brain, Activity } from 'lucide-react';
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler } from 'chart.js';
import { Line } from 'react-chartjs-2';
import api from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatTime, getRiskColor } from '@/lib/utils';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler);

export default function EmployeeProfilePage() {
  const { id } = useParams();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      api.get(`/employees/${id}`)
        .then((res) => setProfile(res.data))
        .finally(() => setLoading(false));
    }
  }, [id]);

  if (loading || !profile) {
    return <div className="flex justify-center h-64 items-center"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  const { employee, activities, riskHistory, loginHistory, attendance, aiSummary } = profile;

  const chartData = {
    labels: [...riskHistory].reverse().map((r: any) => new Date(r.timestamp).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })),
    datasets: [{
      label: 'Risk Score',
      data: [...riskHistory].reverse().map((r: any) => r.score),
      borderColor: employee.riskScore > 70 ? '#ff6b6b' : '#7dd3fc',
      backgroundColor: employee.riskScore > 70 ? 'rgba(255, 107, 107, 0.1)' : 'rgba(125, 211, 252, 0.1)',
      fill: true,
      tension: 0.4,
    }],
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/employees">
          <Button variant="ghost" size="icon"><ArrowLeft className="w-5 h-5" /></Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{employee.name}</h1>
          <p className="text-on-surface-variant text-sm">{employee.department} · {employee.employeeId}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-5 text-center">
          <p className="text-xs text-on-surface-variant uppercase tracking-wider">Risk Score</p>
          <p className={`text-4xl font-bold mt-2 font-[family-name:var(--font-numbers)] ${getRiskColor(employee.riskScore)}`}>{employee.riskScore}</p>
          <Badge score={employee.riskScore} variant="risk" className="mt-2" />
        </Card>
        <Card className="p-5 text-center">
          <p className="text-xs text-on-surface-variant uppercase tracking-wider">Behavior Score</p>
          <p className="text-4xl font-bold mt-2 text-emerald-400 font-[family-name:var(--font-numbers)]">{employee.behaviorScore}</p>
        </Card>
        <Card className="p-5 text-center">
          <p className="text-xs text-on-surface-variant uppercase tracking-wider">Department</p>
          <p className="text-xl font-semibold mt-2">{employee.department}</p>
        </Card>
        <Card className="p-5 text-center">
          <p className="text-xs text-on-surface-variant uppercase tracking-wider">Role</p>
          <p className="text-xl font-semibold mt-2 capitalize">{employee.role}</p>
        </Card>
      </div>

      <Card className="border-primary/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-tertiary" />
            AI Behavioral Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-on-surface leading-relaxed">{aiSummary}</p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle>Risk History</CardTitle></CardHeader>
          <CardContent>
            <div className="h-48">
              <Line data={chartData} options={{
                responsive: true, maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: { ticks: { color: '#a0b4c4', maxTicksLimit: 8 }, grid: { color: 'rgba(125,211,252,0.05)' } },
                  y: { ticks: { color: '#a0b4c4' }, grid: { color: 'rgba(125,211,252,0.05)' }, max: 100 },
                },
              }} />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Login History
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 max-h-48 overflow-y-auto">
            {loginHistory.map((log: any, i: number) => (
              <div key={i} className="flex justify-between text-sm p-2 rounded bg-surface-container-low/50">
                <span>{log.action} from {log.ip}</span>
                <span className="text-on-surface-variant text-xs">{formatTime(log.timestamp)}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-primary" />
              Attendance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 max-h-48 overflow-y-auto">
            {attendance.map((log: any, i: number) => (
              <div key={i} className="flex justify-between text-sm p-2 rounded bg-surface-container-low/50">
                <span>{log.action}</span>
                <span className="text-on-surface-variant text-xs">{formatTime(log.timestamp)}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Activity Timeline
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 max-h-48 overflow-y-auto">
            {activities.slice(0, 15).map((act: any) => (
              <div key={act._id} className="flex justify-between text-sm p-2 rounded hover:bg-primary/5 transition-colors">
                <div>
                  <span className="font-medium">{act.action}</span>
                  <span className="text-on-surface-variant"> · {act.module}</span>
                </div>
                <span className="text-on-surface-variant text-xs">{formatTime(act.timestamp)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
