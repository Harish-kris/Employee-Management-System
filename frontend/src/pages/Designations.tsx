import React, { useEffect, useState } from 'react';
import { Designation, Employee } from '../types';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ConfirmDialog, Modal } from '../components/Dialog';
import { TableSkeleton } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import {
  HiOutlineBriefcase,
  HiOutlineSearch,
  HiOutlineRefresh,
  HiOutlinePencil,
  HiOutlineTrash,
} from 'react-icons/hi';

const Designations: React.FC = () => {
  const { hasRole } = useAuth();

  const [designations, setDesignations] = useState<Designation[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  const [search, setSearch] = useState('');

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);

  const [activeDesg, setActiveDesg] = useState<Designation | null>(null);

  const { register: registerCreate, handleSubmit: handleCreateSubmit, reset: resetCreate, formState: { errors: createErrors } } = useForm({
    defaultValues: {
      name: '',
      description: '',
    }
  });

  const { register: registerEdit, handleSubmit: handleEditSubmit, reset: resetEdit, setValue: setEditValue, formState: { errors: editErrors } } = useForm({
    defaultValues: {
      name: '',
      description: '',
    }
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [desgRes, empRes] = await Promise.all([
        api.get<Designation[]>('/api/designations'),
        api.get<Employee[]>('/api/employees'),
      ]);
      setDesignations(desgRes.data);
      setEmployees(empRes.data);
    } catch (e: any) {
      console.error(e);
      toast.error('Failed to load designations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreate = async (data: any) => {
    setActionLoading(true);
    try {
      await api.post('/api/designations', data);
      toast.success('Designation created successfully');
      setCreateModalOpen(false);
      resetCreate();
      fetchData();
    } catch (e: any) {
      console.error(e);
      toast.error(e.response?.data?.message || 'Failed to create designation');
    } finally {
      setActionLoading(false);
    }
  };

  const openEditModal = (d: Designation) => {
    setActiveDesg(d);
    setEditValue('name', d.name);
    setEditValue('description', d.description || '');
    setEditModalOpen(true);
  };

  const handleEdit = async (data: any) => {
    if (!activeDesg) return;
    setActionLoading(true);
    try {
      await api.put(`/api/designations/${activeDesg.id}`, data);
      toast.success('Designation details updated');
      setEditModalOpen(false);
      resetEdit();
      fetchData();
    } catch (e: any) {
      console.error(e);
      toast.error(e.response?.data?.message || 'Failed to update designation');
    } finally {
      setActionLoading(false);
    }
  };

  const openDeleteConfirm = (d: Designation) => {
    const empCount = employees.filter(e => e.designationId === d.id).length;
    if (empCount > 0) {
      toast.error(`Cannot delete designation: assigned to ${empCount} active employees. Reassign them first.`);
      return;
    }
    setActiveDesg(d);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!activeDesg) return;
    setActionLoading(true);
    try {
      await api.delete(`/api/designations/${activeDesg.id}`);
      toast.success('Designation deleted successfully');
      setDesignations(prev => prev.filter(d => d.id !== activeDesg.id));
      setDeleteConfirmOpen(false);
    } catch (e: any) {
      console.error(e);
      toast.error(e.response?.data?.message || 'Failed to delete designation');
    } finally {
      setActionLoading(false);
    }
  };

  // Map employee counts
  const designationStats = designations.map(d => {
    const headcount = employees.filter(e => e.designationId === d.id).length;
    return { ...d, headcount };
  });

  const filteredDesgs = designationStats.filter(d => {
    return search === '' ||
      d.name.toLowerCase().includes(search.toLowerCase()) ||
      (d.description && d.description.toLowerCase().includes(search.toLowerCase()));
  });

  return (
    <div className="space-y-6 pb-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white font-sans">Job Designations</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Provision and align professional titles and roles.
          </p>
        </div>

        {hasRole(['ADMINISTRATOR', 'HR_MANAGER']) && (
          <button
            onClick={() => setCreateModalOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 focus:outline-none"
          >
            <HiOutlineBriefcase className="h-5 w-5" />
            Add Designation
          </button>
        )}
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
            placeholder="Search designations..."
          />
        </div>

        <button
          onClick={fetchData}
          className="rounded-lg border border-slate-300 bg-white p-2 text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          title="Refresh Data"
        >
          <HiOutlineRefresh className="h-5 w-5" />
        </button>
      </div>

      {/* Grid List */}
      {loading ? (
        <TableSkeleton rows={3} cols={3} />
      ) : filteredDesgs.length === 0 ? (
        <EmptyState
          title="No designations found"
          description="We couldn't find any designation records matching your queries."
          type="search"
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filteredDesgs.map((d) => (
            <div
              key={d.id}
              className="flex min-h-[220px] flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="rounded-full bg-indigo-50 p-2 text-indigo-600 dark:bg-slate-800 dark:text-indigo-400">
                    <HiOutlineBriefcase className="h-5 w-5" />
                  </div>
                  <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
                    {d.headcount} Assigned
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-800 dark:text-white">
                  {d.name}
                </h3>
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed min-h-[40px]">
                  {d.description || 'No description provided.'}
                </p>
              </div>

              {hasRole(['ADMINISTRATOR', 'HR_MANAGER']) && (
                <div className="mt-6 flex justify-end gap-2 border-t border-slate-50 pt-4 dark:border-slate-800">
                  <button
                    onClick={() => openEditModal(d)}
                    className="inline-flex items-center gap-1 rounded bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    <HiOutlinePencil className="h-4 w-4" /> Edit
                  </button>
                  <button
                    onClick={() => openDeleteConfirm(d)}
                    className="inline-flex items-center gap-1 rounded bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100 dark:bg-red-950/20 dark:text-red-400 dark:hover:bg-red-950/40"
                  >
                    <HiOutlineTrash className="h-4 w-4" /> Delete
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={createModalOpen}
        onClose={() => {
          setCreateModalOpen(false);
          resetCreate();
        }}
        title="Add New Job Designation"
      >
        <form onSubmit={handleCreateSubmit(handleCreate)} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Designation Name *</label>
            <input
              type="text"
              {...registerCreate('name', { required: true })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Description</label>
            <textarea
              rows={3}
              {...registerCreate('description')}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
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
              {actionLoading ? 'Creating...' : 'Create Designation'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          resetEdit();
        }}
        title="Edit Designation Details"
      >
        <form onSubmit={handleEditSubmit(handleEdit)} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Designation Name *</label>
            <input
              type="text"
              {...registerEdit('name', { required: true })}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Description</label>
            <textarea
              rows={3}
              {...registerEdit('description')}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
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

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Designation"
        message="Are you sure you want to delete this designation? This action cannot be undone."
        confirmLabel="Delete"
        type="danger"
        isLoading={actionLoading}
      />
    </div>
  );
};

export default Designations;
