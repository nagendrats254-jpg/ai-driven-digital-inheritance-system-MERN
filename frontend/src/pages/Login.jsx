import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Login() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.email.trim() || !form.password) return toast.error('Email and password are required');
    setLoading(true);
    try {
      await login({ email: form.email.trim(), password: form.password });
      toast.success('Signed in successfully');
      navigate('/app/dashboard');
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ maxWidth: 440, padding: '80px 0' }}>
      <Link className="muted small" to="/">← Back to home</Link>
      <div className="card mt">
        <h2>Sign in</h2>
        <p className="muted small">Access your digital asset workspace.</p>
        <form onSubmit={submit}>
          <div className="field">
            <label>Email</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="user@demo.com" />
          </div>
          <div className="field">
            <label>Password</label>
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="Demo@1234" />
          </div>
          <button className="btn" style={{ width: '100%' }} disabled={loading}>{loading ? 'Signing in…' : 'Login'}</button>
        </form>
        <p className="small muted mt">
          Demo accounts — user@demo.com / Demo@1234 · admin@demo.com / Demo@1234
        </p>
        <p className="small muted">No account? <Link to="/register" style={{ color: 'var(--primary)' }}>Register</Link></p>
      </div>
    </div>
  );
}
