import { BarChart3 } from 'lucide-react';
import DashboardLayout from './DashboardLayout.jsx';

export const DEPARTMENT_NAV = [
  { to: '/department-head/report', label: 'Department report', icon: BarChart3 },
];

export default function DepartmentLayout({ children }) {
  return (
    <DashboardLayout navItems={DEPARTMENT_NAV} roleLabel="Department Head">
      {children}
    </DashboardLayout>
  );
}
