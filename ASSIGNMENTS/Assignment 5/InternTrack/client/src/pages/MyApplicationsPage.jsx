import { useEffect, useState } from 'react';
import { Calendar, Eye, Undo2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { CardSkeleton, StatusBadge } from '../components/UI';
import api, { getApiErrorMessage } from '../services/api';
import { formatDate } from '../utils/formatters';

const STATUS_TABS = ['All', 'Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Selected', 'Rejected', 'Withdrawn'];
const WITHDRAWABLE = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled'];

export function MyApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [withdrawTarget, setWithdrawTarget] = useState(null);
  const [withdrawing, setWithdrawing] = useState(false);

  async function loadApplications() {
    setLoading(true);
    try {
      const q = statusFilter !== 'All' ? `?status=${encodeURIComponent(statusFilter)}` : '';
      const res = await api.get(`/applications/my${q}`);
      setApplications(res.data.applications || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadApplications();
  }, [statusFilter]);

  async function handleConfirmWithdraw() {
    if (!withdrawTarget) return;
    setWithdrawing(true);
    try {
      await api.patch(`/applications/${withdrawTarget._id}/withdraw`);
      toast.success('Application withdrawn.');
      setWithdrawTarget(null);
      await loadApplications();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setWithdrawing(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-slate-900 dark:text-white">
            My Applications
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track status progression, interview schedules, and withdraw pending submissions.
          </p>
        </div>
        <Link to="/internships" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold self-start">
          + Apply to New Role
        </Link>
      </div>

      {/* Status Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border cursor-pointer transition ${
              statusFilter === tab
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <CardSkeleton count={3} />
      ) : applications.length === 0 ? (
        <EmptyState
          title="No applications found"
          description="Explore open internships or placement drives and submit your first application."
          actionLabel="Explore Opportunities"
          onAction={() => (window.location.href = '/internships')}
        />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-bold uppercase text-slate-500">
                <th className="py-3.5 px-4">Role &amp; Organization</th>
                <th className="py-3.5 px-4">Type</th>
                <th className="py-3.5 px-4">Applied On</th>
                <th className="py-3.5 px-4">Resume</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {applications.map((app) => (
                <tr key={app._id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900 dark:text-white">{app.opportunity?.title}</p>
                    <p className="text-xs text-slate-500">{app.company?.name}</p>
                  </td>
                  <td className="py-3.5 px-4 text-xs font-medium">{app.opportunity?.opportunityType}</td>
                  <td className="py-3.5 px-4 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1"><Calendar size={13} /> {formatDate(app.createdAt)}</span>
                  </td>
                  <td className="py-3.5 px-4 text-xs font-mono text-blue-600 dark:text-cyan-400">
                    {app.resumeFilename}
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={app.status} />
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        to={`/student/applications/${app._id}`}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold hover:bg-slate-200"
                      >
                        <Eye size={14} /> Details
                      </Link>
                      {WITHDRAWABLE.includes(app.status) && (
                        <button
                          type="button"
                          onClick={() => setWithdrawTarget(app)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
                        >
                          <Undo2 size={14} /> Withdraw
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(withdrawTarget)}
        title="Withdraw Application"
        message={`Withdraw your application for ${withdrawTarget?.opportunity?.title} at ${withdrawTarget?.company?.name}? This action cannot be reversed.`}
        confirmLabel="Yes, Withdraw"
        loading={withdrawing}
        onConfirm={handleConfirmWithdraw}
        onCancel={() => setWithdrawTarget(null)}
      />
    </div>
  );
}
