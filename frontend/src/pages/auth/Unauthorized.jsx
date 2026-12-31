import { Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth, getHomePathForRole } from '../../context/AuthContext.jsx';

export default function Unauthorized() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-sm p-8 text-center">
        <ShieldAlert className="w-10 h-10 text-red-500 mx-auto" />
        <h1 className="text-2xl font-bold text-slate-900 mt-3">Access Denied</h1>
        <p className="text-sm text-slate-500 mt-1">You do not have permission to view this page.</p>
        <Link
          to={user ? getHomePathForRole(user.role) : '/login'}
          className="inline-block mt-6 py-2.5 px-5 bg-aau-blue hover:bg-aau-blueDark text-white text-sm font-semibold rounded-lg"
        >
          {user ? 'Go to my dashboard' : 'Go to sign in'}
        </Link>
      </div>
    </div>
  );
}
