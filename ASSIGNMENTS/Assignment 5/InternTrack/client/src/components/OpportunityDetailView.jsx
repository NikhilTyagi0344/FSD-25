import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  GraduationCap,
  MapPin,
  Users,
  Wallet,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CompanyAvatar } from '../components/CompanyAvatar';
import { MatchScoreCard } from '../components/MatchScoreCard';
import api, { getApiErrorMessage } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { formatCompensation, formatDate } from '../utils/formatters';

export function OpportunityDetailView({ backTo = '/internships', backLabel = 'Back to Internships' }) {
  const { id } = useParams();
  const { user } = useAuthStore();
  const navigate = useNavigate();

  const [opportunity, setOpportunity] = useState(null);
  const [studentContext, setStudentContext] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadDetail() {
      setLoading(true);
      try {
        const res = await api.get(`/opportunities/${id}`);
        if (!active) return;
        setOpportunity(res.data.opportunity);
        setStudentContext(res.data.studentContext);
      } catch (err) {
        if (active) toast.error(getApiErrorMessage(err, 'Unable to load opportunity details.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadDetail();
    return () => {
      active = false;
    };
  }, [id]);

  async function toggleBookmark() {
    if (!user || user.role !== 'student') {
      navigate('/login');
      return;
    }
    try {
      if (studentContext?.isSaved) {
        await api.delete(`/saved/${opportunity._id}`);
        setStudentContext((p) => ({ ...p, isSaved: false }));
        toast.success('Removed from Saved Opportunities.');
      } else {
        await api.post(`/saved/${opportunity._id}`);
        setStudentContext((p) => ({ ...p, isSaved: true }));
        toast.success('Saved to your bookmarks.');
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="card-surface p-8 animate-pulse h-80" />
      </div>
    );
  }

  if (!opportunity) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-heading text-2xl font-bold">Opportunity Not Found</h1>
        <Link to={backTo} className="mt-4 inline-block text-blue-600 font-semibold hover:underline">
          {backLabel}
        </Link>
      </div>
    );
  }

  const eligibility = studentContext?.eligibility;
  const alreadyApplied = studentContext?.alreadyApplied;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <Link
        to={backTo}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600"
      >
        <ArrowLeft size={16} /> {backLabel}
      </Link>

      {/* Main Header Card */}
      <section className="card-surface p-6 sm:p-8">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
          <div className="flex items-start gap-4">
            <CompanyAvatar company={opportunity.company} name={opportunity.companyName} size="lg" />
            <div>
              <div className="flex flex-wrap gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-cyan-300">
                  {opportunity.opportunityType}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {opportunity.category}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                  {opportunity.status}
                </span>
              </div>
              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                {opportunity.title}
              </h1>
              <Link
                to={`/companies/${opportunity.company?._id || opportunity.company}`}
                className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-cyan-400 hover:underline"
              >
                <Building2 size={15} /> {opportunity.companyName}
              </Link>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {user?.role === 'student' && (
              <button
                type="button"
                onClick={toggleBookmark}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-semibold cursor-pointer ${
                  studentContext?.isSaved
                    ? 'bg-blue-50 border-blue-300 text-blue-700 dark:bg-blue-950 dark:border-blue-700 dark:text-cyan-300'
                    : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <Bookmark size={16} fill={studentContext?.isSaved ? 'currentColor' : 'none'} />
                {studentContext?.isSaved ? 'Saved' : 'Save'}
              </button>
            )}

            {alreadyApplied ? (
              <Link
                to={`/student/applications/${studentContext.application._id}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold"
              >
                <CheckCircle2 size={17} /> Track Application ({studentContext.application.status})
              </Link>
            ) : user?.role === 'admin' ? null : (
              <button
                type="button"
                disabled={eligibility && !eligibility.eligible}
                onClick={() =>
                  user ? navigate(`/apply/${opportunity._id}`) : navigate('/login', { state: { from: `/apply/${opportunity._id}` } })
                }
                className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shadow-sm cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {user ? 'Apply Now' : 'Sign In to Apply'}
              </button>
            )}
          </div>
        </div>

        {/* Key Metadata Grid */}
        <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 text-sm">
          <div>
            <span className="text-xs text-slate-500 flex items-center gap-1"><MapPin size={13} /> Location</span>
            <strong className="mt-0.5 block">{opportunity.location} ({opportunity.workMode})</strong>
          </div>
          <div>
            <span className="text-xs text-slate-500 flex items-center gap-1"><Wallet size={13} /> Compensation</span>
            <strong className="mt-0.5 block">{formatCompensation(opportunity)}</strong>
          </div>
          <div>
            <span className="text-xs text-slate-500 flex items-center gap-1"><Clock size={13} /> Type</span>
            <strong className="mt-0.5 block">
              {opportunity.employmentType} · {opportunity.opportunityType === 'Placement' ? 'FTE' : `${opportunity.durationMonths} mo`}
            </strong>
          </div>
          <div>
            <span className="text-xs text-slate-500 flex items-center gap-1"><GraduationCap size={13} /> Min CGPA</span>
            <strong className="mt-0.5 block">{Number(opportunity.minCgpa || 0).toFixed(1)}</strong>
          </div>
          <div>
            <span className="text-xs text-slate-500 flex items-center gap-1"><Users size={13} /> Positions</span>
            <strong className="mt-0.5 block">{opportunity.positions} opening(s)</strong>
          </div>
          <div>
            <span className="text-xs text-slate-500 flex items-center gap-1"><Calendar size={13} /> Deadline</span>
            <strong className="mt-0.5 block text-amber-600 dark:text-amber-400">{formatDate(opportunity.deadline)}</strong>
          </div>
        </div>
      </section>

      {/* Student Eligibility Banner */}
      {eligibility && (
        <div
          className={`card-surface p-4 flex items-start gap-3 ${
            eligibility.eligible
              ? 'border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30'
              : 'border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/30'
          }`}
        >
          {eligibility.eligible ? (
            <CheckCircle2 size={20} className="text-emerald-600 shrink-0 mt-0.5" />
          ) : (
            <AlertCircle size={20} className="text-amber-600 shrink-0 mt-0.5" />
          )}
          <div className="text-sm">
            <p className="font-bold text-slate-900 dark:text-white">
              {eligibility.eligible
                ? 'You meet all academic eligibility criteria for this opportunity.'
                : 'Eligibility Check Notice:'}
            </p>
            {!eligibility.eligible && (
              <ul className="mt-1 list-disc list-inside text-xs text-slate-700 dark:text-slate-300 space-y-0.5">
                {eligibility.reasons.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}

      {/* Match Score Breakdown */}
      {studentContext?.recommendation && <MatchScoreCard recommendation={studentContext.recommendation} />}

      {/* Description, Responsibilities, Eligibility & Skills */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-surface p-6 space-y-5">
          <div>
            <h2 className="font-heading text-lg font-bold mb-2">Role Overview</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {opportunity.description}
            </p>
          </div>

          {opportunity.responsibilities?.length > 0 && (
            <div>
              <h2 className="font-heading text-lg font-bold mb-2">Key Responsibilities</h2>
              <ul className="list-disc list-inside space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                {opportunity.responsibilities.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h2 className="font-heading text-lg font-bold mb-2.5">Required Technical Skills</h2>
            <div className="flex flex-wrap gap-2">
              {(opportunity.requiredSkills || []).map((skill) => (
                <span
                  key={skill}
                  className="px-3 py-1 rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-cyan-300 text-xs font-semibold"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>

        <aside className="card-surface p-6 space-y-4">
          <h2 className="font-heading text-lg font-bold">Eligibility Criteria</h2>
          <div className="space-y-3 text-sm">
            <div>
              <span className="text-xs font-semibold text-slate-500 block">Eligible Branches</span>
              <p className="font-medium mt-0.5">{(opportunity.eligibleBranches || []).join(', ')}</p>
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-500 block">Graduation Batches</span>
              <p className="font-medium mt-0.5">{(opportunity.eligibleGraduationYears || []).join(', ')}</p>
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-500 block">Minimum CGPA</span>
              <p className="font-medium mt-0.5">{Number(opportunity.minCgpa || 0).toFixed(1)} / 10.0</p>
            </div>
            <div>
              <span className="text-xs font-semibold text-slate-500 block">Posted Date</span>
              <p className="font-medium mt-0.5">{formatDate(opportunity.createdAt)}</p>
            </div>
          </div>
          {opportunity.company && (
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
              <h3 className="font-heading font-bold text-sm mb-1">About {opportunity.company.name}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {opportunity.company.description}
              </p>
              <Link
                to={`/companies/${opportunity.company._id}`}
                className="mt-3 inline-block text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline"
              >
                View Company Profile →
              </Link>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
