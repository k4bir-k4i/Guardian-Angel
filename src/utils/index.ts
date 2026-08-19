import type { RiskLevel } from '../types';

export function getRiskBg(level: RiskLevel): string {
  switch (level) {
    case 'LOW': return 'var(--safe)';
    case 'MEDIUM': return 'var(--attention)';
    case 'HIGH': return 'var(--high-risk)';
    case 'CRITICAL': return 'var(--critical)';
  }
}

export function getRiskLabel(level: RiskLevel): string {
  switch (level) {
    case 'LOW': return 'Safe';
    case 'MEDIUM': return 'Attention';
    case 'HIGH': return 'High Risk';
    case 'CRITICAL': return 'Critical';
  }
}

export function getRiskPulseClass(level: RiskLevel): string {
  switch (level) {
    case 'LOW': return '';
    case 'MEDIUM': return '';
    case 'HIGH': return '';
    case 'CRITICAL': return 'pulse-critical';
  }
}

export function formatTime(date: Date): string {
  return new Date(date).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}
