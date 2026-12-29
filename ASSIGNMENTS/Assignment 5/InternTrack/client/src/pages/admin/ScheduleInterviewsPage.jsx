import { useEffect, useState } from 'react';
import { CalendarPlus, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { CardSkeleton } from '../../components/UI';
import api, { getApiErrorMessage } from '../../services/api';
import { formatISTDateTime } from '../../utils/formatters';

export function ScheduleInterviewsPage() {
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const defaultTime = new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 16);
  const [form, setForm] = useState({
    applicationId: '',
    scheduledAt: defaultTime,
    durationMinutes: 45,
    mode: 'Online',
    meetingLinkOrVenue: 'https://meet.example.com/interntrack-panel',
    instructions: 'Join 10 minutes early and keep your resume ready.',
  });

  async function loadAll() {
    setLoading(true);
    try {
      const [appRes, intRes] = await Promise.all([
        api.get('/admin/applications'),
        api.get('/interviews'),
      ]);
      const schedulable = (appRes.data.applications || []).filter((a) =>
        ['Applied', 'Under Review', 'Shortlisted'].includes(a.status)
      );
      setApplications(schedulable);
      setInterviews(intRes.data.interviews || []);
      if (schedulable[0] && !form.applicationId) {
        setForm((p) => ({ ...p, applicationId: schedulable[0]._id }));
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleSchedule(e) {
    e.preventDefault();
    try {
      await api.post('/interviews', {
        ...form,
        scheduledAt: new Date(form.scheduledAt).toISOString(),
        durationMinutes: Number(form.durationMinutes),
      });
      toast.success('Interview scheduled and student notified!');
      await loadAll();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  async function handleCancel(id) {
    try {
      await api.patch(`/interviews/${id}`, { status: 'Cancelled' });
      toast.success('Interview cancelled.');
      await loadAll();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  if (loading) return <CardSkeleton count={2} />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold">Schedule Interviews</h1>
        <p className="text-sm text-slate-500">
          Assign interview slots with automatic student conflict detection and IST notifications.
        </p>
      </div>

      <section className="card-surface p-6">
        <h2 className="font-heading font-bold text-lg flex items-center gap-2 mb-4">
          <CalendarPlus size={18} className="text-blue-600" /> Create Interview Slot
        </h2>
        {applications.length === 0 ? (
          <p className="text-sm text-slate-500">
            No pending or shortlisted applications available for scheduling.
          </p>
        ) : (
          <form onSubmit={handleSchedule} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Candidate Application</label>
              <select
                value={form.applicationId}
                onChange={(e) => setForm({ ...form, applicationId: e.target.value })}
                className="input-field text-sm"
                required
              >
                {applications.map((a) => (
                  <option key={a._id} value={a._id}>
                    {a.student?.name} ({a.student?.rollNumber}) — {a.opportunity?.title} ({a.status})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Date &amp; Time</label>
              <input
                type="datetime-local"
                value={form.scheduledAt}
                onChange={(e) => setForm({ ...form, scheduledAt: e.target.value })}
                className="input-field text-sm"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Mode</label>
                <select value={form.mode} onChange={(e) => setForm({ ...form, mode: e.target.value })} className="input-field text-sm">
                  <option value="Online">Online</option>
                  <option value="In-Person">In-Person</option>
                  <option value="Phone">Phone</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Duration (mins)</label>
                <input
                  type="number"
                  min="15"
                  max="180"
                  value={form.durationMinutes}
                  onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
                  className="input-field text-sm"
                />
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Meeting Link or Venue</label>
              <input
                type="text"
                value={form.meetingLinkOrVenue}
                onChange={(e) => setForm({ ...form, meetingLinkOrVenue: e.target.value })}
                className="input-field text-sm"
                required
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold uppercase text-slate-500 mb-1">Instructions</label>
              <textarea
                rows={2}
                value={form.instructions}
                onChange={(e) => setForm({ ...form, instructions: e.target.value })}
                className="input-field text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <button type="submit" className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer">
                Schedule Interview
              </button>
            </div>
          </form>
        )}
      </section>

      <section className="card-surface overflow-x-auto">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="font-heading font-bold text-lg">Scheduled Interviews ({interviews.length})</h2>
        </div>
        <table className="w-full text-left border-collapse min-w-[700px]">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-bold uppercase text-slate-500">
              <th className="py-3 px-4">Student</th>
              <th className="py-3 px-4">Role / Company</th>
              <th className="py-3 px-4">IST Timing</th>
              <th className="py-3 px-4">Mode / Venue</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
            {interviews.map((i) => (
              <tr key={i._id}>
                <td className="py-3 px-4 font-bold">{i.student?.name}</td>
                <td className="py-3 px-4 text-xs">{i.opportunity?.title} · {i.company?.name}</td>
                <td className="py-3 px-4 text-xs font-semibold text-blue-600 dark:text-cyan-400">{formatISTDateTime(i.scheduledAt)}</td>
                <td className="py-3 px-4 text-xs">{i.mode}: {i.meetingLinkOrVenue}</td>
                <td className="py-3 px-4 text-xs font-semibold">{i.status}</td>
                <td className="py-3 px-4 text-right">
                  {['Scheduled', 'Rescheduled'].includes(i.status) && (
                    <button
                      type="button"
                      onClick={() => handleCancel(i._id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 text-xs font-semibold cursor-pointer"
                    >
                      <XCircle size={13} /> Cancel
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
