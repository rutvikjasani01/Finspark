import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getRiskColor(score: number): string {
  if (score <= 30) return 'text-emerald-400';
  if (score <= 70) return 'text-amber-400';
  return 'text-red-400';
}

export function getRiskBg(score: number): string {
  if (score <= 30) return 'bg-emerald-500/20 border-emerald-500/30';
  if (score <= 70) return 'bg-amber-500/20 border-amber-500/30';
  return 'bg-red-500/20 border-red-500/30';
}

export function getRiskLabel(score: number): string {
  if (score <= 30) return 'Safe';
  if (score <= 70) return 'Medium';
  return 'Critical';
}

export function formatTime(date: string | Date): string {
  return new Date(date).toLocaleString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: 'short',
  });
}
