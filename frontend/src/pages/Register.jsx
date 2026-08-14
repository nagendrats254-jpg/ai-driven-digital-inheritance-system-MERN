import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Register() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast.error('Name must be at least 2 characters');
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return toast.error('Enter a valid email address');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password });
      toast.success('Account created — verification email generated (Prototype Mode)');
      navigate('/app/dashboard');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 440, padding: '70px 0' }}>
      <Link className="muted small" to="/">← Back to home</Link>
      <div className="card mt">
        <h2>Create your account</h2>
        <p className="muted small">Register digital assets and nominate a beneficiary.</p>
        <form onSubmit={submit}>
          <div className="field"><label>Full name</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={100} /></div>
          <div className="field"><label>Email</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} maxLength={255} /></div>
          <div className="field"><label>Password</label>
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} maxLength={72} /></div>
          <button className="btn" style={{ width: '100%' }} disabled={loading}>{loading ? 'Creating…' : 'Register'}</button>
        </form>
        <p className="small muted mt">Already registered? <Link to="/login" style={{ color: 'var(--primary)' }}>Login</Link></p>
      </div>
    </div>
  );
}
