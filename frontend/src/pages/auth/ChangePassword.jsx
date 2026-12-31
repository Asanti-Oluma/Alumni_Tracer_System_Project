import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../../services/api.js';
import { useAuth, getHomePathForRole } from '../../context/AuthContext.jsx';
import { PASSWORD_RULE_TEXT, validateNewPassword } from '../../utils/validatePassword.js';

// Used when a user must change their temporary password
// or accesses the password change page directly.
export default function ChangePassword() {
  const { user, refreshUser, logout } = useAuth();
  const navigate = useNavigate();
  const firstLogin = Boolean(user?.must_change_password);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const problem = validateNewPassword(newPassword, confirmPassword);
    if (problem) {
      setError(problem);
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest('/auth/change-password', {
        method: 'POST',
        body: { currentPassword, newPassword, confirmPassword },
      });
      setSuccess(res.message); // "Password updated successfully"
      const updated = await refreshUser(); // flag is now false
      setTimeout(() => navigate(getHomePathForRole(updated.role), { replace: true }), 900);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
        <div className="text-xs font-semibold text-aau-navy uppercase tracking-wider">AAU Alumni Tracer System</div>
        <h1 className="text-2xl font-bold text-slate-900 mt-2">
          {firstLogin ? 'Change temporary password' : 'Change password'}
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          {firstLogin
            ? 'For security, please replace your temporary password before accessing your dashboard. '
            : ''}
          {PASSWORD_RULE_TEXT}
        </p>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700" role="alert">
            {error}
          </div>
        )}
        {success && (
          <div className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800" role="status">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="currentPassword" className="block text-xs font-medium text-slate-700 mb-1.5">
              {firstLogin ? 'Temporary password' : 'Current password'}
            </label>
            <input
              id="currentPassword"
              type="password"
              required
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-aau-blue"
            />
          </div>
          <div>
            <label htmlFor="newPassword" className="block text-xs font-medium text-slate-700 mb-1.5">
              New password
            </label>
            <input
              id="newPassword"
              type="password"
              required
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-aau-blue"
            />
          </div>
          <div>
            <label htmlFor="confirmPassword" className="block text-xs font-medium text-slate-700 mb-1.5">
              Confirm new password
            </label>
            <input
              id="confirmPassword"
              type="password"
              required
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-aau-blue"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 bg-aau-blue hover:bg-aau-blueDark disabled:opacity-60 text-white text-sm font-semibold rounded-lg"
          >
            {submitting ? 'Saving...' : 'Save'}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between text-xs">
          {!firstLogin && (
            <button
              type="button"
              onClick={() => navigate(getHomePathForRole(user?.role))}
              className="text-aau-blue hover:underline font-medium"
            >
              Back to dashboard
            </button>
          )}
          <button type="button" onClick={handleLogout} className="text-slate-500 hover:text-slate-700 ml-auto">
            Sign out
          </button>
        </div>
      </div>
    </div>
  );
}
