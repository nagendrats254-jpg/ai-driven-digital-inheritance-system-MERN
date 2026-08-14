import { useState } from 'react';
import { inactivityApi } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';

const controls = [
  ['ACTIVE', 'Simulate Activity'],
  ['WARNING_SENT', 'Simulate Warning'],
  ['FINAL_VERIFICATION', 'Simulate Final Verification'],
  ['INACTIVE', 'Simulate Inactivity'],
];

export default function DemoControls({ onChange }) {
  const toast = useToast();
  const [busy, setBusy] = useState(null);

  const run = async (state) => {
    setBusy(state);
    try {
      await inactivityApi.simulate(state);
      toast.success(`State set to ${state.replace(/_/g, ' ')} (Prototype Control)`);
      onChange?.();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="card">
      <div className="row between">
        <h3>Demonstration Controls</h3>
        <span className="proto">controls</span>
      </div>
      <p className="muted small">
        These controls jump the inactivity state machine instantly so the complete workflow can be demonstrated
        without waiting for the real timers. All state changes are persisted server-side in MongoDB.
      </p>
      <div className="row mt">
        {controls.map(([state, label]) => (
          <button key={state} className="btn ghost sm" disabled={busy} onClick={() => run(state)}>
            {busy === state ? '…' : label}
          </button>
        ))}
      </div>
    </div>
  );
}
