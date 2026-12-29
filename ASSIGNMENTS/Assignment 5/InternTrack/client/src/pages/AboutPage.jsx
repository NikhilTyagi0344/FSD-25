import { Database, Lock, Sparkles, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

export function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <section className="space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
          About InternTrack
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
          A Unified Campus Internship &amp; Placement Portal
        </h1>
        <p className="text-base text-slate-600 dark:text-slate-300 leading-relaxed">
          InternTrack was engineered from scratch on the MERN stack (MongoDB, Express.js, React.js,
          and Node.js) to eliminate scattered spreadsheets, missed application deadlines, and opaque
          placement workflows for university students and placement coordinators.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {[
          {
            icon: Lock,
            title: 'Role-Based Access & Resume Protection',
            desc: 'HTTP-only JWT sessions, CSRF verification, and GridFS document access checks ensure private student resumes remain protected.',
          },
          {
            icon: Sparkles,
            title: 'Transparent Recommendation Scoring',
            desc: 'Evaluates technical skills, academic eligibility, location, and role alignment without black-box claims.',
          },
          {
            icon: Database,
            title: 'Persistent MongoDB Atlas + GridFS Storage',
            desc: 'All student profiles, opportunities, applications, interviews, and PDF resumes persist reliably in MongoDB.',
          },
          {
            icon: TrendingUp,
            title: 'Placement Cell Analytics & CSV Export',
            desc: 'MongoDB aggregation pipelines power real-time branch, category, skill-demand, and selection analytics.',
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="card-surface p-6 space-y-2">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-cyan-400 flex items-center justify-center">
                <Icon size={20} />
              </div>
              <h2 className="font-heading font-bold text-lg">{item.title}</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.desc}</p>
            </div>
          );
        })}
      </section>

      <div className="card-surface p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Have questions or feedback about InternTrack? Reach out to the placement support team.
        </p>
        <Link to="/contact" className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold shrink-0">
          Contact &amp; Feedback
        </Link>
      </div>
    </div>
  );
}
