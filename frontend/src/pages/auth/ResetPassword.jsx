import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../../services/api.js';
import { PASSWORD_RULE_TEXT, validateNewPassword } from '../../utils/validatePassword.js';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || ''; // from the emailed link: /reset-password?token=...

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
      const res = await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: { token, newPassword, confirmPassword },
      });
      setSuccess(res.message); // "Password updated successfully"
      setTimeout(() => navigate('/login', { replace: true }), 1500);
    } catch (err) {
      setError(err.message); // e.g. "Invalid or expired reset link"
    } finally {
      setSubmitting(false);
    }
  };

  const linkProblem = !token || error.toLowerCase().includes('expired');

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
        <h1 className="text-2xl font-bold text-slate-900">Set a new password</h1>
        <p className="text-sm text-slate-500 mt-1">{PASSWORD_RULE_TEXT}</p>

        {!token && (
          <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-sm text-amber-800" role="alert">
            Invalid or expired reset link.
          </div>
        )}

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700" role="alert">
            {error}
          </div>
        )}

        {linkProblem && (
          <div className="mt-3 text-sm">
            <Link to="/forgot-password" className="underline font-medium text-aau-blue">
              Request a new link
            </Link>
          </div>
        )}

        {success && (
          <div className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800" role="status">
            {success}. Redirecting to sign in...
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
              Confirm password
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
            disabled={!token || submitting}
            className="w-full py-2.5 px-4 bg-aau-blue hover:bg-aau-blueDark disabled:opacity-60 text-white text-sm font-semibold rounded-lg"
          >
            {submitting ? 'Updating...' : 'Save new password'}
          </button>
        </form>
      </div>
    </div>
  );
}
