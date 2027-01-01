import { Menu } from "lucide-react";
import { useAuth, ROLE_LABELS } from "../context/AuthContext.jsx";
import ProfileAvatar from "../components/alumni/ProfileAvatar.jsx";

export default function Header({ onMenuClick }) {
  const { user } = useAuth();

  return (
    <header className="bg-white border-b border-slate-200 px-4 sm:px-6 h-14 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          aria-label="Open menu"
          className="lg:hidden p-1.5 rounded-md text-slate-600 hover:bg-slate-100"
        >
          <Menu className="w-5 h-5" />
        </button>
        <span className="text-sm font-semibold text-slate-800">
          Addis Ababa University
        </span>
      </div>

      <div className="flex items-center gap-2 text-xs">
        <ProfileAvatar
          path={user?.profile_picture}
          name={user?.name}
          size="sm"
        />
        <span className="hidden sm:inline text-slate-600">{user?.name}</span>
        <span className="rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
          {ROLE_LABELS[user?.role] || "User"}
        </span>
      </div>
    </header>
  );
}
