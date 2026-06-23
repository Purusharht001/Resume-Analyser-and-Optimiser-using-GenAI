import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const Protected = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-card">
        <div className="loader-bar"></div>
        <div className="card-header" style={{ padding: '20px 0' }}>
          <h2>Loading Session...</h2>
          <p className="subtitle">Verifying your authentication token</p>
        </div>
      </div>
    );
  }

  if (!user) {
    // If not authenticated, redirect to /login
    return <Navigate to="/login" replace />;
  }

  // If authenticated, render protected children (e.g., Dashboard)
  return children;
};

export default Protected;
