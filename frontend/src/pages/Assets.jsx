import { useCallback, useEffect, useState } from 'react';
import { assetApi } from '../services/api.js';
import { useToast } from '../context/ToastContext.jsx';
import { Badge, Empty, ErrorState, Loader, fmtDate, money } from '../components/ui.jsx';

const TYPES = ['Bank Account', 'Cryptocurrency', 'Investment', 'Digital Wallet', 'Domain', 'Digital Document', 'Other'];
const blank = { name: '', type: 'Bank Account', description: '', estimatedValue: '', referenceInfo: '' };

export default function Assets() {
  const toast = useToast();
  const [assets, setAssets] = useState([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState(null);
  const [state, setState] = useState({ loading: true, error: null });
  const [selected, setSelected] = useState(null);

  const load = useCallback(async () => {
    setState({ loading: true, error: null });
    try {
      setAssets(await assetApi.list());
      setState({ loading: false, error: null });
    } catch (e) { setState({ loading: false, error: e.message }); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast.error('Asset name must be at least 2 characters');
    const payload = { ...form, name: form.name.trim(), estimatedValue: Number(form.estimatedValue || 0) };
    try {
      if (editing) { await assetApi.update(editing, payload); toast.success('Asset updated'); }
      else { await assetApi.create(payload); toast.success('Asset added'); }
      setForm(blank); setEditing(null); load();
    } catch (err) { toast.error(err.message); }
  };

  const remove = async (id) => {
    try { await assetApi.remove(id); toast.success('Asset deleted'); setSelected(null); load(); }
    catch (e) { toast.error(e.message); }
  };

  return (
    <div>
      <h2>Digital Asset Management</h2>
      <p className="muted small">Register the digital assets that should be transferred to your nominee. Store safe reference information only — never passwords, private keys or financial credentials.</p>

      <div className="grid cols-2 mt">
        <div className="card">
          <h3>{editing ? 'Edit asset' : 'Add asset'}</h3>
          <form onSubmit={submit}>
            <div className="field"><label>Asset name</label>
              <input value={form.name} maxLength={120} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="row">
              <div className="field"><label>Asset type</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                  {TYPES.map((t) => <option key={t}>{t}</option>)}
                </select></div>
              <div className="field"><label>Estimated value (₹)</label>
                <input type="number" min="0" value={form.estimatedValue} onChange={(e) => setForm({ ...form, estimatedValue: e.target.value })} /></div>
            </div>
            <div className="field"><label>Description</label>
              <textarea rows="3" maxLength={1000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <div className="field"><label>Account / reference information (non-sensitive)</label>
              <input maxLength={200} value={form.referenceInfo} placeholder="e.g. Ref: XXXX-4821" onChange={(e) => setForm({ ...form, referenceInfo: e.target.value })} /></div>
            <div className="row">
              <button className="btn">{editing ? 'Save changes' : 'Add asset'}</button>
              {editing && <button type="button" className="btn ghost" onClick={() => { setEditing(null); setForm(blank); }}>Cancel</button>}
            </div>
          </form>
        </div>

        <div className="card">
          <h3>Asset details</h3>
          {selected ? (
            <div>
              <h4>{selected.name}</h4>
              <div className="row"><Badge status={selected.type} /><Badge status={selected.transferStatus} /></div>
              <p className="muted small mt">{selected.description || 'No description provided.'}</p>
              <table><tbody>
                <tr><th>Estimated value</th><td>{money(selected.estimatedValue)}</td></tr>
                <tr><th>Reference</th><td className="mono">{selected.referenceInfo || '—'}</td></tr>
                <tr><th>Created</th><td>{fmtDate(selected.createdAt)}</td></tr>
                <tr><th>Updated</th><td>{fmtDate(selected.updatedAt)}</td></tr>
              </tbody></table>
            </div>
          ) : <Empty text="Select an asset from the table to view its details." />}
        </div>
      </div>

      <div className="card mt">
        <h3>Registered assets ({assets.length})</h3>
        {state.loading ? <Loader /> : state.error ? <ErrorState message={state.error} onRetry={load} /> : assets.length === 0 ? (
          <Empty text="No assets registered yet. Add your first digital asset using the form above." />
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>Name</th><th>Type</th><th>Value</th><th>Transfer</th><th>Created</th><th></th></tr></thead>
              <tbody>
                {assets.map((a) => (
                  <tr key={a._id}>
                    <td><button className="btn ghost sm" onClick={() => setSelected(a)}>{a.name}</button></td>
                    <td className="muted">{a.type}</td>
                    <td>{money(a.estimatedValue)}</td>
                    <td><Badge status={a.transferStatus} /></td>
                    <td className="muted small">{fmtDate(a.createdAt)}</td>
                    <td className="row">
                      <button className="btn ghost sm" onClick={() => { setEditing(a._id); setForm({ name: a.name, type: a.type, description: a.description, estimatedValue: a.estimatedValue, referenceInfo: a.referenceInfo }); }}>Edit</button>
                      <button className="btn danger sm" onClick={() => remove(a._id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
