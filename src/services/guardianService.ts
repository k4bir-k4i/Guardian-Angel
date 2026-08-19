import type { Coordinates, SafetyGuardian } from '../types';

// Simulated database of nearby guardians
const MOCK_GUARDIANS: SafetyGuardian[] = [
  {
    id: 'g-1',
    name: 'Guardian A',
    location: { lat: 28.6140, lng: 77.2091 },
    available: true,
  },
  {
    id: 'g-2',
    name: 'Guardian B',
    location: { lat: 28.6145, lng: 77.2100 },
    available: true,
  },
  {
    id: 'g-3',
    name: 'Guardian C',
    location: { lat: 28.6180, lng: 77.2150 }, // Far away
    available: false,
  }
];

// Simple mock distance calculation
function calculateMockDistance(coord1: Coordinates, coord2: Coordinates): number {
  const dx = coord1.lat - coord2.lat;
  const dy = coord1.lng - coord2.lng;
  return Math.floor(Math.sqrt(dx*dx + dy*dy) * 100000); // Mock distance in meters
}

export function discoverNearbyGuardians(location: Coordinates, radiusMeters: number): SafetyGuardian[] {
  return MOCK_GUARDIANS.map(g => {
    const dist = calculateMockDistance(location, g.location);
    return { ...g, distance: dist };
  })
  .filter(g => (g.distance || 0) <= radiusMeters && g.available)
  .sort((a, b) => (a.distance || 0) - (b.distance || 0));
}

export function getGuardianRecommendation(guardians: SafetyGuardian[]): string {
  if (guardians.length === 0) return 'No nearby guardians available.';
  const closest = guardians[0];
  return `${closest.name} is the closest available responder (${closest.distance}m away).`;
}
