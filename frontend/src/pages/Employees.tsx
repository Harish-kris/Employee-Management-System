import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Employee, Department, Designation } from '../types';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { ConfirmDialog, Modal } from '../components/Dialog';
import { TableSkeleton } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import {
  useReactTable,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  flexRender,
  ColumnDef,
  SortingState,
} from '@tanstack/react-table';
import {
  HiOutlineSearch,
  HiOutlineFilter,
  HiOutlineDownload,
  HiOutlinePrinter,
  HiOutlineRefresh,
  HiOutlineUserAdd,
  HiOutlineEye,
  HiOutlinePencil,
  HiOutlineTrash,
  HiOutlineChevronRight,
  HiOutlineChevronLeft,
  HiOutlineCurrencyDollar,
  HiOutlineBriefcase,
  HiOutlineUser,
} from 'react-icons/hi';

const Employees: React.FC = () => {
  const { hasRole } = useAuth();
  const navigate = useNavigate();

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [designations, setDesignations] = useState<Designation[]>([]);
  
  const [loading, setLoading] = useState(true);
  const [showFilters, setShowFilters] = useState(false);

  // Filter States
  const [globalSearch, setGlobalSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('');
  const [selectedDesg, setSelectedDesg] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedType, setSelectedType] = useState('');

  // Modals & Action States
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [activeEmpId, setActiveEmpId] = useState<string | null>(null);
  
  const [salaryModalOpen, setSalaryModalOpen] = useState(false);
  const [desgModalOpen, setDesgModalOpen] = useState(false);
  
  const [actionLoading, setActionLoading] = useState(false);

  const [sorting, setSorting] = useState<SortingState>([]);
  const [rowSelection, setRowSelection] = useState({});

  const { register: registerSalary, handleSubmit: handleSalarySubmit, reset: resetSalary, setValue: setSalaryValue } = useForm({
    defaultValues: {
      basicSalary: 0,
      bonus: 0,
      allowances: 0,
      tax: 0,
    }
  });

  const { register: registerDesg, handleSubmit: handleDesgSubmit, reset: resetDesg, setValue: setDesgValue } = useForm({
    defaultValues: {
      designationId: '',
    }
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [empRes, deptRes, desgRes] = await Promise.all([
        api.get<Employee[]>('/api/employees'),
        api.get<Department[]>('/api/departments'),
        api.get<Designation[]>('/api/designations'),
      ]);
      setEmployees(empRes.data);
      setDepartments(deptRes.data);
      setDesignations(desgRes.data);
    } catch (e: any) {
      console.error(e);
      toast.error('Failed to load employee records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter Employees in memory
  const filteredEmployees = useMemo(() => {
    return employees.filter((emp) => {
      const matchesSearch =
        globalSearch === '' ||
        emp.fullName.toLowerCase().includes(globalSearch.toLowerCase()) ||
        emp.employeeId.toLowerCase().includes(globalSearch.toLowerCase()) ||
        emp.email.toLowerCase().includes(globalSearch.toLowerCase());

      const matchesDept = selectedDept === '' || emp.departmentId === selectedDept;
      const matchesDesg = selectedDesg === '' || emp.designationId === selectedDesg;
      const matchesStatus = selectedStatus === '' || emp.employmentStatus === selectedStatus;
      const matchesType = selectedType === '' || emp.employmentType === selectedType;

      return matchesSearch && matchesDept && matchesDesg && matchesStatus && matchesType;
    });
  }, [employees, globalSearch, selectedDept, selectedDesg, selectedStatus, selectedType]);

  // Export handlers
  const handleExport = (format: string) => {
    const url = `http://localhost:8080/api/employees/export/${format}`;
    const token = localStorage.getItem('ems_token');
    
    // Trigger download with auth token
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `employees_${format === 'excel' ? 'xlsx' : format === 'pdf' ? 'pdf' : 'csv'}`);
    
    // We can open in a new tab or use fetch to get blob if auth fails, but standard download works by creating a form or iframe, or standard fetch
    fetch(url, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    .then(res => {
      if (!res.ok) throw new Error("Export failed");
      return res.blob();
    })
    .then(blob => {
      const blobUrl = window.URL.createObjectURL(blob);
      link.href = blobUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success(`Exported to ${format.toUpperCase()} successfully`);
    })
    .catch(err => {
      console.error(err);
      toast.error('Failed to export employee list');
    });
  };

  const handlePrint = () => {
    window.print();
  };

  // Actions
  const openDeleteDialog = (id: string) => {
    setActiveEmpId(id);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!activeEmpId) return;
    setActionLoading(true);
    try {
      await api.delete(`/api/employees/${activeEmpId}`);
      toast.success('Employee deleted successfully');
      setEmployees(prev => prev.filter(e => e.id !== activeEmpId));
      setDeleteConfirmOpen(false);
    } catch (e: any) {
      console.error(e);
      toast.error('Failed to delete employee record');
    } finally {
      setActionLoading(false);
    }
  };

  const openSalaryModal = (emp: Employee) => {
    setActiveEmpId(emp.id);
    setSalaryValue('basicSalary', emp.salary?.basicSalary || 0);
    setSalaryValue('bonus', emp.salary?.bonus || 0);
    setSalaryValue('allowances', emp.salary?.allowances || 0);
    setSalaryValue('tax', emp.salary?.tax || 0);
    setSalaryModalOpen(true);
  };

  const onSalarySubmit = async (data: any) => {
    if (!activeEmpId) return;
    setActionLoading(true);
    try {
      await api.put(`/api/employees/${activeEmpId}/salary`, data);
      toast.success('Salary updated successfully');
      setSalaryModalOpen(false);
      fetchData(); // Reload list
    } catch (e: any) {
      console.error(e);
      toast.error('Failed to update salary details');
    } finally {
      setActionLoading(false);
    }
  };

  const openDesgModal = (emp: Employee) => {
    setActiveEmpId(emp.id);
    setDesgValue('designationId', emp.designationId || '');
    setDesgModalOpen(true);
  };

  const onDesgSubmit = async (data: any) => {
    if (!activeEmpId) return;
    setActionLoading(true);
    try {
      await api.put(`/api/employees/${activeEmpId}/designation`, data);
      toast.success('Designation updated successfully');
      setDesgModalOpen(false);
      fetchData(); // Reload list
    } catch (e: any) {
      console.error(e);
      toast.error('Failed to update employee designation');
    } finally {
      setActionLoading(false);
    }
  };

  // TanStack Table columns definition
  const columns = useMemo<ColumnDef<Employee>[]>(
    () => [
      {
        id: 'employeeId',
        accessorKey: 'employeeId',
        header: 'Emp ID',
        cell: (info) => <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-400">{info.getValue() as string}</span>,
      },
      {
        id: 'fullName',
        accessorKey: 'fullName',
        header: 'Name',
        cell: (info) => {
          const row = info.row.original;
          return (
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {row.firstName.charAt(0) + row.lastName.charAt(0)}
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">{row.fullName}</h4>
                <p className="text-xs text-slate-400 dark:text-slate-500">{row.email}</p>
              </div>
            </div>
          );
        },
      },
      {
        id: 'department',
        accessorKey: 'departmentName',
        header: 'Department',
      },
      {
        id: 'designation',
        accessorKey: 'designationName',
        header: 'Designation',
      },
      {
        id: 'status',
        accessorKey: 'employmentStatus',
        header: 'Status',
        cell: (info) => {
          const status = info.getValue() as string;
          const statusColors: Record<string, string> = {
            ACTIVE: 'bg-green-50 text-green-700 dark:bg-green-950/30 dark:text-green-400',
            INACTIVE: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400',
            SUSPENDED: 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400',
            TERMINATED: 'bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-400',
          };
          return (
            <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold ${statusColors[status] || ''}`}>
              {status}
            </span>
          );
        },
      },
      {
        id: 'joiningDate',
        accessorKey: 'dateOfJoining',
        header: 'Joined Date',
      },
      {
        id: 'userMapping',
        accessorKey: 'userId',
        header: 'User Account',
        cell: (info) => {
          const val = info.getValue();
          return val ? (
            <span className="flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              <HiOutlineUser className="h-4 w-4" /> Mapped
            </span>
          ) : (
            <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">
              Unmapped
            </span>
          );
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: (info) => {
          const emp = info.row.original;
          return (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => navigate(`/employees/${emp.id}`)}
                className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-300"
                title="View Profile"
              >
                <HiOutlineEye className="h-4.5 w-4.5" />
              </button>
              
              {hasRole(['ADMINISTRATOR', 'HR_MANAGER']) && (
                <>
                  <button
                    onClick={() => navigate(`/employees/${emp.id}/edit`)}
                    className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-300"
                    title="Edit Record"
                  >
                    <HiOutlinePencil className="h-4.5 w-4.5" />
                  </button>

                  <button
                    onClick={() => openSalaryModal(emp)}
                    className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-300"
                    title="Update Salary"
                  >
                    <HiOutlineCurrencyDollar className="h-4.5 w-4.5" />
                  </button>

                  <button
                    onClick={() => openDesgModal(emp)}
                    className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-300"
                    title="Update Designation"
                  >
                    <HiOutlineBriefcase className="h-4.5 w-4.5" />
                  </button>

                  <button
                    onClick={() => openDeleteDialog(emp.id)}
                    className="rounded p-1 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20"
                    title="Delete Employee"
                  >
                    <HiOutlineTrash className="h-4.5 w-4.5" />
                  </button>
                </>
              )}
            </div>
          );
        },
      },
    ],
    [navigate, hasRole]
  );

  const table = useReactTable({
    data: filteredEmployees,
    columns,
    state: {
      sorting,
      rowSelection,
    },
    onSortingChange: setSorting,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
  });

  return (
    <div className="space-y-6 pb-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Employee Directory</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage organization employees, details, salaries, and system user profiles.
          </p>
        </div>

        {hasRole(['ADMINISTRATOR', 'HR_MANAGER']) && (
          <button
            onClick={() => navigate('/employees/new')}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500"
          >
            <HiOutlineUserAdd className="h-5 w-5" />
            Add Employee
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
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            className="w-full rounded-lg border border-slate-300 py-2 pl-10 pr-3 text-sm text-slate-800 placeholder-slate-400 shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            placeholder="Search by name, email, or employee ID..."
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 lg:justify-end">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-semibold shadow-sm focus:outline-none ${
              showFilters
                ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-slate-800 dark:text-brand-400'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
            }`}
          >
            <HiOutlineFilter className="h-5 w-5" />
            Filters
          </button>

          <button
            onClick={fetchData}
            className="rounded-lg border border-slate-300 bg-white p-2 text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            title="Refresh Data"
          >
            <HiOutlineRefresh className="h-5 w-5" />
          </button>

          <button
            onClick={handlePrint}
            className="rounded-lg border border-slate-300 bg-white p-2 text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            title="Print List"
          >
            <HiOutlinePrinter className="h-5 w-5" />
          </button>

          {/* Export Dropdown */}
          <div className="relative group">
            <button
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            >
              <HiOutlineDownload className="h-5 w-5" />
              Export
            </button>
            <div className="absolute right-0 top-full mt-1 hidden w-32 origin-top-right rounded-md border border-slate-200 bg-white shadow-lg ring-1 ring-black ring-opacity-5 group-hover:block dark:border-slate-800 dark:bg-slate-900">
              <button
                onClick={() => handleExport('excel')}
                className="block w-full px-4 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Excel
              </button>
              <button
                onClick={() => handleExport('pdf')}
                className="block w-full px-4 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                PDF
              </button>
              <button
                onClick={() => handleExport('csv')}
                className="block w-full px-4 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                CSV
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Advanced Filters Panel */}
      {showFilters && (
        <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
              Department
            </label>
            <select
              value={selectedDept}
              onChange={(e) => setSelectedDept(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800 shadow-sm focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
              Designation
            </label>
            <select
              value={selectedDesg}
              onChange={(e) => setSelectedDesg(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800 shadow-sm focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="">All Designations</option>
              {designations.map((desg) => (
                <option key={desg.id} value={desg.id}>
                  {desg.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
              Employment Status
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800 shadow-sm focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="">All Statuses</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="INACTIVE">INACTIVE</option>
              <option value="SUSPENDED">SUSPENDED</option>
              <option value="TERMINATED">TERMINATED</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider">
              Employment Type
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-800 shadow-sm focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="">All Types</option>
              <option value="FULL_TIME">FULL_TIME</option>
              <option value="PART_TIME">PART_TIME</option>
              <option value="CONTRACT">CONTRACT</option>
              <option value="INTERN">INTERN</option>
            </select>
          </div>
        </div>
      )}

      {/* Main Directory Table */}
      {loading ? (
        <TableSkeleton rows={6} cols={7} />
      ) : filteredEmployees.length === 0 ? (
        <EmptyState
          title="No employees found"
          description="We couldn't find any employees matching your current search parameters. Try adjusting your filter tags."
          type="search"
          action={
            globalSearch || selectedDept || selectedDesg || selectedStatus || selectedType
              ? {
                  label: 'Clear Filters',
                  onClick: () => {
                    setGlobalSearch('');
                    setSelectedDept('');
                    setSelectedDesg('');
                    setSelectedStatus('');
                    setSelectedType('');
                  },
                }
              : undefined
          }
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto border-collapse text-left text-sm text-slate-500 dark:text-slate-400">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                {table.getHeaderGroups().map((headerGroup) => (
                  <tr key={headerGroup.id}>
                    {headerGroup.headers.map((header) => (
                      <th
                        key={header.id}
                        onClick={header.column.getCanSort() ? header.column.getToggleSortingHandler() : undefined}
                        className={`px-4 py-3 cursor-pointer select-none xl:px-5 ${
                          header.column.getCanSort() ? 'hover:bg-slate-100 dark:hover:bg-slate-700' : ''
                        }`}
                      >
                        <div className="flex items-center gap-1">
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {header.column.getIsSorted() === 'asc'
                            ? ' 🔼'
                            : header.column.getIsSorted() === 'desc'
                            ? ' 🔽'
                            : ''}
                        </div>
                      </th>
                    ))}
                  </tr>
                ))}
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {table.getRowModel().rows.map((row) => (
                  <tr
                    key={row.id}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="whitespace-nowrap px-4 py-3 xl:px-5">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
          <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between xl:px-5">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
              </span>
              <span className="text-xs text-slate-400 dark:text-slate-500">
                ({filteredEmployees.length} Total records)
              </span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => table.previousPage()}
                disabled={!table.getCanPreviousPage()}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <HiOutlineChevronLeft className="h-4 w-4" />
                Prev
              </button>
              <button
                onClick={() => table.nextPage()}
                disabled={!table.getCanNextPage()}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                Next
                <HiOutlineChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        onClose={() => setDeleteConfirmOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Employee Record"
        message="Are you sure you want to delete this employee? This will permanently wipe their history. If they have a mapped user account, it will be automatically set to INACTIVE."
        confirmLabel="Delete"
        type="danger"
        isLoading={actionLoading}
      />

      {/* Update Salary Modal */}
      <Modal
        isOpen={salaryModalOpen}
        onClose={() => setSalaryModalOpen(false)}
        title="Update Salary Structure"
      >
        <form onSubmit={handleSalarySubmit(onSalarySubmit)} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Basic Salary</label>
              <input
                type="number"
                step="any"
                {...registerSalary('basicSalary', { required: true, valueAsNumber: true })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Bonus</label>
              <input
                type="number"
                step="any"
                {...registerSalary('bonus', { valueAsNumber: true })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Allowances</label>
              <input
                type="number"
                step="any"
                {...registerSalary('allowances', { valueAsNumber: true })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Tax Deductions</label>
              <input
                type="number"
                step="any"
                {...registerSalary('tax', { valueAsNumber: true })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={() => setSalaryModalOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
            >
              {actionLoading ? 'Updating...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Update Designation Modal */}
      <Modal
        isOpen={desgModalOpen}
        onClose={() => setDesgModalOpen(false)}
        title="Promote / Update Designation"
      >
        <form onSubmit={handleDesgSubmit(onDesgSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">New Designation</label>
            <select
              {...registerDesg('designationId', { required: true })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="">Select Designation</option>
              {designations.map((desg) => (
                <option key={desg.id} value={desg.id}>
                  {desg.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={() => setDesgModalOpen(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-700"
            >
              {actionLoading ? 'Updating...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Employees;
