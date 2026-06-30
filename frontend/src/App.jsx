import { Routes, Route, Navigate } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './context/AuthContext';
import { TripProvider } from './context/TripContext';
import ProtectedRoute from './components/shared/ProtectedRoute';
import LoadingScreen from './components/shared/LoadingScreen';

// Public pages
const LandingPage = lazy(() => import('./pages/public/LandingPage'));
const FeaturesPage = lazy(() => import('./pages/public/FeaturesPage'));
const PricingPage = lazy(() => import('./pages/public/PricingPage'));
const ExplorePage = lazy(() => import('./pages/public/ExplorePage'));

// Auth pages
const LoginPage = lazy(() => import('./pages/auth/LoginPage'));
const SignupPage = lazy(() => import('./pages/auth/SignupPage'));

// Dashboard pages
const DashboardLayout = lazy(() => import('./components/layout/DashboardLayout'));
const DashboardHome = lazy(() => import('./pages/dashboard/DashboardHome'));
const CreateTripPage = lazy(() => import('./pages/dashboard/CreateTripPage'));
const TripDetailPage = lazy(() => import('./pages/dashboard/TripDetailPage'));
const AIPlannerPage = lazy(() => import('./pages/dashboard/AIPlannerPage'));
const ChatAssistantPage = lazy(() => import('./pages/dashboard/ChatAssistantPage'));
const BudgetAnalyticsPage = lazy(() => import('./pages/dashboard/BudgetAnalyticsPage'));
const GroupTripsPage = lazy(() => import('./pages/dashboard/GroupTripsPage'));
const MapViewPage = lazy(() => import('./pages/dashboard/MapViewPage'));
const ProfilePage = lazy(() => import('./pages/dashboard/ProfilePage'));

export default function App() {
  return (
    <AuthProvider>
      <TripProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: 'rgba(15,15,30,0.95)',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.08)',
              backdropFilter: 'blur(20px)',
              borderRadius: '12px',
              fontSize: '14px',
            },
            success: { iconTheme: { primary: '#6366f1', secondary: '#fff' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
        <Suspense fallback={<LoadingScreen />}>
          <Routes>
            {/* Public */}
            <Route path="/" element={<LandingPage />} />
            <Route path="/features" element={<FeaturesPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/explore" element={<ExplorePage />} />

            {/* Auth */}
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />

            {/* Dashboard */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<DashboardHome />} />
              <Route path="create-trip" element={<CreateTripPage />} />
              <Route path="trips/:id" element={<TripDetailPage />} />
              <Route path="ai-planner" element={<AIPlannerPage />} />
              <Route path="chat" element={<ChatAssistantPage />} />
              <Route path="budget" element={<BudgetAnalyticsPage />} />
              <Route path="groups" element={<GroupTripsPage />} />
              <Route path="map" element={<MapViewPage />} />
              <Route path="profile" element={<ProfilePage />} />
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </TripProvider>
    </AuthProvider>
  );
}
