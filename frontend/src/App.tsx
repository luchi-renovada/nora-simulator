import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import SimulatorPage from './modules/simulator/pages/SimulatorPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import MainLayout from './components/layout/MainLayout';
import { UserListPage } from './modules/user/pages/UserListPage';
import { UserDetailPage } from './modules/user/pages/UserDetailPage';
import { ProfessionalListPage } from './modules/professional/pages/ProfessionalListPage';
import { ProfessionalDetailPage } from './modules/professional/pages/ProfessionalDetailPage';
import { LocationListPage } from './modules/location/pages/LocationListPage';
import { CategoryListPage } from './modules/category/pages/CategoryListPage';
import { AuthProvider } from './context/AuthContext';
import { LoginPage } from './modules/auth/pages/LoginPage';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { DashboardPage } from './modules/dashboard/pages/DashboardPage';
import { FailedRequestsPage } from './modules/dashboard/pages/FailedRequestsPage';

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route element={<ProtectedRoute />}>
              <Route element={<MainLayout />}>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/dashboard/failed-requests" element={<FailedRequestsPage />} />
                <Route path="/simulator" element={<SimulatorPage />} />

                <Route path="/users" element={<UserListPage />} />
                <Route path="/users/:id" element={<UserDetailPage />} />

                <Route path="/professionals" element={<ProfessionalListPage />} />
                <Route path="/professionals/:id" element={<ProfessionalDetailPage />} />

                <Route path="/locations" element={<LocationListPage />} />
                <Route path="/categories" element={<CategoryListPage />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
