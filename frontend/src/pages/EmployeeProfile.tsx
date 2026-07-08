import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Employee, User } from '../types';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ConfirmDialog, Modal } from '../components/Dialog';
import { ProfileSkeleton } from '../components/Skeleton';
import { formatCurrency } from '../utils/format';
import toast from 'react-hot-toast';
import {
  HiOutlineUser,
  HiOutlineBriefcase,
  HiOutlineCurrencyDollar,
  HiOutlineLocationMarker,
  HiOutlineMail,
  HiOutlinePhone,
  HiOutlineCalendar,
  HiOutlineLink,
  HiChevronLeft,
} from 'react-icons/hi';

const EmployeeProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { hasRole } = useAuth();

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [unmappedUsers, setUnmappedUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'overview' | 'job' | 'salary' | 'address'>('overview');

  // Mapping states
  const [mapModalOpen, setMapModalOpen] = useState(false);
  const [unmapConfirmOpen, setUnmapConfirmOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchEmployee = async () => {
    setLoading(true);
    try {
      const response = await api.get<Employee>(`/api/employees/${id}`);
      setEmployee(response.data);
    } catch (e: any) {
      console.error(e);
      toast.error('Failed to load employee profile');
      navigate('/employees');
    } finally {
      setLoading(false);
    }
  };

  const fetchUnmappedUsers = async () => {
    try {
      const response = await api.get<User[]>('/api/users');
      // Filter in-memory to get ACTIVE/INACTIVE users that are not yet mapped
      // (The backend convertToDto checks if they are mapped, we can filter by lack of employeeId in DTO)
      const unmapped = response.data.filter((u) => !u.employeeId && u.status === 'ACTIVE');
      setUnmappedUsers(unmapped);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchEmployee();
  }, [id]);

  useEffect(() => {
    if (mapModalOpen) {
      fetchUnmappedUsers();
    }
  }, [mapModalOpen]);

  const handleMapUser = async () => {
    if (!selectedUserId || !employee) return;
    setActionLoading(true);
    try {
      await api.post(`/api/employees/${employee.id}/map-user`, { userId: selectedUserId });
      toast.success('User account mapped successfully');
      setMapModalOpen(false);
      setSelectedUserId('');
      fetchEmployee();
    } catch (e: any) {
      console.error(e);
      toast.error(e.response?.data?.message || 'Failed to map user account');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnmapUser = async () => {
    if (!employee) return;
    setActionLoading(true);
    try {
      await api.post(`/api/employees/${employee.id}/unmap-user`);
      toast.success('User account unmapped successfully');
      setUnmapConfirmOpen(false);
      fetchEmployee();
    } catch (e: any) {
      console.error(e);
      toast.error('Failed to remove user account mapping');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <ProfileSkeleton />;
  }

  if (!employee) return <div className="text-center py-10 dark:text-white">Employee not found.</div>;

  const tabs = [
    { id: 'overview', name: 'Overview', icon: HiOutlineUser },
    { id: 'job', name: 'Job Details', icon: HiOutlineBriefcase },
    { id: 'salary', name: 'Salary Details', icon: HiOutlineCurrencyDollar },
    { id: 'address', name: 'Address Details', icon: HiOutlineLocationMarker },
  ] as const;

  return (
    <div className="space-y-6 pb-6">
      {/* Back Button */}
      <button
        onClick={() => navigate('/employees')}
        className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
      >
        <HiChevronLeft className="h-5 w-5" />
        Back to Directory
      </button>

      {/* Header Profile Card */}
      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col items-center gap-6 md:flex-row md:items-start">
          {/* Initials avatar */}
          <div className="flex h-24 w-24 items-center justify-center rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-500 text-3xl font-extrabold text-white shadow-md">
            {employee.firstName.charAt(0) + employee.lastName.charAt(0)}
          </div>
          
          <div className="flex-1 text-center md:text-left space-y-2">
            <div className="flex flex-col md:flex-row md:items-center md:gap-3 justify-center md:justify-start">
              <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
                {employee.fullName}
              </h2>
              <span className="inline-block rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-950/40 dark:text-blue-400">
                {employee.employeeId}
              </span>
            </div>
            
            <p className="text-slate-500 dark:text-slate-400 text-sm font-semibold">
              {employee.designationName || 'No Designation'} • {employee.departmentName || 'No Department'}
            </p>
            
            <div className="flex flex-wrap gap-4 justify-center md:justify-start pt-2 text-xs text-slate-400 dark:text-slate-500">
              <span className="flex items-center gap-1.5">
                <HiOutlineMail className="h-4 w-4" />
                {employee.email}
              </span>
              <span className="flex items-center gap-1.5">
                <HiOutlinePhone className="h-4 w-4" />
                {employee.phoneNumber}
              </span>
              <span className="flex items-center gap-1.5">
                <HiOutlineCalendar className="h-4 w-4" />
                Joined {employee.dateOfJoining}
              </span>
            </div>
          </div>

          {/* User Mapping controls */}
          <div className="shrink-0 border-t md:border-t-0 md:border-l border-slate-100 pt-4 md:pt-0 md:pl-6 dark:border-slate-800">
            {employee.userId ? (
              <div className="space-y-2 text-center md:text-left">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Linked Account</p>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    @{employee.username}
                  </span>
                </div>
                {hasRole(['ADMINISTRATOR']) && (
                  <button
                    onClick={() => setUnmapConfirmOpen(true)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-red-500 hover:text-red-700 mt-2"
                  >
                    <HiOutlineLink className="h-4 w-4" /> Unmap Account
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-2 text-center md:text-left">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Linked Account</p>
                <p className="text-xs text-slate-500">No account linked</p>
                {hasRole(['ADMINISTRATOR']) && (
                  <button
                    onClick={() => setMapModalOpen(true)}
                    className="inline-flex items-center gap-1 rounded bg-brand-50 px-2 py-1 text-xs font-semibold text-brand-600 hover:bg-brand-100 dark:bg-slate-800 dark:text-brand-400"
                  >
                    <HiOutlineLink className="h-4 w-4" /> Map User Account
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs list */}
      <div className="border-b border-slate-200 dark:border-slate-800">
        <nav className="-mb-px flex gap-6" aria-label="Tabs">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`group inline-flex items-center border-b-2 py-4 px-1 text-sm font-semibold transition-all ${
                  active
                    ? 'border-brand-600 text-brand-600 dark:border-brand-400 dark:text-brand-400'
                    : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300'
                }`}
              >
                <Icon className={`mr-2 h-5 w-5 ${active ? 'text-brand-600 dark:text-brand-400' : 'text-slate-400'}`} />
                {tab.name}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Panels */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">Personal Details</h3>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <div>
                  <p className="text-xs text-slate-400 dark:text-slate-500">Gender</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{employee.gender || 'Not specified'}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 dark:text-slate-500">Date of Birth</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{employee.dateOfBirth}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 dark:text-slate-500">Emergency Contact</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{employee.emergencyContact || 'None'}</p>
                </div>
              </div>
            </div>

            <hr className="border-slate-100 dark:border-slate-800" />

            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">Skills & Certifications</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mb-2">Technical Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {employee.skills?.map((skill, index) => (
                      <span key={index} className="inline-block rounded bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {skill}
                      </span>
                    ))}
                    {(!employee.skills || employee.skills.length === 0) && (
                      <span className="text-xs text-slate-400">No skills added.</span>
                    )}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-slate-400 dark:text-slate-500 mb-2">Professional Certifications</p>
                  <div className="flex flex-wrap gap-1.5">
                    {employee.certifications?.map((cert, index) => (
                      <span key={index} className="inline-block rounded bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400">
                        {cert}
                      </span>
                    ))}
                    {(!employee.certifications || employee.certifications.length === 0) && (
                      <span className="text-xs text-slate-400">No certifications added.</span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <hr className="border-slate-100 dark:border-slate-800" />

            <div>
              <h3 className="text-base font-bold text-slate-800 dark:text-white mb-2">Employee Notes</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl italic">
                {employee.notes || 'No notes available for this employee.'}
              </p>
            </div>
          </div>
        )}

        {activeTab === 'job' && (
          <div className="space-y-6">
            <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">Employment Structure</h3>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              <div>
                <p className="text-xs text-slate-400 dark:text-slate-500">Employment Status</p>
                <span className="mt-1 inline-block rounded-full bg-green-50 px-2.5 py-0.5 text-xs font-semibold text-green-700 dark:bg-green-950/30 dark:text-green-400">
                  {employee.employmentStatus}
                </span>
              </div>
              <div>
                <p className="text-xs text-slate-400 dark:text-slate-500">Employment Type</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{employee.employmentType}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 dark:text-slate-500">Office Location</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{employee.officeLocation || 'Remote'}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400 dark:text-slate-500">Reporting Manager</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {employee.reportingManagerName || 'None'}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400 dark:text-slate-500">Years of Relevant Experience</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{employee.experience || 0} years</p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'salary' && (
          <div className="space-y-6">
            <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">Compensation & Benefits</h3>
            {employee.salary ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                  <p className="text-xs text-slate-400 dark:text-slate-500">Basic Monthly Salary</p>
                  <p className="text-lg font-bold text-slate-800 dark:text-white">
                    {formatCurrency(employee.salary.basicSalary)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                  <p className="text-xs text-slate-400 dark:text-slate-500">Bonuses</p>
                  <p className="text-lg font-bold text-slate-800 dark:text-white">
                    {formatCurrency(employee.salary.bonus)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                  <p className="text-xs text-slate-400 dark:text-slate-500">Allowances</p>
                  <p className="text-lg font-bold text-slate-800 dark:text-white">
                    {formatCurrency(employee.salary.allowances)}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50">
                  <p className="text-xs text-slate-400 dark:text-slate-500">Tax Deductions</p>
                  <p className="text-lg font-bold text-red-600 dark:text-red-400">
                    -{formatCurrency(employee.salary.tax)}
                  </p>
                </div>
                <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4 dark:border-blue-950/40 dark:bg-blue-950/10 sm:col-span-2 xl:col-span-1">
                  <p className="text-xs text-blue-500 dark:text-blue-400 font-semibold uppercase tracking-wide">Net Pay Salary</p>
                  <p className="text-2xl font-black text-brand-700 dark:text-brand-400">
                    {formatCurrency(employee.salary.netSalary)}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-400">No salary structure configured for this employee.</p>
            )}
          </div>
        )}

        {activeTab === 'address' && (
          <div className="space-y-6">
            <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">Residential Address</h3>
            {employee.address ? (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <p className="text-xs text-slate-400 dark:text-slate-500">Address Lines</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {employee.address.addressLine1}
                    {employee.address.addressLine2 && <span className="block">{employee.address.addressLine2}</span>}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 dark:text-slate-500">City & Postal Code</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {employee.address.city} - {employee.address.postalCode}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 dark:text-slate-500">State / Region</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{employee.address.state}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 dark:text-slate-500">Country</p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{employee.address.country}</p>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-400">No address details configured.</p>
            )}
          </div>
        )}
      </div>

      {/* Map User Account Modal */}
      <Modal
        isOpen={mapModalOpen}
        onClose={() => {
          setMapModalOpen(false);
          setSelectedUserId('');
        }}
        title="Link User Account"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-500">
            Map this employee profile ({employee.fullName}) to a system credentials user account. Only active and unmapped accounts are listed.
          </p>
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Select User Account</label>
            <select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="">Select Account</option>
              {unmappedUsers.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.username} ({u.email} - {u.role})
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={() => {
                setMapModalOpen(false);
                setSelectedUserId('');
              }}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              onClick={handleMapUser}
              disabled={actionLoading || !selectedUserId}
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 disabled:opacity-50"
            >
              {actionLoading ? 'Mapping...' : 'Link Account'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Unmap User Account Confirmation */}
      <ConfirmDialog
        isOpen={unmapConfirmOpen}
        onClose={() => setUnmapConfirmOpen(false)}
        onConfirm={handleUnmapUser}
        title="Unlink User Account"
        message="Are you sure you want to remove the link between this employee profile and their login user account? The user account will remain active but will no longer be mapped to this employee record."
        confirmLabel="Unlink"
        type="warning"
        isLoading={actionLoading}
      />
    </div>
  );
};

export default EmployeeProfile;
