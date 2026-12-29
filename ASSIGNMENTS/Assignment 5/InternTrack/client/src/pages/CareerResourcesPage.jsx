import { BookOpen, CheckCircle2, Code2, FileText, Layers } from 'lucide-react';
import { Link } from 'react-router-dom';

const GUIDES = [
  {
    title: 'Engineering Resume Structuring Guide',
    category: 'Resume Craft',
    icon: FileText,
    points: [
      'Keep your academic resume to one clean page in PDF format (< 2 MB).',
      'Lead each project bullet with the engineering action, stack used, and measurable output.',
      'Link verified GitHub repositories and deployed demos rather than placeholder links.',
    ],
  },
  {
    title: 'Full-Stack MERN & API Readiness',
    category: 'Technical Prep',
    icon: Code2,
    points: [
      'Review Express middleware execution order, HTTP status codes (200, 201, 400, 401, 403, 409), and validation.',
      'Practice MongoDB schema relationships, compound unique indexes, and aggregation pipelines.',
      'Understand JWT + HTTP-only cookie authentication and CSRF protection.',
    ],
  },
  {
    title: 'Data Structures & Problem Solving',
    category: 'Interview Rounds',
    icon: Layers,
    points: [
      'Prioritize arrays, hash maps, two-pointer techniques, stacks/queues, and tree/graph traversals.',
      'Explain time and space complexity clearly before writing code.',
      'Walk through edge cases such as empty inputs and duplicate records.',
    ],
  },
  {
    title: 'Campus Placement Drive Checklist',
    category: 'Placement Etiquette',
    icon: BookOpen,
    points: [
      'Verify minimum CGPA, eligible branch, and graduation year before submitting applications.',
      'Keep multiple tailored resume versions in Resume Manager (e.g., Full-Stack vs Data Analytics).',
      'Check IST interview schedules 24 hours ahead and test meeting links early.',
    ],
  },
];

export function CareerResourcesPage() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
          Student Preparation Hub
        </span>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
          Career Preparation Resources
        </h1>
        <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-2 max-w-2xl">
          Actionable checklists and technical preparation guidelines to help you prepare for internships and campus placement interviews.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {GUIDES.map((g) => {
          const Icon = g.icon;
          return (
            <article key={g.title} className="card-surface p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-cyan-400 flex items-center justify-center">
                  <Icon size={20} />
                </div>
                <div>
                  <span className="text-xs font-bold text-indigo-600 dark:text-cyan-400">{g.category}</span>
                  <h2 className="font-heading font-bold text-lg">{g.title}</h2>
                </div>
              </div>
              <ul className="space-y-2.5 text-sm text-slate-600 dark:text-slate-300">
                {g.points.map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>

      <div className="card-surface p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-blue-50/70 dark:bg-blue-950/30 border-blue-200 dark:border-blue-800">
        <div>
          <h2 className="font-heading font-bold text-lg">Ready to put your profile into action?</h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Upload your PDF resume and check your personalized match scores across open opportunities.
          </p>
        </div>
        <Link to="/internships" className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold shrink-0">
          Explore Opportunities
        </Link>
      </div>
    </div>
  );
}
