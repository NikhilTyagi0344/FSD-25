import { useEffect, useState } from 'react';
import {
  Activity,
  Award,
  Briefcase,
  Building2,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  Megaphone,
  MessageSquare,
  Users,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { CardSkeleton, StatCard, StatusBadge } from '../../components/UI';
import api, { getApiErrorMessage } from '../../services/api';
import { formatISTDateTime } from '../../utils/formatters';

export function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [sending, setSending] = useState(false);

  async function loadAdminOverview() {
    setLoading(true);
    try {
      const [dashRes, fbRes] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/feedback'),
      ]);
      setData(dashRes.data);
      setFeedback((fbRes.data.feedback || []).slice(0, 5));
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdminOverview();
  }, []);

  async function handleBroadcast(e) {
    e.preventDefault();
    if (!broadcastTitle.trim() || !broadcastMsg.trim()) return;
    setSending(true);
    try {
      const res = await api.post('/admin/notifications/broadcast', {
        title: broadcastTitle,
        message: broadcastMsg,
      });
      toast.success(res.data.message);
      setBroadcastTitle('');
      setBroadcastMsg('');
      await loadAdminOverview();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setSending(false);
    }
  }

  async function handleFeedbackReply(id, reply) {
    if (!reply?.trim()) return;
    try {
      await api.patch(`/feedback/${id}`, { status: 'Resolved', adminReply: reply });
      toast.success('Feedback marked resolved.');
      await loadAdminOverview();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  if (loading) return <CardSkeleton count={6} />;

  const m = data?.metrics || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Placement Administration Dashboard
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Centralized view of students, companies, drives, applications, and interview activity.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link to="/admin/internships" className="px-4 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold">
            + Publish Role
          </Link>
          <Link to="/admin/analytics" className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold">
            View Analytics
          </Link>
        </div>
      </div>

      {/* 8 Admin KPI Metrics */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard label="Total Students" value={m.totalStudents ?? 0} icon={Users} accent="blue" />
        <StatCard label="Total Companies" value={m.totalCompanies ?? 0} icon={Building2} accent="indigo" />
        <StatCard label="Active Internships" value={m.activeInternships ?? 0} icon={Briefcase} accent="cyan" />
        <StatCard label="Active Placement Drives" value={m.activeDrives ?? 0} icon={GraduationCap} accent="blue" />
        <StatCard label="Total Applications" value={m.totalApplications ?? 0} icon={ClipboardList} accent="indigo" />
        <StatCard label="Shortlisted Students" value={m.shortlistedStudents ?? 0} icon={CheckCircle2} accent="cyan" />
        <StatCard label="Scheduled Interviews" value={m.scheduledInterviews ?? 0} icon={CalendarClock} accent="amber" />
        <StatCard label="Selected Students" value={m.selectedStudents ?? 0} icon={Award} accent="green" />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Applications */}
        <section className="lg:col-span-7 card-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-lg font-bold">Recent Applications</h2>
            <Link to="/admin/applications" className="text-xs font-semibold text-blue-600 hover:underline">
              Review all →
            </Link>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {(data?.recentApplications || []).map((app) => (
              <div key={app._id} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-bold truncate">
                    {app.student?.name} ({app.student?.rollNumber})
                  </p>
                  <p className="text-xs text-slate-500 truncate">
                    {app.opportunity?.title} · {app.opportunity?.companyName}
                  </p>
                </div>
                <StatusBadge status={app.status} />
              </div>
            ))}
          </div>
        </section>

        {/* Broadcast Notification */}
        <section className="lg:col-span-5 card-surface p-6">
          <h2 className="font-heading text-lg font-bold flex items-center gap-2 mb-3">
            <Megaphone size={18} className="text-blue-600" /> Broadcast Notification
          </h2>
          <form onSubmit={handleBroadcast} className="space-y-3">
            <input
              type="text"
              value={broadcastTitle}
              onChange={(e) => setBroadcastTitle(e.target.value)}
              placeholder="Announcement title"
              className="input-field text-sm"
              required
            />
            <textarea
              rows={3}
              value={broadcastMsg}
              onChange={(e) => setBroadcastMsg(e.target.value)}
              placeholder="Message to all active registered students..."
              className="input-field text-sm"
              required
            />
            <button
              type="submit"
              disabled={sending}
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
            >
              {sending ? 'Sending...' : 'Send Notification'}
            </button>
          </form>
        </section>
      </div>

      {/* Feedback & Activity Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="card-surface p-6 space-y-3">
          <h2 className="font-heading text-lg font-bold flex items-center gap-2">
            <MessageSquare size={18} className="text-indigo-600" /> Recent Student Feedback
          </h2>
          {feedback.length === 0 ? (
            <p className="text-sm text-slate-500">No feedback messages submitted yet.</p>
          ) : (
            <div className="space-y-3">
              {feedback.map((fb) => (
                <div key={fb._id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <strong className="text-sm">{fb.subject}</strong>
                    <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-cyan-300 font-semibold">
                      {fb.status}
                    </span>
                  </div>
                  <p className="text-slate-600 dark:text-slate-300">{fb.message}</p>
                  <p className="text-slate-400">From: {fb.name} ({fb.email})</p>
                  {fb.status !== 'Resolved' && (
                    <button
                      type="button"
                      onClick={() => handleFeedbackReply(fb._id, 'Reviewed and acknowledged by Placement Cell.')}
                      className="text-blue-600 font-semibold hover:underline cursor-pointer"
                    >
                      Mark Resolved
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card-surface p-6 space-y-3">
          <h2 className="font-heading text-lg font-bold flex items-center gap-2">
            <Activity size={18} className="text-emerald-600" /> Recent System Activity Logs
          </h2>
          <div className="space-y-2.5">
            {(data?.recentLogs || []).map((log) => (
              <div key={log._id} className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs">
                <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                  <span>{log.action}</span>
                  <span className="text-[11px] font-normal text-slate-400">{formatISTDateTime(log.createdAt)}</span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 mt-0.5">{log.details}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
