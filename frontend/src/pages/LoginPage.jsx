import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest, BACKEND_UNREACHABLE_MSG } from '../api';
import { useAuth } from '../context/AuthContext';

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

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [feedback, setFeedback] = useState({ message: '', ok: false });

  const { loginUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    document.title = 'Login — CheckYoSpecs';
  }, []);

  const handleForgot = (e) => {
    e.preventDefault();
    setFeedback({
      message: 'Demo admin credentials: admin@checkyospecs.io / password123',
      ok: true,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ message: '', ok: false });

    try {
      const { ok, data } = await apiRequest('/auth/login', 'POST', {
        email: email.trim(),
        password,
      });

      if (!ok || !data.ok) {
        setFeedback({ message: data.error || 'Login failed', ok: false });
        return;
      }

      loginUser({ email: data.email, role: data.role });
      navigate(data.role === 'admin' ? '/admin' : '/');
    } catch {
      setFeedback({ message: BACKEND_UNREACHABLE_MSG, ok: false });
    }
  };

  return (
    <div className="auth-page">
      <main className="auth-container">
        <section>
          <h1 className="auth-title">Login</h1>
          <p className="auth-subtitle">
            Don&apos;t have an account yet?{' '}
            <Link className="auth-link" to="/register">
              Sign Up!
            </Link>
          </p>

          <form className="auth-form" onSubmit={handleSubmit}>
            <div>
              <label htmlFor="loginEmail">Email Address</label>
              <input
                id="loginEmail"
                className="auth-input"
                type="email"
                placeholder="your@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="loginPassword">Password</label>
              <input
                id="loginPassword"
                className="auth-input"
                type="password"
                placeholder="Enter 6 Character or more"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <div>
              <button
                type="button"
                className="auth-link"
                style={{ fontSize: '13px' }}
                onClick={handleForgot}
              >
                Forgot Password?
              </button>
            </div>
            <div className={`auth-feedback ${feedback.ok ? 'ok' : ''}`}>
              {feedback.message}
            </div>
            <button type="submit" className="btn btn-green auth-submit">
              LOGIN
            </button>
          </form>

          <p className="query-meta" style={{ marginTop: '14px' }}>
            Demo admin: admin@checkyospecs.io / password123 &nbsp;•&nbsp;{' '}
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
