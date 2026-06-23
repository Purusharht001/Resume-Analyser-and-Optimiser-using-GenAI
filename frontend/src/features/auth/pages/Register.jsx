import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const [localMessage, setLocalMessage] = useState('');

  const { register, loading, error, setError } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError('');
    setLocalMessage('');
    setError('');

    const res = await register(name, email, password);
    if (res.success) {
      setLocalMessage(res.message || 'User registered successfully!');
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
        <p className="subtitle">Create an account to get started</p>
      </div>

      {(localError || error) && (
        <div className="toast toast-error">{localError || error}</div>
      )}
      {localMessage && (
        <div className="toast toast-success">{localMessage}</div>
      )}

      <form onSubmit={handleSubmit} className="auth-form">
        <div className="form-group">
          <label htmlFor="reg-name">Full Name</label>
          <input
            id="reg-name"
            type="text"
            required
            placeholder="John Doe"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="reg-email">Email Address</label>
          <input
            id="reg-email"
            type="email"
            required
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label htmlFor="reg-password">Password</label>
          <input
            id="reg-password"
            type="password"
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Creating account...' : 'Sign Up'}
        </button>

        <p className="switch-prompt">
          Already have an account?{' '}
          <Link to="/login" className="btn-link">
            Sign In
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Register;
