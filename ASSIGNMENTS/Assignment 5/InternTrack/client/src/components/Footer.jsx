import { Link } from 'react-router-dom';
import { BrandLogo } from './BrandLogo';

export function Footer() {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <BrandLogo />
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              InternTrack – Student Internship and Placement Management Portal. Discover
              Opportunities. Build Your Future.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Opportunities</h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/internships" className="hover:text-blue-600">Explore Internships</Link></li>
              <li><Link to="/placement-drives" className="hover:text-blue-600">Placement Drives</Link></li>
              <li><Link to="/companies" className="hover:text-blue-600">Browse Companies</Link></li>
              <li><Link to="/resources" className="hover:text-blue-600">Career Resources</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Portals</h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/register" className="hover:text-blue-600">Student Registration</Link></li>
              <li><Link to="/login" className="hover:text-blue-600">Student Login</Link></li>
              <li><Link to="/admin/login" className="hover:text-blue-600">Administrator Login</Link></li>
              <li><Link to="/student/dashboard" className="hover:text-blue-600">Student Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-3">Support</h3>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li><Link to="/about" className="hover:text-blue-600">About InternTrack</Link></li>
              <li><Link to="/faq" className="hover:text-blue-600">Frequently Asked Questions</Link></li>
              <li><Link to="/contact" className="hover:text-blue-600">Contact &amp; Feedback</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>
            © {new Date().getFullYear()} InternTrack. Academic MERN Project by Nikhil Tyagi (FSD-25).
          </p>
          <p>Sample demonstration dataset clearly labeled for college evaluation.</p>
        </div>
      </div>
    </footer>
  );
}
