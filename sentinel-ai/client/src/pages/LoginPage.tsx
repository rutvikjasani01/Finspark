import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const DEMO_ACCOUNTS = [
  { role: 'Admin',               email: 'admin@sentinelai.com' },
  { role: 'Analyst',             email: 'analyst@sentinelai.com' },
  { role: 'Employee (Suspicious)', email: 'rahul.sharma@company.com' },
];

export default function LoginPage() {
  const [email, setEmail]               = useState('analyst@sentinelai.com');
  const [password, setPassword]         = useState('password123');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError]               = useState('');
  const [loading, setLoading]           = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate(email.includes('@company.com') ? '/honeytokens' : '/dashboard');
    } catch {
      setError('Invalid credentials. Use a demo account below.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface-bright flex overflow-hidden">
      {/* ── Left panel — brand ───────────────────────────────────── */}
      <div className="hidden lg:flex w-[480px] bg-primary flex-col justify-between p-10 flex-shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-primary-fixed-dim tracking-tight">SENTINEL-X</h1>
          <p className="text-[11px] font-mono text-primary-fixed-dim/60 uppercase tracking-widest mt-1">
            XDR Intelligence Platform
          </p>
        </div>

        <div className="space-y-6">
          <h2 className="text-4xl font-bold text-on-primary leading-tight">
            Behavior<br />Never Lies.
          </h2>
          <p className="text-[15px] text-on-primary/70 leading-relaxed max-w-xs">
            AI-powered insider threat detection. Real-time behavioral analysis across your entire workforce.
          </p>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3 pt-4">
            {[
              { label: 'Detection Rate', value: '99.2%' },
              { label: 'Avg Response', value: '14 min' },
              { label: 'False Positives', value: '< 0.1%' },
            ].map((s) => (
              <div key={s.label} className="bg-on-primary/10 rounded p-3">
                <p className="text-xl font-bold font-mono text-primary-fixed-dim">{s.value}</p>
                <p className="text-[10px] text-on-primary/60 uppercase tracking-wider mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary-fixed-dim pulse-dot" />
          <p className="text-[11px] font-mono text-on-primary/50 uppercase tracking-widest">
            Live Telemetry Active
          </p>
        </div>
      </div>

      {/* ── Right panel — login form ─────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">

          {/* Mobile brand */}
          <div className="lg:hidden mb-8">
            <h1 className="text-xl font-bold text-primary">SENTINEL-X</h1>
            <p className="text-[11px] font-mono text-on-surface-variant uppercase tracking-widest mt-1">
              XDR Intelligence Platform
            </p>
          </div>

          {/* Card */}
          <div className="bg-surface-container-lowest border border-outline-variant hard-shadow p-8">
            <h2 className="text-[20px] font-semibold text-primary mb-1">Secure Access</h2>
            <p className="text-[13px] text-on-surface-variant mb-6">
              Authenticate to access the SOC dashboard
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant block mb-1.5">
                  Email Address
                </label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="analyst@sentinelai.com"
                  required
                />
              </div>

              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant block mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-primary"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="px-3 py-2 bg-error-container rounded text-[12px] text-error font-mono">
                  {error}
                </div>
              )}

              <Button type="submit" className="w-full h-10" disabled={loading}>
                {loading ? 'Authenticating...' : 'Sign In'}
              </Button>
            </form>

            {/* Demo accounts */}
            <div className="mt-6 pt-6 border-t border-outline-variant">
              <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-3">
                Demo Accounts — password: password123
              </p>
              <div className="space-y-1">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    onClick={() => { setEmail(acc.email); setPassword('password123'); }}
                    className="w-full text-left px-3 py-2 rounded hover:bg-surface-container transition-colors
                      flex justify-between items-center"
                  >
                    <span className="text-[12px] font-mono text-on-surface-variant">{acc.role}</span>
                    <span className="text-[11px] font-mono text-primary">{acc.email}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="text-center text-[10px] font-mono text-on-surface-variant/50 mt-6 uppercase tracking-widest">
            SENTINEL-X © 2026 · All access is monitored and logged
          </p>
        </div>
      </div>
    </div>
  );
}
