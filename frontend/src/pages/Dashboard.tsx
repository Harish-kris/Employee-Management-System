import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardStats } from '../types';
import api from '../services/api';
import { BarChart, DonutChart, LineChart } from '../components/Charts';
import { CardSkeleton } from '../components/Skeleton';
import { formatCurrency } from '../utils/format';
import toast from 'react-hot-toast';
import {
  HiOutlineUserGroup,
  HiOutlineShieldCheck,
  HiOutlineCurrencyDollar,
  HiOutlineOfficeBuilding,
  HiOutlineClock,
  HiOutlinePlusCircle,
} from 'react-icons/hi';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get<DashboardStats>('/api/dashboard/stats');
        setStats(response.data);
      } catch (e: any) {
        console.error(e);
        toast.error('Failed to load dashboard metrics');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Dashboard</h1>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
          <CardSkeleton />
        </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-[250px] rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse"></div>
          <div className="h-[250px] rounded-xl bg-slate-100 dark:bg-slate-800 animate-pulse"></div>
        </div>
      </div>
    );
  }

  if (!stats) return <div className="text-center py-10 dark:text-white">Error fetching dashboard statistics.</div>;

  const cardData = [
    {
      title: 'Total Employees',
      value: stats.totalEmployees,
      sub: `${stats.activeEmployees} Active / ${stats.inactiveEmployees} Inactive`,
      icon: HiOutlineUserGroup,
      color: 'bg-blue-500 text-blue-500',
    },
    {
      title: 'User Accounts',
      value: stats.totalUsers,
      sub: 'Mapped and active users',
      icon: HiOutlineShieldCheck,
      color: 'bg-emerald-500 text-emerald-500',
    },
    {
      title: 'Average Salary',
      value: formatCurrency(stats.averageSalary),
      sub: `Min: ${formatCurrency(stats.lowestSalary)} / Max: ${formatCurrency(stats.highestSalary)}`,
      icon: HiOutlineCurrencyDollar,
      color: 'bg-amber-500 text-amber-500',
    },
    {
      title: 'Departments',
      value: stats.departmentCount,
      sub: `${stats.designationCount} Job Designations`,
      icon: HiOutlineOfficeBuilding,
      color: 'bg-violet-500 text-violet-500',
    },
  ];

  return (
    <div className="space-y-6 pb-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Dashboard Overview</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Real-time organizational statistics and activities.
        </p>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {cardData.map((card, idx) => (
          <div
            key={idx}
            className="flex min-h-[132px] items-center justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
          >
            <div>
              <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                {card.title}
              </p>
              <h3 className="mt-1 text-2xl font-bold text-slate-800 dark:text-white">
                {card.value}
              </h3>
              <p className="mt-2 text-xs leading-5 text-slate-500 dark:text-slate-400">{card.sub}</p>
            </div>
            <div className={`rounded-xl p-3 bg-opacity-10 ${card.color.split(' ')[0]} ${card.color.split(' ')[1]}`}>
              <card.icon className="h-6 w-6" />
            </div>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Department Distribution */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">Department Distribution</h3>
          <DonutChart data={stats.departmentDistribution} />
        </div>

        {/* Status Distribution */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">Employment Status</h3>
          <DonutChart data={stats.employmentStatusDistribution} />
        </div>

        {/* Joining Trends */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">Employee Joining Trends (Last 6 Months)</h3>
          <LineChart data={stats.joiningTrends} />
        </div>

        {/* Salary Distribution */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">Salary Distribution (Net Pay Scale)</h3>
          <BarChart data={stats.salaryDistribution} barColor="rgb(99, 102, 241)" />
        </div>
      </div>

      {/* Designation Distribution (Full Width) */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-base font-bold text-slate-800 dark:text-white mb-4">Designation Breakdown</h3>
        <BarChart data={stats.designationDistribution} barColor="rgb(20, 184, 166)" />
      </div>

      {/* Bottom panels */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Recently Added Employees (2 cols) */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 xl:col-span-2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Recently Joined Employees</h3>
            <button
              onClick={() => navigate('/employees')}
              className="text-xs font-semibold text-brand-600 hover:text-brand-700 dark:text-brand-400"
            >
              View Directory
            </button>
          </div>
          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {stats.recentlyAdded.map((emp) => (
              <div key={emp.id} className="flex items-center justify-between py-3 first:pt-0 last:pb-0">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 font-bold dark:bg-slate-800 dark:text-slate-300">
                    {emp.firstName.charAt(0) + emp.lastName.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">{emp.fullName}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {emp.designationName} • {emp.departmentName}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-block rounded bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-950/40 dark:text-blue-400">
                    {emp.employeeId}
                  </span>
                  <p className="mt-1 text-[10px] text-slate-400 dark:text-slate-500">
                    Joined {emp.dateOfJoining}
                  </p>
                </div>
              </div>
            ))}
            {stats.recentlyAdded.length === 0 && (
              <p className="text-sm text-slate-400 py-4 text-center">No employee records found.</p>
            )}
          </div>
        </div>

        {/* Latest Activity Logs (1 col) */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
            <h3 className="text-base font-bold text-slate-800 dark:text-white">Recent Activities</h3>
            <HiOutlineClock className="h-5 w-5 text-slate-400" />
          </div>
          <div className="mt-4 flow-root">
            <ul className="-mb-8 max-h-[320px] overflow-y-auto pr-1">
              {stats.latestActivities.map((log, idx) => (
                <li key={log.id}>
                  <div className="relative pb-8">
                    {idx !== stats.latestActivities.length - 1 && (
                      <span className="absolute left-4 top-4 -ml-px h-full w-0.5 bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
                    )}
                    <div className="relative flex space-x-3">
                      <div>
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 ring-4 ring-white dark:ring-slate-900">
                          <HiOutlinePlusCircle className="h-5 w-5" />
                        </span>
                      </div>
                      <div className="flex min-w-0 flex-1 justify-between space-x-4 pt-1.5">
                        <div>
                          <p className="text-xs text-slate-800 dark:text-slate-200">
                            <span className="font-semibold">{log.username}</span> performed{' '}
                            <span className="font-semibold text-brand-600 dark:text-brand-400">{log.action}</span> on{' '}
                            <span className="font-mono text-[10px] bg-slate-50 dark:bg-slate-800 px-1 py-0.5 rounded">{log.module}</span>
                          </p>
                        </div>
                        <div className="whitespace-nowrap text-right text-[10px] text-slate-400 dark:text-slate-500">
                          {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              ))}
              {stats.latestActivities.length === 0 && (
                <p className="text-sm text-slate-400 py-4 text-center">No system activities recorded.</p>
              )}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
