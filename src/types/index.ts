// ─── Core Types for Guardian Angel ───

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type JourneyStatus =
  | 'NOT_STARTED'
  | 'ACTIVE'
  | 'SAFETY_CHECK'
  | 'ESCALATED'
  | 'EMERGENCY'
  | 'RESOLVED'
  | 'COMPLETED'
  | 'CANCELLED';

export type SafetyEventType =
  | 'JOURNEY_STARTED'
  | 'ROUTE_DEVIATION'
  | 'PROLONGED_STOP'
  | 'JOURNEY_OVERDUE'
  | 'SAFETY_CHECK_SENT'
  | 'SAFETY_CHECK_PASSED'
  | 'SAFETY_CHECK_FAILED'
  | 'NO_RESPONSE'
  | 'RISK_ESCALATED'
  | 'EMERGENCY_TRIGGERED'
  | 'TRUSTED_CONTACT_NOTIFIED'
  | 'GUARDIAN_NOTIFIED'
  | 'GUARDIAN_ACCEPTED'
  | 'CCTV_ANALYZED'
  | 'SECURITY_NOTIFIED'
  | 'ALERT_ACKNOWLEDGED'
  | 'EVENT_RESOLVED'
  | 'JOURNEY_COMPLETED';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface TrustedContact {
  id: string;
  name: string;
  phone?: string;
  email?: string;
  relationship?: string;
}

export interface SafetyEvent {
  id: string;
  type: SafetyEventType;
  timestamp: Date;
  description: string;
  location?: Coordinates;
  metadata?: Record<string, unknown>;
}

export interface RiskFactor {
  signal: string;
  weight: number;
  active: boolean;
  description: string;
}

export interface RiskAssessment {
  score: number;
  level: RiskLevel;
  factors: string[];
  recommendedAction: string;
  timestamp: Date;
  confidence?: number;
  summary?: string;
  isAI?: boolean;
}

export interface EnvironmentContext {
  lighting: 'GOOD' | 'MODERATE' | 'POOR';
  crowdDensity: 'LOW' | 'MEDIUM' | 'HIGH';
  timeOfDay: 'DAY' | 'EVENING' | 'NIGHT';
}

export type CCTVState = 'UNAVAILABLE' | 'UNREADABLE' | 'AI_READABLE';

export interface GuardianResponse {
  guardianId: string;
  status: 'ACCEPTED' | 'WITNESS' | 'DECLINED' | 'PENDING';
  distance: number; // meters
}

export interface IncidentSummary {
  durationMinutes: number;
  peakRisk: number;
  contributingSignals: string[];
  resolutionMethod: string;
}

export interface Journey {
  id: string;
  status: JourneyStatus;
  origin: string;
  destination: string;
  originCoords?: Coordinates;
  destinationCoords?: Coordinates;
  currentLocation?: Coordinates;
  startTime: Date;
  expectedArrival: Date;
  actualArrival?: Date;
  trustedContact: TrustedContact;
  riskAssessment: RiskAssessment;
  events: SafetyEvent[];
  isDemoMode: boolean;
  environment: EnvironmentContext;
  cctvState?: CCTVState;
  guardianResponses?: GuardianResponse[];
  incidentSummary?: IncidentSummary;
}

export interface Incident {
  id: string;
  journeyId: string;
  personName: string;
  riskAssessment: RiskAssessment;
  events: SafetyEvent[];
  lastKnownLocation?: Coordinates;
  timestamp: Date;
  acknowledged: boolean;
  trustedContact: TrustedContact;
}

export interface AIRiskContext {
  environmentalFactors?: string[];
  historicalPatterns?: string[];
  communityReports?: string[];
  confidenceScore?: number;
}

export interface CommunityReport {
  id: string;
  type: 'POOR_LIGHTING' | 'HARASSMENT' | 'UNSAFE_CROSSING' | 'SUSPICIOUS' | 'HAZARD';
  location: Coordinates;
  description: string;
  timestamp: Date;
  severity: RiskLevel;
}

export interface RouteInfo {
  id: string;
  name: string;
  distanceKm: number;
  durationMin: number;
  communityRisk: RiskLevel;
}

export interface SafetyGuardian {
  id: string;
  name: string;
  location: Coordinates;
  available: boolean;
  distance?: number;
}
