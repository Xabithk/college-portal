import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import { useAuth } from '../hooks/useAuth';
import { Skeleton } from '../components/ui/Skeleton';

// Admin pages
const AdminDashboard = lazy(() => import('../pages/admin/Dashboard'));
const AdminStudents = lazy(() => import('../pages/admin/Students'));
const AddStudent = lazy(() => import('../pages/admin/AddStudent'));
const AdminFaculty = lazy(() => import('../pages/admin/Faculty'));
const AdminAttendance = lazy(() => import('../pages/admin/Attendance'));
const AdminResults = lazy(() => import('../pages/admin/Results'));
const AdminFees = lazy(() => import('../pages/admin/Fees'));
const AdminLibrary = lazy(() => import('../pages/admin/Library'));
const AdminNotices = lazy(() => import('../pages/admin/Notices'));
const AdminAssignments = lazy(() => import('../pages/admin/Assignments'));
const AdminGallery = lazy(() => import('../pages/admin/Gallery'));
const AdminEvents = lazy(() => import('../pages/admin/Events'));
const AdminSettings = lazy(() => import('../pages/admin/Settings'));
const AdminStudentDashboard = lazy(() => import('../pages/admin/StudentDashboard'));
const AdminWallet = lazy(() => import('../pages/admin/Wallet'));

// Student pages
const StudentDashboard = lazy(() => import('../pages/student/Dashboard'));
const StudentProfile = lazy(() => import('../pages/student/Profile'));
const StudentAttendance = lazy(() => import('../pages/student/Attendance'));
const StudentResults = lazy(() => import('../pages/student/Results'));
const StudentFees = lazy(() => import('../pages/student/Fees'));
const StudentLibrary = lazy(() => import('../pages/student/Library'));
const StudentAssignments = lazy(() => import('../pages/student/Assignments'));
const StudentNotices = lazy(() => import('../pages/student/Notices'));
const StudentEvents = lazy(() => import('../pages/student/Events'));
const StudentGallery = lazy(() => import('../pages/student/Gallery'));
const StudentWallet = lazy(() => import('../pages/student/Wallet'));

// Auth
const LoginPage = lazy(() => import('../pages/auth/LoginPage'));

// Layout
const AdminLayout = lazy(() => import('../components/layout/AdminLayout'));
const StudentLayout = lazy(() => import('../components/layout/StudentLayout'));

const PageLoader = () => (
  <div className="min-h-screen bg-slate-50 dark:bg-[#0a1628] flex items-center justify-center p-8">
    <div className="w-full max-w-3xl space-y-6">
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-64 w-full" />
      <div className="grid grid-cols-3 gap-4">
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
      </div>
    </div>
  </div>
);

export default function AppRouter() {
  const { user, loading } = useAuth();

  if (loading) {
    return <PageLoader />;
  }

  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public */}
        <Route
          path="/login"
          element={user ? (user.is_staff ? <Navigate to="/admin" replace /> : <Navigate to="/" replace />) : <LoginPage />}
        />

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="student-dashboard" element={<AdminStudentDashboard />} />
          <Route path="students" element={<AdminStudents />} />
          <Route path="students/add" element={<AddStudent />} />
          <Route path="students/:id/edit" element={<AddStudent />} />
          <Route path="faculty" element={<AdminFaculty />} />
          <Route path="attendance" element={<AdminAttendance />} />
          <Route path="results" element={<AdminResults />} />
          <Route path="fees" element={<AdminFees />} />
          <Route path="library" element={<AdminLibrary />} />
          <Route path="notices" element={<AdminNotices />} />
          <Route path="assignments" element={<AdminAssignments />} />
          <Route path="gallery" element={<AdminGallery />} />
<Route path="events" element={<AdminEvents />} />
          <Route path="wallet" element={<AdminWallet />} />
          <Route path="settings" element={<AdminSettings />} />
        </Route>

        {/* Student Routes */}
        <Route
          path="/"
          element={
            <ProtectedRoute allowedRole="student">
              <StudentLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<StudentDashboard />} />
          <Route path="profile" element={<StudentProfile />} />
          <Route path="attendance" element={<StudentAttendance />} />
          <Route path="results" element={<StudentResults />} />
<Route path="fees" element={<StudentFees />} />
          <Route path="wallet" element={<StudentWallet />} />
          <Route path="library" element={<StudentLibrary />} />
          <Route path="assignments" element={<StudentAssignments />} />
          <Route path="notices" element={<StudentNotices />} />
          <Route path="events" element={<StudentEvents />} />
          <Route path="gallery" element={<StudentGallery />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to={user ? (user.is_staff ? '/admin' : '/') : '/login'} replace />} />
      </Routes>
    </Suspense>
  );
}

