import { Outlet, Navigate } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopNav } from './TopNav';
import { useAuth } from '@/context/AuthContext';
import { useSocketEvents } from '@/hooks/useSocketEvents';

export function AppLayout() {
  const { user, loading } = useAuth();
  useSocketEvents();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          {/* Spinner styled in theme primary */}
          <div className="w-10 h-10 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          <p className="text-[11px] font-mono uppercase tracking-widest text-on-surface-variant">
            Initializing SENTINEL-X...
          </p>
        </div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  return (
    <div className="min-h-screen bg-surface-bright flex overflow-hidden">
      <Sidebar />
      <div className="flex flex-col flex-1 ml-64 min-h-screen">
        <TopNav />
        <main className="flex-1 h-screen overflow-y-auto pt-16">
          <div className="p-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
