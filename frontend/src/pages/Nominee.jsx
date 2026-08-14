import { useCallback, useEffect, useState } from 'react';
import { nomineeApi } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { Badge, ErrorState, Loader, fmtDate } from '../components/ui.jsx';

export default function NomineePage() {
  const toast = useToast();
  const [nominee, setNominee] = useState(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', relationship: '' });
  const [state, setState] = useState({ loading: true, error: null });

  const load = useCallback(async () => {
    setState({ loading: true, error: null });
    try {
      const data = await nomineeApi.get();
      setNominee(data);
      if (data) setForm({ name: data.name, email: data.email, phone: data.phone || '', relationship: data.relationship || '' });
      setState({ loading: false, error: null });
    } catch (e) { setState({ loading: false, error: e.message }); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast.error('Nominee name is required');
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return toast.error('Enter a valid nominee email');
    try {
      await nomineeApi.save({ ...form, name: form.name.trim(), email: form.email.trim() });
      toast.success('Nominee saved — notification email generated (Prototype Mode)');
      load();
    } catch (err) { toast.error(err.message); }
  };

  const verify = async () => {
    try { await nomineeApi.verify(); toast.success('Nominee verified (Prototype Simulation)'); load(); }
    catch (e) { toast.error(e.message); }
  };

  if (state.loading) return <Loader />;
  if (state.error) return <ErrorState message={state.error} onRetry={load} />;

  return (
    <div>
      <h2>Nominee Management</h2>
      <p className="muted small">The nominee is the verified beneficiary who receives your registered digital assets if the system confirms prolonged inactivity.</p>

      <div className="grid cols-2 mt">
        <div className="card">
          <h3>{nominee ? 'Edit nominee' : 'Add nominee'}</h3>
          <form onSubmit={submit}>
            <div className="field"><label>Name</label><input value={form.name} maxLength={100} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="field"><label>Email</label><input type="email" value={form.email} maxLength={255} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div className="row">
              <div className="field"><label>Phone</label><input value={form.phone} maxLength={20} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
              <div className="field"><label>Relationship</label><input value={form.relationship} maxLength={50} onChange={(e) => setForm({ ...form, relationship: e.target.value })} /></div>
            </div>
            <button className="btn">{nominee ? 'Save changes' : 'Add nominee'}</button>
          </form>
        </div>

        <div className="card">
          <div className="row between"><h3>Verification status</h3><span className="proto">Verification</span></div>
          {nominee ? (
            <>
              <div className="row"><Badge status={nominee.verificationStatus} /></div>
              <table className="mt"><tbody>
                <tr><th>Name</th><td>{nominee.name}</td></tr>
                <tr><th>Email</th><td>{nominee.email}</td></tr>
                <tr><th>Phone</th><td>{nominee.phone || '—'}</td></tr>
                <tr><th>Relationship</th><td>{nominee.relationship || '—'}</td></tr>
                <tr><th>Verified at</th><td>{fmtDate(nominee.verifiedAt)}</td></tr>
              </tbody></table>
              <p className="muted small mt">
                Verification is simulated in-app for this academic: PENDING → click Verify → VERIFIED.
                A production system would use document checks or a KYC provider.
              </p>
              <button className="btn" disabled={nominee.verificationStatus === 'VERIFIED'} onClick={verify}>
                {nominee.verificationStatus === 'VERIFIED' ? 'Nominee Verified' : 'Verify Nominee'}
              </button>
            </>
          ) : <p className="muted small">No nominee registered yet.</p>}
        </div>
      </div>
    </div>
  );
}
