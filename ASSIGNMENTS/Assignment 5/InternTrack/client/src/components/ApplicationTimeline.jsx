import { Check, Circle, XCircle } from 'lucide-react';
import { formatISTDateTime } from '../utils/formatters';

const ORDERED_STAGES = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
];

export function ApplicationTimeline({ status, statusHistory = [] }) {
  const isTerminalNegative = status === 'Rejected' || status === 'Withdrawn';
  const currentIdx = ORDERED_STAGES.indexOf(status);

  return (
    <div className="space-y-6">
      {/* Horizontal Stage Stepper */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {ORDERED_STAGES.map((stage, idx) => {
          const completed = !isTerminalNegative && currentIdx >= idx;
          const isCurrent = status === stage;
          return (
            <div
              key={stage}
              className={`p-3 rounded-xl border text-center transition ${
                completed
                  ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/40'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50 opacity-75'
              }`}
            >
              <div className="flex justify-center mb-1.5">
                {completed ? (
                  <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center">
                    <Check size={14} />
                  </span>
                ) : (
                  <Circle size={22} className="text-slate-300 dark:text-slate-600" />
                )}
              </div>
              <p
                className={`text-xs font-bold ${
                  isCurrent
                    ? 'text-blue-700 dark:text-cyan-400'
                    : 'text-slate-700 dark:text-slate-300'
                }`}
              >
                {stage}
              </p>
            </div>
          );
        })}
      </div>

      {isTerminalNegative && (
        <div className="p-3.5 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 flex items-center gap-2.5 text-sm font-semibold text-rose-700 dark:text-rose-300">
          <XCircle size={18} />
          <span>Application closed with status: {status}</span>
        </div>
      )}

      {/* Chronological History Log */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Activity History
        </h4>
        <ol className="relative border-l-2 border-slate-200 dark:border-slate-800 pl-5 space-y-4">
          {statusHistory.map((entry, index) => (
            <li key={`${entry.status}-${index}`} className="relative">
              <span className="absolute -left-[25px] top-1 w-3 h-3 rounded-full bg-blue-600 ring-4 ring-white dark:ring-slate-900" />
              <p className="text-sm font-bold text-slate-900 dark:text-white">{entry.status}</p>
              {entry.note && (
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">{entry.note}</p>
              )}
              <span className="text-[11px] text-slate-400 block mt-0.5">
                {formatISTDateTime(entry.updatedAt)}
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
