import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, ChevronRight } from 'lucide-react';
import api from '@/services/api';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { getRiskColor } from '@/lib/utils';
import type { User } from '@/types';

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<User[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/employees')
      .then((res) => setEmployees(res.data))
      .finally(() => setLoading(false));
  }, []);

  const filtered = employees.filter((e) =>
    e.name.toLowerCase().includes(search.toLowerCase()) ||
    e.department?.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return <div className="flex justify-center h-64 items-center"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Employee Directory</h1>
          <p className="text-on-surface-variant text-sm mt-1">{employees.length} employees monitored</p>
        </div>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-on-surface-variant" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search employees..." className="pl-10" />
        </div>
      </div>

      <div className="grid gap-3">
        {filtered.map((emp) => (
          <Link key={emp._id} to={`/employees/${emp._id}`}>
            <Card className="p-4 hover:border-primary/30 cursor-pointer group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-lg font-bold text-primary">
                    {emp.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold group-hover:text-primary transition-colors">{emp.name}</p>
                    <p className="text-sm text-on-surface-variant">{emp.department} · {emp.employeeId}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className={`text-2xl font-bold font-[family-name:var(--font-numbers)] ${getRiskColor(emp.riskScore || 0)}`}>
                      {emp.riskScore || 0}
                    </p>
                    <p className="text-[10px] text-on-surface-variant uppercase">Risk Score</p>
                  </div>
                  <Badge score={emp.riskScore || 0} variant="risk" />
                  <ChevronRight className="w-5 h-5 text-on-surface-variant group-hover:text-primary transition-colors" />
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
