import { Shield, Menu, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { useState } from 'react';

export default function Header() {
  const location = useLocation();
  const isTrustedContact = location.pathname === '/trusted-contact';
  const [guardianMode, setGuardianMode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header
      style={{
        background: 'var(--soft-panel)',
        borderBottom: 'var(--border-soft)',
        boxShadow: 'var(--shadow-soft)',
        backdropFilter: 'blur(12px)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}
    >
      <div
        style={{
          maxWidth: 1400,
          margin: '0 auto',
          padding: '12px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <Link
          to="/"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            textDecoration: 'none',
            color: 'var(--text-primary)',
            flexShrink: 0,
          }}
          onClick={() => setMobileMenuOpen(false)}
        >
          <div
            style={{
              width: 36,
              height: 36,
              background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-hover))',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)',
            }}
          >
            <Shield size={20} color="#fff" strokeWidth={2.5} />
          </div>
          <div>
            <div className="heading-font" style={{ fontSize: 17, lineHeight: 1.2 }}>
              Guardian Angel
            </div>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.5px', textTransform: 'uppercase', color: 'var(--text-muted)' }}>
              {isTrustedContact ? 'TRUSTED CONTACT PORTAL' : 'AI SAFETY COMPANION'}
            </div>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav style={{ display: 'flex', gap: 8, alignItems: 'center' }} className="desktop-nav">
          <NavLink to="/" label="Dashboard" active={location.pathname === '/'} />
          <NavLink to="/community" label="Community" active={location.pathname === '/community'} />
          <NavLink to="/security" label="Security" active={location.pathname === '/security'} />
          <NavLink to="/trusted-contact" label="Contact" active={location.pathname === '/trusted-contact'} />
          <NavLink to="/privacy" label="Privacy" active={location.pathname === '/privacy'} />
          
          <div style={{ width: 1, height: 24, background: 'rgba(0,0,0,0.1)', margin: '0 4px' }} />
          
          <button 
            onClick={() => setGuardianMode(!guardianMode)}
            style={{
              padding: '6px 12px',
              borderRadius: 20,
              border: `1px solid ${guardianMode ? 'var(--safe)' : 'rgba(0,0,0,0.1)'}`,
              background: guardianMode ? 'rgba(5, 150, 105, 0.1)' : 'transparent',
              color: guardianMode ? 'var(--safe-text)' : 'var(--text-secondary)',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              transition: 'all 0.2s',
              whiteSpace: 'nowrap',
            }}
          >
             <div style={{ width: 8, height: 8, borderRadius: '50%', background: guardianMode ? 'var(--safe)' : '#ccc' }} />
             Guardian: {guardianMode ? 'ON' : 'OFF'}
          </button>
        </nav>

        {/* Mobile Hamburger */}
        <button
          className="mobile-menu-btn"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: 8,
            color: 'var(--text-primary)',
          }}
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div
          className="mobile-drawer"
          style={{
            padding: '8px 20px 20px',
            display: 'flex',
            flexDirection: 'column',
            gap: 4,
            borderTop: '1px solid rgba(0,0,0,0.05)',
          }}
        >
          <MobileNavLink to="/" label="Dashboard" active={location.pathname === '/'} onClick={() => setMobileMenuOpen(false)} />
          <MobileNavLink to="/community" label="Community Map" active={location.pathname === '/community'} onClick={() => setMobileMenuOpen(false)} />
          <MobileNavLink to="/security" label="Security Ops" active={location.pathname === '/security'} onClick={() => setMobileMenuOpen(false)} />
          <MobileNavLink to="/trusted-contact" label="Trusted Contact" active={location.pathname === '/trusted-contact'} onClick={() => setMobileMenuOpen(false)} />
          <MobileNavLink to="/privacy" label="Privacy" active={location.pathname === '/privacy'} onClick={() => setMobileMenuOpen(false)} />

          <button 
            onClick={() => { setGuardianMode(!guardianMode); }}
            style={{
              marginTop: 8,
              padding: '12px 16px',
              borderRadius: 12,
              border: `1px solid ${guardianMode ? 'var(--safe)' : 'rgba(0,0,0,0.1)'}`,
              background: guardianMode ? 'rgba(5, 150, 105, 0.1)' : 'rgba(0,0,0,0.03)',
              color: guardianMode ? 'var(--safe-text)' : 'var(--text-secondary)',
              fontSize: 14,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
             <div style={{ width: 8, height: 8, borderRadius: '50%', background: guardianMode ? 'var(--safe)' : '#ccc' }} />
             Guardian Mode: {guardianMode ? 'ON' : 'OFF'}
          </button>
        </div>
      )}

      <style>{`
        .mobile-menu-btn { display: none; }
        .mobile-drawer { display: none; }

        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: block !important; }
          .mobile-drawer { display: flex !important; }
        }
      `}</style>
    </header>
  );
}

function NavLink({ to, label, active }: { to: string; label: string; active: boolean }) {
  return (
    <Link
      to={to}
      style={{
        padding: '6px 14px',
        fontSize: 13,
        fontWeight: 700,
        textDecoration: 'none',
        color: active ? '#fff' : 'var(--text-secondary)',
        background: active ? 'var(--accent-primary)' : 'transparent',
        borderRadius: 'var(--border-radius-pill)',
        transition: 'all 0.2s ease',
        boxShadow: active ? '0 4px 12px rgba(59, 130, 246, 0.3)' : 'none',
        whiteSpace: 'nowrap',
      }}
      onMouseEnter={e => {
        if (!active) {
          e.currentTarget.style.background = 'rgba(255,255,255,0.5)';
        }
      }}
      onMouseLeave={e => {
        if (!active) {
          e.currentTarget.style.background = 'transparent';
        }
      }}
    >
      {label}
    </Link>
  );
}

function MobileNavLink({ to, label, active, onClick }: { to: string; label: string; active: boolean; onClick: () => void }) {
  return (
    <Link
      to={to}
      onClick={onClick}
      style={{
        padding: '12px 16px',
        fontSize: 15,
        fontWeight: 700,
        textDecoration: 'none',
        color: active ? 'var(--accent-primary)' : 'var(--text-primary)',
        background: active ? 'rgba(59, 130, 246, 0.08)' : 'transparent',
        borderRadius: 12,
        display: 'block',
      }}
    >
      {label}
    </Link>
  );
}
