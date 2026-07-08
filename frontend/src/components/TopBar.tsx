import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Modal, ConfirmDialog } from './Dialog';
import { useForm } from 'react-hook-form';
import api from '../services/api';
import toast from 'react-hot-toast';
import {
  HiOutlineSun,
  HiOutlineMoon,
  HiOutlineUser,
  HiOutlineKey,
  HiOutlineLogout,
  HiMenuAlt2,
} from 'react-icons/hi';

interface TopBarProps {
  onOpenSidebar: () => void;
}

const TopBar: React.FC<TopBarProps> = ({ onOpenSidebar }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      currentPassword: '',
      newPassword: '',
    },
  });

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleLogout = () => {
    setLogoutConfirmOpen(false);
    logout();
    toast.success('Logged out successfully');
    navigate('/login');
  };

  const onChangePasswordSubmit = async (data: any) => {
    setLoading(true);
    try {
      await api.post('/api/users/change-password', data);
      toast.success('Password changed successfully');
      setChangePasswordOpen(false);
      reset();
    } catch (e: any) {
      const errMsg = e.response?.data?.message || 'Failed to change password';
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <header className="fixed left-0 right-0 top-0 z-40 flex h-16 items-center justify-between border-b border-slate-200 bg-brand-800 px-4 text-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenSidebar}
            className="rounded-lg p-1.5 hover:bg-brand-700 focus:outline-none dark:hover:bg-slate-800 md:hidden"
            aria-label="Open navigation"
          >
            <HiMenuAlt2 className="h-6 w-6" />
          </button>
          <Link to="/dashboard" className="flex items-center gap-2">
            <span className="bg-gradient-to-r from-blue-400 to-teal-400 bg-clip-text text-xl font-extrabold tracking-wider text-transparent">
              NEXUS WORKFORCE SUITE
            </span>
          </Link>
        </div>

        <div className="flex items-center gap-4">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="rounded-lg p-2 hover:bg-brand-700 focus:outline-none dark:hover:bg-slate-800"
            title="Toggle theme"
          >
            {theme === 'dark' ? (
              <HiOutlineSun className="h-5 w-5 text-amber-300" />
            ) : (
              <HiOutlineMoon className="h-5 w-5 text-slate-100" />
            )}
          </button>

          {/* Profile Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-brand-700 focus:outline-none dark:hover:bg-slate-800"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 font-semibold text-white dark:bg-slate-700">
                {user?.username?.substring(0, 2).toUpperCase()}
              </div>
              <span className="hidden text-sm font-medium md:inline-block">
                {user?.username}
              </span>
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 origin-top-right rounded-lg border border-slate-200 bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none dark:border-slate-800 dark:bg-slate-900">
                <div className="border-b border-slate-100 px-4 py-2 dark:border-slate-800">
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {user?.username}
                  </p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {user?.email}
                  </p>
                  <span className="mt-1 inline-block rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700 dark:bg-blue-950/40 dark:text-blue-400">
                    {user?.role?.replace('_', ' ')}
                  </span>
                </div>

                {user?.employeeId && (
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      navigate(`/employees/${user.employeeId}`);
                    }}
                    className="flex w-full items-center px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <HiOutlineUser className="mr-2 h-4 w-4" />
                    My Profile
                  </button>
                )}

                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    setChangePasswordOpen(true);
                  }}
                  className="flex w-full items-center px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  <HiOutlineKey className="mr-2 h-4 w-4" />
                  Change Password
                </button>

                <button
                  onClick={() => {
                    setDropdownOpen(false);
                    setLogoutConfirmOpen(true);
                  }}
                  className="flex w-full items-center border-t border-slate-100 px-4 py-2 text-left text-sm text-red-600 hover:bg-slate-50 dark:border-slate-800 dark:text-red-400 dark:hover:bg-slate-800"
                >
                  <HiOutlineLogout className="mr-2 h-4 w-4" />
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Logout Confirm Dialog */}
      <ConfirmDialog
        isOpen={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={handleLogout}
        title="Logout Confirmation"
        message="Are you sure you want to end your active session and sign out of the application?"
        confirmLabel="Logout"
        type="warning"
      />

      {/* Change Password Modal */}
      <Modal
        isOpen={changePasswordOpen}
        onClose={() => {
          setChangePasswordOpen(false);
          reset();
        }}
        title="Change Account Password"
      >
        <form onSubmit={handleSubmit(onChangePasswordSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Current Password
            </label>
            <input
              type="password"
              {...register('currentPassword', { required: 'Current password is required' })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            {errors.currentPassword && (
              <span className="text-xs text-red-500 mt-1 block">{errors.currentPassword.message}</span>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1">
              New Password
            </label>
            <input
              type="password"
              {...register('newPassword', {
                required: 'New password is required',
                minLength: { value: 6, message: 'Password must be at least 6 characters' },
              })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
            {errors.newPassword && (
              <span className="text-xs text-red-500 mt-1 block">{errors.newPassword.message}</span>
            )}
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              disabled={loading}
              onClick={() => {
                setChangePasswordOpen(false);
                reset();
              }}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
            >
              {loading ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
};

export default TopBar;
