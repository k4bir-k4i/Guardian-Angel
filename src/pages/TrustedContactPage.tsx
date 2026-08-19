import { useState, useEffect } from 'react';
import {
  ShieldAlert,
  CheckCircle,
  Siren,
  Phone,
} from 'lucide-react';
import type { Incident } from '../types';
import Timeline from '../components/Timeline';
import LocationMap from '../components/LocationMap';
import { formatTime } from '../utils';

export default function TrustedContactPage() {
  const [incidents, setIncidents] = useState<Incident[]>([]);

  useEffect(() => {
    // Load initial incidents
    const raw = localStorage.getItem('safetynet_incidents');
    if (raw) {
      try {
        setIncidents(JSON.parse(raw));
      } catch (e) {
        console.error(e);
      }
    }

    // Listen for cross-tab updates (simulating real-time alerts)
    const handleStorage = (e: StorageEvent) => {
      if (e.key === 'safetynet_incidents' && e.newValue) {
        setIncidents(JSON.parse(e.newValue));
      }
    };
    window.addEventListener('storage', handleStorage);

    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const handleAcknowledge = (incidentId: string) => {
    const updated = incidents.map(inc => {
      if (inc.id === incidentId) {
        const newEvent = {
          id: `evt-${Date.now()}`,
          type: 'ALERT_ACKNOWLEDGED' as const,
          timestamp: new Date(),
          description: 'Trusted contact has acknowledged the alert.',
        };
        return {
          ...inc,
          acknowledged: true,
          events: [newEvent, ...inc.events],
        };
      }
      return inc;
    });

    setIncidents(updated);
    localStorage.setItem('safetynet_incidents', JSON.stringify(updated));
  };

  const activeIncidents = incidents.filter(i => !i.acknowledged);
  const pastIncidents = incidents.filter(i => i.acknowledged);

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '16px 16px 80px' }}>
      <div style={{ marginBottom: 36 }}>
        <h1 className="heading-font" style={{ fontSize: 32, marginBottom: 8, color: 'var(--text-primary)' }}>
          Trusted Contact Portal
        </h1>
        <p style={{ fontSize: 15, color: 'var(--text-secondary)', fontWeight: 600 }}>
          Monitor active safety alerts from your network.
        </p>
      </div>

      {activeIncidents.length === 0 ? (
        <div
          className="soft-panel"
          style={{
            padding: 64,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 20,
          }}
        >
          <div style={{
            width: 80,
            height: 80,
            background: 'var(--safe)',
            borderRadius: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 24px rgba(5, 150, 105, 0.15)',
          }}>
            <CheckCircle size={40} color="var(--safe-text)" strokeWidth={2.5} />
          </div>
          <h2 className="heading-font" style={{ fontSize: 24, color: 'var(--text-primary)' }}>
            All Clear
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 15, fontWeight: 600 }}>
            No active safety alerts from your contacts.
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {activeIncidents.map(incident => (
            <IncidentCard
              key={incident.id}
              incident={incident}
              onAcknowledge={() => handleAcknowledge(incident.id)}
            />
          ))}
        </div>
      )}

      {pastIncidents.length > 0 && (
        <div style={{ marginTop: 64 }}>
          <h3 className="heading-font" style={{ fontSize: 20, marginBottom: 20, color: 'var(--text-primary)' }}>
            Past Alerts
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {pastIncidents.map(incident => (
              <div
                key={incident.id}
                className="soft-panel"
                style={{
                  padding: '20px 28px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <div>
                  <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>
                    Alert for {incident.personName}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 600 }}>
                    Date: {formatTime(incident.timestamp)}
                  </div>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    fontSize: 13,
                    fontWeight: 700,
                    color: 'var(--safe-text)',
                    background: 'var(--safe)',
                    padding: '8px 16px',
                    borderRadius: 'var(--border-radius-pill)',
                  }}
                >
                  <CheckCircle size={16} />
                  Acknowledged
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function IncidentCard({ incident, onAcknowledge }: { incident: Incident; onAcknowledge: () => void }) {
  const isEmergency = incident.riskAssessment.level === 'CRITICAL';

  return (
    <div
      className={`soft-panel animate-fade-in ${isEmergency ? 'animate-shake' : ''}`}
      style={{
        overflow: 'hidden',
        position: 'relative',
        padding: 0,
      }}
    >
      {/* ── Header ── */}
      <div
        style={{
          background: isEmergency ? 'var(--critical)' : 'var(--attention)',
          color: isEmergency ? 'var(--critical-text)' : 'var(--attention-text)',
          padding: '24px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', gap: 20 }}>
          <div
            style={{
              width: 56,
              height: 56,
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            }}
          >
            {isEmergency ? (
              <Siren size={28} color="#fff" />
            ) : (
              <ShieldAlert size={28} color="var(--attention-text)" />
            )}
          </div>
          <div>
            <div
              className="heading-font"
              style={{
                fontSize: 24,
                marginBottom: 6,
              }}
            >
              {isEmergency ? 'CRITICAL EMERGENCY' : 'SAFETY ALERT'}
            </div>
            <div style={{ fontSize: 14, fontWeight: 600, opacity: 0.9 }}>
              Alert for {incident.personName} at {formatTime(incident.timestamp)}
            </div>
          </div>
        </div>

        <div
          className="mono-font"
          style={{
            background: 'rgba(255,255,255,0.2)',
            padding: '6px 12px',
            borderRadius: '8px',
            fontSize: 12,
            fontWeight: 700,
            textTransform: 'uppercase'
          }}
        >
          {incident.riskAssessment.level} RISK
        </div>
      </div>

      <div className="mobile-stack" style={{ padding: '24px 20px', display: 'flex', gap: 32 }}>
        {/* ── Left Col: Details & Actions ── */}
        <div style={{ flex: 1.5, display: 'flex', flexDirection: 'column', gap: 28 }}>
          {/* AI Assessment */}
          <div>
            <h4 className="heading-font" style={{ fontSize: 16, marginBottom: 12, color: 'var(--text-primary)' }}>AI Assessment</h4>
            <div
              style={{
                fontSize: 14,
                fontWeight: 600,
                lineHeight: 1.6,
                padding: '16px 20px',
                background: 'rgba(255,255,255,0.5)',
                borderRadius: '16px',
                border: '1px solid rgba(255,255,255,0.8)',
                color: 'var(--text-secondary)'
              }}
            >
              {incident.riskAssessment.recommendedAction}
            </div>
          </div>

          {/* Location Map */}
          <div>
            <h4 className="heading-font" style={{ fontSize: 16, marginBottom: 12, color: 'var(--text-primary)' }}>Last Known Location</h4>
            <div style={{ height: 'clamp(250px, 40vh, 450px)', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }}>
              <LocationMap
                currentLocation={incident.lastKnownLocation}
              />
            </div>
            {incident.lastKnownLocation && (
              <div
                className="mono-font"
                style={{
                  marginTop: 12,
                  fontSize: 12,
                  fontWeight: 700,
                  color: 'var(--text-muted)',
                  background: 'rgba(0,0,0,0.05)',
                  padding: '4px 10px',
                  display: 'inline-block',
                  borderRadius: '6px',
                }}
              >
                {incident.lastKnownLocation.lat.toFixed(4)}°N, {incident.lastKnownLocation.lng.toFixed(4)}°E
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: 16, marginTop: 'auto' }}>
            <button
              onClick={onAcknowledge}
              style={{
                flex: 1,
                padding: '16px',
                background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-hover))',
                color: '#fff',
                border: 'none',
                borderRadius: 'var(--border-radius-pill)',
                fontSize: 15,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                transition: 'all 0.3s ease',
                boxShadow: '0 8px 24px rgba(59, 130, 246, 0.3)',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 12px 32px rgba(59, 130, 246, 0.4)';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(59, 130, 246, 0.3)';
              }}
            >
              <CheckCircle size={20} color="#fff" strokeWidth={2.5} />
              Acknowledge Alert
            </button>
            <button
              style={{
                padding: '16px',
                background: 'rgba(255,255,255,0.8)',
                color: 'var(--text-primary)',
                border: '1px solid rgba(255,255,255,0.9)',
                borderRadius: 'var(--border-radius-pill)',
                fontSize: 15,
                fontWeight: 700,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                transition: 'all 0.3s ease',
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.08)';
                e.currentTarget.style.background = '#fff';
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.05)';
                e.currentTarget.style.background = 'rgba(255,255,255,0.8)';
              }}
            >
              <Phone size={20} strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* ── Right Col: Timeline ── */}
        <div style={{ flex: 1 }}>
          <h4 className="heading-font" style={{ fontSize: 16, marginBottom: 20, color: 'var(--text-primary)' }}>Incident Timeline</h4>
          <div
            style={{
              maxHeight: 450,
              overflowY: 'auto',
              paddingRight: 8,
            }}
          >
            <Timeline events={incident.events} />
          </div>
        </div>
      </div>
    </div>
  );
}
