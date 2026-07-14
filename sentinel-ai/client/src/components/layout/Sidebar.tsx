import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Activity, AlertTriangle,
  FolderOpen, ScrollText, Settings, LogOut, Fingerprint,
  BarChart3, ShieldAlert,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/lib/utils';

const navItems = [
  { to: '/dashboard',  icon: LayoutDashboard, label: 'Dashboard',       roles: ['admin', 'analyst'] },
  { to: '/employees',  icon: Users,            label: 'Employees',       roles: ['admin', 'analyst'] },
  { to: '/live',       icon: Activity,         label: 'Live Monitoring', roles: ['admin', 'analyst'] },
  { to: '/threats',    icon: AlertTriangle,    label: 'Threat Detection',roles: ['admin', 'analyst'] },
  { to: '/cases',      icon: FolderOpen,       label: 'Cases',           roles: ['admin', 'analyst'] },
  { to: '/audit',      icon: ScrollText,       label: 'Audit Logs',      roles: ['admin', 'analyst'] },
  { to: '/honeytokens',icon: Fingerprint,      label: 'Honeytokens',     roles: ['admin', 'analyst', 'employee'] },
  { to: '/leadership', icon: BarChart3,        label: 'Leadership',      roles: ['admin'] },
  { to: '/settings',   icon: Settings,         label: 'Settings',        roles: ['admin', 'analyst', 'employee'] },
];

export function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };
  const filtered = navItems.filter((item) => user && item.roles.includes(user.role));

  const roleLabel: Record<string, string> = {
    admin: 'System Administrator',
    analyst: 'L3 Specialist',
    employee: 'Standard User',
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 z-50 flex flex-col
      bg-surface-container-low border-r border-outline-variant overflow-y-auto">

      {/* Brand */}
      <div className="px-4 pt-5 pb-4 border-b border-outline-variant">
        <h1 className="text-lg font-bold tracking-tight text-primary">SENTINEL-X</h1>
        <p className="text-[10px] font-mono text-on-surface-variant mt-0.5 uppercase tracking-widest">
          XDR Intelligence Platform
        </p>
      </div>

      {/* User chip */}
      <div className="mx-4 mt-4 p-3 bg-surface-container-highest rounded-lg flex items-center gap-3">
        <div className="w-9 h-9 rounded-lg bg-primary-container flex items-center justify-center flex-shrink-0">
          <span className="material-symbols-outlined text-[18px] text-on-primary-container">person</span>
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-bold text-primary truncate">{user?.name}</p>
          <p className="text-[10px] text-on-surface-variant">{user ? roleLabel[user.role] : ''}</p>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {filtered.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-[11px] font-bold uppercase tracking-wider',
                isActive
                  ? 'bg-primary-container text-on-primary-container scale-[0.97]'
                  : 'text-on-surface-variant hover:bg-surface-container-high'
              )
            }
          >
            <item.icon className="w-4 h-4 flex-shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Footer actions */}
      <div className="px-3 pb-5 pt-3 border-t border-outline-variant space-y-1">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[11px] font-bold uppercase
            tracking-wider text-on-surface-variant hover:bg-surface-container-high transition-all"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
        <button
          className="w-full flex items-center justify-center gap-2 py-2.5 mt-2
            bg-error text-on-error text-[11px] font-bold uppercase tracking-wider rounded-lg
            hover:opacity-90 active:scale-95 transition-all"
        >
          <ShieldAlert className="w-4 h-4" />
          Report Incident
        </button>
      </div>
    </aside>
  );
}
