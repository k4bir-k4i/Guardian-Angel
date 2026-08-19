import { Map as MapIcon, ShieldAlert, Route, AlertTriangle } from 'lucide-react';
import { MOCK_HOTSPOTS, getRouteComparison, detectCommunityHotspot } from '../services/communityService';
import LocationMap from '../components/LocationMap';
import { formatTime } from '../utils';

export default function CommunityMapPage() {
  const routes = getRouteComparison();
  const hotspotWarning = detectCommunityHotspot(MOCK_HOTSPOTS);

  return (
    <div className="animate-fade-in" style={{ maxWidth: 1200, margin: '0 auto', padding: '16px 16px 60px' }}>
      <div style={{ marginBottom: 32 }}>
        <h1 className="heading-font" style={{ fontSize: 32, color: 'var(--text-primary)', marginBottom: 8 }}>Community Safety Map</h1>
        <p style={{ fontSize: 16, color: 'var(--text-secondary)' }}>View real-time safety insights and crowdsourced risk areas.</p>
      </div>

      <div className="mobile-grid-1" style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
        
        {/* Left Column: Map */}
        <div className="soft-panel" style={{ padding: 24, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
            <MapIcon size={20} color="var(--accent-primary)" />
            <h2 className="heading-font" style={{ fontSize: 18 }}>Interactive Map</h2>
          </div>
          
          <div style={{ 
            background: '#e2e8f0', 
            borderRadius: 16, 
            flex: 1, 
            minHeight: 'clamp(300px, 50vh, 500px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            overflow: 'hidden'
          }}>
             <LocationMap hotspots={MOCK_HOTSPOTS} />
             
             {hotspotWarning && (
                <div style={{ position: 'absolute', top: 20, left: 20, right: 20, zIndex: 50 }}>
                  <div style={{ background: 'var(--critical)', color: '#fff', padding: '16px 20px', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 8px 24px rgba(220, 38, 38, 0.4)', border: '2px solid rgba(255,255,255,0.2)' }}>
                    <ShieldAlert size={24} />
                    <div style={{ fontSize: 14, fontWeight: 600 }}>Emerging Safety Hotspot Detected: {hotspotWarning}</div>
                  </div>
                </div>
             )}
          </div>
        </div>

        {/* Right Column: Insights & Routing */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          
          <div className="soft-panel" style={{ padding: 24 }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                <AlertTriangle size={20} color="var(--attention-text)" />
                <h2 className="heading-font" style={{ fontSize: 18 }}>Recent Reports</h2>
             </div>
             <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {MOCK_HOTSPOTS.map((h, i) => (
                  <div key={i} style={{ borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: 12, paddingTop: i === 0 ? 0 : 12 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: h.severity === 'HIGH' ? 'var(--critical)' : 'var(--attention-text)' }}>
                        {h.type.replace('_', ' ')}
                      </span>
                      <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{formatTime(h.timestamp)}</span>
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{h.description}</div>
                  </div>
                ))}
             </div>
          </div>

          <div className="soft-panel" style={{ padding: 24, background: 'linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(59, 130, 246, 0) 100%)' }}>
             <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                <Route size={20} color="var(--accent-primary)" />
                <h2 className="heading-font" style={{ fontSize: 18 }}>Safer Route Connection</h2>
             </div>
             
             <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {routes.map(r => (
                   <div key={r.id} style={{ 
                     background: r.communityRisk === 'LOW' ? '#fff' : 'rgba(255,255,255,0.6)', 
                     border: r.communityRisk === 'LOW' ? '2px solid var(--safe)' : '1px solid rgba(0,0,0,0.1)',
                     padding: 16, borderRadius: 12 
                   }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                         <div style={{ fontSize: 15, fontWeight: 700 }}>{r.name}</div>
                         {r.communityRisk === 'LOW' && <div style={{ background: 'var(--safe)', color: '#fff', fontSize: 11, fontWeight: 800, padding: '4px 8px', borderRadius: 12 }}>RECOMMENDED</div>}
                      </div>
                      <div style={{ display: 'flex', gap: 16, fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600 }}>
                         <span>{r.distanceKm} km</span>
                         <span>{r.durationMin} min</span>
                         <span style={{ color: r.communityRisk === 'HIGH' ? 'var(--critical)' : 'var(--safe-text)' }}>Risk: {r.communityRisk}</span>
                      </div>
                   </div>
                ))}
             </div>
             
             <p style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 16, fontStyle: 'italic' }}>
               AI suggests Route B. It is slightly longer but currently has fewer community safety concerns.
             </p>
          </div>

        </div>
      </div>
    </div>
  );
}
