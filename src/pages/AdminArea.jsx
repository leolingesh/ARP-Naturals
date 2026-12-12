import {AdminSecurity} from '../components/AccountSecurity';
import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from '../components/ProtectedRoute';
import AdminDashboard from './AdminDashboard';
import AdminLogin from './AdminLogin';

export default function AdminArea() {
  return (
      <Routes>
        <Route index element={<ProtectedRoute><AdminSecurity><AdminDashboard /></AdminSecurity></ProtectedRoute>} />
        <Route path="login" element={<AdminLogin />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
  );
}
