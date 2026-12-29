import { Edit3, ExternalLink, FileText, GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/useAuthStore';

export function StudentProfilePage() {
  const { user } = useAuthStore();
  if (!user) return null;

  const pct = user.profileCompletion ?? 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-slate-900 dark:text-white">
            Student Profile
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Academic credentials, technical skills, and career preferences used for eligibility and recommendations.
          </p>
        </div>
        <Link
          to="/student/profile/edit"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold self-start"
        >
          <Edit3 size={16} /> Edit Profile
        </Link>
      </div>

      {/* Profile Completion Bar */}
      <section className="card-surface p-6">
        <div className="flex items-center justify-between mb-2">
          <span className="font-heading font-bold text-sm">Profile Completion</span>
          <span className="text-sm font-extrabold text-blue-600 dark:text-cyan-400">{pct}%</span>
        </div>
        <div className="w-full h-3 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div className="h-full rounded-full bg-blue-600 transition-all" style={{ width: `${pct}%` }} />
        </div>
        {user.missingProfileFields?.length > 0 && (
          <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">
            Remaining items: {user.missingProfileFields.join(', ')}
          </p>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="lg:col-span-2 card-surface p-6 space-y-5">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white font-heading font-extrabold text-xl flex items-center justify-center">
              {user.name?.slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h2 className="font-heading text-xl font-bold">{user.name}</h2>
              <p className="text-sm text-slate-500">{user.email} · {user.rollNumber}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-slate-100 dark:border-slate-800 text-sm">
            <div><span className="text-xs text-slate-500 block">Branch</span><strong>{user.branch || '—'}</strong></div>
            <div><span className="text-xs text-slate-500 block">Academic Year</span><strong>{user.academicYear || '—'}</strong></div>
            <div><span className="text-xs text-slate-500 block">Graduation Year</span><strong>{user.graduationYear || '—'}</strong></div>
            <div><span className="text-xs text-slate-500 block">CGPA</span><strong>{user.cgpa ?? '—'}</strong></div>
          </div>

          {user.bio && (
            <div>
              <h3 className="text-xs font-bold uppercase text-slate-500 mb-1">Bio</h3>
              <p className="text-sm text-slate-700 dark:text-slate-300">{user.bio}</p>
            </div>
          )}

          <div>
            <h3 className="text-xs font-bold uppercase text-slate-500 mb-2">Technical Skills</h3>
            <div className="flex flex-wrap gap-2">
              {user.skills?.length ? (
                user.skills.map((s) => (
                  <span key={s} className="px-3 py-1 rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-cyan-300 text-xs font-semibold">
                    {s}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-400">No skills added yet</span>
              )}
            </div>
          </div>
        </section>

        <aside className="card-surface p-6 space-y-4">
          <h3 className="font-heading font-bold text-base flex items-center gap-2">
            <GraduationCap size={18} className="text-blue-600" /> Preferences &amp; Links
          </h3>
          <div className="space-y-3 text-sm">
            <div>
              <span className="text-xs text-slate-500 block">Preferred Job Roles</span>
              <p className="font-medium">{user.preferredRoles?.join(', ') || 'Not specified'}</p>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Preferred Locations</span>
              <p className="font-medium">{user.preferredLocations?.join(', ') || 'Not specified'}</p>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Work Mode</span>
              <p className="font-medium">{user.workModePreference || 'Any'}</p>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
            {[
              ['GitHub', user.githubUrl],
              ['LinkedIn', user.linkedinUrl],
              ['Portfolio', user.portfolioUrl],
            ].map(([label, url]) =>
              url ? (
                <a key={label} href={url} target="_blank" rel="noreferrer" className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:text-blue-600 font-semibold">
                  <span>{label}</span>
                  <ExternalLink size={14} />
                </a>
              ) : null
            )}
            <Link to="/student/resumes" className="flex items-center justify-between p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-cyan-300 font-semibold">
              <span>Uploaded Resumes ({user.resumes?.length || 0})</span>
              <FileText size={14} />
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
