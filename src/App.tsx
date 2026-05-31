import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { initializeAuth } from './store';
import { useAuthStore } from './store';

// Layout
import { Layout } from './components/Layout';

// Auth Pages
import { LoginPage } from './pages/auth/LoginPage';
import { RegisterPage } from './pages/auth/RegisterPage';

// Customer Pages
import { HomePage } from './pages/HomePage';
import { ProductsPage } from './pages/ProductsPage';
import { CartPage } from './pages/CartPage';
import { CheckoutPage } from './pages/CheckoutPage';
import { OrdersPage } from './pages/OrdersPage';

// Vendor Pages
import { VendorDashboard } from './pages/vendor/VendorDashboard';
import { VendorOnboardingPage } from './pages/vendor/VendorOnboardingPage';
import { VendorProductsPage } from './pages/vendor/VendorProductsPage';
import { VendorProductFormPage } from './pages/vendor/VendorProductFormPage';

// Admin Pages
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { AdminVendorsPage } from './pages/admin/AdminVendorsPage';

function ProtectedRoute({
  children,
  allowedRoles,
}: {
  children: React.ReactNode;
  allowedRoles?: ('customer' | 'vendor' | 'admin')[];
}) {
  const { user, profile, initialized } = useAuthStore();

  if (!initialized) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && profile && !allowedRoles.includes(profile.role)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}

function App() {
  useEffect(() => {
    initializeAuth();
  }, []);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={
            <Layout>
              <LoginPage />
            </Layout>
          }
        />
        <Route
          path="/register"
          element={
            <Layout>
              <RegisterPage />
            </Layout>
          }
        />

        {/* Customer Routes */}
        <Route
          path="/"
          element={
            <Layout>
              <HomePage />
            </Layout>
          }
        />
        <Route
          path="/products"
          element={
            <Layout>
              <ProductsPage />
            </Layout>
          }
        />
        <Route
          path="/cart"
          element={
            <Layout>
              <ProtectedRoute>
                <CartPage />
              </ProtectedRoute>
            </Layout>
          }
        />
        <Route
          path="/checkout"
          element={
            <Layout>
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>
            </Layout>
          }
        />
        <Route
          path="/orders"
          element={
            <Layout>
              <ProtectedRoute>
                <OrdersPage />
              </ProtectedRoute>
            </Layout>
          }
        />

        {/* Vendor Routes */}
        <Route
          path="/vendor/onboarding"
          element={
            <Layout>
              <ProtectedRoute allowedRoles={['customer', 'vendor']}>
                <VendorOnboardingPage />
              </ProtectedRoute>
            </Layout>
          }
        />
        <Route
          path="/vendor/dashboard"
          element={
            <Layout>
              <ProtectedRoute allowedRoles={['vendor']}>
                <VendorDashboard />
              </ProtectedRoute>
            </Layout>
          }
        />
        <Route
          path="/vendor/products"
          element={
            <Layout>
              <ProtectedRoute allowedRoles={['vendor']}>
                <VendorProductsPage />
              </ProtectedRoute>
            </Layout>
          }
        />
        <Route
          path="/vendor/products/new"
          element={
            <Layout>
              <ProtectedRoute allowedRoles={['vendor']}>
                <VendorProductFormPage />
              </ProtectedRoute>
            </Layout>
          }
        />
        <Route
          path="/vendor/products/:productId"
          element={
            <Layout>
              <ProtectedRoute allowedRoles={['vendor']}>
                <VendorProductFormPage />
              </ProtectedRoute>
            </Layout>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <Layout>
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            </Layout>
          }
        />
        <Route
          path="/admin/vendors"
          element={
            <Layout>
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminVendorsPage />
              </ProtectedRoute>
            </Layout>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
