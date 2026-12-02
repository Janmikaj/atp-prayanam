import { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AuthContext, { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import MobileBottomNav from './components/MobileBottomNav';
import PWAInstallBanner from './components/PWAInstallBanner';
import MountainJourneyScene from './components/MountainJourneyScene';
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import CreateRide from './pages/CreateRide';
import MyBookings from './pages/MyBookings';
import AdminDashboard from './pages/AdminDashboard';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useContext(AuthContext);

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <ToastProvider>
          {/* Full-Viewport Scroll-Driven Mountain Highway */}
          <MountainJourneyScene />

          {/* Floating Glass UI Layer */}
          <div className="app-container" style={{ position: 'relative', zIndex: 10 }}>
            <PWAInstallBanner />
            <Navbar />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                
                {/* Driver & Admin can post rides */}
                <Route
                  path="/create-ride"
                  element={
                    <ProtectedRoute allowedRoles={['car_owner', 'admin']}>
                      <CreateRide />
                    </ProtectedRoute>
                  }
                />

                {/* Passenger, Driver & Admin can book and view their bookings */}
                <Route
                  path="/my-bookings"
                  element={
                    <ProtectedRoute allowedRoles={['passenger', 'car_owner', 'admin']}>
                      <MyBookings />
                    </ProtectedRoute>
                  }
                />

                {/* Admin Only */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </main>
            <Footer />
            <MobileBottomNav />
          </div>
        </ToastProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;