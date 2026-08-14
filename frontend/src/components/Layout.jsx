import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { PrototypeTag } from './ui.jsx';

const userLinks = [
  ['/app/dashboard', 'Dashboard'],
  ['/app/assets', 'Digital Assets'],
  ['/app/nominee', 'Nominee'],
  ['/app/inactivity', 'Inactivity Monitor'],
  ['/app/risk', 'Risk Analysis'],
  ['/app/ethics', 'Ethical Evaluation'],
  ['/app/transfer', 'Transfer Workflow'],
  ['/app/blockchain', 'Blockchain Records'],
  ['/app/history', 'Transfer History'],
  ['/app/emails', 'Email Events'],
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="brand" style={{ padding: '6px 12px 14px' }}>
          <span className="dot" /> ADATS
        </div>
        <div className="group">Workspace</div>
        {userLinks.map(([to, label]) => (
          <NavLink key={to} to={to} className={({ isActive }) => (isActive ? 'active' : '')}>{label}</NavLink>
        ))}
        {user?.role === 'ADMIN' && (
          <>
            <div className="group">Administration</div>
            <NavLink to="/app/admin" className={({ isActive }) => (isActive ? 'active' : '')}>Admin Dashboard</NavLink>
          </>
        )}
      </aside>

      <div>
        <div className="nav">
          <div className="nav-inner" style={{ padding: '12px 30px' }}>
            <PrototypeTag>AI-DRIVEN DIGITAL INHERITANCE SYSTEM</PrototypeTag>
            <div className="row">
              <div className="small" style={{ textAlign: 'right' }}>
                <strong>{user?.name}</strong>
                <div className="muted">{user?.email} · {user?.role}</div>
              </div>
              <button className="btn ghost sm" onClick={() => { logout(); navigate('/login'); }}>Logout</button>
            </div>
          </div>
        </div>
        <main className="main"><Outlet /></main>
      </div>
    </div>
  );
}
