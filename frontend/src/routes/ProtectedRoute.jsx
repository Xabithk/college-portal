import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Skeleton } from '../components/ui/Skeleton';

export default function ProtectedRoute({ children, allowedRole = 'student' }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0a1628] flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-4">
          <Skeleton className="h-12 w-48 mx-auto" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRole === 'admin' && !user.is_staff) {
    return <Navigate to="/" replace />;
  }

  if (allowedRole === 'student' && user.is_staff) {
    return <Navigate to="/admin" replace />;
  }

  return children;
}

