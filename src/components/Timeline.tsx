import type { SafetyEvent } from '../types';
import { formatTime } from '../utils';
import {
  PlayCircle,
  AlertTriangle,
  PauseCircle,
  Clock,
  ShieldCheck,
  ShieldAlert,
  ShieldOff,
  Siren,
  Bell,
  CheckCircle,
  HelpCircle,
} from 'lucide-react';

interface TimelineProps {
  events: SafetyEvent[];
}

function getEventIcon(type: SafetyEvent['type']) {
  const iconProps = { size: 16, strokeWidth: 2, color: 'var(--text-primary)' };
  switch (type) {
    case 'JOURNEY_STARTED': return <PlayCircle {...iconProps} color="var(--accent-primary)" />;
    case 'ROUTE_DEVIATION': return <AlertTriangle {...iconProps} color="var(--attention-text)" />;
    case 'PROLONGED_STOP': return <PauseCircle {...iconProps} color="var(--attention-text)" />;
    case 'JOURNEY_OVERDUE': return <Clock {...iconProps} color="var(--attention-text)" />;
    case 'SAFETY_CHECK_SENT': return <HelpCircle {...iconProps} color="var(--text-primary)" />;
    case 'SAFETY_CHECK_PASSED': return <ShieldCheck {...iconProps} color="var(--safe-text)" />;
    case 'SAFETY_CHECK_FAILED': return <ShieldOff {...iconProps} color="var(--critical-text)" />;
    case 'NO_RESPONSE': return <ShieldAlert {...iconProps} color="var(--critical-text)" />;
    case 'RISK_ESCALATED': return <Siren {...iconProps} color="var(--critical-text)" />;
    case 'EMERGENCY_TRIGGERED': return <Siren {...iconProps} color="var(--critical-text)" />;
    case 'TRUSTED_CONTACT_NOTIFIED': return <Bell {...iconProps} color="var(--accent-primary)" />;
    case 'ALERT_ACKNOWLEDGED': return <CheckCircle {...iconProps} color="var(--safe-text)" />;
    case 'JOURNEY_COMPLETED': return <CheckCircle {...iconProps} color="var(--safe-text)" />;
    default: return <HelpCircle {...iconProps} />;
  }
}

export default function Timeline({ events }: TimelineProps) {
  if (events.length === 0) return null;

  return (
    <div style={{ padding: '8px 0' }}>
      <h3
        className="heading-font"
        style={{
          fontSize: 16,
          color: 'var(--text-primary)',
          marginBottom: 20,
        }}
      >
        Incident Timeline
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
        {events.map((event, index) => {
          const isLast = index === events.length - 1;
          return (
            <div
              key={event.id}
              className="animate-fade-in"
              style={{
                display: 'flex',
                gap: 16,
                position: 'relative',
                animationDelay: `${index * 40}ms`,
              }}
            >
              {/* Timeline line + icon */}
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  flexShrink: 0,
                  width: 32,
                }}
              >
                <div
                  style={{
                    width: 32,
                    height: 32,
                    background: '#fff',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
                    zIndex: 2,
                    border: '1px solid rgba(0,0,0,0.05)'
                  }}
                >
                  {getEventIcon(event.type)}
                </div>
                {!isLast && (
                  <div
                    style={{
                      width: 2,
                      flexGrow: 1,
                      minHeight: 24,
                      background: 'rgba(0,0,0,0.08)',
                      marginTop: 4,
                      marginBottom: 4,
                    }}
                  />
                )}
              </div>

              {/* Event content */}
              <div style={{ paddingBottom: isLast ? 0 : 20, flex: 1, paddingTop: 4 }}>
                <div
                  className="mono-font"
                  style={{
                    fontSize: 11,
                    color: 'var(--text-muted)',
                    fontWeight: 700,
                    marginBottom: 4,
                  }}
                >
                  {formatTime(event.timestamp)}
                </div>
                <div
                  style={{
                    fontSize: 14,
                    color: 'var(--text-primary)',
                    lineHeight: 1.5,
                    fontWeight: 600,
                    background: 'rgba(255,255,255,0.6)',
                    padding: '10px 14px',
                    borderRadius: '12px',
                    marginTop: 4,
                    border: '1px solid rgba(255,255,255,0.8)'
                  }}
                >
                  {event.description}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
