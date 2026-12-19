import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import HomePage from './pages/HomePage';
import ProfilesPage from './pages/ProfilesPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AdminPage from './pages/AdminPage';
import HealthCheckPage from './pages/HealthCheckPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/profiles" element={<ProfilesPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/health" element={<HealthCheckPage />} />

          {/* Redirect legacy static HTML filenames cleanly */}
          <Route path="/index.html" element={<Navigate to="/" replace />} />
          <Route path="/profiles.html" element={<Navigate to="/profiles" replace />} />
          <Route path="/login.html" element={<Navigate to="/login" replace />} />
          <Route path="/register.html" element={<Navigate to="/register" replace />} />
          <Route path="/admin.html" element={<Navigate to="/admin" replace />} />
          <Route path="/CCS1HTML.html" element={<Navigate to="/health" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
