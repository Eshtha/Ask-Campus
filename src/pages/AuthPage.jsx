import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bot, Eye, EyeOff, LockKeyhole } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ mode }) {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const isRegister = mode === 'register';

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (isRegister && form.password !== form.confirmPassword) return setError('Passwords do not match');
    if (form.password.length < 8) return setError('Password must be at least 8 characters');
    setLoading(true);
    try {
      const user = isRegister ? await register(form) : await login(form);
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <Link className="brand" to="/"><span className="brand-mark"><Bot size={20} /></span><span>AskCampus</span></Link>
        <div className="auth-quote"><LockKeyhole size={28} /><h2>Verified answers.<br />Better campus support.</h2><p>Your questions, answered using trusted institutional information.</p></div>
      </div>
      <main className="auth-form-wrap">
        <form className="auth-form" onSubmit={submit}>
          <div className="eyebrow">{isRegister ? 'Student registration' : 'Welcome back'}</div>
          <h1>{isRegister ? 'Create your account' : 'Sign in to AskCampus'}</h1>
          {error && <div className="alert error">{error}</div>}
          {isRegister && <label>Full name<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="Your full name" /></label>}
          <label>Email address<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required placeholder="you@college.edu" /></label>
          <label>Password<div className="password-field"><input type={show ? 'text' : 'password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required placeholder="At least 8 characters" /><button type="button" onClick={() => setShow(!show)} aria-label="Toggle password visibility">{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></div></label>
          {isRegister && <label>Confirm password<input type={show ? 'text' : 'password'} value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required placeholder="Re-enter password" /></label>}
          <button className="btn btn-primary btn-large auth-submit" disabled={loading}>{loading ? 'Please wait...' : isRegister ? 'Create account' : 'Sign in'}</button>
          <p className="auth-switch">{isRegister ? 'Already have an account?' : 'New to AskCampus?'} <Link to={isRegister ? '/login' : '/register'}>{isRegister ? 'Sign in' : 'Create account'}</Link></p>
        </form>
      </main>
    </div>
  );
}
