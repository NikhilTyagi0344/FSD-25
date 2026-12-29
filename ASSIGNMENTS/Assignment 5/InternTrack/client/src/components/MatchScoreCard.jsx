import { CheckCircle2, Info, Sparkles, XCircle } from 'lucide-react';

export function MatchScoreCard({ recommendation }) {
  if (!recommendation) return null;

  const {
    matchPercentage,
    matchingSkills = [],
    missingSkills = [],
    scoreBreakdown,
    disclaimer,
  } = recommendation;

  return (
    <div className="card-surface p-5 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Sparkles size={18} className="text-indigo-600 dark:text-cyan-400" />
          <h3 className="font-heading font-bold text-base text-slate-900 dark:text-white">
            Profile Alignment Breakdown
          </h3>
        </div>
        <span className="px-3 py-1 rounded-full text-sm font-extrabold bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-cyan-300">
          {matchPercentage}% Match
        </span>
      </div>

      {scoreBreakdown && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
          {[
            ['Skills (40%)', scoreBreakdown.skills],
            ['Preferred Role (20%)', scoreBreakdown.role],
            ['Academics (15%)', scoreBreakdown.academic],
            ['Location (10%)', scoreBreakdown.location],
            ['Work Mode (10%)', scoreBreakdown.workMode],
            ['Freshness (5%)', scoreBreakdown.freshness],
          ].map(([label, metric]) => (
            <div
              key={label}
              className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700"
            >
              <span className="block text-slate-500 dark:text-slate-400">{label}</span>
              <strong className="text-sm text-slate-900 dark:text-white">
                {metric?.earned ?? 0} / {metric?.max ?? 0}
              </strong>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
        <div>
          <p className="font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1 mb-1.5">
            <CheckCircle2 size={14} /> Matching Skills ({matchingSkills.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {matchingSkills.length ? (
              matchingSkills.map((s) => (
                <span
                  key={s}
                  className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 font-medium"
                >
                  {s}
                </span>
              ))
            ) : (
              <span className="text-slate-400">None matched yet</span>
            )}
          </div>
        </div>

        <div>
          <p className="font-semibold text-amber-700 dark:text-amber-400 flex items-center gap-1 mb-1.5">
            <XCircle size={14} /> Skills to Build ({missingSkills.length})
          </p>
          <div className="flex flex-wrap gap-1.5">
            {missingSkills.length ? (
              missingSkills.map((s) => (
                <span
                  key={s}
                  className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 font-medium"
                >
                  {s}
                </span>
              ))
            ) : (
              <span className="text-emerald-600 font-medium">All listed skills matched</span>
            )}
          </div>
        </div>
      </div>

      <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-start gap-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
        <Info size={14} className="shrink-0 mt-0.5" />
        <span>{disclaimer}</span>
      </p>
    </div>
  );
}
