import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

// Context Providers
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';

// Components & Layout
import ProtectedRoute from './components/ProtectedRoute';
import Sidebar, { SIDEBAR_WIDTH } from './components/Sidebar';
import TopBar from './components/TopBar';
import Breadcrumbs from './components/Breadcrumbs';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import EmployeeProfile from './pages/EmployeeProfile';
import EmployeeForm from './pages/EmployeeForm';
import Users from './pages/Users';
import Departments from './pages/Departments';
import Designations from './pages/Designations';
import ActivityLogs from './pages/ActivityLogs';
import { NotFound, Unauthorized, ServerError } from './pages/Errors';

const MainLayout: React.FC = () => {
  const [sidebarExpanded, setSidebarExpanded] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const desktopSidebarWidth = sidebarExpanded ? SIDEBAR_WIDTH.expanded : SIDEBAR_WIDTH.collapsed;

  return (
    <div className="min-h-screen bg-brand-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors duration-200">
      <TopBar onOpenSidebar={() => setMobileSidebarOpen(true)} />
      <div>
        <Sidebar
          expanded={sidebarExpanded}
          onExpandedChange={setSidebarExpanded}
          mobileOpen={mobileSidebarOpen}
          onMobileClose={() => setMobileSidebarOpen(false)}
        />
        <main
          style={{
            '--sidebar-offset': `${desktopSidebarWidth}px`,
          } as React.CSSProperties}
          className="min-h-screen w-full min-w-0 px-4 pb-6 pt-20 transition-[margin-left,width] duration-300 ease-in-out sm:px-5 md:ml-[var(--sidebar-offset)] md:w-[calc(100vw-var(--sidebar-offset))] lg:px-6 2xl:px-8"
        >
          <Breadcrumbs />
          <div className="w-full max-w-none">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

// Root redirect helper
const RootRedirect: React.FC = () => {
  const { token } = useAuth();
  return token ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />;
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#1e293b',
                color: '#fff',
                borderRadius: '8px',
              },
            }}
          />
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/unauthorized" element={<Unauthorized />} />
            <Route path="/server-error" element={<ServerError />} />

            {/* Protected Routes Layout */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<RootRedirect />} />
              <Route path="dashboard" element={<Dashboard />} />
              
              {/* Employee Routes */}
              <Route path="employees" element={<Employees />} />
              <Route
                path="employees/new"
                element={
                  <ProtectedRoute allowedRoles={['ADMINISTRATOR', 'HR_MANAGER']}>
                    <EmployeeForm />
                  </ProtectedRoute>
                }
              />
              <Route path="employees/:id" element={<EmployeeProfile />} />
              <Route
                path="employees/:id/edit"
                element={
                  <ProtectedRoute allowedRoles={['ADMINISTRATOR', 'HR_MANAGER']}>
                    <EmployeeForm />
                  </ProtectedRoute>
                }
              />

              {/* User management */}
              <Route
                path="users"
                element={
                  <ProtectedRoute allowedRoles={['ADMINISTRATOR']}>
                    <Users />
                  </ProtectedRoute>
                }
              />

              {/* Departments */}
              <Route path="departments" element={<Departments />} />

              {/* Designations */}
              <Route path="designations" element={<Designations />} />

              {/* Audit Logs */}
              <Route
                path="activity-logs"
                element={
                  <ProtectedRoute allowedRoles={['ADMINISTRATOR', 'HR_MANAGER']}>
                    <ActivityLogs />
                  </ProtectedRoute>
                }
              />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
