import React, { useEffect, useState } from 'react';
import { ActivityLog } from '../types';
import api from '../services/api';
import { TableSkeleton } from '../components/Skeleton';
import EmptyState from '../components/EmptyState';
import toast from 'react-hot-toast';
import {
  HiOutlineSearch,
  HiOutlineRefresh,
  HiOutlineClock,
  HiOutlineChevronDown,
  HiOutlineChevronUp,
} from 'react-icons/hi';

const ActivityLogs: React.FC = () => {
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedModule, setSelectedModule] = useState('');
  const [expandedLogId, setExpandedLogId] = useState<string | null>(null);

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const response = await api.get<ActivityLog[]>('/api/activity-logs');
      setLogs(response.data);
    } catch (e: any) {
      console.error(e);
      toast.error('Failed to load activity logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, []);

  const toggleExpand = (id: string) => {
    setExpandedLogId(prev => (prev === id ? null : id));
  };

  // Filter list
  const filteredLogs = logs.filter(log => {
    const matchesSearch = search === '' ||
      (log.username && log.username.toLowerCase().includes(search.toLowerCase())) ||
      (log.action && log.action.toLowerCase().includes(search.toLowerCase())) ||
      (log.previousValue && log.previousValue.toLowerCase().includes(search.toLowerCase())) ||
      (log.updatedValue && log.updatedValue.toLowerCase().includes(search.toLowerCase()));

    const matchesModule = selectedModule === '' || log.module === selectedModule;

    return matchesSearch && matchesModule;
  });

  // Extract unique modules for dropdown filter
  const modules = Array.from(new Set(logs.map(l => l.module)));

  return (
    <div className="space-y-6 pb-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800 dark:text-white font-sans">System Audit Trails</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Trace security audit operations, profile edits, status changes, and user activities.
        </p>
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
            placeholder="Search username, description or action..."
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div>
            <select
              value={selectedModule}
              onChange={(e) => setSelectedModule(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              <option value="">All Modules</option>
              {modules.map(m => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <button
            onClick={fetchLogs}
            className="rounded-lg border border-slate-300 bg-white p-2 text-slate-700 shadow-sm hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            title="Refresh Logs"
          >
            <HiOutlineRefresh className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Main Logs Table */}
      {loading ? (
        <TableSkeleton rows={5} cols={5} />
      ) : filteredLogs.length === 0 ? (
        <EmptyState
          title="No activity logs found"
          description="We couldn't find any audit logs matching your current search parameters."
          type="search"
        />
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="overflow-x-auto">
            <table className="min-w-full table-auto border-collapse text-left text-sm text-slate-500 dark:text-slate-400">
              <thead className="bg-slate-50 text-xs font-bold uppercase tracking-wider text-slate-700 dark:bg-slate-800 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="w-10 px-4 py-3 xl:px-5"></th>
                  <th className="px-4 py-3 xl:px-5">Timestamp</th>
                  <th className="px-4 py-3 xl:px-5">User</th>
                  <th className="px-4 py-3 xl:px-5">Module</th>
                  <th className="px-4 py-3 xl:px-5">Action</th>
                  <th className="px-4 py-3 xl:px-5">Client IP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filteredLogs.map((log) => {
                  const isExpanded = expandedLogId === log.id;
                  const moduleColors: Record<string, string> = {
                    AUTH: 'bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400',
                    EMPLOYEE: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400',
                    USER: 'bg-purple-50 text-purple-700 dark:bg-purple-950/30 dark:text-purple-400',
                    SALARY: 'bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400',
                    DEPARTMENT: 'bg-pink-50 text-pink-700 dark:bg-pink-950/30 dark:text-pink-400',
                    DESIGNATION: 'bg-teal-50 text-teal-700 dark:bg-teal-950/30 dark:text-teal-400',
                  };
                  return (
                    <React.Fragment key={log.id}>
                      <tr
                        onClick={() => toggleExpand(log.id)}
                        className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors cursor-pointer"
                      >
                        <td className="px-4 py-3 xl:px-5">
                          {isExpanded ? <HiOutlineChevronUp className="h-4 w-4" /> : <HiOutlineChevronDown className="h-4 w-4" />}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-400 xl:px-5">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-bold text-slate-800 dark:text-white xl:px-5">
                          @{log.username}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 xl:px-5">
                          <span className={`inline-block rounded px-2 py-0.5 text-xs font-semibold ${moduleColors[log.module] || 'bg-slate-50 text-slate-700'}`}>
                            {log.module}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-700 dark:text-slate-300 xl:px-5">
                          {log.action}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-xs xl:px-5">
                          {log.ipAddress || '127.0.0.1'}
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr className="bg-slate-50/30 dark:bg-slate-900/30">
                          <td colSpan={6} className="px-4 py-4 xl:px-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                              <div className="space-y-1">
                                <p className="font-bold text-slate-400 uppercase tracking-wide">Previous State</p>
                                <pre className="bg-white border border-slate-100 rounded-lg p-3 overflow-x-auto text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 font-mono min-h-[50px] leading-relaxed">
                                  {log.previousValue || 'No previous state (Creation / Read operation)'}
                                </pre>
                              </div>
                              <div className="space-y-1">
                                <p className="font-bold text-slate-400 uppercase tracking-wide">Updated State</p>
                                <pre className="bg-white border border-slate-100 rounded-lg p-3 overflow-x-auto text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 font-mono min-h-[50px] leading-relaxed">
                                  {log.updatedValue || 'No updated state (Deletion / Read operation)'}
                                </pre>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default ActivityLogs;
