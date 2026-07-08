export type Role = 'ADMINISTRATOR' | 'HR_MANAGER' | 'DEPARTMENT_MANAGER' | 'EMPLOYEE';
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'LOCKED';
export type EmploymentType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERN';
export type EmploymentStatus = 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' | 'TERMINATED';

export interface User {
  id: string;
  username: string;
  email: string;
  role: Role;
  status: UserStatus;
  lastLogin?: string;
  passwordLastChanged?: string;
  createdDate?: string;
  modifiedDate?: string;
  employeeId?: string;
  employeeName?: string;
}

export interface Salary {
  basicSalary: number;
  bonus: number;
  allowances: number;
  tax: number;
  netSalary: number;
}

export interface Address {
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
}

export interface Employee {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  fullName: string;
  profilePicture?: string;
  gender: string;
  dateOfBirth: string;
  email: string;
  phoneNumber: string;
  emergencyContact?: string;
  departmentId: string;
  departmentName?: string;
  departmentCode?: string;
  designationId: string;
  designationName?: string;
  employmentType: EmploymentType;
  dateOfJoining: string;
  employmentStatus: EmploymentStatus;
  reportingManagerId?: string;
  reportingManagerName?: string;
  officeLocation?: string;
  salary: Salary;
  address: Address;
  skills?: string[];
  certifications?: string[];
  experience?: number;
  notes?: string;
  userId?: string;
  username?: string;
}

export interface Department {
  id: string;
  name: string;
  description?: string;
  code: string;
}

export interface Designation {
  id: string;
  name: string;
  description?: string;
}

export interface ActivityLog {
  id: string;
  userId?: string;
  username?: string;
  timestamp: string;
  module: string;
  action: string;
  previousValue?: string;
  updatedValue?: string;
  ipAddress?: string;
}

export interface ChartDataPoint {
  name: string;
  value: any;
}

export interface DashboardStats {
  totalEmployees: number;
  activeEmployees: number;
  inactiveEmployees: number;
  totalUsers: number;
  highestSalary: number;
  lowestSalary: number;
  averageSalary: number;
  departmentCount: number;
  designationCount: number;
  addedToday: number;
  addedThisMonth: number;
  recentlyAdded: Employee[];
  latestActivities: ActivityLog[];
  departmentDistribution: ChartDataPoint[];
  designationDistribution: ChartDataPoint[];
  salaryDistribution: ChartDataPoint[];
  joiningTrends: ChartDataPoint[];
  employmentStatusDistribution: ChartDataPoint[];
}
