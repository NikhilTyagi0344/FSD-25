import { Bookmark, Clock, MapPin, Sparkles, Wallet } from 'lucide-react';
import { Link } from 'react-router-dom';
import { daysRemaining, formatCompensation } from '../utils/formatters';
import { CompanyAvatar } from './CompanyAvatar';

export function OpportunityCard({ opportunity, onToggleSave, showMatch = true }) {
  const detailPath =
    opportunity.opportunityType === 'Placement'
      ? `/placement-drives/${opportunity._id}`
      : `/internships/${opportunity._id}`;

  const daysLeft = daysRemaining(opportunity.deadline);
  const match = opportunity.recommendation;

  return (
    <article className="card-surface p-5 flex flex-col justify-between hover:border-blue-400 dark:hover:border-blue-600 transition">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <CompanyAvatar company={opportunity.company} name={opportunity.companyName} />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-cyan-300">
                  {opportunity.opportunityType}
                </span>
                <span className="inline-block px-2 py-0.5 rounded-md text-[11px] font-medium bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {opportunity.workMode}
                </span>
              </div>
              <Link
                to={detailPath}
                className="mt-1.5 block font-heading font-bold text-base text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-cyan-400 line-clamp-1"
              >
                {opportunity.title}
              </Link>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                {opportunity.companyName}
              </p>
            </div>
          </div>

          {onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(opportunity)}
              aria-label={opportunity.isSaved ? 'Remove bookmark' : 'Save opportunity'}
              className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 cursor-pointer transition ${
                opportunity.isSaved
                  ? 'bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-950 dark:border-blue-700 dark:text-cyan-400'
                  : 'border-slate-200 dark:border-slate-700 text-slate-400 hover:text-blue-600'
              }`}
            >
              <Bookmark size={16} fill={opportunity.isSaved ? 'currentColor' : 'none'} />
            </button>
          )}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-1.5 truncate">
            <MapPin size={14} className="text-slate-400 shrink-0" />
            <span className="truncate">{opportunity.location}</span>
          </div>
          <div className="flex items-center gap-1.5 truncate">
            <Wallet size={14} className="text-slate-400 shrink-0" />
            <span className="font-semibold text-slate-800 dark:text-slate-100">
              {formatCompensation(opportunity)}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Clock size={14} className="text-slate-400 shrink-0" />
            <span>
              {opportunity.opportunityType === 'Placement'
                ? 'Full-Time Role'
                : `${opportunity.durationMonths} months`}
            </span>
          </div>
          <div className="text-right">
            <span
              className={`font-semibold ${
                daysLeft <= 5 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {daysLeft > 0 ? `${daysLeft}d left` : 'Closing today'}
            </span>
          </div>
        </div>

        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {(opportunity.requiredSkills || []).slice(0, 4).map((skill) => (
            <span
              key={skill}
              className="px-2 py-0.5 rounded-lg text-[11px] font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
        {showMatch && match ? (
          <span className="inline-flex items-center gap-1 text-xs font-bold text-indigo-600 dark:text-cyan-400">
            <Sparkles size={13} />
            {match.matchPercentage}% Profile Match
          </span>
        ) : (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Min CGPA: {Number(opportunity.minCgpa || 0).toFixed(1)}
          </span>
        )}
        <Link
          to={detailPath}
          className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold transition"
        >
          View Details
        </Link>
      </div>
    </article>
  );
}
