import { Briefcase, ClipboardList, LayoutDashboard, UserCircle } from 'lucide-react';
import DashboardLayout from './DashboardLayout.jsx';

export const ALUMNI_NAV = [
  { to: '/alumni/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/alumni/profile', label: 'My profile', icon: UserCircle },
  { to: '/alumni/employment', label: 'Employment', icon: Briefcase },
  { to: '/alumni/surveys', label: 'My surveys', icon: ClipboardList },
];

export default function AlumniLayout({ children }) {
  return (
    <DashboardLayout navItems={ALUMNI_NAV} roleLabel="Alumni">
      {children}
    </DashboardLayout>
  );
}
