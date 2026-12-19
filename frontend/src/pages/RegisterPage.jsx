import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest, BACKEND_UNREACHABLE_MSG } from '../api';

const BRAND_ASIDE = (
  <aside className="brand-square">
    <div className="brand-wordmark">
      CHECK
      <br />
      YO
      <br />
      SPECS
    </div>
  </aside>
);

export default function RegisterPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [feedback, setFeedback] = useState({ message: '', ok: false });

  const navigate = useNavigate();
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    document.title = 'Register — CheckYoSpecs';
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ message: '', ok: false });

    if (password.length < 6) {
      setFeedback({ message: 'Password must be at least 6 characters', ok: false });
      return;
    }
    if (password !== confirmPassword) {
      setFeedback({ message: 'Passwords do not match', ok: false });
      return;
    }

    try {
      const { ok, data } = await apiRequest('/auth/register', 'POST', {
        email: email.trim(),
        password,
        confirm_password: confirmPassword,
      });

      if (!ok || !data.ok) {
        setFeedback({ message: data.error || 'Registration failed', ok: false });
        return;
      }

      setFeedback({ message: 'Account created! Redirecting to login...', ok: true });
      redirectTimerRef.current = setTimeout(() => {
        navigate('/login');
      }, 800);
    } catch {
      setFeedback({ message: BACKEND_UNREACHABLE_MSG, ok: false });
    }
  };

  return (
    <div className="auth-page">
      <main className="auth-container">
        <section>
          <h1 className="auth-title">Register</h1>
          <p className="auth-subtitle">
            Already have an account?{' '}
            <Link className="auth-link" to="/login">
              Sign In!
            </Link>
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="regEmail">Email Address</label>
              <input
                id="regEmail"
                className="auth-input"
                type="email"
                placeholder="your@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="regPassword">Password</label>
              <input
                id="regPassword"
                className="auth-input"
                type="password"
                placeholder="Enter 6 Character or more"
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="regConfirm">Confirm Password</label>
              <input
                id="regConfirm"
                className="auth-input"
                type="password"
                placeholder="Enter 6 Character or more"
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
            <div className={`auth-feedback ${feedback.ok ? 'ok' : ''}`}>
              {feedback.message}
            </div>
            <button type="submit" className="btn btn-green auth-submit">
              Register!
            </button>
          </form>

          <p className="query-meta" style={{ marginTop: '14px' }}>
            <Link to="/" className="auth-link">
              Back to Home
            </Link>
          </p>
        </section>

        {BRAND_ASIDE}
      </main>
    </div>
  );
}
