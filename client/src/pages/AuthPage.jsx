import { useState } from 'react';
import { ArrowRight, ArrowUpRight, ShieldCheck } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { api, messageFor } from '../api.js';
import Brand from '../components/Brand.jsx';
import { setUser } from '../features/auth/authSlice.js';

export default function AuthPage() {
  const dispatch = useDispatch();
  const [mode, setMode] = useState('login');
  const [values, setValues] = useState({ name: '', email: '', password: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setError('');

    try {
      const endpoint = mode === 'login' ? '/auth/login' : '/auth/register';
      const { data } = await api.post(endpoint, values);
      localStorage.setItem('prepwise-token', data.token);
      dispatch(setUser(data.user));
    } catch (requestError) {
      setError(messageFor(requestError));
    } finally {
      setIsSubmitting(false);
    }
  }

  function toggleMode() {
    setMode((currentMode) => currentMode === 'login' ? 'register' : 'login');
    setError('');
  }

  const isRegistering = mode === 'register';

  return (
    <main className="auth-layout">
      <AuthStoryPanel />
      <section className="auth-panel">
        <div className="auth-mobile-brand"><Brand /></div>
        <div className="auth-form-wrap">
          <span className="eyebrow">LET’S GET YOU READY</span>
          <h2>{isRegistering ? 'Create your account' : 'Welcome back'}<span className="heading-period">.</span></h2>
          <p className="auth-subtitle">
            {isRegistering ? 'Start preparing for your next opportunity.' : 'Pick up where you left off.'}
          </p>

          <form onSubmit={handleSubmit} className="auth-form">
            {isRegistering && (
              <label>
                Your name
                <input
                  autoComplete="name"
                  placeholder="Sam Taylor"
                  value={values.name}
                  onChange={(event) => setValues({ ...values, name: event.target.value })}
                  required
                />
              </label>
            )}
            <label>
              Email address
              <input
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                value={values.email}
                onChange={(event) => setValues({ ...values, email: event.target.value })}
                required
              />
            </label>
            <label>
              Password
              <input
                type="password"
                autoComplete={isRegistering ? 'new-password' : 'current-password'}
                placeholder="At least 8 characters"
                minLength={8}
                value={values.password}
                onChange={(event) => setValues({ ...values, password: event.target.value })}
                required
              />
            </label>

            {error && <div className="alert error-alert">{error}</div>}

            <button className="button button-primary auth-submit" disabled={isSubmitting}>
              {isSubmitting && <span className="spinner" />}
              {isSubmitting ? 'One moment…' : isRegistering ? 'Create account' : 'Sign in'}
              <ArrowRight size={17} />
            </button>
          </form>

          <div className="auth-switch">
            {isRegistering ? 'Already have an account?' : 'New to Prepwise?'}
            <button onClick={toggleMode}>{isRegistering ? 'Sign in' : 'Create an account'}</button>
          </div>
          <div className="auth-privacy">
            <ShieldCheck size={15} />
            <span>Your resume stays private and is only used to prepare your results.</span>
          </div>
        </div>
        <div className="auth-bottom-note">A calmer kind of career prep <span>·</span> Built for your next step</div>
      </section>
    </main>
  );
}

function AuthStoryPanel() {
  return (
    <section className="auth-art">
      <div className="auth-art-top">
        <Brand />
        <span className="small-pill"><span className="pulse-dot" /> A little more prepared</span>
      </div>
      <div className="art-copy">
        <span className="eyebrow light-eyebrow">YOUR NEXT CHAPTER STARTS HERE</span>
        <h1>Show up as<br />your <em>best self.</em></h1>
        <p>A thoughtful space to tailor your resume and feel ready for the conversations ahead.</p>
      </div>
      <div className="art-preview">
        <div className="preview-top">
          <span><span className="mini-avatar">J</span> Job match</span>
          <span className="preview-live"><span className="pulse-dot" /> Ready</span>
        </div>
        <div className="preview-match">
          <div className="preview-ring"><span>86</span><small>%</small></div>
          <div>
            <span className="preview-caption">YOUR MATCH</span>
            <strong>Product Designer</strong>
            <small>Brightside Studio</small>
          </div>
          <ArrowUpRight size={17} />
        </div>
        <div className="preview-tags">
          <span>Product strategy</span><span>Figma</span><span>+ 4 skills</span>
        </div>
      </div>
      <div className="art-footer"><span>Made for the next big thing</span><span>01 — 03</span></div>
    </section>
  );
}
