import React from 'react'
import { Navigate, Outlet } from 'react-router-dom';
import AppLayout from '../../components/layout/AppLayout';
import { useAuth } from '../../context/useAuth';

const ProtectedRoute = () => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) return <div className='app-bg h-dvh' role='status' aria-label='Loading' />;
  if (!isAuthenticated) return <Navigate to='/' replace />;

  return (
    <AppLayout>
      <Outlet />
    </AppLayout>
  );
}

export default ProtectedRoute
