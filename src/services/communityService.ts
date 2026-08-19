import type { CommunityReport, RouteInfo } from '../types';

export const MOCK_HOTSPOTS: CommunityReport[] = [
  {
    id: 'rep-1',
    type: 'POOR_LIGHTING',
    location: { lat: 28.6145, lng: 77.2095 },
    description: 'Streetlights are out on this block.',
    timestamp: new Date(Date.now() - 3600000 * 2), // 2 hours ago
    severity: 'MEDIUM',
  },
  {
    id: 'rep-2',
    type: 'HARASSMENT',
    location: { lat: 28.6148, lng: 77.2092 },
    description: 'Group of people catcalling passersby.',
    timestamp: new Date(Date.now() - 3600000 * 5), // 5 hours ago
    severity: 'HIGH',
  },
  {
    id: 'rep-3',
    type: 'SUSPICIOUS',
    location: { lat: 28.6146, lng: 77.2094 },
    description: 'Someone following people from the station.',
    timestamp: new Date(Date.now() - 1800000), // 30 mins ago
    severity: 'HIGH',
  }
];

export function getRouteComparison(): RouteInfo[] {
  return [
    {
      id: 'route-a',
      name: 'Route A (Direct)',
      distanceKm: 2.1,
      durationMin: 18,
      communityRisk: 'HIGH',
    },
    {
      id: 'route-b',
      name: 'Route B (Main Roads)',
      distanceKm: 2.4,
      durationMin: 21,
      communityRisk: 'LOW',
    }
  ];
}

export function detectCommunityHotspot(reports: CommunityReport[]): string | null {
  if (reports.length >= 3) {
    return 'This area has multiple recent safety-related reports.';
  }
  return null;
}
