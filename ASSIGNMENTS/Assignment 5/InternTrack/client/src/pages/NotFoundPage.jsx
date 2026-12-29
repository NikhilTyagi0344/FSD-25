import { Compass, Home } from 'lucide-react';
import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <div className="card-surface max-w-md w-full p-8 text-center space-y-4">
        <p className="font-heading text-6xl font-extrabold text-blue-600 dark:text-cyan-400">404</p>
        <h1 className="font-heading text-2xl font-bold text-slate-900 dark:text-white">
          Page Not Found
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          The route you requested does not exist or may have moved inside InternTrack.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold"
          >
            <Home size={16} /> Go Home
          </Link>
          <Link
            to="/internships"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold"
          >
            <Compass size={16} /> Explore Internships
          </Link>
        </div>
      </div>
    </div>
  );
}
