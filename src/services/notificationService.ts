// ─── Notification Service ───
// Manages trusted contact notifications via localStorage.
// Phase 2: Replace with real push notifications, SMS, or WebSocket.

import type { Incident, Journey, RiskAssessment } from '../types';

const NOTIFICATION_STORAGE_KEY = 'safetynet_notifications';

export interface SafetyNotification {
  id: string;
  type: 'SAFETY_ALERT' | 'RISK_UPDATE' | 'EMERGENCY' | 'ALL_CLEAR';
  journeyId: string;
  personName: string;
  riskAssessment: RiskAssessment;
  incident: Incident;
  timestamp: Date;
  read: boolean;
}

export function createIncidentFromJourney(journey: Journey, personName: string): Incident {
  return {
    id: `inc-${Date.now()}`,
    journeyId: journey.id,
    personName,
    riskAssessment: { ...journey.riskAssessment },
    events: [...journey.events],
    lastKnownLocation: journey.currentLocation,
    timestamp: new Date(),
    acknowledged: false,
    trustedContact: journey.trustedContact,
  };
}

export function sendNotification(incident: Incident): void {
  const notifications = loadNotifications();
  const notification: SafetyNotification = {
    id: `notif-${Date.now()}`,
    type: incident.riskAssessment.level === 'CRITICAL' ? 'EMERGENCY' : 'SAFETY_ALERT',
    journeyId: incident.journeyId,
    personName: incident.personName,
    riskAssessment: incident.riskAssessment,
    incident,
    timestamp: new Date(),
    read: false,
  };
  notifications.push(notification);
  localStorage.setItem(NOTIFICATION_STORAGE_KEY, JSON.stringify(notifications));

  // Also persist the incident
  const incidentsKey = 'safetynet_incidents';
  const existingRaw = localStorage.getItem(incidentsKey);
  const existing: Incident[] = existingRaw ? JSON.parse(existingRaw) : [];
  const existingIdx = existing.findIndex(i => i.journeyId === incident.journeyId);
  if (existingIdx >= 0) {
    existing[existingIdx] = incident;
  } else {
    existing.push(incident);
  }
  localStorage.setItem(incidentsKey, JSON.stringify(existing));
}

export function loadNotifications(): SafetyNotification[] {
  const data = localStorage.getItem(NOTIFICATION_STORAGE_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export function clearNotifications(): void {
  localStorage.removeItem(NOTIFICATION_STORAGE_KEY);
  localStorage.removeItem('safetynet_incidents');
}
