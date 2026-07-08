import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { HiChevronRight, HiHome } from 'react-icons/hi';

const Breadcrumbs: React.FC = () => {
  const location = useLocation();
  const pathnames = location.pathname.split('/').filter((x) => x);

  const routeNameMap: Record<string, string> = {
    dashboard: 'Dashboard',
    employees: 'Employees',
    new: 'New Employee',
    edit: 'Edit Employee',
    users: 'User Management',
    departments: 'Departments',
    designations: 'Designations',
    'activity-logs': 'Activity Logs',
    unauthorized: 'Access Denied',
  };

  const getBreadcrumbName = (path: string) => {
    if (routeNameMap[path]) {
      return routeNameMap[path];
    }
    // Check if it's an employee ID (starts with EMP)
    if (path.startsWith('EMP')) {
      return `Profile (${path})`;
    }
    // ID check
    if (path.length > 20) {
      return 'Details';
    }
    return path.charAt(0).toUpperCase() + path.slice(1);
  };

  if (location.pathname === '/' || location.pathname === '/login' || location.pathname === '/unauthorized') {
    return null;
  }

  return (
    <nav className="flex mb-4" aria-label="Breadcrumb">
      <ol className="inline-flex items-center space-x-1 md:space-x-2">
        <li className="inline-flex items-center">
          <Link
            to="/dashboard"
            className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-white"
          >
            <HiHome className="mr-2 h-4 w-4" />
            Home
          </Link>
        </li>
        {pathnames.map((value, index) => {
          const last = index === pathnames.length - 1;
          const to = `/${pathnames.slice(0, index + 1).join('/')}`;

          return (
            <li key={to}>
              <div className="flex items-center">
                <HiChevronRight className="h-5 w-5 text-slate-400" />
                {last ? (
                  <span className="ml-1 text-sm font-medium text-slate-700 dark:text-slate-200 md:ml-2">
                    {getBreadcrumbName(value)}
                  </span>
                ) : (
                  <Link
                    to={to}
                    className="ml-1 text-sm font-medium text-slate-500 hover:text-brand-600 dark:text-slate-400 dark:hover:text-white md:ml-2"
                  >
                    {getBreadcrumbName(value)}
                  </Link>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
