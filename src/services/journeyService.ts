// ─── Journey Service ───
// Manages journey lifecycle, events, and state transitions.

import type { Journey, SafetyEvent, SafetyEventType, Coordinates, TrustedContact } from '../types';

let eventCounter = 0;

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function createSafetyEvent(
  type: SafetyEventType,
  description: string,
  location?: Coordinates,
  metadata?: Record<string, unknown>
): SafetyEvent {
  return {
    id: `evt-${++eventCounter}`,
    type,
    timestamp: new Date(),
    description,
    location,
    metadata,
  };
}

// Default demo coordinates (New Delhi area)
const DEFAULT_ORIGIN: Coordinates = { lat: 28.6139, lng: 77.2090 };
const DEFAULT_DESTINATION: Coordinates = { lat: 28.6304, lng: 77.2177 };

export function createJourney(
  origin: string,
  destination: string,
  expectedArrival: Date,
  trustedContact: TrustedContact,
  isDemoMode: boolean = false,
  originCoords?: Coordinates,
  destinationCoords?: Coordinates
): Journey {
  const finalOriginCoords = originCoords || DEFAULT_ORIGIN;
  const finalDestCoords = destinationCoords || DEFAULT_DESTINATION;

  const startEvent = createSafetyEvent(
    'JOURNEY_STARTED',
    `Journey started from ${origin} to ${destination}`,
    finalOriginCoords
  );

  return {
    id: generateId(),
    status: 'ACTIVE',
    origin,
    destination,
    originCoords: finalOriginCoords,
    destinationCoords: finalDestCoords,
    currentLocation: { ...finalOriginCoords },
    startTime: new Date(),
    expectedArrival,
    trustedContact,
    riskAssessment: {
      score: 0,
      level: 'LOW',
      factors: [],
      recommendedAction: 'Continue normal monitoring',
      timestamp: new Date(),
    },
    events: [startEvent],
    isDemoMode,
    environment: {
      lighting: 'GOOD',
      crowdDensity: 'MEDIUM',
      timeOfDay: 'DAY'
    }
  };
}

export function addEvent(journey: Journey, event: SafetyEvent): Journey {
  return {
    ...journey,
    events: [...journey.events, event],
  };
}

// Simulated locations for demo mode
export const DEMO_LOCATIONS: Record<string, Coordinates> = {
  origin: DEFAULT_ORIGIN,
  enroute: { lat: 28.6195, lng: 77.2120 },
  deviation: { lat: 28.6250, lng: 77.2250 },
  stopped: { lat: 28.6260, lng: 77.2265 },
  destination: DEFAULT_DESTINATION,
};

// ─── LocalStorage persistence for cross-tab communication ───

const JOURNEY_STORAGE_KEY = 'safetynet_active_journey';
const INCIDENT_STORAGE_KEY = 'safetynet_incidents';

export function persistJourney(journey: Journey | null): void {
  if (journey) {
    localStorage.setItem(JOURNEY_STORAGE_KEY, JSON.stringify(journey));
  } else {
    localStorage.removeItem(JOURNEY_STORAGE_KEY);
  }
}

export function loadPersistedJourney(): Journey | null {
  const data = localStorage.getItem(JOURNEY_STORAGE_KEY);
  if (!data) return null;
  try {
    const journey = JSON.parse(data);
    // Restore Date objects
    journey.startTime = new Date(journey.startTime);
    journey.expectedArrival = new Date(journey.expectedArrival);
    journey.riskAssessment.timestamp = new Date(journey.riskAssessment.timestamp);
    journey.events = journey.events.map((e: SafetyEvent) => ({
      ...e,
      timestamp: new Date(e.timestamp),
    }));
    return journey;
  } catch {
    return null;
  }
}

export function persistIncidents(incidents: unknown[]): void {
  localStorage.setItem(INCIDENT_STORAGE_KEY, JSON.stringify(incidents));
}

export function loadPersistedIncidents(): unknown[] {
  const data = localStorage.getItem(INCIDENT_STORAGE_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
}
