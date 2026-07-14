import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string | number;
  icon?: LucideIcon;
  iconColor?: string;
  trend?: string;
  trendUp?: boolean;
  className?: string;
}

export function KpiCard({ title, value, icon: Icon, iconColor, trend, trendUp, className }: KpiCardProps) {
  return (
    <div className={cn(
      'bg-surface-container-lowest border border-outline-variant hard-shadow p-4 flex flex-col gap-3',
      className
    )}>
      <div className="flex items-start justify-between">
        <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">{title}</p>
        {Icon && (
          <div className="w-8 h-8 rounded bg-surface-container flex items-center justify-center">
            <Icon className={cn('w-4 h-4', iconColor ?? 'text-primary')} />
          </div>
        )}
      </div>

      <p className="text-3xl font-bold text-primary leading-none font-mono">{value}</p>

      {trend && (
        <p className={cn(
          'text-[11px] font-mono',
          trendUp ? 'text-error' : 'text-emerald-700'
        )}>
          {trendUp ? '▲' : '▼'} {trend}
        </p>
      )}
    </div>
  );
}
