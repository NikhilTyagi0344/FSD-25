import { useEffect, useState } from 'react';
import { Download, Eye, Search, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { CardSkeleton, StatusBadge } from '../../components/UI';
import api, { getApiErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';

const REVIEW_STATUSES = ['Under Review', 'Shortlisted', 'Selected', 'Rejected'];

export function ManageApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewName, setPreviewName] = useState('');

  async function loadApplications() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.set('status', statusFilter);
      if (q.trim()) params.set('q', q.trim());
      const res = await api.get(`/admin/applications?${params.toString()}`);
      setApplications(res.data.applications || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const t = setTimeout(loadApplications, 200);
    return () => clearTimeout(t);
  }, [statusFilter, q]);

  async function updateStatus(appId, nextStatus) {
    try {
      await api.patch(`/admin/applications/${appId}/status`, { status: nextStatus });
      toast.success(`Application updated to ${nextStatus}`);
      await loadApplications();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  async function openCandidateResume(app) {
    try {
      const res = await api.get(`/resumes/${app.resumeFileId}`, { responseType: 'blob' });
      const blob = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(blob);
      setPreviewName(`${app.student?.name} — ${app.resumeFilename}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Unable to preview resume.'));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold">Manage Applications</h1>
          <p className="text-sm text-slate-500">
            Review student applications, inspect authorized GridFS resumes, and update selection stages.
          </p>
        </div>

        <div className="flex flex-wrap lg:flex-nowrap items-center gap-2.5 shrink-0">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Student, roll, role..."
              className="input-field !pl-9 text-sm !w-52"
            />
          </div>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field text-sm !w-40">
            <option value="">All Statuses</option>
            {['Applied', ...REVIEW_STATUSES, 'Interview Scheduled', 'Withdrawn'].map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
          <a
            href="/api/admin/export/applications.csv"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold whitespace-nowrap"
          >
            <Download size={15} /> Export CSV
          </a>
        </div>
      </div>

      {loading ? (
        <CardSkeleton count={3} />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-bold uppercase text-slate-500">
                <th className="py-3.5 px-4">Candidate</th>
                <th className="py-3.5 px-4">Opportunity</th>
                <th className="py-3.5 px-4">CGPA / Branch</th>
                <th className="py-3.5 px-4">Submitted</th>
                <th className="py-3.5 px-4">Resume</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Update Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {applications.map((app) => (
                <tr key={app._id}>
                  <td className="py-3.5 px-4">
                    <p className="font-bold">{app.student?.name}</p>
                    <p className="text-xs text-slate-500">{app.student?.rollNumber}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-semibold">{app.opportunity?.title}</p>
                    <p className="text-xs text-slate-500">{app.opportunity?.companyName}</p>
                  </td>
                  <td className="py-3.5 px-4 text-xs">
                    {app.student?.cgpa ?? '—'} · {app.student?.branch || '—'}
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-500">{formatDate(app.createdAt)}</td>
                  <td className="py-3.5 px-4">
                    <button
                      type="button"
                      onClick={() => openCandidateResume(app)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-cyan-300 text-xs font-semibold whitespace-nowrap cursor-pointer"
                    >
                      <Eye size={13} /> View PDF
                    </button>
                  </td>
                  <td className="py-3.5 px-4"><StatusBadge status={app.status} /></td>
                  <td className="py-3.5 px-4 text-right">
                    {app.status === 'Withdrawn' ? (
                      <span className="text-xs text-slate-400">Withdrawn by student</span>
                    ) : (
                      <select
                        value=""
                        onChange={(e) => e.target.value && updateStatus(app._id, e.target.value)}
                        aria-label={`Change status for ${app.student?.name}`}
                        className="input-field !w-40 text-xs py-1.5"
                      >
                        <option value="">Set status...</option>
                        {REVIEW_STATUSES.map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {previewUrl && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4" onClick={() => setPreviewUrl('')}>
          <div className="card-surface w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="px-5 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 className="font-heading font-bold text-sm">{previewName}</h2>
              <button type="button" onClick={() => setPreviewUrl('')} className="cursor-pointer"><X size={20} /></button>
            </div>
            <iframe title={previewName} src={previewUrl} className="flex-1 w-full bg-slate-200" />
          </div>
        </div>
      )}
    </div>
  );
}
