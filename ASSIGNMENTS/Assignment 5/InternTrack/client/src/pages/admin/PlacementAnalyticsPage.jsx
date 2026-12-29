import { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CardSkeleton, StatCard } from '../../components/UI';
import api, { getApiErrorMessage } from '../../services/api';

const PIE_COLORS = ['#2563EB', '#4F46E5', '#06B6D4', '#16A34A', '#F59E0B', '#DC2626', '#64748B'];

export function PlacementAnalyticsPage() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await api.get('/admin/analytics');
        if (active) setAnalytics(res.data.analytics);
      } catch (err) {
        if (active) toast.error(getApiErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <CardSkeleton count={4} />;

  const stats = analytics?.selectionStats || {};
  const conversionRate =
    stats.totalApplications > 0
      ? `${((stats.selectedCount / stats.totalApplications) * 100).toFixed(1)}%`
      : '0%';

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold">Placement Analytics</h1>
          <p className="text-sm text-slate-500">
            Real-time MongoDB aggregation metrics across branches, companies, skills, and selections.
          </p>
        </div>
        <a
          href="/api/admin/export/applications.csv"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold self-start"
        >
          <Download size={16} /> Export CSV Report
        </a>
      </div>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Applications" value={stats.totalApplications ?? 0} accent="blue" />
        <StatCard label="Shortlisted" value={stats.shortlistedCount ?? 0} accent="cyan" />
        <StatCard label="Selected Offers" value={stats.selectedCount ?? 0} accent="green" />
        <StatCard label="Selection Rate" value={conversionRate} accent="indigo" />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="card-surface p-6">
          <h2 className="font-heading font-bold text-lg mb-4">Branch-Wise Applications</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={analytics?.branchDistribution || []}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="branch" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="applications" fill="#2563EB" radius={[6, 6, 0, 0]} />
                <Bar dataKey="selected" fill="#16A34A" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card-surface p-6">
          <h2 className="font-heading font-bold text-lg mb-4">Application Status Distribution</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={analytics?.statusDistribution || []}
                  dataKey="count"
                  nameKey="status"
                  cx="50%"
                  cy="44%"
                  innerRadius={38}
                  outerRadius={72}
                  paddingAngle={2}
                >
                  {(analytics?.statusDistribution || []).map((entry, idx) => (
                    <Cell key={entry.status} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card-surface p-6">
          <h2 className="font-heading font-bold text-lg mb-4">Top Requested Technical Skills</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={(analytics?.topSkills || []).slice(0, 8)} layout="vertical" margin={{ left: 30 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11 }} />
                <YAxis dataKey="skill" type="category" width={90} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="demandCount" fill="#4F46E5" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="card-surface p-6">
          <h2 className="font-heading font-bold text-lg mb-4">Category Opportunity Distribution</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={(analytics?.categoryDistribution || []).slice(0, 8)}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="category" tick={{ fontSize: 10 }} interval={0} angle={-18} textAnchor="end" height={60} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="opportunities" fill="#06B6D4" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
