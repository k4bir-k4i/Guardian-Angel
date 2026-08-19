import { useState } from 'react';
import {
  Shield,
  MapPin,
  Clock,
  User,
  Zap,
  Navigation,
  ChevronDown,
  ShieldCheck,
  Sparkles,
  Activity,
  Users,
  Bell,
  Crosshair,
} from 'lucide-react';
import type { TrustedContact, Coordinates } from '../types';
import LocationMap from '../components/LocationMap';
import { useGeolocation } from '../hooks/useGeolocation';

interface HomePageProps {
  onStartJourney: (
    origin: string,
    destination: string,
    expectedArrival: Date,
    contact: TrustedContact,
    isDemoMode: boolean,
    originCoords?: Coordinates,
    destinationCoords?: Coordinates
  ) => void;
  onRunFullDemo: () => void;
}

export default function HomePage({ onStartJourney, onRunFullDemo }: HomePageProps) {
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [originCoords, setOriginCoords] = useState<Coordinates | undefined>();
  const [destCoords, setDestCoords] = useState<Coordinates | undefined>();
  const [eta, setEta] = useState(() => {
    const d = new Date();
    d.setMinutes(d.getMinutes() + 20);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  });
  const [contactName, setContactName] = useState('Arjun');
  
  const geo = useGeolocation();

  const handleUseMyLocation = () => {
    geo.startTracking();
    if (geo.position) {
      setOriginCoords(geo.position);
      setOrigin(`📍 My Location`);
    } else {
      // Will update once position arrives
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
          setOriginCoords(coords);
          setOrigin(`📍 My Location`);
        },
        () => setOrigin('Could not get location'),
        { enableHighAccuracy: true, timeout: 10000 }
      );
    }
  };

  const handleStart = (isDemoMode: boolean) => {
    const [hours, minutes] = eta.split(':').map(Number);
    const arrival = new Date();
    arrival.setHours(hours, minutes, 0, 0);
    if (arrival < new Date()) {
      arrival.setDate(arrival.getDate() + 1);
    }

    const contact: TrustedContact = {
      id: 'tc-1',
      name: contactName,
      relationship: 'Friend',
    };

    onStartJourney(origin, destination, arrival, contact, isDemoMode, originCoords, destCoords);
  };

  const handleMapClick = (coords: Coordinates) => {
    if (!originCoords) {
      setOriginCoords(coords);
      setOrigin(`${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`);
    } else if (!destCoords) {
      setDestCoords(coords);
      setDestination(`${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`);
    } else {
      setOriginCoords(coords);
      setOrigin(`${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`);
      setDestCoords(undefined);
      setDestination('');
    }
  };

  return (
    <div style={{ maxWidth: 560, margin: '0 auto', padding: '32px 16px 80px' }}>
      {/* ── Hero Section ── */}
      <div className="animate-slide-up" style={{ textAlign: 'center', marginBottom: 36 }}>
        <div style={{ position: 'relative', display: 'inline-block', marginBottom: 20 }}>
          <div
            style={{
              width: 64,
              height: 64,
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-hover))',
              borderRadius: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 12px 32px rgba(59, 130, 246, 0.3)',
              transform: 'rotate(-5deg)',
            }}
          >
            <Shield size={36} color="#fff" strokeWidth={2} />
          </div>
        </div>

        <h1
          className="heading-font"
          style={{ fontSize: 'clamp(28px, 8vw, 42px)', marginBottom: 12, lineHeight: 1.1, color: 'var(--text-primary)' }}
        >
          Guardian Angel
        </h1>
        <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, maxWidth: 400, margin: '0 auto', fontWeight: 600 }}>
          Your AI-powered safety companion. Start a journey and we'll watch over you.
        </p>
      </div>

      {/* ── Journey Form Card ── */}
      <div className="animate-slide-up soft-panel" style={{ padding: '24px 20px', animationDelay: '80ms' }}>
        <h2
          className="heading-font"
          style={{ fontSize: 20, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 10 }}
        >
          <Navigation size={20} color="var(--accent-primary)" strokeWidth={2.5} />
          Plan Your Safe Journey
        </h2>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Origin */}
          <div>
            <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8, display: 'block', marginLeft: 4 }}>
              Starting Point
            </label>
            <div style={{ display: 'flex', gap: 8 }}>
              <div
                style={{
                  flex: 1, display: 'flex', alignItems: 'center', gap: 10,
                  background: 'rgba(255, 255, 255, 0.7)', border: '1px solid rgba(255,255,255,0.9)',
                  padding: '12px 14px', borderRadius: '14px',
                  boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)',
                }}
              >
                <MapPin size={18} color="var(--text-muted)" />
                <input
                  type="text"
                  value={origin}
                  onChange={e => setOrigin(e.target.value)}
                  placeholder="Where are you now?"
                  style={{ flex: 1, background: 'none', border: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: 15, fontFamily: 'inherit', fontWeight: 600 }}
                />
              </div>
              <button
                onClick={handleUseMyLocation}
                title="Use my current location"
                style={{
                  padding: '0 14px', background: 'var(--accent-primary)', color: '#fff',
                  border: 'none', borderRadius: 14, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
                  transition: 'all 0.2s',
                  flexShrink: 0,
                }}
              >
                <Crosshair size={18} />
              </button>
            </div>
          </div>

          {/* Route arrow */}
          <div style={{ display: 'flex', justifyContent: 'center', margin: '-6px 0' }}>
            <div style={{
              width: 28, height: 28, background: '#fff', borderRadius: '50%',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              zIndex: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
              border: '1px solid rgba(0,0,0,0.05)'
            }}>
              <ChevronDown size={16} color="var(--text-muted)" strokeWidth={2.5} />
            </div>
          </div>

          {/* Destination */}
          <InputField
            icon={<MapPin size={18} color="var(--text-muted)" />}
            label="Destination"
            value={destination}
            onChange={setDestination}
            placeholder="Where are you going?"
          />
          
          {/* Interactive Map */}
          <div style={{ borderRadius: 16, overflow: 'hidden', border: '1px solid rgba(0,0,0,0.08)', marginTop: 4 }}>
            <div style={{ height: 220 }}>
              <LocationMap 
                origin={originCoords} 
                destination={destCoords}
                currentLocation={geo.position || undefined}
                onMapClick={handleMapClick}
              />
            </div>
            <div style={{ padding: '8px 12px', background: 'rgba(255,255,255,0.9)', textAlign: 'center' }}>
              <p style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600, margin: 0 }}>
                {!originCoords ? "👆 Tap map to set starting point" : !destCoords ? "👆 Tap map to set destination" : "✅ Route set — tap to reset"}
              </p>
            </div>
          </div>

          {/* ETA & Contact in a row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <InputField
              icon={<Clock size={18} color="var(--text-muted)" />}
              label="Expected Arrival"
              value={eta}
              onChange={setEta}
              type="time"
            />
            <InputField
              icon={<User size={18} color="var(--text-muted)" />}
              label="Trusted Contact"
              value={contactName}
              onChange={setContactName}
              placeholder="Contact name"
            />
          </div>
        </div>

        {/* ── Action Buttons ── */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 28 }}>
          <button
            onClick={() => handleStart(false)}
            style={{
              padding: '16px 24px',
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-hover))',
              color: '#fff', border: 'none', borderRadius: 'var(--border-radius-pill)',
              fontSize: 16, fontWeight: 700, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: '0 8px 24px rgba(59, 130, 246, 0.3)',
            }}
          >
            <ShieldCheck size={20} color="#fff" strokeWidth={2.5} />
            Start Safe Journey
          </button>

          <button
            onClick={() => handleStart(true)}
            style={{
              padding: '14px 24px',
              background: 'rgba(255, 255, 255, 0.6)',
              color: 'var(--text-primary)',
              border: '1px solid rgba(255, 255, 255, 0.8)',
              borderRadius: 'var(--border-radius-pill)',
              fontSize: 14, fontWeight: 700, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              transition: 'all 0.3s ease',
            }}
          >
            <Zap size={18} color="var(--accent-primary)" />
            Manual Demo Mode
          </button>

          <div style={{ position: 'relative', marginTop: 12 }}>
             <div style={{ position: 'absolute', inset: 0, top: '50%', borderTop: '1px solid rgba(0,0,0,0.1)' }} />
             <div style={{ position: 'relative', display: 'inline-block', background: 'var(--soft-panel)', padding: '0 12px', color: 'var(--text-muted)', fontSize: 11, fontWeight: 700, textTransform: 'uppercase', left: '50%', transform: 'translateX(-50%)' }}>
               Full Demo
             </div>
          </div>

          <button
            onClick={onRunFullDemo}
            style={{
              padding: '16px 24px',
              background: 'linear-gradient(135deg, #1e293b, #0f172a)',
              color: '#fff', border: 'none', borderRadius: 'var(--border-radius-pill)',
              fontSize: 16, fontWeight: 700, cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              transition: 'all 0.3s ease',
              boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
            }}
          >
            <ShieldCheck size={20} color="#10B981" />
            Run Full Emergency Demo
          </button>
        </div>
      </div>

      {/* ── Feature Grid ── */}
      <div
        className="animate-slide-up"
        style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12,
          marginTop: 24, animationDelay: '160ms',
        }}
      >
        <FeatureCard icon={<Sparkles size={20} color="var(--accent-primary)" />} title="AI Risk Detect" desc="Contextual safety signals" />
        <FeatureCard icon={<Activity size={20} color="var(--accent-primary)" />} title="Journey Track" desc="Route & ETA monitoring" />
        <FeatureCard icon={<Bell size={20} color="var(--accent-primary)" />} title="Smart Alerts" desc="Graduated escalation" />
        <FeatureCard icon={<Users size={20} color="var(--accent-primary)" />} title="Trusted Net" desc="Contact notification" />
      </div>
    </div>
  );
}

function InputField({
  icon, label, value, onChange, placeholder, type = 'text',
}: {
  icon: React.ReactNode; label: string; value: string;
  onChange: (v: string) => void; placeholder?: string; type?: string;
}) {
  return (
    <div>
      <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8, display: 'block', marginLeft: 4 }}>
        {label}
      </label>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        background: 'rgba(255, 255, 255, 0.7)', border: '1px solid rgba(255,255,255,0.9)',
        padding: '12px 14px', borderRadius: '14px',
        boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)',
      }}>
        {icon}
        <input
          type={type} value={value} onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          style={{ flex: 1, background: 'none', border: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: 15, fontFamily: 'inherit', fontWeight: 600 }}
        />
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="soft-panel" style={{ padding: '16px 14px', cursor: 'default', background: 'rgba(255, 255, 255, 0.6)' }}>
      <div style={{ marginBottom: 10 }}>{icon}</div>
      <div className="heading-font" style={{ fontSize: 14, marginBottom: 4 }}>{title}</div>
      <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.4, fontWeight: 600 }}>{desc}</div>
    </div>
  );
}
