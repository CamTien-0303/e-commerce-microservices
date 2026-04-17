import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './dashboard.css';

import { AuthProvider } from './contexts/AuthContext';
import { CartProvider } from './contexts/CartContext';
import { ProtectedRoute } from './routes/ProtectedRoute';
import { ClientLayout } from './layouts/ClientLayout';
import { AdminLayout } from './layouts/AdminLayout';

import { LoginPage } from './pages/Login';
import { RegisterPage } from './pages/Register';
import { ShopPage } from './pages/client/Shop';
import { CartPage } from './pages/client/Cart';
import { PaymentPage } from './pages/client/Payment';
import { VNPayReturnPage } from './pages/client/VNPayReturn';
import { OrdersPage } from './pages/client/Orders';
import { AdminDashboardPage } from './pages/admin/AdminDashboard';
import { AdminUsersPage } from './pages/admin/AdminUsers';
import { AdminProductsPage } from './pages/admin/AdminProducts';
import { AdminOrdersPage } from './pages/admin/AdminOrders';

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route element={<ClientLayout />}>
              <Route index element={<Navigate to="/shop" replace />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/payment" element={<PaymentPage />} />
              <Route path="/vnpay-return" element={<VNPayReturnPage />} />
              <Route path="/orders" element={<OrdersPage />} />
            </Route>

            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminDashboardPage />} />
              <Route path="users" element={<AdminUsersPage />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
            </Route>

            <Route path="*" element={<Navigate to="/shop" replace />} />
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
