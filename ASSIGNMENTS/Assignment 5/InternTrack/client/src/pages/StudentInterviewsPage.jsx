import { useEffect, useState } from 'react';
import { CalendarClock, Clock, ExternalLink, MapPin, Video } from 'lucide-react';
import toast from 'react-hot-toast';
import { EmptyState } from '../components/EmptyState';
import { CardSkeleton } from '../components/UI';
import api, { getApiErrorMessage } from '../services/api';
import { formatISTDateTime } from '../utils/formatters';

export function StudentInterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadInterviews() {
      setLoading(true);
      try {
        const res = await api.get('/interviews/my');
        if (active) setInterviews(res.data.interviews || []);
      } catch (err) {
        if (active) toast.error(getApiErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadInterviews();
    return () => {
      active = false;
    };
  }, []);

  const now = Date.now();
  const upcoming = interviews.filter(
    (i) => new Date(i.scheduledAt).getTime() >= now && ['Scheduled', 'Rescheduled'].includes(i.status)
  );
  const history = interviews.filter((i) => !upcoming.includes(i));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-slate-900 dark:text-white">
          Interview Schedule
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          All scheduled and past interview sessions displayed in Indian Standard Time (IST).
        </p>
      </div>

      {loading ? (
        <CardSkeleton count={2} />
      ) : interviews.length === 0 ? (
        <EmptyState
          title="No interviews scheduled"
          description="When the placement team schedules an interview for your shortlisted applications, it will appear here."
        />
      ) : (
        <div className="space-y-8">
          <section className="space-y-3">
            <h2 className="font-heading text-lg font-bold">Upcoming Interviews ({upcoming.length})</h2>
            {upcoming.length === 0 ? (
              <p className="text-sm text-slate-500">No upcoming sessions at the moment.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {upcoming.map((intv) => (
                  <article key={intv._id} className="card-surface p-5 border-l-4 border-l-blue-600 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-heading font-bold text-base">{intv.opportunity?.title}</h3>
                        <p className="text-xs font-semibold text-blue-600 dark:text-cyan-400">
                          {intv.company?.name}
                        </p>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                        {intv.status}
                      </span>
                    </div>

                    <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                      <p className="flex items-center gap-1.5 font-semibold text-slate-900 dark:text-white">
                        <CalendarClock size={14} className="text-blue-600" />
                        {formatISTDateTime(intv.scheduledAt)}
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Clock size={14} className="text-slate-400" />
                        Duration: {intv.durationMinutes} minutes · Mode: {intv.mode}
                      </p>
                      <p className="flex items-center gap-1.5">
                        {intv.mode === 'Online' ? <Video size={14} className="text-slate-400" /> : <MapPin size={14} className="text-slate-400" />}
                        {intv.meetingLinkOrVenue.startsWith('http') ? (
                          <a href={intv.meetingLinkOrVenue} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline inline-flex items-center gap-1">
                            Join Meeting Link <ExternalLink size={12} />
                          </a>
                        ) : (
                          <span>{intv.meetingLinkOrVenue}</span>
                        )}
                      </p>
                    </div>
                    {intv.instructions && (
                      <p className="text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
                        {intv.instructions}
                      </p>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>

          {history.length > 0 && (
            <section className="space-y-3">
              <h2 className="font-heading text-lg font-bold">Interview History ({history.length})</h2>
              <div className="card-surface divide-y divide-slate-100 dark:divide-slate-800">
                {history.map((intv) => (
                  <div key={intv._id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
                    <div>
                      <p className="font-bold">{intv.opportunity?.title}</p>
                      <p className="text-xs text-slate-500">
                        {intv.company?.name} · {formatISTDateTime(intv.scheduledAt)}
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 self-start">
                      {intv.status}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
