import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import toast, { Toaster, ToastBar } from 'react-hot-toast';
import { X } from 'lucide-react';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

import PublicLayout from './layouts/PublicLayout';
import DashboardLayout from './layouts/DashboardLayout';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import RoomsPublicPage from './pages/RoomsPublicPage';
import CustomerAccountPage from './pages/CustomerAccountPage';

import DashboardHome from './pages/dashboard/DashboardHome';
import RoomsManagePage from './pages/dashboard/RoomsManagePage';
import BookingsManagePage from './pages/dashboard/BookingsManagePage';
import AllocationsPage from './pages/dashboard/AllocationsPage';
import CustomersManagePage from './pages/dashboard/CustomersManagePage';
import BillingManagePage from './pages/dashboard/BillingManagePage';
import HousekeepingPage from './pages/dashboard/HousekeepingPage';
import UsersManagePage from './pages/dashboard/UsersManagePage';
import SettingsPage from './pages/dashboard/SettingsPage';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster position="top-right">
          {(t) => (
            <ToastBar toast={t}>
              {({ icon, message }) => (
                <>
                  {icon}
                  {message}
                  {t.type !== 'loading' && (
                    <button
                      onClick={() => toast.dismiss(t.id)}
                      className="ml-2 text-slate-400 hover:text-slate-700"
                      aria-label="Close notification"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </>
              )}
            </ToastBar>
          )}
        </Toaster>
        <Routes>
          {/* Public & Customer Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/rooms" element={<RoomsPublicPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route
              path="/my-account"
              element={
                <ProtectedRoute allowedRoles={['CUSTOMER']}>
                  <CustomerAccountPage />
                </ProtectedRoute>
              }
            />
          </Route>

          {/* Staff Dashboard Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'RECEPTIONIST', 'HOUSEKEEPING']}>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route
              index
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'RECEPTIONIST']}>
                  <DashboardHome />
                </ProtectedRoute>
              }
            />
            <Route path="rooms" element={<RoomsManagePage />} />
            <Route
              path="bookings"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'RECEPTIONIST']}>
                  <BookingsManagePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="allocations"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'RECEPTIONIST']}>
                  <AllocationsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="customers"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'RECEPTIONIST']}>
                  <CustomersManagePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="billing"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'MANAGER', 'RECEPTIONIST']}>
                  <BillingManagePage />
                </ProtectedRoute>
              }
            />
            <Route path="housekeeping" element={<HousekeepingPage />} />
            <Route
              path="users"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <UsersManagePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="settings"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <SettingsPage />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
