import { useState, useCallback, useEffect, useRef } from 'react';
import type { Journey, RiskFactor, TrustedContact, EnvironmentContext, GuardianResponse, IncidentSummary, Coordinates } from '../types';
import {
  createJourney,
  addEvent,
  createSafetyEvent,
  persistJourney,
  loadPersistedJourney,
  DEMO_LOCATIONS,
} from '../services/journeyService';
import {
  createRiskFactors,
  calculateRisk,
  activateFactor,
  resetFactors,
  SAFETY_CHECK_THRESHOLD,
  ESCALATION_THRESHOLD,
} from '../services/riskEngine';
import {
  createIncidentFromJourney,
  sendNotification,
} from '../services/notificationService';
import { analyzeSafetyContext } from '../services/aiProvider';
import { discoverNearbyGuardians, getGuardianRecommendation } from '../services/guardianService';
import { simulateCCTVVerification } from '../services/cctvService';

export interface UseJourneyReturn {
  journey: Journey | null;
  riskFactors: RiskFactor[];
  showSafetyCheck: boolean;
  isAssessing: boolean;
  isRunningDemo: boolean;
  startJourney: (
    origin: string,
    destination: string,
    expectedArrival: Date,
    contact: TrustedContact,
    isDemoMode: boolean,
    originCoords?: Coordinates,
    destinationCoords?: Coordinates
  ) => void;
  confirmSafe: () => void;
  requestHelp: () => void;
  triggerEmergency: () => void;
  endJourney: () => void;
  updateEnvironment: (env: EnvironmentContext) => void;
  resolveIncident: (method: string) => void;
  
  // Demo simulation controls
  simulateRouteDeviation: () => void;
  simulateProlongedStop: () => void;
  simulateOverdue: () => void;
  triggerSafetyCheck: () => void;
  simulateNoResponse: () => void;
  simulateCritical: () => void;
  simulateSafeResponse: () => void;
  runFullEmergencyDemo: () => void;
  resetDemo: () => void;
}

export function useJourney(): UseJourneyReturn {
  const [journey, setJourney] = useState<Journey | null>(null);
  const [riskFactors, setRiskFactors] = useState<RiskFactor[]>(createRiskFactors());
  const [showSafetyCheck, setShowSafetyCheck] = useState(false);
  const [isAssessing, setIsAssessing] = useState(false);
  const [isRunningDemo, setIsRunningDemo] = useState(false);
  
  const hasEscalated = useRef(false);

  // Load persisted journey on mount
  useEffect(() => {
    const persisted = loadPersistedJourney();
    if (persisted && (persisted.status === 'ACTIVE' || persisted.status === 'ESCALATED' || persisted.status === 'EMERGENCY')) {
      setJourney(persisted);
      if (persisted.status === 'ESCALATED' || persisted.status === 'EMERGENCY') {
        hasEscalated.current = true;
      }
    }
  }, []);

  // Persist journey whenever it changes
  useEffect(() => {
    persistJourney(journey);
  }, [journey]);

  const updateRiskAndJourney = useCallback(
    async (updatedFactors: RiskFactor[], updatedJourney: Journey) => {
      setIsAssessing(true);
      
      try {
        // AI Evidence Fusion: Check CCTV if any risk factors are active
        const anyActive = updatedFactors.some(f => f.active);
        const cctv = simulateCCTVVerification(anyActive);
        
        let cctvEvidence = null;
        if (cctv.state === 'AI_READABLE' && anyActive) {
           cctvEvidence = cctv.evidenceText;
        }

        // Attempt AI Contextual Assessment first
        let assessment = await analyzeSafetyContext(updatedJourney, updatedFactors, cctvEvidence, null);
        let usedFallback = false;
        
        // Fallback to Rule-Based Engine
        if (!assessment) {
          assessment = calculateRisk(updatedFactors);
          usedFallback = true;
        }

        let journeyWithRisk: Journey = {
          ...updatedJourney,
          riskAssessment: assessment,
          cctvState: anyActive ? cctv.state : 'UNAVAILABLE',
        };

        if (!usedFallback) {
          // Log the AI decision to the timeline
          journeyWithRisk = addEvent(
            journeyWithRisk,
            createSafetyEvent(
              'RISK_ESCALATED', 
              `AI Risk Assessment → ${assessment.level} (${assessment.score}/100)`,
              journeyWithRisk.currentLocation
            )
          );
        }

        if (cctv.state === 'AI_READABLE' && anyActive) {
           journeyWithRisk = addEvent(
             journeyWithRisk,
             createSafetyEvent(
               'CCTV_ANALYZED',
               `CCTV Verification: ${cctv.evidenceText}`,
               journeyWithRisk.currentLocation
             )
           );
        }

        // Check if safety check threshold crossed
        if (assessment.score >= SAFETY_CHECK_THRESHOLD && assessment.score < ESCALATION_THRESHOLD) {
          setShowSafetyCheck(true);
        }

        // Check if escalation threshold crossed
        if (assessment.score >= ESCALATION_THRESHOLD && !hasEscalated.current) {
          hasEscalated.current = true;
          
          let escalatedJourney: Journey = {
            ...journeyWithRisk,
            status: 'ESCALATED',
          };
          
          escalatedJourney = addEvent(
            escalatedJourney,
            createSafetyEvent(
              'RISK_ESCALATED',
              `Risk escalated to ${assessment.level} (score: ${assessment.score})`,
              escalatedJourney.currentLocation
            )
          );

          // Find nearby guardians
          if (escalatedJourney.currentLocation) {
            const guardians = discoverNearbyGuardians(escalatedJourney.currentLocation, 1000);
            if (guardians.length > 0) {
               const responses: GuardianResponse[] = guardians.map(g => ({
                 guardianId: g.id,
                 status: 'PENDING',
                 distance: g.distance || 0
               }));
               escalatedJourney = { ...escalatedJourney, guardianResponses: responses };
               
               escalatedJourney = addEvent(
                 escalatedJourney,
                 createSafetyEvent(
                   'GUARDIAN_NOTIFIED',
                   `Community safety alert broadcasted. ${getGuardianRecommendation(guardians)}`,
                   escalatedJourney.currentLocation
                 )
               );

               // Simulate a guardian accepting after a small delay (handled in state later or instantly here for demo)
               // For this deterministic demo, we simulate instant acceptance from the closest
               if (escalatedJourney.guardianResponses) {
                 escalatedJourney.guardianResponses[0].status = 'ACCEPTED';
                 escalatedJourney = addEvent(
                   escalatedJourney,
                   createSafetyEvent(
                     'GUARDIAN_ACCEPTED',
                     `${guardians[0].name} has accepted the alert and is responding.`,
                     escalatedJourney.currentLocation
                   )
                 );
               }
            }
          }
          
          if (cctv.state === 'AI_READABLE') {
            escalatedJourney = addEvent(
              escalatedJourney,
              createSafetyEvent(
                'SECURITY_NOTIFIED',
                `Local security forces notified with CCTV evidence access.`,
                escalatedJourney.currentLocation
              )
            );
          }

          // Action mapping logic based on AI recommendation or fallback
          if (assessment.recommendedAction.includes('notify') || assessment.recommendedAction.includes('NOTIFY') || usedFallback) {
             escalatedJourney = addEvent(
               escalatedJourney,
               createSafetyEvent(
                 'TRUSTED_CONTACT_NOTIFIED',
                 `Notifying trusted contact: ${escalatedJourney.trustedContact.name}.`,
                 escalatedJourney.currentLocation
               )
             );
             // Send notification to trusted contact
             const incident = createIncidentFromJourney(escalatedJourney, 'Kabir');
             sendNotification(incident);
          }

          setRiskFactors(updatedFactors);
          setJourney(escalatedJourney);
          return;
        }

        setRiskFactors(updatedFactors);
        setJourney(journeyWithRisk);
      } finally {
        setIsAssessing(false);
      }
    },
    []
  );

  const startJourney = useCallback(
    (
      origin: string,
      destination: string,
      expectedArrival: Date,
      contact: TrustedContact,
      isDemoMode: boolean,
      originCoords?: Coordinates,
      destinationCoords?: Coordinates
    ) => {
      hasEscalated.current = false;
      setShowSafetyCheck(false);
      const newFactors = createRiskFactors();
      const newJourney = createJourney(origin, destination, expectedArrival, contact, isDemoMode, originCoords, destinationCoords);
      setRiskFactors(newFactors);
      setJourney(newJourney);
    },
    []
  );

  const updateEnvironment = useCallback((env: EnvironmentContext) => {
    if (!journey) return;
    const updatedJourney = { ...journey, environment: env };
    setJourney(updatedJourney);
  }, [journey]);

  const simulateRouteDeviation = useCallback(() => {
    if (!journey) return;
    const updatedFactors = activateFactor(riskFactors, 'ROUTE_DEVIATION');
    const updatedJourney = addEvent(
      { ...journey, currentLocation: DEMO_LOCATIONS.deviation },
      createSafetyEvent(
        'ROUTE_DEVIATION',
        'Unexpected route deviation detected — moving away from expected path',
        DEMO_LOCATIONS.deviation
      )
    );
    updateRiskAndJourney(updatedFactors, updatedJourney);
  }, [journey, riskFactors, updateRiskAndJourney]);

  const simulateProlongedStop = useCallback(() => {
    if (!journey) return;
    const updatedFactors = activateFactor(riskFactors, 'PROLONGED_STOP');
    const updatedJourney = addEvent(
      { ...journey, currentLocation: DEMO_LOCATIONS.stopped },
      createSafetyEvent(
        'PROLONGED_STOP',
        'Unexpected prolonged stop detected — no movement for extended period',
        DEMO_LOCATIONS.stopped
      )
    );
    updateRiskAndJourney(updatedFactors, updatedJourney);
  }, [journey, riskFactors, updateRiskAndJourney]);

  const simulateOverdue = useCallback(() => {
    if (!journey) return;
    const updatedFactors = activateFactor(riskFactors, 'JOURNEY_OVERDUE');
    const updatedJourney = addEvent(
      journey,
      createSafetyEvent(
        'JOURNEY_OVERDUE',
        'Journey is overdue — expected arrival time has passed',
        journey.currentLocation
      )
    );
    updateRiskAndJourney(updatedFactors, updatedJourney);
  }, [journey, riskFactors, updateRiskAndJourney]);

  const triggerSafetyCheck = useCallback(() => {
    if (!journey) return;
    setShowSafetyCheck(true);
    const updatedJourney = addEvent(
      journey,
      createSafetyEvent(
        'SAFETY_CHECK_SENT',
        'Safety check sent — are you safe?',
        journey.currentLocation
      )
    );
    setJourney(updatedJourney);
  }, [journey]);

  const simulateNoResponse = useCallback(() => {
    if (!journey) return;
    setShowSafetyCheck(false);
    const updatedFactors = activateFactor(riskFactors, 'NO_RESPONSE');
    const updatedJourney = addEvent(
      journey,
      createSafetyEvent(
        'NO_RESPONSE',
        'No response to safety check — user may be unable to respond',
        journey.currentLocation
      )
    );
    const withCheckFailed = addEvent(
      updatedJourney,
      createSafetyEvent(
        'SAFETY_CHECK_FAILED',
        'Safety check failed — no response received within timeout',
        journey.currentLocation
      )
    );
    updateRiskAndJourney(updatedFactors, withCheckFailed);
  }, [journey, riskFactors, updateRiskAndJourney]);

  const simulateCritical = useCallback(() => {
    if (!journey) return;
    let factors = activateFactor(riskFactors, 'ROUTE_DEVIATION');
    factors = activateFactor(factors, 'PROLONGED_STOP');
    factors = activateFactor(factors, 'NO_RESPONSE');
    factors = activateFactor(factors, 'JOURNEY_OVERDUE');
    const updatedJourney = addEvent(
      journey,
      createSafetyEvent(
        'RISK_ESCALATED',
        'Multiple risk factors active — situation critical',
        journey.currentLocation
      )
    );
    updateRiskAndJourney(factors, updatedJourney);
  }, [journey, riskFactors, updateRiskAndJourney]);

  const confirmSafe = useCallback(() => {
    if (!journey) return;
    setShowSafetyCheck(false);
    hasEscalated.current = false;
    const clearedFactors = resetFactors(riskFactors);
    const updatedJourney = addEvent(
      { ...journey, status: 'ACTIVE' },
      createSafetyEvent(
        'SAFETY_CHECK_PASSED',
        'User confirmed safe',
        journey.currentLocation
      )
    );
    updateRiskAndJourney(clearedFactors, updatedJourney);
  }, [journey, riskFactors, updateRiskAndJourney]);

  const simulateSafeResponse = useCallback(() => {
    if (!journey) return;
    setShowSafetyCheck(false);
    hasEscalated.current = false;
    const clearedFactors = resetFactors(riskFactors);
    const updatedJourney = addEvent(
      { ...journey, status: 'ACTIVE' },
      createSafetyEvent(
        'SAFETY_CHECK_PASSED',
        "User confirmed safe — \"I'm safe. I stopped at a store.\"",
        journey.currentLocation
      )
    );
    updateRiskAndJourney(clearedFactors, updatedJourney);
  }, [journey, riskFactors, updateRiskAndJourney]);

  const requestHelp = useCallback(() => {
    if (!journey) return;
    setShowSafetyCheck(false);
    const updatedFactors = activateFactor(riskFactors, 'MANUAL_EMERGENCY');
    const updatedJourney = addEvent(
      { ...journey, status: 'EMERGENCY' },
      createSafetyEvent(
        'EMERGENCY_TRIGGERED',
        'User requested help through safety check',
        journey.currentLocation
      )
    );
    updateRiskAndJourney(updatedFactors, updatedJourney);
  }, [journey, riskFactors, updateRiskAndJourney]);

  const triggerEmergency = useCallback(() => {
    if (!journey) return;
    setShowSafetyCheck(false);
    const updatedFactors = activateFactor(riskFactors, 'MANUAL_EMERGENCY');
    const emergencyJourney: Journey = {
      ...journey,
      status: 'EMERGENCY',
    };
    const updatedJourney = addEvent(
      emergencyJourney,
      createSafetyEvent(
        'EMERGENCY_TRIGGERED',
        'Emergency button activated — immediate assistance needed',
        journey.currentLocation
      )
    );
    updateRiskAndJourney(updatedFactors, updatedJourney);
  }, [journey, riskFactors, updateRiskAndJourney]);

  const endJourney = useCallback(() => {
    if (!journey) return;
    const completedJourney: Journey = {
      ...journey,
      status: 'COMPLETED',
      actualArrival: new Date(),
    };
    const updatedJourney = addEvent(
      completedJourney,
      createSafetyEvent(
        'JOURNEY_COMPLETED',
        'Journey completed safely',
        journey.destinationCoords
      )
    );
    setJourney(updatedJourney);
    setShowSafetyCheck(false);
    hasEscalated.current = false;
  }, [journey]);

  const resolveIncident = useCallback((method: string) => {
    if (!journey) return;
    
    // Calculate duration in minutes from the first escalated event to now
    const escalateEvent = journey.events.find(e => e.type === 'RISK_ESCALATED');
    const duration = escalateEvent ? Math.round((new Date().getTime() - new Date(escalateEvent.timestamp).getTime()) / 60000) : 0;
    
    const summary: IncidentSummary = {
      durationMinutes: duration,
      peakRisk: journey.riskAssessment.score,
      contributingSignals: riskFactors.filter(f => f.active).map(f => f.description),
      resolutionMethod: method
    };

    const resolvedJourney: Journey = {
      ...journey,
      status: 'RESOLVED',
      incidentSummary: summary
    };

    const finalJourney = addEvent(
      resolvedJourney,
      createSafetyEvent(
        'EVENT_RESOLVED',
        `Safety event resolved via ${method}.`,
        journey.currentLocation
      )
    );

    setJourney(finalJourney);
    setShowSafetyCheck(false);
    hasEscalated.current = false;
  }, [journey, riskFactors]);

  const resetDemo = useCallback(() => {
    hasEscalated.current = false;
    setShowSafetyCheck(false);
    setIsRunningDemo(false);
    setRiskFactors(createRiskFactors());
    setJourney(null);
    persistJourney(null);
    localStorage.removeItem('safetynet_notifications');
    localStorage.removeItem('safetynet_incidents');
  }, []);

  const runFullEmergencyDemo = useCallback(() => {
    // A deterministic sequence chaining timeouts to demonstrate the full Phase 1-3 story
    setIsRunningDemo(true);

    // 1. Start Journey
    const mockContact: TrustedContact = { id: 'c-1', name: 'Arjun', phone: '+91 98765 43210', relationship: 'Brother' };
    const expectedArrival = new Date();
    expectedArrival.setMinutes(expectedArrival.getMinutes() + 45);
    
    const initialFactors = createRiskFactors();
    const currentJourney = createJourney('Coffee Shop', 'Downtown Office', expectedArrival, mockContact, true);
    
    setRiskFactors(initialFactors);
    setJourney(currentJourney);

    setTimeout(() => {
      updateEnvironment({ lighting: 'POOR', crowdDensity: 'LOW', timeOfDay: 'NIGHT' });
    }, 1000);

  }, [updateEnvironment]);

  // Handle deterministic demo steps
  useEffect(() => {
    if (!isRunningDemo || !journey) return;
    
    // We can orchestrate based on journey.events.length
    const runDemoStep = async () => {
       if (journey.events.length === 1) { // Just started
         setTimeout(() => {
           updateEnvironment({ lighting: 'POOR', crowdDensity: 'LOW', timeOfDay: 'NIGHT' });
           simulateRouteDeviation();
         }, 3000);
       } else if (journey.events.length === 3) { // deviation happened + AI assessment
         setTimeout(() => {
           simulateProlongedStop();
         }, 3000);
       } else if (journey.events.length === 5) { // stop happened
         setTimeout(() => {
           simulateCritical();
         }, 4000);
       } else if (journey.status === 'ESCALATED' && journey.events.length < 12) {
         // After it escalates, wait 5 seconds and resolve
         setTimeout(() => {
           resolveIncident('Local Security Intervention');
           setIsRunningDemo(false);
         }, 8000);
       }
    };
    runDemoStep();
  }, [isRunningDemo, journey, updateEnvironment, simulateRouteDeviation, simulateProlongedStop, simulateCritical, resolveIncident]);

  return {
    journey,
    riskFactors,
    showSafetyCheck,
    isAssessing,
    isRunningDemo,
    startJourney,
    confirmSafe,
    requestHelp,
    triggerEmergency,
    endJourney,
    updateEnvironment,
    resolveIncident,
    simulateRouteDeviation,
    simulateProlongedStop,
    simulateOverdue,
    triggerSafetyCheck,
    simulateNoResponse,
    simulateCritical,
    simulateSafeResponse,
    runFullEmergencyDemo,
    resetDemo,
  };
}
