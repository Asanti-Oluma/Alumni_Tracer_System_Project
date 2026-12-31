import {
  ClipboardList, FileSpreadsheet, History, LayoutDashboard, Mail, UserCheck, Users,
} from 'lucide-react';
import DashboardLayout from './DashboardLayout.jsx';

export const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/alumni', label: 'Alumni registry', icon: Users },
  { to: '/admin/import', label: 'Import users', icon: FileSpreadsheet },
  { to: '/admin/surveys', label: 'Tracer surveys', icon: ClipboardList },
  { to: '/admin/accounts', label: 'Manage accounts', icon: UserCheck },
  { to: '/admin/notifications', label: 'Notification log', icon: Mail },
  { to: '/admin/audit-logs', label: 'Audit log', icon: History },
];

export default function AdminLayout({ children }) {
  return (
    <DashboardLayout navItems={ADMIN_NAV} roleLabel="Admin">
      {children}
    </DashboardLayout>
  );
}
