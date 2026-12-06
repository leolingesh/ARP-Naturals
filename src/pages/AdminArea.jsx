import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import ProtectedRoute from '../components/ProtectedRoute';
import AdminDashboard from './AdminDashboard';
import AdminLogin from './AdminLogin';

export default function AdminArea() {
  return (
    <AuthProvider>
      <Routes>
        <Route index element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
        <Route path="login" element={<AdminLogin />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </AuthProvider>
  );
}
