// ─── Risk Engine Service ───
// Isolated, modular risk calculation service.
// Phase 2: Replace with AI contextual reasoning model.

import type { RiskAssessment, RiskFactor, RiskLevel } from '../types';

export const RISK_THRESHOLDS = {
  LOW: { min: 0, max: 29 },
  MEDIUM: { min: 30, max: 59 },
  HIGH: { min: 60, max: 79 },
  CRITICAL: { min: 80, max: 100 },
} as const;

export const SAFETY_CHECK_THRESHOLD = 45; // trigger safety check at this score
export const ESCALATION_THRESHOLD = 60;   // notify trusted contact

const DEFAULT_RISK_FACTORS: RiskFactor[] = [
  { signal: 'ROUTE_DEVIATION', weight: 25, active: false, description: 'Unexpected route deviation' },
  { signal: 'PROLONGED_STOP', weight: 20, active: false, description: 'Unexpected prolonged stop' },
  { signal: 'JOURNEY_OVERDUE', weight: 20, active: false, description: 'Journey overdue' },
  { signal: 'NO_RESPONSE', weight: 25, active: false, description: 'No response to safety check' },
  { signal: 'MANUAL_EMERGENCY', weight: 50, active: false, description: 'Manual emergency trigger' },
];

export function createRiskFactors(): RiskFactor[] {
  return DEFAULT_RISK_FACTORS.map(f => ({ ...f }));
}

export function calculateRisk(factors: RiskFactor[]): RiskAssessment {
  const activeFactors = factors.filter(f => f.active);
  const rawScore = activeFactors.reduce((sum, f) => sum + f.weight, 0);
  const score = Math.min(rawScore, 100);
  const level = getRiskLevel(score);
  const factorDescriptions = activeFactors.map(f => f.description);
  const recommendedAction = getRecommendedAction(level, factorDescriptions);

  return {
    score,
    level,
    factors: factorDescriptions,
    recommendedAction,
    timestamp: new Date(),
  };
}

function getRiskLevel(score: number): RiskLevel {
  if (score >= RISK_THRESHOLDS.CRITICAL.min) return 'CRITICAL';
  if (score >= RISK_THRESHOLDS.HIGH.min) return 'HIGH';
  if (score >= RISK_THRESHOLDS.MEDIUM.min) return 'MEDIUM';
  return 'LOW';
}

function getRecommendedAction(level: RiskLevel, factors: string[]): string {
  switch (level) {
    case 'CRITICAL':
      return 'Immediately notify trusted contact and prepare emergency response';
    case 'HIGH':
      return 'Notify trusted contact with current risk details';
    case 'MEDIUM':
      if (factors.length > 0) return 'Send safety check to user';
      return 'Continue monitoring with increased frequency';
    case 'LOW':
      return 'Continue normal monitoring';
  }
}

export function activateFactor(factors: RiskFactor[], signal: string): RiskFactor[] {
  return factors.map(f =>
    f.signal === signal ? { ...f, active: true } : f
  );
}

export function deactivateFactor(factors: RiskFactor[], signal: string): RiskFactor[] {
  return factors.map(f =>
    f.signal === signal ? { ...f, active: false } : f
  );
}

export function resetFactors(factors: RiskFactor[]): RiskFactor[] {
  return factors.map(f => ({ ...f, active: false }));
}
