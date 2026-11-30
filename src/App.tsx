import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppProvider } from './context/AppContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AppLayout } from './components/AppLayout';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { Assistant } from './pages/Assistant';
import { Schemes } from './pages/Schemes';
import { SchemeDetails } from './pages/SchemeDetails';
import { Eligibility } from './pages/Eligibility';
import { Opportunities } from './pages/Opportunities';
import { Documents } from './pages/Documents';
import { History } from './pages/History';
import { SavedItems } from './pages/SavedItems';
import { Profile } from './pages/Profile';
import { Settings } from './pages/Settings';

export function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            {/* Public Routes */}
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Workspace Routes (Authenticated or Limited Demo Mode) */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute allowDemo>
                  <AppLayout>
                    <Dashboard />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/assistant"
              element={
                <ProtectedRoute allowDemo>
                  <AppLayout>
                    <Assistant />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/schemes"
              element={
                <ProtectedRoute allowDemo>
                  <AppLayout>
                    <Schemes />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/schemes/:id"
              element={
                <ProtectedRoute allowDemo>
                  <AppLayout>
                    <SchemeDetails />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/eligibility"
              element={
                <ProtectedRoute allowDemo>
                  <AppLayout>
                    <Eligibility />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/opportunities"
              element={
                <ProtectedRoute allowDemo>
                  <AppLayout>
                    <Opportunities />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/documents"
              element={
                <ProtectedRoute allowDemo>
                  <AppLayout>
                    <Documents />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/settings"
              element={
                <ProtectedRoute allowDemo>
                  <AppLayout>
                    <Settings />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            {/* Strictly Authenticated Personal History & Profile Routes */}
            <Route
              path="/history"
              element={
                <ProtectedRoute allowDemo={false}>
                  <AppLayout>
                    <History />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/saved"
              element={
                <ProtectedRoute allowDemo={false}>
                  <AppLayout>
                    <SavedItems />
                  </AppLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute allowDemo={false}>
                  <AppLayout>
                    <Profile />
                  </AppLayout>
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </AuthProvider>
  );
}

export default App;
