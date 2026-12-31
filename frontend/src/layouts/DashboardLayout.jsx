import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { X } from 'lucide-react';
import Sidebar from '../components/Sidebar.jsx';
import Header from '../components/Header.jsx';

// The shared shell used by AdminLayout, AlumniLayout and DepartmentLayout.
export default function DashboardLayout({ navItems, roleLabel, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex bg-slate-50">
      <aside className="hidden lg:block shrink-0">
        <Sidebar items={navItems} roleLabel={roleLabel} />
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/50" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 flex">
            <Sidebar items={navItems} roleLabel={roleLabel} onNavigate={() => setMobileOpen(false)} />
            <button
              onClick={() => setMobileOpen(false)}
              aria-label="Close menu"
              className="ml-2 mt-3 h-9 w-9 rounded-full bg-white text-slate-700 flex items-center justify-center shadow"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <Header onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children ?? <Outlet />}
        </main>
        <footer className="border-t border-slate-200 bg-white px-4 sm:px-6 py-3 text-xs text-slate-500">
          Addis Ababa University · Student Career Development Office
        </footer>
      </div>
    </div>
  );
}
