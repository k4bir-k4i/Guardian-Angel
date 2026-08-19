import { useState } from 'react';
import { Shield, Camera, CheckCircle, AlertTriangle, Play } from 'lucide-react';
import { clearNotifications } from '../services/notificationService';
import { formatTime } from '../utils';

export default function SecurityDashboardPage() {
  const [incidents, setIncidents] = useState(() => {
    try {
      const existing = localStorage.getItem('safetynet_incidents');
      return existing ? JSON.parse(existing) : [];
    } catch {
      return [];
    }
  });

  const [activeVideo, setActiveVideo] = useState<string | null>(null);

  const acknowledgeIncident = (id: string) => {
    const updated = incidents.map((i: any) => i.id === id ? { ...i, acknowledged: true } : i);
    setIncidents(updated);
    localStorage.setItem('safetynet_incidents', JSON.stringify(updated));
  };

  const clearAll = () => {
    clearNotifications();
    setIncidents([]);
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: 1200, margin: '0 auto', padding: '16px 16px 60px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 32 }}>
        <div>
          <h1 className="heading-font" style={{ fontSize: 32, color: 'var(--text-primary)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 12 }}>
             <Shield size={32} color="var(--accent-primary)" />
             Security Operations Center
          </h1>
          <p style={{ fontSize: 16, color: 'var(--text-secondary)' }}>Authorized dashboard for local security personnel.</p>
        </div>
        <button onClick={clearAll} className="pill-btn" style={{ background: 'var(--text-primary)', color: '#fff', alignSelf: 'flex-start' }}>Clear All</button>
      </div>

      {incidents.length === 0 ? (
        <div className="soft-panel" style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>
          <CheckCircle size={48} opacity={0.5} style={{ margin: '0 auto 16px' }} />
          <h2 className="heading-font" style={{ fontSize: 24, marginBottom: 8 }}>No Active Incidents</h2>
          <p>All clear in this region.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {incidents.map((incident: any) => (
            <div key={incident.id} className="soft-panel" style={{ borderLeft: incident.acknowledged ? '4px solid var(--safe)' : '4px solid var(--critical)' }}>
              <div style={{ padding: 24 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                      <span style={{ 
                        background: incident.acknowledged ? 'var(--safe)' : 'var(--critical)', 
                        color: '#fff', padding: '4px 8px', borderRadius: 8, fontSize: 12, fontWeight: 800 
                      }}>
                        {incident.acknowledged ? 'ACKNOWLEDGED' : 'CRITICAL PRIORITY'}
                      </span>
                      <span style={{ fontSize: 14, color: 'var(--text-muted)', fontWeight: 600 }}>{formatTime(new Date(incident.timestamp))}</span>
                    </div>
                    <h3 className="heading-font" style={{ fontSize: 20 }}>Incident #{incident.id.slice(-4)}</h3>
                    <div style={{ fontSize: 15, color: 'var(--text-secondary)' }}>User: {incident.personName}</div>
                  </div>
                  
                  {!incident.acknowledged && (
                    <button onClick={() => acknowledgeIncident(incident.id)} className="pill-btn" style={{ background: 'var(--safe)', color: 'var(--safe-text)' }}>
                      <CheckCircle size={18} /> Mark Acknowledged
                    </button>
                  )}
                </div>

                <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                  <div style={{ background: 'rgba(0,0,0,0.03)', padding: 16, borderRadius: 12 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 12 }}>Evidence Chain</div>
                    <ul style={{ margin: 0, paddingLeft: 20, fontSize: 14, color: 'var(--text-primary)', fontWeight: 600 }}>
                      {incident.riskAssessment.factors.map((f: string, i: number) => (
                        <li key={i} style={{ marginBottom: 6 }}>{f}</li>
                      ))}
                    </ul>
                  </div>

                  <div style={{ background: 'rgba(0,0,0,0.03)', padding: 16, borderRadius: 12 }}>
                    <div style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Camera size={16} /> Optional CCTV Verification
                    </div>
                    {incident.riskAssessment.factors.some((f: string) => f.includes('CCTV')) ? (
                      <div>
                        <p style={{ fontSize: 14, fontWeight: 600, color: 'var(--attention-text)', marginBottom: 12 }}>
                          <AlertTriangle size={14} style={{ display: 'inline', marginRight: 4 }} />
                          AI analysis detected possible confrontation.
                        </p>
                        
                        {activeVideo === incident.id ? (
                           <div style={{ width: '100%', height: 160, background: '#000', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, position: 'relative' }}>
                             <div style={{ position: 'absolute', top: 8, left: 8, color: 'red', display: 'flex', alignItems: 'center', gap: 4 }}>
                               <div style={{ width: 8, height: 8, background: 'red', borderRadius: '50%', animation: 'pulse-dot 1s infinite' }} /> REC
                             </div>
                             [ SIMULATED CCTV FOOTAGE ]
                           </div>
                        ) : (
                          <button onClick={() => setActiveVideo(incident.id)} className="pill-btn" style={{ background: 'var(--text-primary)', color: '#fff', padding: '8px 16px', fontSize: 13 }}>
                            <Play size={14} /> View Feed
                          </button>
                        )}
                      </div>
                    ) : (
                      <div style={{ fontSize: 14, color: 'var(--text-secondary)' }}>No CCTV evidence available for this incident.</div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
