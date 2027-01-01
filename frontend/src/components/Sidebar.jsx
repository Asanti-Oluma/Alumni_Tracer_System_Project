import { NavLink, useNavigate } from "react-router-dom";
import { LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext.jsx";

export default function Sidebar({ items, roleLabel, onNavigate }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    onNavigate?.();
    await logout();
    navigate("/login");
  };

  return (
    <div className="flex flex-col h-full min-h-screen bg-aau-navy text-white w-64">
      <div className="px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-3">
          <img
            src="/aauLogo.png"
            alt="AAU University Logo"
            className="h-11 w-auto max-w-40 object-contain"
          />
          <div>
            <div className="text-base font-bold tracking-tight">AAU</div>
            <div className="mt-0.5 text-xs text-slate-300">
              Alumni Tracer System
            </div>
          </div>
        </div>
        <div className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wider uppercase text-blue-200 bg-white/10 px-2.5 py-1 rounded">
          <ShieldCheck className="w-3.5 h-3.5" />
          {roleLabel}
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-white/15 text-white shadow-sm"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-1">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-200 hover:bg-red-500/20 hover:text-red-100 transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );
}
