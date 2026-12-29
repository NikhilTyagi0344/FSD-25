import { useEffect, useState } from 'react';
import { ArrowLeft, CalendarClock, Download, FileText, Undo2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useParams } from 'react-router-dom';
import { ApplicationTimeline } from '../components/ApplicationTimeline';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/UI';
import api, { getApiErrorMessage } from '../services/api';
import { formatDate, formatISTDateTime } from '../utils/formatters';

const WITHDRAWABLE = ['Applied', 'Under Review', 'Shortlisted', 'Interview Scheduled'];

export function ApplicationDetailsPage() {
  const { id } = useParams();
  const [application, setApplication] = useState(null);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmWithdraw, setConfirmWithdraw] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);

  async function loadDetails() {
    setLoading(true);
    try {
      const res = await api.get(`/applications/${id}`);
      setApplication(res.data.application);
      setInterviews(res.data.interviews || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDetails();
  }, [id]);

  async function handleWithdraw() {
    setWithdrawing(true);
    try {
      await api.patch(`/applications/${id}/withdraw`);
      toast.success('Application withdrawn.');
      setConfirmWithdraw(false);
      await loadDetails();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setWithdrawing(false);
    }
  }

  if (loading) {
    return <div className="card-surface p-8 animate-pulse h-80" />;
  }

  if (!application) {
    return <div className="p-8 text-center">Application not found.</div>;
  }

  return (
    <div className="space-y-6">
      <Link to="/student/applications" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600">
        <ArrowLeft size={16} /> Back to My Applications
      </Link>

      <section className="card-surface p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <StatusBadge status={application.status} />
            <span className="text-xs text-slate-500">Submitted {formatDate(application.createdAt)}</span>
          </div>
          <h1 className="font-heading text-2xl font-extrabold mt-2">{application.opportunity?.title}</h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {application.company?.name} · {application.opportunity?.location}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <a
            href={`/api/resumes/${application.resumeFileId}?download=true`}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <Download size={16} /> Resume PDF
          </a>
          {WITHDRAWABLE.includes(application.status) && (
            <button
              type="button"
              onClick={() => setConfirmWithdraw(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold cursor-pointer"
            >
              <Undo2 size={16} /> Withdraw
            </button>
          )}
        </div>
      </section>

      <section className="card-surface p-6">
        <h2 className="font-heading text-lg font-bold mb-4">Application Progress Timeline</h2>
        <ApplicationTimeline status={application.status} statusHistory={application.statusHistory} />
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="card-surface p-6 space-y-3">
          <h2 className="font-heading text-lg font-bold flex items-center gap-2">
            <FileText size={18} className="text-blue-600" /> Submitted Cover Letter &amp; Resume
          </h2>
          <p className="text-xs font-mono text-blue-600 dark:text-cyan-400">
            Attached file: {application.resumeFilename}
          </p>
          <p className="text-sm text-slate-600 dark:text-slate-300 whitespace-pre-line leading-relaxed">
            {application.coverLetter || 'No additional cover letter note was included.'}
          </p>
        </section>

        <section className="card-surface p-6 space-y-3">
          <h2 className="font-heading text-lg font-bold flex items-center gap-2">
            <CalendarClock size={18} className="text-indigo-600" /> Interview Details
          </h2>
          {interviews.length === 0 ? (
            <p className="text-sm text-slate-500">No interview has been scheduled for this application yet.</p>
          ) : (
            <div className="space-y-3">
              {interviews.map((intv) => (
                <div key={intv._id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm space-y-1">
                  <p className="font-bold text-blue-600 dark:text-cyan-400">
                    {formatISTDateTime(intv.scheduledAt)} ({intv.status})
                  </p>
                  <p>Mode: <strong>{intv.mode}</strong> · Duration: {intv.durationMinutes} mins</p>
                  <p>Venue / Link: <span className="font-mono text-xs">{intv.meetingLinkOrVenue}</span></p>
                  {intv.instructions && <p className="text-xs text-slate-500">{intv.instructions}</p>}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <ConfirmDialog
        open={confirmWithdraw}
        title="Confirm Withdrawal"
        message="Are you sure you want to withdraw this application?"
        confirmLabel="Withdraw Application"
        loading={withdrawing}
        onConfirm={handleWithdraw}
        onCancel={() => setConfirmWithdraw(false)}
      />
    </div>
  );
}
