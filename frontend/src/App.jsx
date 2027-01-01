import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AuthProvider, ROLES } from "./context/AuthContext.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

import Login from "./pages/auth/Login.jsx";
import ForgotPassword from "./pages/auth/ForgotPassword.jsx";
import ResetPassword from "./pages/auth/ResetPassword.jsx";
import ChangePassword from "./pages/auth/ChangePassword.jsx";
import Unauthorized from "./pages/auth/Unauthorized.jsx";

import AdminLayout, { ADMIN_NAV } from "./layouts/AdminLayout.jsx";
import AlumniLayout, { ALUMNI_NAV } from "./layouts/AlumniLayout.jsx";
import DepartmentLayout, {
  DEPARTMENT_NAV,
} from "./layouts/DepartmentLayout.jsx";

import AlumniDashboard from "./pages/alumni/AlumniDashboard.jsx";
import MyProfile from "./pages/alumni/MyProfile.jsx";
import EditProfile from "./pages/alumni/EditProfile.jsx";
import Employment from "./pages/alumni/Employment.jsx";
import EmploymentHistory from "./pages/alumni/EmploymentHistory.jsx";
import UpdateEmployment from "./pages/alumni/UpdateEmployment.jsx";

// Temporary stand-in until each teammate's real page exists.
function Placeholder({ title }) {
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
      <p className="mt-1 text-sm text-slate-500">
        This page has not been built yet.
      </p>
    </div>
  );
}

const placeholders = (items) =>
  items.map((item) => (
    <Route
      key={item.to}
      path={item.to}
      element={<Placeholder title={item.label} />}
    />
  ));

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public */}
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/unauthorized" element={<Unauthorized />} />

          {/* Any logged-in user, including first-login users */}
          <Route
            path="/change-password"
            element={
              <ProtectedRoute allowMustChange>
                <ChangePassword />
              </ProtectedRoute>
            }
          />

          {/* Admin */}
          <Route
            element={
              <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            {placeholders(ADMIN_NAV)}
          </Route>

          {/* Alumni */}
          <Route
            element={
              <ProtectedRoute allowedRoles={[ROLES.ALUMNI]}>
                <AlumniLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/alumni/dashboard" element={<AlumniDashboard />} />
            <Route path="/alumni/profile" element={<MyProfile />} />
            <Route path="/alumni/profile/edit" element={<EditProfile />} />
            <Route path="/alumni/employment" element={<Employment />} />
            <Route
              path="/alumni/employment/update"
              element={<UpdateEmployment />}
            />
            <Route
              path="/alumni/employment/history"
              element={<EmploymentHistory />}
            />
            <Route
              path="/alumni/surveys"
              element={<Placeholder title="My surveys" />}
            />
          </Route>

          {/* Department Head */}
          <Route
            element={
              <ProtectedRoute allowedRoles={[ROLES.DEPARTMENT_HEAD]}>
                <DepartmentLayout />
              </ProtectedRoute>
            }
          >
            {placeholders(DEPARTMENT_NAV)}
          </Route>

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
