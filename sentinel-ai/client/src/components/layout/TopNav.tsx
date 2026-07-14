import { Bell, Search, Shield, X, Users, AlertTriangle, FolderOpen } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/context/NotificationContext';
import { useState, useEffect, useRef, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { cn, formatTime } from '@/lib/utils';
import api from '@/services/api';

/* ── Types ──────────────────────────────────────────────────────── */
interface SearchEmployee { id: number; name: string; email: string; department: string; riskScore: number; }
interface SearchAlert    { id: number; title: string; employeeName: string; severity: string; }
interface SearchCase     { id: number; title: string; employeeName: string; status: string; priority: string; }
interface SearchResults  { employees: SearchEmployee[]; alerts: SearchAlert[]; cases: SearchCase[]; }

/* ── Page breadcrumb map ─────────────────────────────────────────── */
const PAGE_LABELS: Record<string, string> = {
  '/dashboard':   'Dashboard',
  '/employees':   'Employee Intelligence',
  '/live':        'Live Monitoring',
  '/threats':     'Threat Detection',
  '/cases':       'Case Management',
  '/audit':       'Audit Logs',
  '/honeytokens': 'Honeytokens',
  '/leadership':  'Leadership View',
  '/settings':    'Settings',
};

/* ── Severity badge colour ───────────────────────────────────────── */
function severityClass(s: string) {
  if (s === 'critical') return 'text-error bg-error-container';
  if (s === 'high')     return 'text-red-700 bg-red-50';
  if (s === 'medium')   return 'text-amber-700 bg-amber-50';
  return 'text-emerald-700 bg-emerald-50';
}

/* ══════════════════════════════════════════════════════════════════ */
export function TopNav() {
  const { user }       = useAuth();
  const { notifications, dismissNotification, showAlertPopup, alertPopup, setShowAlertPopup } = useNotifications();
  const [showNotifs, setShowNotifs] = useState(false);
  const location  = useLocation();
  const navigate  = useNavigate();

  /* ── Search state ──────────────────────────────────────────────── */
  const [query,   setQuery]   = useState('');
  const [results, setResults] = useState<SearchResults | null>(null);
  const [searching, setSearching] = useState(false);
  const [open,    setOpen]    = useState(false);
  const searchRef  = useRef<HTMLDivElement>(null);
  const timerRef   = useRef<ReturnType<typeof setTimeout> | null>(null);

  /* Close dropdown on outside click */
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  /* Debounced search */
  const runSearch = useCallback(async (q: string) => {
    if (q.trim().length < 2) { setResults(null); setOpen(false); return; }
    setSearching(true);
    try {
      const { data } = await api.get<SearchResults>(`/search?q=${encodeURIComponent(q.trim())}`);
      setResults(data);
      setOpen(true);
    } catch {
      setResults(null);
    } finally {
      setSearching(false);
    }
  }, []);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    if (timerRef.current) clearTimeout(timerRef.current);
    if (val.trim().length < 2) { setResults(null); setOpen(false); return; }
    timerRef.current = setTimeout(() => runSearch(val), 300);
  };

  const clearSearch = () => { setQuery(''); setResults(null); setOpen(false); };

  /* Navigate to result */
  const goTo = (path: string) => { clearSearch(); navigate(path); };

  const hasResults = results && (
    results.employees.length > 0 || results.alerts.length > 0 || results.cases.length > 0
  );

  /* Breadcrumb label */
  const pageLabel = Object.entries(PAGE_LABELS).find(([path]) =>
    location.pathname.startsWith(path)
  )?.[1] ?? 'Overview';

  /* ── Render ──────────────────────────────────────────────────── */
  return (
    <>
      <header className="fixed top-0 left-64 right-0 h-16 z-40 flex items-center justify-between px-6
        bg-surface border-b border-outline-variant">

        {/* Left: breadcrumb */}
        <div className="flex items-center gap-2 text-[13px]">
          <Shield className="w-4 h-4 text-primary" />
          <span className="font-bold text-primary">SENTINEL-X</span>
          <span className="text-outline-variant mx-1">/</span>
          <span className="text-on-surface-variant">{pageLabel}</span>
        </div>

        {/* Center: search box */}
        <div ref={searchRef} className="relative w-72">
          <div className={cn(
            'flex items-center border rounded px-3 py-1.5 gap-2 transition-all',
            open || query
              ? 'bg-surface-container-lowest border-primary ring-1 ring-primary/20'
              : 'bg-surface-container-low border-outline-variant'
          )}>
            {searching
              ? <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin flex-shrink-0" />
              : <Search className="w-4 h-4 text-on-surface-variant flex-shrink-0" />
            }
            <input
              className="bg-transparent border-none outline-none text-[13px] font-mono w-full text-on-surface
                placeholder:text-on-surface-variant/50"
              placeholder="Search employees, alerts, cases…"
              value={query}
              onChange={handleInput}
              onFocus={() => { if (results) setOpen(true); }}
            />
            {query && (
              <button onClick={clearSearch} className="text-on-surface-variant hover:text-on-surface flex-shrink-0">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* ── Results dropdown ── */}
          {open && (
            <div className="absolute top-full mt-1 left-0 right-0 bg-surface-container-lowest border
              border-outline-variant hard-shadow rounded-lg z-50 overflow-hidden event-slide-in max-h-[480px] overflow-y-auto">

              {!hasResults ? (
                <div className="px-4 py-6 text-center">
                  <p className="text-[12px] font-mono text-on-surface-variant">No results for "{query}"</p>
                </div>
              ) : (
                <>
                  {/* Employees */}
                  {results!.employees.length > 0 && (
                    <section>
                      <div className="px-4 py-2 bg-surface-container border-b border-outline-variant flex items-center gap-2">
                        <Users className="w-3 h-3 text-on-surface-variant" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                          Employees
                        </span>
                      </div>
                      {results!.employees.map((emp) => (
                        <button
                          key={emp.id}
                          onClick={() => goTo(`/employees/${emp.id}`)}
                          className="w-full px-4 py-3 flex items-center justify-between
                            hover:bg-surface-container transition-colors border-b border-outline-variant/40 text-left"
                        >
                          <div>
                            <p className="text-[13px] font-semibold text-on-surface">{emp.name}</p>
                            <p className="text-[11px] font-mono text-on-surface-variant">{emp.department} · {emp.email}</p>
                          </div>
                          <span className={cn(
                            'text-[10px] font-bold font-mono px-2 py-0.5 rounded',
                            emp.riskScore >= 71 ? 'text-error bg-error-container' :
                            emp.riskScore >= 31 ? 'text-amber-700 bg-amber-50' :
                            'text-emerald-700 bg-emerald-50'
                          )}>
                            Risk {emp.riskScore}
                          </span>
                        </button>
                      ))}
                    </section>
                  )}

                  {/* Alerts */}
                  {results!.alerts.length > 0 && (
                    <section>
                      <div className="px-4 py-2 bg-surface-container border-b border-outline-variant flex items-center gap-2">
                        <AlertTriangle className="w-3 h-3 text-on-surface-variant" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                          Alerts
                        </span>
                      </div>
                      {results!.alerts.map((alert) => (
                        <button
                          key={alert.id}
                          onClick={() => goTo('/threats')}
                          className="w-full px-4 py-3 flex items-center justify-between
                            hover:bg-surface-container transition-colors border-b border-outline-variant/40 text-left"
                        >
                          <div>
                            <p className="text-[13px] font-semibold text-on-surface truncate max-w-[200px]">{alert.title}</p>
                            <p className="text-[11px] font-mono text-on-surface-variant">{alert.employeeName}</p>
                          </div>
                          <span className={cn('text-[10px] font-bold font-mono px-2 py-0.5 rounded uppercase', severityClass(alert.severity))}>
                            {alert.severity}
                          </span>
                        </button>
                      ))}
                    </section>
                  )}

                  {/* Cases */}
                  {results!.cases.length > 0 && (
                    <section>
                      <div className="px-4 py-2 bg-surface-container border-b border-outline-variant flex items-center gap-2">
                        <FolderOpen className="w-3 h-3 text-on-surface-variant" />
                        <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
                          Cases
                        </span>
                      </div>
                      {results!.cases.map((c) => (
                        <button
                          key={c.id}
                          onClick={() => goTo('/cases')}
                          className="w-full px-4 py-3 flex items-center justify-between
                            hover:bg-surface-container transition-colors border-b border-outline-variant/40 text-left"
                        >
                          <div>
                            <p className="text-[13px] font-semibold text-on-surface truncate max-w-[200px]">{c.title}</p>
                            <p className="text-[11px] font-mono text-on-surface-variant">{c.employeeName}</p>
                          </div>
                          <span className={cn(
                            'text-[10px] font-bold font-mono px-2 py-0.5 rounded uppercase',
                            c.status === 'open' ? 'text-amber-700 bg-amber-50' : 'text-emerald-700 bg-emerald-50'
                          )}>
                            {c.status}
                          </span>
                        </button>
                      ))}
                    </section>
                  )}

                  {/* Footer hint */}
                  <div className="px-4 py-2 bg-surface-container-low border-t border-outline-variant">
                    <p className="text-[10px] font-mono text-on-surface-variant/60">
                      Press Enter or click a result to navigate
                    </p>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Right: bell + user */}
        <div className="flex items-center gap-1">
          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setShowNotifs(!showNotifs)}
              className="p-2 rounded-full text-on-surface-variant hover:bg-surface-container transition-colors relative"
            >
              <Bell className="w-5 h-5" />
              {notifications.length > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-error rounded-full border-2 border-surface" />
              )}
            </button>

            {showNotifs && (
              <div className="absolute right-0 top-12 w-80 bg-surface-container-lowest border border-outline-variant
                rounded-lg hard-shadow z-50 max-h-96 overflow-y-auto event-slide-in">
                <div className="px-4 py-3 border-b border-outline-variant flex justify-between items-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-primary">Notifications</span>
                  <span className="text-[11px] font-mono text-on-surface-variant">{notifications.length} new</span>
                </div>
                {notifications.length === 0 ? (
                  <p className="p-4 text-[13px] text-on-surface-variant text-center">No notifications</p>
                ) : (
                  notifications.slice(0, 10).map((n) => (
                    <div
                      key={n.id}
                      className={cn(
                        'px-4 py-3 border-b border-outline-variant/40 hover:bg-surface-container cursor-pointer',
                        n.severity === 'critical' && 'bg-error-container/30'
                      )}
                      onClick={() => dismissNotification(n.id)}
                    >
                      <p className="text-[13px] font-semibold text-on-surface">{n.title}</p>
                      <p className="text-[12px] text-on-surface-variant mt-0.5">{n.message}</p>
                      <p className="text-[10px] font-mono text-outline mt-1">{formatTime(n.timestamp)}</p>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="w-px h-6 bg-outline-variant mx-2" />

          {/* User chip */}
          <div className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-surface-container cursor-pointer">
            <div className="text-right">
              <p className="text-[11px] font-bold text-primary leading-tight">{user?.name?.split(' ')[0]}</p>
              <p className="text-[10px] text-on-surface-variant capitalize">{user?.role}</p>
            </div>
            <div className="w-8 h-8 rounded-lg bg-primary-container flex items-center justify-center">
              <span className="material-symbols-outlined text-[16px] text-on-primary-container">person</span>
            </div>
          </div>
        </div>
      </header>

      {/* ── Critical Alert Modal ── */}
      {showAlertPopup && alertPopup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-inverse-surface/40 backdrop-blur-sm">
          <div className="bg-surface-container-lowest border border-error/30 rounded-lg p-8 max-w-md w-full mx-4 hard-shadow">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-error-container flex items-center justify-center">
                  <Bell className="w-5 h-5 text-error" />
                </div>
                <div>
                  <h3 className="text-[15px] font-bold text-error">{alertPopup.title}</h3>
                  <p className="text-[11px] font-mono text-on-surface-variant">Critical Threat Detected</p>
                </div>
              </div>
              <button onClick={() => setShowAlertPopup(false)} className="text-on-surface-variant hover:text-on-surface p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[13px] text-on-surface leading-relaxed mb-6 sunken-panel p-3 rounded">
              {alertPopup.message}
            </p>
            <button
              onClick={() => setShowAlertPopup(false)}
              className="w-full py-2.5 rounded bg-error text-on-error text-[11px] font-bold uppercase
                tracking-wider hover:opacity-90 active:scale-95 transition-all"
            >
              Acknowledge Alert
            </button>
          </div>
        </div>
      )}
    </>
  );
}
