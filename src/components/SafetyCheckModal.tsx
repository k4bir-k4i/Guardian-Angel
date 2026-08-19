import { ShieldAlert, ShieldCheck } from 'lucide-react';

interface SafetyCheckModalProps {
  onConfirmSafe: () => void;
  onNeedHelp: () => void;
}

export default function SafetyCheckModal({ onConfirmSafe, onNeedHelp }: SafetyCheckModalProps) {
  return (
    <div
      className="animate-fade-in"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 100,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0, 0, 0, 0.6)',
        backdropFilter: 'blur(8px)',
        padding: 24,
      }}
    >
      <div
        className="soft-panel"
        style={{
          padding: '44px 36px',
          maxWidth: 420,
          width: '100%',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          zIndex: 2,
          animation: 'pop-in 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        }}
      >
        {/* Warning icon */}
        <div style={{ position: 'relative', display: 'inline-block', marginBottom: 24 }}>
          <div
            className="ring-ripple"
            style={{
              position: 'absolute',
              inset: -10,
              borderRadius: '50%',
              border: '2px solid var(--attention-text)',
            }}
          />
          <div
            style={{
              width: 68,
              height: 68,
              background: 'var(--attention)',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 16px rgba(217, 119, 6, 0.2)',
            }}
          >
            <ShieldAlert size={36} color="var(--attention-text)" />
          </div>
        </div>

        <h2
          className="heading-font"
          style={{
            fontSize: 26,
            color: 'var(--text-primary)',
            marginBottom: 10,
          }}
        >
          Are You Safe?
        </h2>

        <p
          style={{
            fontSize: 14,
            color: 'var(--text-secondary)',
            lineHeight: 1.7,
            marginBottom: 36,
            fontWeight: 600,
          }}
        >
          We noticed unusual activity during your journey. Please confirm your safety status.
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <button
            onClick={onConfirmSafe}
            style={{
              padding: '16px 24px',
              border: '1px solid rgba(5, 150, 105, 0.2)',
              background: 'var(--safe)',
              color: 'var(--safe-text)',
              borderRadius: 'var(--border-radius-pill)',
              fontSize: 16,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 12px rgba(5, 150, 105, 0.1)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(5, 150, 105, 0.2)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(5, 150, 105, 0.1)';
            }}
          >
            <ShieldCheck size={20} strokeWidth={2.5} />
            Yes, I'm Safe
          </button>

          <button
            onClick={onNeedHelp}
            style={{
              padding: '16px 24px',
              border: 'none',
              background: 'var(--critical)',
              color: 'var(--critical-text)',
              borderRadius: 'var(--border-radius-pill)',
              fontSize: 16,
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 10,
              transition: 'all 0.2s ease',
              boxShadow: '0 4px 12px rgba(220, 38, 38, 0.3)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(220, 38, 38, 0.4)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(220, 38, 38, 0.3)';
            }}
          >
            <ShieldAlert size={20} strokeWidth={2.5} />
            I Need Help
          </button>
        </div>

        <p
          style={{
            fontSize: 12,
            color: 'var(--text-muted)',
            marginTop: 28,
            lineHeight: 1.6,
            fontWeight: 600,
          }}
        >
          If you don't respond, your trusted contact will be notified.
        </p>
      </div>
    </div>
  );
}
