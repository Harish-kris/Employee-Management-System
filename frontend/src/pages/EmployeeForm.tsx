import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Employee, Department, Designation } from '../types';
import api from '../services/api';
import toast from 'react-hot-toast';
import { HiChevronLeft, HiOutlineSave, HiOutlineXCircle } from 'react-icons/hi';

const EmployeeForm: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [departments, setDepartments] = useState<Department[]>([]);
  const [designations, setDesignations] = useState<Designation[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
      gender: '',
      dateOfBirth: '',
      email: '',
      phoneNumber: '',
      emergencyContact: '',
      departmentId: '',
      designationId: '',
      employmentType: 'FULL_TIME',
      employmentStatus: 'ACTIVE',
      dateOfJoining: new Date().toISOString().split('T')[0],
      reportingManagerId: '',
      officeLocation: '',
      salary: {
        basicSalary: 0,
        bonus: 0,
        allowances: 0,
        tax: 0,
      },
      address: {
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        country: '',
        postalCode: '',
      },
      skillsString: '',
      certsString: '',
      experience: 0,
      notes: '',
    },
  });

  useEffect(() => {
    const loadFormData = async () => {
      try {
        const [deptRes, desgRes, empRes] = await Promise.all([
          api.get<Department[]>('/api/departments'),
          api.get<Designation[]>('/api/designations'),
          api.get<Employee[]>('/api/employees'),
        ]);
        setDepartments(deptRes.data);
        setDesignations(desgRes.data);
        setEmployees(empRes.data);

        if (isEditMode) {
          const response = await api.get<Employee>(`/api/employees/${id}`);
          const emp = response.data;
          
          // Populate form fields
          reset({
            firstName: emp.firstName,
            lastName: emp.lastName,
            gender: emp.gender,
            dateOfBirth: emp.dateOfBirth,
            email: emp.email,
            phoneNumber: emp.phoneNumber,
            emergencyContact: emp.emergencyContact || '',
            departmentId: emp.departmentId,
            designationId: emp.designationId,
            employmentType: emp.employmentType,
            employmentStatus: emp.employmentStatus,
            dateOfJoining: emp.dateOfJoining,
            reportingManagerId: emp.reportingManagerId || '',
            officeLocation: emp.officeLocation || '',
            salary: {
              basicSalary: emp.salary?.basicSalary || 0,
              bonus: emp.salary?.bonus || 0,
              allowances: emp.salary?.allowances || 0,
              tax: emp.salary?.tax || 0,
            },
            address: {
              addressLine1: emp.address?.addressLine1 || '',
              addressLine2: emp.address?.addressLine2 || '',
              city: emp.address?.city || '',
              state: emp.address?.state || '',
              country: emp.address?.country || '',
              postalCode: emp.address?.postalCode || '',
            },
            skillsString: emp.skills?.join(', ') || '',
            certsString: emp.certifications?.join(', ') || '',
            experience: emp.experience || 0,
            notes: emp.notes || '',
          });
        }
      } catch (e: any) {
        console.error(e);
        toast.error('Failed to load form lookup data');
        navigate('/employees');
      } finally {
        setLoading(false);
      }
    };
    loadFormData();
  }, [id, isEditMode, reset, navigate]);

  const onSubmit = async (data: any) => {
    setSubmitting(true);
    
    // Parse skills and certs from comma-separated strings
    const skills = data.skillsString
      ? data.skillsString.split(',').map((s: string) => s.trim()).filter((s: string) => s !== '')
      : [];
    const certifications = data.certsString
      ? data.certsString.split(',').map((c: string) => c.trim()).filter((c: string) => c !== '')
      : [];

    const payload = {
      ...data,
      skills,
      certifications,
    };

    delete payload.skillsString;
    delete payload.certsString;

    try {
      if (isEditMode) {
        await api.put(`/api/employees/${id}`, payload);
        toast.success('Employee updated successfully');
      } else {
        await api.post('/api/employees', payload);
        toast.success('Employee created successfully');
      }
      navigate('/employees');
    } catch (e: any) {
      console.error(e);
      const errMsg = e.response?.data?.message || 'Failed to save employee record';
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  // Filter out self from managers list in edit mode
  const managerList = isEditMode && id
    ? employees.filter(e => e.id !== id)
    : employees;

  if (loading) {
    return (
      <div className="flex h-[300px] items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-brand-300 border-t-brand-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-6">
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate('/employees')}
          className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white"
        >
          <HiChevronLeft className="h-5 w-5" />
          Cancel
        </button>
      </div>

      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
          {isEditMode ? 'Edit Employee Record' : 'Add New Employee'}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {isEditMode ? 'Modify employee profile information.' : 'Register a new employee in the company directory.'}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Personal Details */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">Personal Information</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">First Name *</label>
              <input
                type="text"
                {...register('firstName', { required: 'First name is required' })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              {errors.firstName && <span className="text-xs text-red-500">{errors.firstName.message}</span>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Last Name *</label>
              <input
                type="text"
                {...register('lastName', { required: 'Last name is required' })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              {errors.lastName && <span className="text-xs text-red-500">{errors.lastName.message}</span>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Gender</label>
              <select
                {...register('gender')}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="">Select Gender</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Date of Birth *</label>
              <input
                type="date"
                {...register('dateOfBirth', { required: 'Date of birth is required' })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              {errors.dateOfBirth && <span className="text-xs text-red-500">{errors.dateOfBirth.message}</span>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Email Address *</label>
              <input
                type="email"
                {...register('email', {
                  required: 'Email is required',
                  pattern: { value: /^\S+@\S+$/i, message: 'Invalid email address' },
                })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              {errors.email && <span className="text-xs text-red-500">{errors.email.message}</span>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Phone Number *</label>
              <input
                type="text"
                {...register('phoneNumber', { required: 'Phone number is required' })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              {errors.phoneNumber && <span className="text-xs text-red-500">{errors.phoneNumber.message}</span>}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Emergency Contact Details</label>
              <input
                type="text"
                {...register('emergencyContact')}
                placeholder="Name, Relationship, Phone number"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>
        </div>

        {/* Job Details */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">Employment Information</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Department *</label>
              <select
                {...register('departmentId', { required: 'Department is required' })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="">Select Department</option>
                {departments.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              {errors.departmentId && <span className="text-xs text-red-500">{errors.departmentId.message}</span>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Designation *</label>
              <select
                {...register('designationId', { required: 'Designation is required' })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="">Select Designation</option>
                {designations.map(d => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
              {errors.designationId && <span className="text-xs text-red-500">{errors.designationId.message}</span>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Employment Type *</label>
              <select
                {...register('employmentType', { required: true })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="FULL_TIME">FULL_TIME</option>
                <option value="PART_TIME">PART_TIME</option>
                <option value="CONTRACT">CONTRACT</option>
                <option value="INTERN">INTERN</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Date of Joining *</label>
              <input
                type="date"
                {...register('dateOfJoining', { required: 'Date of joining is required' })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              {errors.dateOfJoining && <span className="text-xs text-red-500">{errors.dateOfJoining.message}</span>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Employment Status *</label>
              <select
                {...register('employmentStatus', { required: true })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="ACTIVE">ACTIVE</option>
                <option value="INACTIVE">INACTIVE</option>
                <option value="SUSPENDED">SUSPENDED</option>
                <option value="TERMINATED">TERMINATED</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Reporting Manager</label>
              <select
                {...register('reportingManagerId')}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="">None (Self reporting)</option>
                {managerList.map(e => (
                  <option key={e.id} value={e.id}>{e.fullName} ({e.employeeId})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Office Location</label>
              <input
                type="text"
                {...register('officeLocation')}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Experience (Years)</label>
              <input
                type="number"
                {...register('experience', { valueAsNumber: true })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>
        </div>

        {/* Salary Information */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">Salary Structure</h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Basic Salary *</label>
              <input
                type="number"
                step="any"
                {...register('salary.basicSalary', { required: 'Basic salary is required', valueAsNumber: true })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              {errors.salary?.basicSalary && <span className="text-xs text-red-500">{errors.salary.basicSalary.message}</span>}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Bonus</label>
              <input
                type="number"
                step="any"
                {...register('salary.bonus', { valueAsNumber: true })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Allowances</label>
              <input
                type="number"
                step="any"
                {...register('salary.allowances', { valueAsNumber: true })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Tax Deductions</label>
              <input
                type="number"
                step="any"
                {...register('salary.tax', { valueAsNumber: true })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>
        </div>

        {/* Address Information */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">Residential Address</h3>
          <div className="space-y-4">
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Address Line 1 *</label>
                <input
                  type="text"
                  {...register('address.addressLine1', { required: 'Address is required' })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                {errors.address?.addressLine1 && <span className="text-xs text-red-500">{errors.address.addressLine1.message}</span>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Address Line 2</label>
                <input
                  type="text"
                  {...register('address.addressLine2')}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">City *</label>
                <input
                  type="text"
                  {...register('address.city', { required: 'City is required' })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                {errors.address?.city && <span className="text-xs text-red-500">{errors.address.city.message}</span>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">State / Province *</label>
                <input
                  type="text"
                  {...register('address.state', { required: 'State is required' })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                {errors.address?.state && <span className="text-xs text-red-500">{errors.address.state.message}</span>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Country *</label>
                <input
                  type="text"
                  {...register('address.country', { required: 'Country is required' })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                {errors.address?.country && <span className="text-xs text-red-500">{errors.address.country.message}</span>}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Postal Code *</label>
                <input
                  type="text"
                  {...register('address.postalCode', { required: 'Postal code is required' })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                {errors.address?.postalCode && <span className="text-xs text-red-500">{errors.address.postalCode.message}</span>}
              </div>
            </div>
          </div>
        </div>

        {/* Additional Details */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">Skills, Certifications & Notes</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Skills (comma-separated)</label>
              <input
                type="text"
                {...register('skillsString')}
                placeholder="ReactJS, Spring Boot, Java, AWS, TypeScript"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Certifications (comma-separated)</label>
              <input
                type="text"
                {...register('certsString')}
                placeholder="AWS Developer Associate, PMP, SHRM-CP"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-600 dark:text-slate-400 mb-1">Internal Notes</label>
              <textarea
                rows={3}
                {...register('notes')}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate('/employees')}
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-700 focus:outline-none disabled:opacity-50"
          >
            <HiOutlineSave className="h-5 w-5" />
            {submitting ? 'Saving...' : 'Save Employee'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EmployeeForm;
