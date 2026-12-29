import { useEffect, useState } from 'react';
import { Building2, MapPin, Search, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { CompanyAvatar } from '../components/CompanyAvatar';
import { EmptyState } from '../components/EmptyState';
import { CardSkeleton } from '../components/UI';
import api from '../services/api';

export function CompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await api.get(`/companies?q=${encodeURIComponent(q.trim())}`);
        if (active) setCompanies(res.data.companies || []);
      } finally {
        if (active) setLoading(false);
      }
    }, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [q]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            Browse Organizations
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Sample demonstration organizations with open internships and placement drives.
          </p>
        </div>
        <div className="relative w-full sm:w-80">
          <Search size={17} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search companies or industries..."
            className="input-field !pl-10 text-sm"
          />
        </div>
      </div>

      {loading ? (
        <CardSkeleton count={6} />
      ) : companies.length === 0 ? (
        <EmptyState
          title="No companies matched"
          description="Clear the search filter to browse all listed organizations."
          actionLabel="Show All Companies"
          onAction={() => setQ('')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {companies.map((company) => (
            <Link
              key={company._id}
              to={`/companies/${company._id}`}
              className="card-surface p-6 hover:border-blue-500 transition flex flex-col justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <CompanyAvatar company={company} name={company.name} size="lg" />
                <div className="min-w-0">
                  <h2 className="font-heading font-bold text-lg text-slate-900 dark:text-white truncate">
                    {company.name}
                  </h2>
                  <p className="text-xs font-semibold text-blue-600 dark:text-cyan-400">
                    {company.industry}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                    <MapPin size={12} /> {company.location}
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2">
                {company.description}
              </p>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="flex items-center gap-1">
                  <Users size={13} /> {company.companySize}
                </span>
                <span className="font-bold text-blue-600 dark:text-cyan-400 flex items-center gap-1">
                  <Building2 size={13} /> {company.openOpportunitiesCount || 0} open role(s)
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
