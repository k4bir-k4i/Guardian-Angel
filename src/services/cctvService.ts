import type { CCTVState } from '../types';

export interface CCTVAnalysisResult {
  state: CCTVState;
  evidenceText: string | null;
}

export function simulateCCTVVerification(criticalLevel: boolean): CCTVAnalysisResult {
  if (!criticalLevel) {
    return {
      state: 'UNAVAILABLE',
      evidenceText: null,
    };
  }

  // For the demo, we will simulate State 3 (AI-readable CCTV available)
  // in a real system this would query a backend for authorized camera feeds.
  return {
    state: 'AI_READABLE',
    evidenceText: 'Possible physical confrontation detected.',
  };
}
