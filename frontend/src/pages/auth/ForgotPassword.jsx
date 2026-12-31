import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../services/api.js';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);
    try {
      const res = await apiRequest('/auth/forgot-password', { method: 'POST', body: { email: email.trim() } });
      // "If an account exists for that email, a reset link has been sent"
      setMessage(res.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-8">
        <div className="text-xs font-semibold text-aau-navy uppercase tracking-wider">AAU Alumni Tracer System</div>
        <h1 className="text-2xl font-bold text-slate-900 mt-2">Reset your password</h1>
        <p className="text-sm text-slate-500 mt-1">
          Enter your registered email address to receive a single-use password reset link.
        </p>

        {message && (
          <div className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800" role="status">
            {message}
          </div>
        )}
        {error && (
          <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="block text-xs font-medium text-slate-700 mb-1.5">
              Registered email address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-aau-blue"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 bg-aau-blue hover:bg-aau-blueDark disabled:opacity-60 text-white text-sm font-semibold rounded-lg"
          >
            {submitting ? 'Sending...' : 'Send reset link'}
          </button>
        </form>

        <div className="mt-5 text-center">
          <Link to="/login" className="text-xs font-medium text-aau-blue hover:underline">
            Back to sign in
          </Link>
        </div>
      </div>
    </div>
  );
}
