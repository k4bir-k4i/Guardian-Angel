import {
  Route,
  AlertTriangle,
  PauseCircle,
  ShieldQuestion,
  ShieldOff,
  Siren,
  RotateCcw,
  Zap,
  CheckCircle,
} from 'lucide-react';
import type { EnvironmentContext } from '../types';

interface DemoControlsProps {
  environment: EnvironmentContext;
  onUpdateEnvironment: (env: EnvironmentContext) => void;
  onSimulateRouteDeviation: () => void;
  onSimulateProlongedStop: () => void;
  onSimulateOverdue: () => void;
  onTriggerSafetyCheck: () => void;
  onSimulateNoResponse: () => void;
  onSimulateCritical: () => void;
  onSimulateSafeResponse: () => void;
  onReset: () => void;
}

const btnStyle: React.CSSProperties = {
  padding: '10px 14px',
  background: 'rgba(255,255,255,0.7)',
  color: 'var(--text-primary)',
  border: '1px solid rgba(0,0,0,0.08)',
  borderRadius: 'var(--border-radius-pill)',
  fontSize: 13,
  fontWeight: 700,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  transition: 'all 0.2s ease',
};

export default function DemoControls({
  environment,
  onUpdateEnvironment,
  onSimulateRouteDeviation,
  onSimulateProlongedStop,
  onSimulateOverdue,
  onTriggerSafetyCheck,
  onSimulateNoResponse,
  onSimulateCritical,
  onSimulateSafeResponse,
  onReset,
}: DemoControlsProps) {

  const triggerScenarioCritical = () => {
    onUpdateEnvironment({ lighting: 'POOR', crowdDensity: 'LOW', timeOfDay: 'NIGHT' });
    onSimulateCritical();
  };

  const selectStyle: React.CSSProperties = {
    padding: '8px 12px',
    borderRadius: 'var(--border-radius-sm)',
    border: '1px solid rgba(0,0,0,0.1)',
    flex: 1,
    background: 'rgba(255,255,255,0.8)',
    fontSize: 13,
    fontWeight: 600,
    color: 'var(--text-primary)',
    cursor: 'pointer',
  };

  return (
    <div className="soft-panel" style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{
          width: 32, height: 32, background: 'rgba(59, 130, 246, 0.1)',
          borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Zap size={18} color="var(--accent-primary)" />
        </div>
        <h3 className="heading-font" style={{ fontSize: 16 }}>Demo AI Scenarios</h3>
      </div>

      {/* Environment Context Controls */}
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
        <select
          value={environment.timeOfDay}
          onChange={(e) => onUpdateEnvironment({ ...environment, timeOfDay: e.target.value as EnvironmentContext['timeOfDay'] })}
          style={selectStyle}
        >
          <option value="DAY">☀️ Daytime</option>
          <option value="EVENING">🌆 Evening</option>
          <option value="NIGHT">🌙 Night-time</option>
        </select>
        
        <select
          value={environment.lighting}
          onChange={(e) => onUpdateEnvironment({ ...environment, lighting: e.target.value as EnvironmentContext['lighting'] })}
          style={selectStyle}
        >
          <option value="GOOD">💡 Good Lighting</option>
          <option value="MODERATE">🔅 Moderate Lighting</option>
          <option value="POOR">🌑 Poor Lighting</option>
        </select>

        <select
          value={environment.crowdDensity}
          onChange={(e) => onUpdateEnvironment({ ...environment, crowdDensity: e.target.value as EnvironmentContext['crowdDensity'] })}
          style={selectStyle}
        >
          <option value="HIGH">👥 Busy Area</option>
          <option value="MEDIUM">🚶 Moderate Crowd</option>
          <option value="LOW">🏚️ Isolated Area</option>
        </select>
      </div>

      <hr style={{ border: 'none', borderTop: '1px solid rgba(0,0,0,0.05)' }} />

      {/* Individual Events */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
        <button style={btnStyle} onClick={onSimulateRouteDeviation}>
          <Route size={14} /> Deviation
        </button>
        <button style={btnStyle} onClick={onSimulateProlongedStop}>
          <PauseCircle size={14} /> Stop
        </button>
        <button style={btnStyle} onClick={onSimulateOverdue}>
          <AlertTriangle size={14} /> Overdue
        </button>
        <button style={btnStyle} onClick={onTriggerSafetyCheck}>
          <ShieldQuestion size={14} /> Safety Check
        </button>
        <button style={btnStyle} onClick={onSimulateNoResponse}>
          <ShieldOff size={14} /> No Response
        </button>
        <button style={{ ...btnStyle, background: 'var(--critical)', color: '#fff', border: 'none' }} onClick={triggerScenarioCritical}>
          <Siren size={14} /> Critical
        </button>
      </div>

      <hr style={{ border: 'none', borderTop: '1px solid rgba(0,0,0,0.05)' }} />

      {/* AI Scenarios */}
      <div style={{ display: 'flex', gap: 10 }}>
        <button
          style={{
            ...btnStyle,
            flex: 1,
            background: 'var(--safe)',
            color: 'var(--safe-text)',
            border: '1px solid rgba(5,150,105,0.15)',
          }}
          onClick={onSimulateSafeResponse}
        >
          <CheckCircle size={16} /> Confirm Safe (False Alarm)
        </button>
      </div>

      <button
        onClick={onReset}
        style={{
          ...btnStyle,
          background: 'var(--text-primary)',
          color: '#fff',
          width: '100%',
          justifyContent: 'center',
          border: 'none',
        }}
      >
        <RotateCcw size={16} />
        Reset Demo
      </button>
    </div>
  );
}
