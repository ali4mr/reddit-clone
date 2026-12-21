import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { api } from '../api';

export default function Register({ onLogin }) {
  const [form, setForm] = useState({ email: '', username: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await api('/register', 'POST', form);
      onLogin(data);
      navigate('/');
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  const filled = form.email && form.username && form.password;

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Sign Up</h1>
        <p className="auth-subtitle">Create an account to post, vote and start your own communities.</p>

        <label className="float-field">
          <input placeholder=" " name="email" type="email" autoComplete="email" value={form.email} onChange={update} required />
          <span>Email <em>*</em></span>
        </label>
        <label className="float-field">
          <input placeholder=" " name="username" autoComplete="username" maxLength={20} value={form.username} onChange={update} required />
          <span>Username <em>*</em></span>
        </label>
        <label className="float-field">
          <input placeholder=" " name="password" type="password" autoComplete="new-password" value={form.password} onChange={update} required />
          <span>Password <em>*</em></span>
        </label>

        {error && <p className="error">{error}</p>}
        <p className="auth-switch">Already a Feddit user? <Link to="/login" className="link">Log In</Link></p>

        <button className="btn btn-orange wide auth-submit" disabled={!filled || loading}>
          {loading ? 'Signing up...' : 'Sign Up'}
        </button>
      </form>
    </div>
  );
}
