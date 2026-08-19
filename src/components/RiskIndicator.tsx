import type { RiskAssessment } from '../types';
import { getRiskBg, getRiskLabel, getRiskPulseClass } from '../utils';

interface RiskIndicatorProps {
  assessment: RiskAssessment;
  size?: 'sm' | 'md' | 'lg';
}

export default function RiskIndicator({ assessment, size = 'md' }: RiskIndicatorProps) {
  const bg = getRiskBg(assessment.level);
  const label = getRiskLabel(assessment.level);
  const pulseClass = getRiskPulseClass(assessment.level);

  const isCritical = assessment.level === 'CRITICAL';
  const textColor = isCritical ? 'var(--critical-text)' : 'var(--text-primary)';
  const mutedColor = isCritical ? 'rgba(255,255,255,0.7)' : 'var(--text-muted)';
  const barBg = isCritical ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.05)';
  const barFill = isCritical ? '#fff' : 'var(--accent-primary)';

  const sizes = {
    sm: { indicator: 12, fontSize: 16, scoreFontSize: 24, padding: '16px' },
    md: { indicator: 16, fontSize: 20, scoreFontSize: 42, padding: '28px' },
    lg: { indicator: 20, fontSize: 24, scoreFontSize: 56, padding: '36px' },
  };

  const s = sizes[size];

  return (
    <div
      className={`animate-fade-in ${isCritical ? 'animate-shake' : ''}`}
      style={{
        background: bg,
        padding: s.padding,
        borderRadius: 'var(--border-radius-lg)',
        boxShadow: 'var(--shadow-soft)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 16,
        position: 'relative',
        overflow: 'hidden',
        border: 'var(--border-soft)',
        backdropFilter: 'blur(12px)',
      }}
    >
      {/* Risk level indicator dot */}
      <div
        className={pulseClass}
        style={{
          width: s.indicator,
          height: s.indicator,
          background: textColor,
          borderRadius: '50%',
          boxShadow: isCritical ? 'none' : '0 2px 8px rgba(0,0,0,0.1)',
        }}
      />

      {/* Risk label */}
      <div
        className="heading-font"
        style={{
          fontSize: s.fontSize,
          color: textColor,
        }}
      >
        {label}
      </div>

      {/* Risk score */}
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
        <span
          className="mono-font"
          style={{
            fontSize: s.scoreFontSize,
            color: textColor,
            lineHeight: 1,
            fontWeight: 700,
          }}
        >
          {assessment.score}
        </span>
        <span style={{ fontSize: 16, color: mutedColor, fontWeight: 700 }}>
          / 100
        </span>
      </div>

      {/* Progress Bar */}
      <div
        style={{
          width: '100%',
          height: 8,
          borderRadius: '4px',
          background: barBg,
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${assessment.score}%`,
            background: barFill,
            transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
            borderRadius: '4px',
          }}
        />
      </div>

      {/* Contributing factors */}
      {assessment.factors.length > 0 && (
        <div style={{ width: '100%', marginTop: 8 }}>
          {assessment.factors.map((factor, i) => (
            <div
              key={i}
              style={{
                fontSize: 13,
                color: textColor,
                padding: '6px 0',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontWeight: 600,
                opacity: 0.9,
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  background: textColor,
                  flexShrink: 0,
                  opacity: 0.5,
                }}
              />
              {factor}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
