export function Badge({ status }) {
  const s = String(status || '').toUpperCase();
  const ok = ['ACTIVE', 'VERIFIED', 'LOW', 'COMPLETED', 'CONFIRMED', 'TRANSFER_COMPLETED', 'TRANSFER_APPROVED', 'APPROVED', 'DONE', 'SIMULATED_SENT', 'RECORDED'];
  const warn = ['WARNING_SENT', 'PENDING', 'MEDIUM', 'FINAL_VERIFICATION', 'TRANSFER_PENDING', 'NOT_STARTED'];
  const bad = ['INACTIVE', 'HIGH', 'BLOCKED', 'REJECTED', 'FAILED', 'TRANSFER_BLOCKED'];
  const cls = ok.includes(s) ? 'ok' : warn.includes(s) ? 'warn' : bad.includes(s) ? 'bad' : 'info';
  return <span className={`badge ${cls}`}>{s.replace(/_/g, ' ') || '—'}</span>;
}

export function Stat({ label, value, foot }) {
  return (
    <div className="card stat">
      <span className="label">{label}</span>
      <span className="value">{value}</span>
      {foot && <span className="small muted">{foot}</span>}
    </div>
  );
}

export function Loader({ text = 'Loading…' }) {
  return (
    <div className="row" style={{ padding: 24 }}>
      <div className="spinner" />
      <span className="muted">{text}</span>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="card">
      <h3 style={{ color: 'var(--danger)' }}>Something went wrong</h3>
      <p className="muted small">{message}</p>
      {onRetry && <button className="btn ghost sm" onClick={onRetry}>Retry</button>}
    </div>
  );
}

export function Empty({ text }) {
  return <p className="muted small" style={{ padding: '14px 2px' }}>{text}</p>;
}

export function PrototypeTag({ children = 'Prototype Mode' }) {
  return <span className="proto">{children}</span>;
}

export const fmtDate = (d) => (d ? new Date(d).toLocaleString() : '—');
export const ago = (d) => {
  if (!d) return '—';
  const mins = Math.floor((Date.now() - new Date(d).getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} minute${mins === 1 ? '' : 's'} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs === 1 ? '' : 's'} ago`;
  return `${Math.floor(hrs / 24)} day(s) ago`;
};
export const money = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;
