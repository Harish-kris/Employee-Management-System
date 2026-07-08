import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Role } from '../types';
import {
  HiOutlineClipboardList,
  HiOutlineCollection,
  HiOutlineDatabase,
  HiOutlineFolder,
  HiOutlineHome,
  HiOutlineUserGroup,
  HiOutlineUsers,
} from 'react-icons/hi';

interface SidebarProps {
  expanded: boolean;
  onExpandedChange: (val: boolean) => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

export const SIDEBAR_WIDTH = {
  collapsed: 76,
  expanded: 272,
};

const Sidebar: React.FC<SidebarProps> = ({ expanded, onExpandedChange, mobileOpen, onMobileClose }) => {
  const { hasRole } = useAuth();

  const navigation = [
    {
      name: 'Dashboard',
      href: '/dashboard',
      icon: HiOutlineHome,
      roles: ['ADMINISTRATOR', 'HR_MANAGER', 'DEPARTMENT_MANAGER', 'EMPLOYEE'] as Role[],
    },
    {
      name: 'Employees',
      href: '/employees',
      icon: HiOutlineUserGroup,
      roles: ['ADMINISTRATOR', 'HR_MANAGER', 'DEPARTMENT_MANAGER'] as Role[],
    },
    {
      name: 'User Accounts',
      href: '/users',
      icon: HiOutlineUsers,
      roles: ['ADMINISTRATOR'] as Role[],
    },
    {
      name: 'Departments',
      href: '/departments',
      icon: HiOutlineFolder,
      roles: ['ADMINISTRATOR', 'HR_MANAGER', 'DEPARTMENT_MANAGER'] as Role[],
    },
    {
      name: 'Designations',
      href: '/designations',
      icon: HiOutlineCollection,
      roles: ['ADMINISTRATOR', 'HR_MANAGER', 'DEPARTMENT_MANAGER'] as Role[],
    },
    {
      name: 'Activity Logs',
      href: '/activity-logs',
      icon: HiOutlineClipboardList,
      roles: ['ADMINISTRATOR', 'HR_MANAGER'] as Role[],
    },
  ];

  const filteredNavigation = navigation.filter(item => hasRole(item.roles));
  const renderNavigation = (isExpanded: boolean, onNavigate?: () => void) => (
    <nav className="flex-1 space-y-1 px-3">
      {filteredNavigation.map((item) => (
        <NavLink
          key={item.name}
          to={item.href}
          onClick={onNavigate}
          aria-label={item.name}
          className={({ isActive }) =>
            `group/nav relative flex h-11 items-center rounded-lg text-sm font-semibold transition-all duration-200 ${
              isExpanded ? 'justify-start px-3' : 'justify-center px-0'
            } ${
              isActive
                ? 'bg-brand-50 text-brand-700 dark:bg-slate-800 dark:text-white'
                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/50 dark:hover:text-white'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <item.icon
                className={`h-6 w-6 shrink-0 transition-colors duration-200 ${
                  isActive
                    ? 'text-brand-600 dark:text-brand-400'
                    : 'text-slate-400 group-hover/nav:text-slate-500 dark:group-hover/nav:text-slate-300'
                } ${isExpanded ? 'mr-3' : ''}`}
              />
              <span
                className={`min-w-0 truncate whitespace-nowrap transition-all duration-200 ${
                  isExpanded ? 'max-w-44 opacity-100' : 'max-w-0 overflow-hidden opacity-0'
                }`}
              >
                {item.name}
              </span>
              {!isExpanded && (
                <span className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 hidden -translate-y-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white shadow-lg group-hover/nav:block dark:bg-slate-700">
                  {item.name}
                </span>
              )}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );

  const logo = (isExpanded: boolean) => (
    <div className={`flex h-16 items-center border-b border-slate-200 px-3 dark:border-slate-800 ${isExpanded ? 'justify-start' : 'justify-center'}`}>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-700 text-white shadow-sm dark:bg-brand-600">
        <HiOutlineDatabase className="h-6 w-6" />
      </div>
      <div
        className={`ml-3 min-w-0 transition-all duration-200 ${
          isExpanded ? 'max-w-48 opacity-100' : 'max-w-0 overflow-hidden opacity-0'
        }`}
      >
        <p className="truncate text-sm font-extrabold tracking-wide text-brand-800 dark:text-white">NEXUS</p>
        <p className="truncate text-xs font-semibold text-slate-500 dark:text-slate-400">Workforce Suite</p>
      </div>
    </div>
  );

  return (
    <>
      <aside
        onMouseEnter={() => onExpandedChange(true)}
        onMouseLeave={() => onExpandedChange(false)}
        style={{ width: expanded ? SIDEBAR_WIDTH.expanded : SIDEBAR_WIDTH.collapsed }}
        className="fixed bottom-0 left-0 top-16 z-30 hidden flex-col border-r border-slate-200 bg-white shadow-sm transition-[width] duration-300 ease-in-out dark:border-slate-800 dark:bg-slate-900 md:flex"
      >
        {logo(expanded)}
        <div className="flex flex-1 flex-col overflow-visible pb-4 pt-5">
          {renderNavigation(expanded)}
        </div>
      </aside>

      <div
        className={`fixed inset-0 z-50 bg-slate-950/40 transition-opacity duration-300 md:hidden ${
          mobileOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onMobileClose}
      />
      <aside
        className={`fixed bottom-0 left-0 top-0 z-50 flex w-[272px] flex-col border-r border-slate-200 bg-white shadow-2xl transition-transform duration-300 ease-in-out dark:border-slate-800 dark:bg-slate-900 md:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {logo(true)}
        <div className="flex flex-1 flex-col overflow-y-auto pb-4 pt-5">
          {renderNavigation(true, onMobileClose)}
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
