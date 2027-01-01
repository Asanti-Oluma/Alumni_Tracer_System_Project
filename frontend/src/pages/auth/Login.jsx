import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth, getHomePathForRole } from "../../context/AuthContext.jsx";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Already logged in: skip the form
  if (user) {
    if (user.must_change_password)
      return <Navigate to="/change-password" replace />;
    return <Navigate to={getHomePathForRole(user.role)} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const loggedIn = await login(identifier.trim(), password);
      navigate(
        loggedIn.must_change_password
          ? "/change-password"
          : getHomePathForRole(loggedIn.role),
        {
          replace: true,
        }
      );
    } catch (err) {
      // Shows the backend's message, e.g. "Incorrect username or password" or "Account temporarily locked"
      setError(err.message || "Incorrect username or password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
      {/* Brand panel */}
      <div className="lg:w-1/2 bg-gradient-to-br from-[#011025] via-[#052659] to-[#5482B4] text-white p-8 sm:p-12 lg:p-16 flex flex-col justify-between">
        <div className="inline-flex items-center gap-3 self-start rounded-xl border border-white/15 bg-white/10 px-3 py-2">
          <img
            src="/aauLogo.png"
            alt="AAU University Logo"
            className="h-12 w-auto max-w-40 object-contain"
          />
          <div>
            <div className="font-bold tracking-tight">AAU</div>
            <div className="text-xs text-blue-100">Alumni Tracer System</div>
          </div>
        </div>

        <div className="my-12 lg:my-0">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight tracking-tight">
            Alumni Tracer
            <br />
            System
          </h1>
          <p className="mt-4 text-sm sm:text-base text-blue-100 max-w-md">
            Connecting education with graduate outcomes.
          </p>
        </div>

        <div className="text-xs text-blue-200/80">
          Student Career Development Office
        </div>
      </div>

      {/* Login card */}
      <div className="lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
          <h2 className="text-2xl font-bold text-slate-900">Welcome back</h2>
          <p className="text-sm text-slate-500 mt-1">
            Sign in to your university account.
          </p>

          {error && (
            <div
              className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
              role="alert"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="identifier"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Username or email
              </label>
              <input
                id="identifier"
                type="text"
                required
                autoComplete="username"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="name@example.com or UGR/0000/16"
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-aau-blue focus:border-transparent"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="password"
                  className="block text-xs font-medium text-slate-700"
                >
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-aau-blue hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-aau-blue focus:border-transparent"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 bg-aau-blue hover:bg-aau-blueDark disabled:opacity-60 text-white text-sm font-semibold rounded-lg transition-colors"
            >
              {submitting ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-slate-400">
            Accounts are provided by the Alumni Office.
          </p>
        </div>
      </div>
    </div>
  );
}
