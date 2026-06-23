import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export const Dashboard = () => {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="auth-card">
      {loading && <div className="loader-bar"></div>}
      
      <div className="card-header">
        <h2>SmartResume AI</h2>
        <p className="subtitle">Welcome back to your space</p>
      </div>

      {user && (
        <div className="dashboard-view">
          <div className="profile-badge">
            <div className="avatar">
              {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <h3>{user.name}</h3>
            <p>{user.email}</p>
          </div>

          <div className="info-panel">
            <div className="info-row">
              <span>Account ID:</span>
              <code>{user.id || user._id}</code>
            </div>
            <div className="info-row">
              <span>Verification:</span>
              <span className="badge-verified">Active Account</span>
            </div>
          </div>

          <button onClick={handleLogout} className="btn-secondary" disabled={loading}>
            {loading ? 'Logging out...' : 'Sign Out'}
          </button>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
