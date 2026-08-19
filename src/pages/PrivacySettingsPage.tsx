import { Shield, Eye, MapPin, Users, Video } from 'lucide-react';

export default function PrivacySettingsPage() {
  return (
    <div className="animate-fade-in" style={{ maxWidth: 800, margin: '0 auto', padding: '24px' }}>
      <div style={{ marginBottom: 40 }}>
        <h1 className="heading-font" style={{ fontSize: 32, color: 'var(--text-primary)', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 12 }}>
          <Shield size={32} color="var(--accent-primary)" />
          Privacy & Safety Settings
        </h1>
        <p style={{ fontSize: 16, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
          Guardian Angel is designed with a privacy-first approach. We believe safety technology should protect you without compromising your personal data.
        </p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        
        <div className="soft-panel" style={{ padding: 24, display: 'flex', gap: 20 }}>
          <div style={{ padding: 12, borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)', height: 'fit-content' }}>
            <MapPin size={24} color="var(--accent-primary)" />
          </div>
          <div>
            <h3 className="heading-font" style={{ fontSize: 18, marginBottom: 4 }}>Location Sharing</h3>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 12 }}>Your location is only tracked during an active journey.</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700, color: 'var(--safe-text)' }}>
               <div style={{ width: 44, height: 24, background: 'var(--safe)', borderRadius: 12, position: 'relative' }}>
                 <div style={{ position: 'absolute', top: 2, right: 2, width: 20, height: 20, background: '#fff', borderRadius: '50%' }} />
               </div>
               Active Journey Only
            </div>
          </div>
        </div>

        <div className="soft-panel" style={{ padding: 24, display: 'flex', gap: 20 }}>
          <div style={{ padding: 12, borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)', height: 'fit-content' }}>
            <Users size={24} color="var(--accent-primary)" />
          </div>
          <div>
            <h3 className="heading-font" style={{ fontSize: 18, marginBottom: 4 }}>Guardian Alerts</h3>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 12 }}>When do nearby opted-in guardians receive alerts about your location?</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700, color: 'var(--safe-text)' }}>
               <div style={{ width: 44, height: 24, background: 'var(--safe)', borderRadius: 12, position: 'relative' }}>
                 <div style={{ position: 'absolute', top: 2, right: 2, width: 20, height: 20, background: '#fff', borderRadius: '50%' }} />
               </div>
               Only during CRITICAL safety events
            </div>
          </div>
        </div>

        <div className="soft-panel" style={{ padding: 24, display: 'flex', gap: 20 }}>
          <div style={{ padding: 12, borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)', height: 'fit-content' }}>
            <Video size={24} color="var(--accent-primary)" />
          </div>
          <div>
            <h3 className="heading-font" style={{ fontSize: 18, marginBottom: 4 }}>Optional CCTV Verification</h3>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 12 }}>
              If enabled, AI can analyze authorized nearby cameras during critical events. Footage is NEVER shared with public guardians, only verified local authorities.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700, color: 'var(--safe-text)' }}>
               <div style={{ width: 44, height: 24, background: 'var(--safe)', borderRadius: 12, position: 'relative' }}>
                 <div style={{ position: 'absolute', top: 2, right: 2, width: 20, height: 20, background: '#fff', borderRadius: '50%' }} />
               </div>
               Authorized Sources Only
            </div>
          </div>
        </div>

        <div className="soft-panel" style={{ padding: 24, display: 'flex', gap: 20 }}>
          <div style={{ padding: 12, borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)', height: 'fit-content' }}>
            <Eye size={24} color="var(--accent-primary)" />
          </div>
          <div>
            <h3 className="heading-font" style={{ fontSize: 18, marginBottom: 4 }}>Community Reports</h3>
            <p style={{ fontSize: 14, color: 'var(--text-secondary)', marginBottom: 12 }}>Your contributions to the community safety map.</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' }}>
               <div style={{ width: 44, height: 24, background: 'rgba(0,0,0,0.2)', borderRadius: 12, position: 'relative' }}>
                 <div style={{ position: 'absolute', top: 2, left: 2, width: 20, height: 20, background: '#fff', borderRadius: '50%' }} />
               </div>
               Always Anonymous
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
