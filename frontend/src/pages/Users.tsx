import React, { useEffect, useState } from 'react';
import { User, Role, UserStatus, Employee } from '../types';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ConfirmDialog, Modal } from '../components/Dialog';
import { TableSkeleton } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import {
  HiOutlineUserAdd,
  HiOutlineSearch,
  HiOutlineRefresh,
  HiOutlineLockClosed,
  HiOutlineLockOpen,
  HiOutlineCheckCircle,
  HiOutlineBan,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineShieldCheck,
  HiOutlineUsers,
} from 'react-icons/hi';

const Users: React.FC = () => {
  const { user: currentUser } = useAuth();

  const [users, setUsers] = useState<User[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const [activeUser, setActiveUser] = useState<User | null>(null);

  const { register: registerCreate, handleSubmit: handleCreateSubmit, reset: resetCreate, formState: { errors: createErrors } } = useForm({
    defaultValues: {
      username: '',
      email: '',
      password: '',
      role: 'EMPLOYEE' as Role,
      status: 'ACTIVE' as UserStatus,
      employeeId: '',
    }
  });

  const { register: registerEdit, handleSubmit: handleEditSubmit, reset: resetEdit, setValue: setEditValue, formState: { errors: editErrors } } = useForm({
    defaultValues: {
      username: '',
      email: '',
      password: '',
      role: 'EMPLOYEE' as Role,
      status: 'ACTIVE' as UserStatus,
    }
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [userRes, empRes] = await Promise.all([
        api.get<User[]>('/api/users'),
        api.get<Employee[]>('/api/employees'),
      ]);
      setUsers(userRes.data);
      setEmployees(empRes.data);
    } catch (e: any) {
      console.error(e);
      toast.error('Failed to load user accounts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreateUser = async (data: any) => {
    setActionLoading(true);
    try {
      await api.post('/api/users', data);
      toast.success('User account created successfully');
      setCreateModalOpen(false);
      resetCreate();
      fetchData();
    } catch (e: any) {
      console.error(e);
      toast.error(e.response?.data?.message || 'Failed to create user');
    } finally {
      setActionLoading(false);
    }
  };

  const openEditModal = (u: User) => {
    setActiveUser(u);
    setEditValue('username', u.username);
    setEditValue('email', u.email);
    setEditValue('role', u.role);
    setEditValue('status', u.status);
    setEditValue('password', ''); // Clear password field
    setEditModalOpen(true);
  };

  const handleEditUser = async (data: any) => {
    if (!activeUser) return;
    setActionLoading(true);
    try {
      await api.put(`/api/users/${activeUser.id}`, data);
      toast.success('User account updated successfully');
      setEditModalOpen(false);
      resetEdit();
      fetchData();
    } catch (e: any) {
      console.error(e);
      toast.error(e.response?.data?.message || 'Failed to update user');
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: UserStatus) => {
    const newStatus: UserStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    try {
      await api.put(`/api/users/${id}/status`, { status: newStatus });
      toast.success(`Account status updated to ${newStatus}`);
      setUsers(prev => prev.map(u => u.id === id ? { ...u, status: newStatus } : u));
    } catch (e) {
      toast.error('Failed to toggle account status');
    }
  };

  const handleToggleLock = async (id: string, currentStatus: UserStatus) => {
    const newStatus: UserStatus = currentStatus === 'LOCKED' ? 'ACTIVE' : 'LOCKED';
    try {
      await api.put(`/api/users/${id}/status`, { status: newStatus });
      toast.success(newStatus === 'LOCKED' ? 'Account locked' : 'Account unlocked');
      setUsers(prev => prev.map(u => u.id === id ? { ...u, status: newStatus } : u));
    } catch (e) {
      toast.error('Failed to update account lock state');
    }
  };

  const openDeleteConfirm = (u: User) => {
    if (currentUser && currentUser.id === u.id) {
      toast.error('You cannot delete your own account');
      return;
    }
    setActiveUser(u);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!activeUser) return;
    setActionLoading(true);
    try {
      await api.delete(`/api/users/${activeUser.id}`);
      toast.success('User account deleted');
      setUsers(prev => prev.filter(u => u.id !== activeUser.id));
      setDeleteConfirmOpen(false);
    } catch (e) {
      toast.error('Failed to delete user account');
    } finally {
      setActionLoading(false);
    }
  };

  // Filter unmapped employees for creation dropdown
  const unmappedEmployees = employees.filter(e => !e.userId);

  // Filter in memory
  const filteredUsers = users.filter(u => {
    const matchesSearch = search === '' ||
      u.username.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase()) ||
      (u.employeeName && u.employeeName.toLowerCase().includes(search.toLowerCase()));

    const matchesRole = selectedRole === '' || u.role === selectedRole;
    const matchesStatus = selectedStatus === '' || u.status === selectedStatus;

    return matchesSearch && matchesRole && matchesStatus;
  });

  return (
    <div className="space-y-6 pb-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white font-sans">User Access Accounts</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Provision and audit credential access accounts for employees.
          </p>
        </div>

        <button
          onClick={() => setCreateModalOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 focus:outline-none"
        >
          <HiOutlineUserAdd className="h-5 w-5" />
          Create User
        </button>
      </div>

      {/* Control Panel */}
      <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative min-w-0 flex-1">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <HiOutlineSearch className="h-5 w-5 text-slate-400" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-3 text-sm text-slate-800 placeholder-slate-400 shadow-sm focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            placeholder="Search username, email, or employee..."
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 lg:justify-end">
          <div>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <option value="">All Roles</option>
              <option value="ADMINISTRATOR">ADMINISTRATOR</option>
              <option value="HR_MANAGER">HR MANAGER</option>
              <option value="DEPARTMENT_MANAGER">DEPT MANAGER</option>
              <option value="EMPLOYEE">EMPLOYEE</option>
            </select>
          </div>

          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
              <option value="LOCKED">LOCKED</option>
            </select>
          </div>

          <button
            onClick={fetchData}
            className="rounded-lg border border-slate-300 bg-white p-2 text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            title="Refresh Users"
          >
            <HiOutlineRefresh className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Main Table */}
      {loading ? (
        <TableSkeleton rows={4} cols={6} />
      ) : filteredUsers.length === 0 ? (
        <EmptyState
          title="No users found"
          description="We couldn't find any registered accounts matching your filters."
          type="search"
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto border-collapse text-left text-sm text-slate-500 dark:text-slate-400">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-4 py-3 xl:px-5">Username</th>
                  <th className="px-4 py-3 xl:px-5">Email</th>
                  <th className="px-4 py-3 xl:px-5">System Role</th>
                  <th className="px-4 py-3 xl:px-5">Status</th>
                  <th className="px-4 py-3 xl:px-5">Employee Link</th>
                  <th className="px-4 py-3 xl:px-5">Last Login</th>
                  <th className="px-4 py-3 xl:px-5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filteredUsers.map((u) => {
                  const statusColors = {
                    ACTIVE: 'bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400',
                    INACTIVE: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400',
                    LOCKED: 'bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400',
                  };
                  return (
                    <tr key={u.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors">
                      <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-900 dark:text-white xl:px-5">
                        @{u.username}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 xl:px-5">{u.email}</td>
                      <td className="whitespace-nowrap px-4 py-3 xl:px-5">
                        <span className="inline-block rounded bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400">
                          {u.role}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 xl:px-5">
                        <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusColors[u.status]}`}>
                          {u.status}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 xl:px-5">
                        {u.employeeId ? (
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            {u.employeeName} ({u.employeeId})
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400">Not Mapped</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-xs font-mono xl:px-5">
                        {u.lastLogin ? new Date(u.lastLogin).toLocaleString() : 'Never'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 xl:px-5">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => openEditModal(u)}
                            className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-300"
                            title="Edit Details"
                          >
                            <HiOutlinePencil className="h-4.5 w-4.5" />
                          </button>

                          <button
                            onClick={() => handleToggleStatus(u.id, u.status)}
                            className={`rounded p-1 ${u.status === 'ACTIVE' ? 'text-slate-500 hover:text-amber-600' : 'text-emerald-600 hover:text-emerald-700'}`}
                            title={u.status === 'ACTIVE' ? 'Deactivate Account' : 'Activate Account'}
                          >
                            {u.status === 'ACTIVE' ? <HiOutlineBan className="h-4.5 w-4.5" /> : <HiOutlineCheckCircle className="h-4.5 w-4.5" />}
                          </button>

                          <button
                            onClick={() => handleToggleLock(u.id, u.status)}
                            className={`rounded p-1 ${u.status === 'LOCKED' ? 'text-emerald-600 hover:text-emerald-700' : 'text-slate-500 hover:text-red-600'}`}
                            title={u.status === 'LOCKED' ? 'Unlock Account' : 'Lock Account'}
                          >
                            {u.status === 'LOCKED' ? <HiOutlineLockOpen className="h-4.5 w-4.5" /> : <HiOutlineLockClosed className="h-4.5 w-4.5" />}
                          </button>

                          <button
                            onClick={() => openDeleteConfirm(u)}
                            disabled={currentUser?.id === u.id}
                            className="rounded p-1 text-red-500 hover:bg-red-50 disabled:opacity-30 dark:hover:bg-red-950/20"
                            title="Delete User"
                          >
                            <HiOutlineTrash className="h-4.5 w-4.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create User Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => {
          setCreateModalOpen(false);
          resetCreate();
        }}
        title="Create New User Account"
      >
        <form onSubmit={handleCreateSubmit(handleCreateUser)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Username *</label>
              <input
                type="text"
                {...registerCreate('username', { required: 'Username is required', minLength: 3 })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              {createErrors.username && <span className="text-xs text-red-500">Min 3 characters</span>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Email Address *</label>
              <input
                type="email"
                {...registerCreate('email', { required: 'Email is required' })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              {createErrors.email && <span className="text-xs text-red-500">Email is required</span>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Password *</label>
              <input
                type="password"
                {...registerCreate('password', { required: 'Password is required', minLength: 6 })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              {createErrors.password && <span className="text-xs text-red-500">Min 6 characters</span>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Link Employee Profile</label>
              <select
                {...registerCreate('employeeId')}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="">Do Not Link</option>
                {unmappedEmployees.map(e => (
                  <option key={e.id} value={e.employeeId}>{e.fullName} ({e.employeeId})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">System Role *</label>
              <select
                {...registerCreate('role', { required: true })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="EMPLOYEE">EMPLOYEE</option>
                <option value="DEPARTMENT_MANAGER">DEPARTMENT MANAGER</option>
                <option value="HR_MANAGER">HR MANAGER</option>
                <option value="ADMINISTRATOR">ADMINISTRATOR</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Initial Status *</label>
              <select
                {...registerCreate('status', { required: true })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={() => {
                setCreateModalOpen(false);
                resetCreate();
              }}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
            >
              {actionLoading ? 'Creating...' : 'Provision User'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit User Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          resetEdit();
        }}
        title="Edit User Settings"
      >
        <form onSubmit={handleEditSubmit(handleEditUser)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Username *</label>
              <input
                type="text"
                {...registerEdit('username', { required: 'Username is required', minLength: 3 })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              {editErrors.username && <span className="text-xs text-red-500">Min 3 characters</span>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Email Address *</label>
              <input
                type="email"
                {...registerEdit('email', { required: 'Email is required' })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Change Password (Optional)</label>
              <input
                type="password"
                {...registerEdit('password')}
                placeholder="Leave blank to keep same"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">System Role *</label>
              <select
                {...registerEdit('role', { required: true })}
                disabled={currentUser?.id === activeUser?.id}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="EMPLOYEE">EMPLOYEE</option>
                <option value="DEPARTMENT_MANAGER">DEPARTMENT MANAGER</option>
                <option value="HR_MANAGER">HR MANAGER</option>
                <option value="ADMINISTRATOR">ADMINISTRATOR</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Account Status *</label>
              <select
                {...registerEdit('status', { required: true })}
                disabled={currentUser?.id === activeUser?.id}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
                <option value="LOCKED">LOCKED</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={() => {
                setEditModalOpen(false);
                resetEdit();
              }}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
            >
              {actionLoading ? 'Saving...' : 'Save Settings'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete User Account Confirmation */}
      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete User Credentials"
        message="Are you sure you want to delete this user access account? The linked employee profile (if mapped) will remain intact, but they will no longer be able to log in to the system."
        confirmLabel="Delete"
        type="danger"
        isLoading={actionLoading}
      />
    </div>
  );
};

export default Users;
