import { cn, getRiskLabel } from '@/lib/utils';

interface BadgeProps {
  score?: number;
  label?: string;
  variant?: 'risk' | 'status' | 'default';
  className?: string;
}

/* Severity / status color map — adapted to light SENTINEL-X palette */
const statusStyles: Record<string, string> = {
  open:         'bg-amber-100 text-amber-800 border border-amber-300',
  acknowledged: 'bg-blue-100 text-blue-800 border border-blue-300',
  resolved:     'bg-emerald-100 text-emerald-800 border border-emerald-300',
  closed:       'bg-surface-container text-on-surface-variant border border-outline-variant',
  critical:     'bg-error-container text-error border border-error/30',
  high:         'bg-red-100 text-red-700 border border-red-200',
  medium:       'bg-amber-100 text-amber-700 border border-amber-200',
  low:          'bg-emerald-100 text-emerald-700 border border-emerald-200',
  safe:         'bg-emerald-100 text-emerald-700 border border-emerald-200',
};

function getRiskStyle(score: number) {
  if (score >= 71) return 'bg-error-container text-error border border-error/30';
  if (score >= 31) return 'bg-amber-100 text-amber-700 border border-amber-200';
  return 'bg-emerald-100 text-emerald-700 border border-emerald-200';
}

export function Badge({ score, label, variant = 'default', className }: BadgeProps) {
  const base = 'inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold uppercase tracking-wider font-mono';

  if (variant === 'risk' && score !== undefined) {
    return (
      <span className={cn(base, getRiskStyle(score), className)}>
        {getRiskLabel(score)} {score}
      </span>
    );
  }

  const key = (label || '').toLowerCase();
  return (
    <span className={cn(base, statusStyles[key] ?? 'bg-surface-container text-on-surface-variant border border-outline-variant', className)}>
      {label}
    </span>
  );
}
