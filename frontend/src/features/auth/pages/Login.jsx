import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const [localMessage, setLocalMessage] = useState('');
  
  const { login, loading, error, setError } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setLocalMessage('');
    setError('');

    const res = await login(email, password);
    if (res.success) {
      setLocalMessage(res.message || 'Login successful!');
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
    } else {
      setLocalError(res.error);
    }
  };

  return (
    <div className="auth-card">
      {loading && <div className="loader-bar"></div>}
      
      <div className="card-header">
        <h2>SmartResume AI</h2>
        <p className="subtitle">Sign in to access your dashboard</p>
      </div>

      {(localError || error) && (
        <div className="toast toast-error">{localError || error}</div>
      )}
      {localMessage && (
        <div className="toast toast-success">{localMessage}</div>
      )}

      <form onSubmit={handleSubmit} className="auth-form">
        <div className="form-group">
          <label htmlFor="email">Email Address</label>
          <input
            id="email"
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        
        <div className="form-group">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            type="password"
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In'}
        </button>

        <p className="switch-prompt">
          Don't have an account?{' '}
          <Link to="/register" className="btn-link">
            Sign Up
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Login;
