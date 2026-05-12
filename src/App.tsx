import React from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { MenuProvider } from './context/MenuContext';
import { CartProvider } from './context/CartContext';
import { OrderProvider } from './context/OrderContext';

// Import Pages (To be created)
import Login from './pages/Login';
import StudentDashboard from './pages/StudentDashboard';
import FacultyDashboard from './pages/FacultyDashboard';
import AdminDashboard from './pages/AdminDashboard';
import Checkout from './pages/Checkout';
import OrderQueue from './pages/OrderQueue';
import Profile from './pages/Profile';
import Cart from './pages/Cart';
import BottomNav from './components/ui/BottomNav';
import MobileNativeHandler from './components/MobileNativeHandler';

const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles: string[] }) => {
  const { user } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (!allowedRoles.includes(user.role as string)) {
    return <Navigate to="/" replace />; // Redirect to default based on role later
  }

  return <>{children}</>;
};

const Layout = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  
  // Dynamic theme based on role
  let themeClass = 'bg-[#fcfcfc] text-slate-900';
  if (user?.role === 'faculty') themeClass = 'bg-[#f8f6fb] text-slate-900';
  if (user?.role === 'admin') themeClass = 'bg-midnight-950 text-slate-100';

  return (
    <div className={`min-h-screen w-full font-sans transition-colors duration-300 ${themeClass} pb-24`}>
      {children}
      {user && <BottomNav />}
    </div>
  );
};

const AppRoutes = () => {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={user ? <Navigate to={`/${user.role}`} /> : <Login />} />
      <Route 
        path="/student" 
        element={
          <ProtectedRoute allowedRoles={['student']}>
            <Layout><StudentDashboard /></Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/faculty" 
        element={
          <ProtectedRoute allowedRoles={['faculty']}>
             <Layout><FacultyDashboard /></Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/admin" 
        element={
          <ProtectedRoute allowedRoles={['admin']}>
             <Layout><AdminDashboard /></Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/checkout" 
        element={
          <ProtectedRoute allowedRoles={['student', 'faculty']}>
             <Checkout />
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/queue" 
        element={
          <ProtectedRoute allowedRoles={['student', 'faculty']}>
             <Layout><OrderQueue /></Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/profile" 
        element={
          <ProtectedRoute allowedRoles={['student', 'faculty']}>
             <Layout><Profile /></Layout>
          </ProtectedRoute>
        } 
      />
      <Route 
        path="/cart" 
        element={
          <ProtectedRoute allowedRoles={['student', 'faculty']}>
             <Layout><Cart /></Layout>
          </ProtectedRoute>
        } 
      />
      <Route path="*" element={<Navigate to={user ? `/${user.role}` : '/login'} replace />} />
    </Routes>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <MobileNativeHandler />
        <MenuProvider>
          <CartProvider>
            <OrderProvider>
              <AppRoutes />
            </OrderProvider>
          </CartProvider>
        </MenuProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
