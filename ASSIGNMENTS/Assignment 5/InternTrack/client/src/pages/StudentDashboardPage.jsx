import { useEffect, useState } from 'react';
import {
  Award,
  Bell,
  Bookmark,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Compass,
  FileText,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { OpportunityCard } from '../components/OpportunityCard';
import { CardSkeleton, StatCard, StatusBadge } from '../components/UI';
import api from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { formatDate, formatISTDateTime } from '../utils/formatters';

export function StudentDashboardPage() {
  const { user } = useAuthStore();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadDashboard() {
      setLoading(true);
      try {
        const res = await api.get('/students/dashboard');
        if (active) setData(res.data);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <CardSkeleton count={6} />;
  }

  const m = data?.metrics || {};
  const statusChart = data?.statusChart || [];
  const recommendations = data?.recommendations || [];
  const recentApplications = data?.recentApplications || [];
  const upcomingInterviews = data?.upcomingInterviews || [];
  const upcomingDeadlines = data?.upcomingDeadlines || [];
  const notifications = data?.notifications || [];

  return (
    <div className="space-y-6">
      {/* Welcome Banner + Quick Actions */}
      <section className="card-surface p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-0">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-cyan-200">
            Student Workspace
          </span>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold mt-1">
            Welcome back, {user?.name?.split(' ')[0]}
          </h1>
          <p className="text-sm text-blue-100 mt-1">
            {user?.branch || 'Update branch'} · {user?.graduationYear ? `Class of ${user.graduationYear}` : 'Add batch year'} · Profile {m.profileCompletion ?? user?.profileCompletion ?? 0}% complete
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/internships"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white text-blue-700 text-sm font-bold hover:bg-blue-50 transition"
          >
            <Compass size={16} /> Explore Roles
          </Link>
          <Link
            to="/student/resumes"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold transition"
          >
            <FileText size={16} /> Manage Resumes
          </Link>
          <Link
            to="/student/profile/edit"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-sm font-semibold transition"
          >
            <UserCheck size={16} /> Edit Profile
          </Link>
        </div>
      </section>

      {/* 6 KPI Stat Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <StatCard label="Total Applications" value={m.totalApplications ?? 0} icon={ClipboardList} accent="blue" />
        <StatCard label="Shortlisted" value={m.shortlisted ?? 0} icon={CheckCircle2} accent="cyan" />
        <StatCard label="Interviews Scheduled" value={m.interviewsScheduled ?? 0} icon={CalendarClock} accent="amber" />
        <StatCard label="Selected" value={m.selected ?? 0} icon={Award} accent="green" />
        <StatCard label="Saved Opportunities" value={m.savedOpportunities ?? 0} icon={Bookmark} accent="indigo" />
        <StatCard
          label="Profile Completion"
          value={`${m.profileCompletion ?? 0}%`}
          icon={UserCheck}
          accent="blue"
          helper={m.profileCompletion < 100 ? 'Complete remaining fields for better matches' : 'All key sections completed'}
        />
      </section>

      {/* Chart + Upcoming Interviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 card-surface p-6">
          <h2 className="font-heading text-lg font-bold mb-1">Application Progress Breakdown</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
            Live counts grouped across your submitted application stages.
          </p>
          {statusChart.length === 0 ? (
            <p className="text-sm text-slate-500 py-12 text-center">
              Apply to internships or placement drives to visualize your progress chart.
            </p>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={statusChart} margin={{ top: 10, right: 10, left: -16, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                  <XAxis dataKey="status" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#2563EB" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="lg:col-span-5 card-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-lg font-bold">Upcoming Interviews</h2>
            <Link to="/student/interviews" className="text-xs font-semibold text-blue-600 dark:text-cyan-400 hover:underline">
              Schedule →
            </Link>
          </div>
          {upcomingInterviews.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 py-6">
              No upcoming interviews scheduled yet.
            </p>
          ) : (
            <div className="space-y-3">
              {upcomingInterviews.map((intv) => (
                <div key={intv._id} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
                  <p className="font-bold text-sm text-slate-900 dark:text-white">
                    {intv.opportunity?.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{intv.company?.name}</p>
                  <p className="mt-1.5 text-xs font-semibold text-blue-600 dark:text-cyan-400">
                    {formatISTDateTime(intv.scheduledAt)} · {intv.mode}
                  </p>
                </div>
              ))}
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between mb-2.5">
              <h3 className="font-heading font-bold text-sm flex items-center gap-1.5">
                <Bell size={15} className="text-blue-600" /> Recent Notifications
              </h3>
              <Link to="/student/notifications" className="text-xs font-semibold text-blue-600 hover:underline">
                View all
              </Link>
            </div>
            <div className="space-y-2">
              {notifications.slice(0, 3).map((n) => (
                <Link
                  key={n._id}
                  to={n.link || '/student/notifications'}
                  className="block p-2.5 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 text-xs"
                >
                  <p className="font-semibold text-slate-900 dark:text-white truncate">{n.title}</p>
                  <p className="text-slate-500 dark:text-slate-400 truncate">{n.message}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Recommended Opportunities */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-heading text-xl font-bold flex items-center gap-2">
              <Sparkles size={19} className="text-indigo-600 dark:text-cyan-400" />
              Recommended for You
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Eligible open roles ranked by skill, role, academic, location, and work-mode alignment.
            </p>
          </div>
          <Link to="/internships" className="text-sm font-semibold text-blue-600 dark:text-cyan-400 hover:underline">
            Browse all →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {recommendations.map((opp) => (
            <OpportunityCard key={opp._id} opportunity={opp} showMatch />
          ))}
        </div>
      </section>

      {/* Recent Applications + Application Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 card-surface p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-lg font-bold">Recent Applications</h2>
            <Link to="/student/applications" className="text-xs font-semibold text-blue-600 hover:underline">
              View all →
            </Link>
          </div>
          {recentApplications.length === 0 ? (
            <p className="text-sm text-slate-500">You have not submitted any applications yet.</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentApplications.map((app) => (
                <Link
                  key={app._id}
                  to={`/student/applications/${app._id}`}
                  className="py-3 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/50 px-2 rounded-lg"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                      {app.opportunity?.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {app.company?.name} · Applied {formatDate(app.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={app.status} />
                </Link>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 card-surface p-6">
          <h2 className="font-heading text-lg font-bold mb-4">Closing Soon Deadlines</h2>
          <div className="space-y-3">
            {upcomingDeadlines.map((opp) => (
              <Link
                key={opp._id}
                to={opp.opportunityType === 'Placement' ? `/placement-drives/${opp._id}` : `/internships/${opp._id}`}
                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 hover:border-blue-400 border border-transparent transition"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold truncate">{opp.title}</p>
                  <p className="text-xs text-slate-500 truncate">{opp.companyName}</p>
                </div>
                <span className="text-xs font-bold text-amber-600 dark:text-amber-400 shrink-0">
                  {formatDate(opp.deadline)}
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
