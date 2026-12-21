import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api } from '../api';

export default function Login({ onLogin }) {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await api('/login', 'POST', { login, password });
      onLogin(data);
      navigate('/');
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Log In</h1>
        <p className="auth-subtitle">Welcome back! Log in to vote, comment and join communities.</p>

        <label className="float-field">
          <input placeholder=" " autoComplete="username" value={login} onChange={(e) => setLogin(e.target.value)} required />
          <span>Email or username <em>*</em></span>
        </label>
        <label className="float-field">
          <input placeholder=" " type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <span>Password <em>*</em></span>
        </label>

        {error && <p className="error">{error}</p>}
        <p className="auth-switch">New to Feddit? <Link to="/register" className="link">Sign Up</Link></p>

        <button className="btn btn-orange wide auth-submit" disabled={!login || !password || loading}>
          {loading ? 'Logging in...' : 'Log In'}
        </button>
      </form>
    </div>
  );
}
