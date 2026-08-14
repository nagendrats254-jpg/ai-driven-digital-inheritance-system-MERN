import { Navigate, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Landing from './pages/Landing.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Assets from './pages/Assets.jsx';
import NomineePage from './pages/Nominee.jsx';
import Inactivity from './pages/Inactivity.jsx';
import Risk from './pages/Risk.jsx';
import Ethics from './pages/Ethics.jsx';
import Transfer from './pages/Transfer.jsx';
import Blockchain from './pages/Blockchain.jsx';
import History from './pages/History.jsx';
import Emails from './pages/Emails.jsx';
import Admin from './pages/Admin.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route path="/app" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
        <Route index element={<Navigate to="/app/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="assets" element={<Assets />} />
        <Route path="nominee" element={<NomineePage />} />
        <Route path="inactivity" element={<Inactivity />} />
        <Route path="risk" element={<Risk />} />
        <Route path="ethics" element={<Ethics />} />
        <Route path="transfer" element={<Transfer />} />
        <Route path="blockchain" element={<Blockchain />} />
        <Route path="history" element={<History />} />
        <Route path="emails" element={<Emails />} />
        <Route path="admin" element={<ProtectedRoute role="ADMIN"><Admin /></ProtectedRoute>} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
