import {
  Navigation,
  Clock,
  User,
  Siren,
  ShieldCheck,
  Activity,
  MapPin,
  CheckCircle,
  Brain,
  Camera,
  Users,
} from 'lucide-react';
import type { Journey, RiskFactor } from '../types';
import RiskIndicator from '../components/RiskIndicator';
import Timeline from '../components/Timeline';
import DemoControls from '../components/DemoControls';
import LocationMap from '../components/LocationMap';
import { formatTime } from '../utils';

interface ActiveJourneyPageProps {
  journey: Journey;
  riskFactors: RiskFactor[];
  onConfirmSafe: () => void;
  onTriggerEmergency: () => void;
  onEndJourney: () => void;
  onSimulateRouteDeviation: () => void;
  onSimulateProlongedStop: () => void;
  onSimulateOverdue: () => void;
  onTriggerSafetyCheck: () => void;
  onSimulateNoResponse: () => void;
  onSimulateCritical: () => void;
  onSimulateSafeResponse: () => void;
  isAssessing: boolean;
  onUpdateEnvironment: (env: any) => void;
  onReset: () => void;
}

export default function ActiveJourneyPage({
  journey,
  riskFactors,
  onConfirmSafe,
  onTriggerEmergency,
  onEndJourney,
  onSimulateRouteDeviation,
  onSimulateProlongedStop,
  onSimulateOverdue,
  onTriggerSafetyCheck,
  onSimulateNoResponse,
  onSimulateCritical,
  onSimulateSafeResponse,
  isAssessing,
  onUpdateEnvironment,
  onReset,
}: ActiveJourneyPageProps) {
  const risk = journey.riskAssessment;
  const isCompleted = journey.status === 'COMPLETED';
  const isEmergency = journey.status === 'EMERGENCY';
  const isEscalated = journey.status === 'ESCALATED';
  const isResolved = journey.status === 'RESOLVED';

  const showCommunityFeatures = isEmergency || isEscalated || isResolved;

  if (isResolved && journey.incidentSummary) {
    return (
      <div style={{ maxWidth: 800, margin: '40px auto', padding: '16px' }}>
        <div className="soft-panel animate-pop-in" style={{ padding: 40, textAlign: 'center' }}>
          <CheckCircle size={64} color="var(--safe-text)" style={{ margin: '0 auto 24px' }} />
          <h1 className="heading-font" style={{ fontSize: 32, marginBottom: 12 }}>Safety Event Resolved</h1>
          <p style={{ fontSize: 16, color: 'var(--text-secondary)', marginBottom: 32 }}>
            The incident has been marked as resolved and safely concluded.
          </p>
          
          <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, textAlign: 'left', marginBottom: 32 }}>
            <div style={{ background: 'rgba(0,0,0,0.03)', padding: 20, borderRadius: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>Duration</div>
              <div style={{ fontSize: 24, fontWeight: 700 }}>{journey.incidentSummary.durationMinutes} min</div>
            </div>
            <div style={{ background: 'rgba(0,0,0,0.03)', padding: 20, borderRadius: 16 }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>Peak Risk Score</div>
              <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--attention-text)' }}>{journey.incidentSummary.peakRisk} / 100</div>
            </div>
            <div style={{ background: 'rgba(0,0,0,0.03)', padding: 20, borderRadius: 16, gridColumn: '1 / -1' }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: 8 }}>Contributing Signals</div>
              <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
                {journey.incidentSummary.contributingSignals.map((s, i) => <li key={i} style={{ marginBottom: 4 }}>{s}</li>)}
              </ul>
            </div>
          </div>

          <button onClick={onReset} className="pill-btn" style={{ background: 'var(--text-primary)', color: '#fff', width: '100%', padding: '16px' }}>
            Return to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1400, margin: '0 auto', padding: '20px 16px 60px' }}>
      {/* ── Status Banner ── */}
      <div
        className={`animate-slide-up soft-panel ${isEmergency ? 'animate-shake' : ''}`}
        style={{
          background: isEmergency ? 'var(--critical)' : isEscalated ? 'var(--attention)' : 'var(--soft-panel)',
          color: (isEmergency || isEscalated) ? '#fff' : 'var(--text-primary)',
          padding: '24px 32px',
          marginBottom: 28,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 16,
          border: (isEmergency || isEscalated) ? 'none' : 'var(--border-soft)',
        }}
      >
        <div>
          <div
            style={{
              fontSize: 12,
              fontWeight: 800,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              marginBottom: 8,
              color: (isEmergency || isEscalated) ? 'rgba(255,255,255,0.8)' : 'var(--text-muted)',
            }}
          >
            {isCompleted ? 'Journey Complete' : isEmergency ? 'Emergency Active' : isEscalated ? 'Risk Escalated' : 'Safe Journey Active'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <span className="heading-font" style={{ fontSize: 24 }}>{journey.origin}</span>
            <Navigation size={18} color={(isEmergency || isEscalated) ? "rgba(255,255,255,0.6)" : "var(--accent-primary)"} strokeWidth={2.5} />
            <span className="heading-font" style={{ fontSize: 24 }}>{journey.destination}</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 600 }}>
            <Clock size={18} opacity={0.7} />
            ETA: {formatTime(journey.expectedArrival)}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 600 }}>
            <User size={18} opacity={0.7} />
            {journey.trustedContact.name}
          </div>
        </div>
      </div>

      {/* ── Main Grid ── */}
      <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 20 }}>
        {/* ── Left Column ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Risk Indicator */}
          <div style={{ position: 'relative' }}>
            {isAssessing && (
              <div style={{
                position: 'absolute', top: 12, right: 12, zIndex: 10,
                background: 'rgba(59, 130, 246, 0.9)', color: 'white',
                padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700,
                animation: 'pulse 1.5s infinite'
              }}>
                AI ASSESSING...
              </div>
            )}
            <RiskIndicator assessment={risk} size="md" />
          </div>

          {/* CCTV Panel (Phase 3) */}
          {showCommunityFeatures && (
            <GlassCard style={{ borderLeft: '4px solid var(--accent-primary)' }}>
              <CardHeader icon={<Camera size={18} color="var(--accent-primary)" />} title="CCTV Evidence Integration" />
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ padding: 12, borderRadius: '50%', background: journey.cctvState === 'AI_READABLE' ? 'rgba(5, 150, 105, 0.1)' : 'rgba(0,0,0,0.05)' }}>
                  <Camera size={24} color={journey.cctvState === 'AI_READABLE' ? 'var(--safe-text)' : 'var(--text-muted)'} />
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>
                    {journey.cctvState === 'AI_READABLE' ? 'Authorized Camera Detected' : 'No Authorized Camera Available'}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 4 }}>
                    {journey.cctvState === 'AI_READABLE' 
                      ? 'AI analysis of live CCTV feed has been incorporated into the risk assessment. Only authorized security personnel can view footage.' 
                      : 'AI will continue assessment based on device and environmental signals.'}
                  </div>
                </div>
              </div>
            </GlassCard>
          )}

          {/* Safety Signals */}
          <GlassCard>
            <CardHeader icon={<Activity size={18} color="var(--accent-primary)" />} title="Safety Signals" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {riskFactors.map(factor => (
                <div
                  key={factor.signal}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 16px',
                    background: factor.active ? 'var(--attention)' : 'rgba(255,255,255,0.5)',
                    color: factor.active ? 'var(--attention-text)' : 'var(--text-primary)',
                    borderRadius: '12px',
                    border: '1px solid rgba(255,255,255,0.8)',
                    transition: 'all 0.3s ease',
                  }}
                >
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{factor.description}</span>
                  <span className="mono-font" style={{
                    fontSize: 13, background: factor.active ? 'rgba(217, 119, 6, 0.1)' : 'rgba(0,0,0,0.05)',
                    padding: '4px 8px', borderRadius: '8px', fontWeight: 700
                  }}>
                    {factor.active ? `+${factor.weight}` : '—'}
                  </span>
                </div>
              ))}
            </div>
          </GlassCard>

          {/* Location Map */}
          <GlassCard>
            <CardHeader icon={<MapPin size={18} color="var(--accent-primary)" />} title="Location" />
            <div style={{ height: 'clamp(250px, 40vh, 500px)', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
              <LocationMap
                currentLocation={journey.currentLocation}
                origin={journey.originCoords}
                destination={journey.destinationCoords}
              />
            </div>
          </GlassCard>
        </div>

        {/* ── Right Column ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          {/* Action Buttons */}
          {!isCompleted && !showCommunityFeatures && (
            <div style={{ display: 'flex', gap: 16 }}>
              <button
                onClick={onConfirmSafe}
                style={{
                  flex: 1, padding: '16px', background: 'var(--safe)', color: 'var(--safe-text)',
                  border: '1px solid rgba(5, 150, 105, 0.2)', borderRadius: 'var(--border-radius-pill)',
                  fontSize: 15, fontWeight: 700, cursor: 'pointer', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'all 0.2s ease',
                  boxShadow: '0 4px 12px rgba(5, 150, 105, 0.1)',
                }}
              >
                <ShieldCheck size={20} strokeWidth={2.5} />
                I'm Safe
              </button>

              <button
                onClick={onTriggerEmergency}
                style={{
                  flex: 1, padding: '16px', background: 'var(--critical)', color: 'var(--critical-text)',
                  border: 'none', borderRadius: 'var(--border-radius-pill)',
                  fontSize: 15, fontWeight: 700, cursor: 'pointer', display: 'flex',
                  alignItems: 'center', justifyContent: 'center', gap: 8, transition: 'all 0.2s ease',
                  boxShadow: '0 4px 12px rgba(220, 38, 38, 0.3)',
                }}
              >
                <Siren size={20} strokeWidth={2.5} />
                Emergency
              </button>
            </div>
          )}

          {/* Guardian Network Panel (Phase 3) */}
          {showCommunityFeatures && (
            <GlassCard style={{ background: 'var(--critical)', color: '#fff' }}>
              <CardHeader icon={<Users size={18} color="#fff" />} title="Community Response Network" />
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ fontSize: 14, fontWeight: 600, opacity: 0.9 }}>
                  Alerts dispatched to opted-in nearby safety guardians.
                </div>
                {journey.guardianResponses ? (
                  journey.guardianResponses.map((res, i) => (
                    <div key={i} style={{ 
                      background: 'rgba(0,0,0,0.2)', padding: 16, borderRadius: 12,
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between'
                    }}>
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                          {res.status === 'ACCEPTED' ? <CheckCircle size={16} color="#10B981" /> : <Clock size={16} />}
                          Guardian (ID: {res.guardianId})
                        </div>
                        <div style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>
                          {res.distance}m away
                        </div>
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 800, textTransform: 'uppercase', 
                        background: res.status === 'ACCEPTED' ? '#10B981' : 'rgba(255,255,255,0.2)', 
                        padding: '4px 10px', borderRadius: 20 
                      }}>
                        {res.status}
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ fontSize: 14, fontStyle: 'italic', opacity: 0.8 }}>Searching for nearby guardians...</div>
                )}
              </div>
            </GlassCard>
          )}

          {isCompleted && (
            <div className="soft-panel" style={{ padding: 32, textAlign: 'center' }}>
              <CheckCircle size={40} color="var(--safe-text)" style={{ margin: '0 auto 16px' }} strokeWidth={2} />
              <div className="heading-font" style={{ fontSize: 22, color: 'var(--text-primary)' }}>Journey Completed Safely</div>
            </div>
          )}

          {/* Explainable AI Assessment */}
          <GlassCard>
            <CardHeader icon={<Brain size={18} color="var(--accent-primary)" />} title={risk.isAI ? "AI Contextual Assessment" : "Fallback Rule Engine"} />
            
            <div style={{ marginBottom: 16 }}>
              {risk.isAI && risk.confidence !== undefined && (
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                  <span style={{ fontSize: 14, color: 'var(--text-secondary)', fontWeight: 600 }}>AI Confidence</span>
                  <span style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 800 }}>{Math.round(risk.confidence * 100)}%</span>
                </div>
              )}
              
              <div style={{
                fontSize: 14, fontWeight: 500, lineHeight: 1.6, padding: '16px 20px',
                background: 'rgba(255,255,255,0.7)', borderRadius: '16px',
                border: '1px solid rgba(255,255,255,0.9)', color: 'var(--text-primary)', marginBottom: 16
              }}>
                {risk.summary || "No AI summary available. Using static risk rules."}
              </div>

              <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>
                Recommended Action
              </div>
              <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--accent-primary)', padding: '12px 16px', background: 'rgba(59, 130, 246, 0.1)', borderRadius: '12px' }}>
                {risk.recommendedAction}
              </div>
            </div>
          </GlassCard>

          {/* Timeline */}
          <GlassCard style={{ maxHeight: 480, overflowY: 'auto' }}>
            <Timeline events={journey.events} />
          </GlassCard>

          {/* End Journey */}
          {!isCompleted && !showCommunityFeatures && (
            <button
              onClick={onEndJourney}
              style={{
                padding: '12px 16px', background: 'transparent', color: 'var(--text-secondary)',
                border: 'none', fontSize: 14, fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s ease',
              }}
            >
              End Journey
            </button>
          )}
        </div>
      </div>

      {/* ── Demo Controls (Full Width Bottom) ── */}
      {journey.isDemoMode && !isCompleted && (
        <div style={{ marginTop: 24 }}>
          <DemoControls
            environment={journey.environment}
            onUpdateEnvironment={onUpdateEnvironment}
            onSimulateRouteDeviation={onSimulateRouteDeviation}
            onSimulateProlongedStop={onSimulateProlongedStop}
            onSimulateOverdue={onSimulateOverdue}
            onTriggerSafetyCheck={onTriggerSafetyCheck}
            onSimulateNoResponse={onSimulateNoResponse}
            onSimulateCritical={onSimulateCritical}
            onSimulateSafeResponse={onSimulateSafeResponse}
            onReset={onReset}
          />
        </div>
      )}
    </div>
  );
}

/* ── Reusable soft card wrapper ── */
function GlassCard({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div className="soft-panel" style={{ padding: 24, ...style }}>
      {children}
    </div>
  );
}

function CardHeader({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <h3 className="heading-font" style={{ fontSize: 18, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-primary)' }}>
      <div style={{ background: 'rgba(59, 130, 246, 0.1)', padding: '6px', borderRadius: '8px' }}>
        {icon}
      </div>
      {title}
    </h3>
  );
}
