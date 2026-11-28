
import { Navigate, Route, Routes } from "react-router-dom";

import AuthLayout from "@/layouts/AuthLayout";
import LoginPage from "@/features/auth/LoginPage";
import DashboardPage from "@/features/dashboard/DashboardPage";
import RepositoryDetailPage from "@/features/repositories/RepositoryDetailPage";
import AppShell from "@/components/layout/AppShell";
import { useAuth } from "@/features/auth/AuthContext";

import ProtectedRoute from "./ProtectedRoute";

function RepositoryDetailRoute() {
  const { user, logout } = useAuth();

  if (!user) return null;

  const handleLogout = async () => {
    try {
      await logout();
    } finally {
      window.location.href = "/login";
    }
  };

  return (
    <AppShell user={user} onLogout={handleLogout}>
      <RepositoryDetailPage />
    </AppShell>
  );
}

export default function AppRouter() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route
          path="/repositories/:owner/:repo"
          element={<RepositoryDetailRoute />}
        />
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
