import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';

import HomePage from '../pages/HomePage';
import RegisterPage from '../pages/RegisterPage';
import LoginPage from '../pages/LoginPage';
import UserDashboardPage from '../pages/UserDashboardPage';
import AddPassportPage from '../pages/AddPassportPage';
import ViewPassportsPage from '../pages/ViewPassportsPage';
import EditPassportPage from '../pages/EditPassportPage';
import ProfilePage from '../pages/ProfilePage';
import AdminDashboardPage from '../pages/AdminDashboardPage';
import AdminApplicationsPage from '../pages/AdminApplicationsPage';

const AppRoutes = () => (
  <Routes>
    {/* Public Routes */}
    <Route path="/" element={<HomePage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route path="/login" element={<LoginPage />} />

    {/* Protected User Routes */}
    <Route
      path="/dashboard"
      element={
        <ProtectedRoute>
          <UserDashboardPage />
        </ProtectedRoute>
      }
    />
    <Route
      path="/passports/new"
      element={
        <ProtectedRoute>
          <AddPassportPage />
        </ProtectedRoute>
      }
    />
    <Route
      path="/passports"
      element={
        <ProtectedRoute>
          <ViewPassportsPage />
        </ProtectedRoute>
      }
    />
    <Route
      path="/passports/edit/:id"
      element={
        <ProtectedRoute>
          <EditPassportPage />
        </ProtectedRoute>
      }
    />
    <Route
      path="/profile"
      element={
        <ProtectedRoute>
          <ProfilePage />
        </ProtectedRoute>
      }
    />

    {/* Protected Admin Routes */}
    <Route
      path="/admin/dashboard"
      element={
        <ProtectedRoute requireAdmin>
          <AdminDashboardPage />
        </ProtectedRoute>
      }
    />
    <Route
      path="/admin/applications"
      element={
        <ProtectedRoute requireAdmin>
          <AdminApplicationsPage />
        </ProtectedRoute>
      }
    />

    {/* Fallback */}
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default AppRoutes;
