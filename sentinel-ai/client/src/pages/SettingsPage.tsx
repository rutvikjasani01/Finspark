import { Settings, Shield, Bell, Database, Cpu } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuth } from '@/context/AuthContext';

export default function SettingsPage() {
  const { user } = useAuth();

  const settings = [
    { icon: Shield, title: 'Authentication', desc: 'JWT-based with RBAC (Admin, Analyst, Employee)' },
    { icon: Bell, title: 'Alert Thresholds', desc: 'Critical: Risk > 70 | Honeytoken: Risk > 60' },
    { icon: Database, title: 'Database', desc: 'MongoDB with 7 collections (Users, ActivityLogs, RiskScores, Alerts, Cases, AuditLogs, Honeytokens)' },
    { icon: Cpu, title: 'AI Engine', desc: 'Isolation Forest (Scikit-learn) via FastAPI microservice' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-3">
          <Settings className="w-7 h-7 text-primary" />
          Settings
        </h1>
        <p className="text-on-surface-variant text-sm mt-1">System configuration overview</p>
      </div>

      <Card className="p-5">
        <p className="text-sm text-on-surface-variant">Logged in as</p>
        <p className="text-xl font-semibold mt-1">{user?.name}</p>
        <p className="text-sm text-primary capitalize">{user?.role}</p>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {settings.map((s) => (
          <Card key={s.title}>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <s.icon className="w-5 h-5 text-primary" />
                {s.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-on-surface-variant">{s.desc}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="p-5 border-primary/20">
        <h3 className="font-semibold text-primary">SentinelAI XDR v1.0</h3>
        <p className="text-sm text-on-surface-variant mt-2">Behavior Never Lies — National Cybersecurity Hackathon MVP</p>
        <p className="text-xs text-on-surface-variant/60 mt-4">Stack: React + Node.js + Python FastAPI + MongoDB + Socket.io</p>
      </Card>
    </div>
  );
}
