import { useEffect, useState } from 'react';
import { FolderOpen, MessageSquare, UserCheck } from 'lucide-react';
import api from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatTime } from '@/lib/utils';
import type { Case } from '@/types';

export default function CasesPage() {
  const [cases, setCases] = useState<Case[]>([]);
  const [selected, setSelected] = useState<Case | null>(null);
  const [note, setNote] = useState('');

  const fetchCases = () => api.get('/cases').then((res) => setCases(res.data));

  useEffect(() => { fetchCases(); }, []);

  const updateCase = async (id: string, updates: Partial<Case>) => {
    const { data } = await api.patch(`/cases/${id}`, updates);
    setCases((prev) => prev.map((c) => (c._id === id ? data : c)));
    if (selected?._id === id) setSelected(data);
  };

  const addNote = async () => {
    if (!selected || !note.trim()) return;
    const { data } = await api.post(`/cases/${selected._id}/notes`, { text: note });
    setSelected(data);
    setCases((prev) => prev.map((c) => (c._id === selected._id ? data : c)));
    setNote('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-3">
          <FolderOpen className="w-7 h-7 text-primary" />
          Case Management
        </h1>
        <p className="text-on-surface-variant text-sm mt-1">Investigate and resolve security incidents</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-3">
          {cases.map((c) => (
            <Card
              key={c._id}
              className={`p-4 cursor-pointer transition-all ${selected?._id === c._id ? 'border-primary/40 bg-primary/5' : ''}`}
              onClick={() => setSelected(c)}
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-semibold">{c.title}</p>
                  <p className="text-sm text-on-surface-variant">{c.employeeName}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge label={c.status} variant="status" />
                  <Badge label={c.priority} variant="status" />
                </div>
              </div>
              <p className="text-xs text-on-surface-variant mt-2">{formatTime(c.createdAt)}</p>
            </Card>
          ))}
        </div>

        {selected ? (
          <Card>
            <CardHeader>
              <CardTitle>{selected.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-on-surface-variant">{selected.description}</p>

              <div className="flex gap-2">
                {selected.status === 'open' ? (
                  <Button size="sm" onClick={() => updateCase(selected._id, { status: 'closed' })}>
                    Close Case
                  </Button>
                ) : (
                  <Button size="sm" variant="outline" onClick={() => updateCase(selected._id, { status: 'open' })}>
                    Reopen Case
                  </Button>
                )}
                <Button size="sm" variant="ghost" onClick={() => updateCase(selected._id, { assignedToName: 'Security Analyst' })}>
                  <UserCheck className="w-4 h-4" /> Assign Analyst
                </Button>
              </div>

              <div>
                <p className="text-xs font-medium text-on-surface-variant uppercase tracking-wider mb-2 flex items-center gap-1">
                  <MessageSquare className="w-4 h-4" /> Notes
                </p>
                <div className="space-y-2 max-h-40 overflow-y-auto mb-3">
                  {selected.notes?.map((n, i) => (
                    <div key={i} className="p-2 rounded bg-surface-container-low/50 text-sm">
                      <p>{n.text}</p>
                      <p className="text-[10px] text-on-surface-variant mt-1">{n.author} · {formatTime(n.createdAt)}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Add investigation note..." />
                  <Button onClick={addNote}>Add</Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="p-12 text-center">
            <p className="text-on-surface-variant">Select a case to view details</p>
          </Card>
        )}
      </div>
    </div>
  );
}
