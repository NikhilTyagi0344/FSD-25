import { useEffect, useState } from 'react';
import { ArrowLeft, Calendar, Globe, MapPin, Users } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { CompanyAvatar } from '../components/CompanyAvatar';
import { EmptyState } from '../components/EmptyState';
import { OpportunityCard } from '../components/OpportunityCard';
import { CardSkeleton } from '../components/UI';
import api from '../services/api';

export function CompanyProfilePage() {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [opportunities, setOpportunities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadCompany() {
      setLoading(true);
      try {
        const res = await api.get(`/companies/${id}`);
        if (!active) return;
        setCompany(res.data.company);
        setOpportunities(res.data.opportunities || []);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadCompany();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-10">
        <CardSkeleton count={3} />
      </div>
    );
  }

  if (!company) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <h1 className="font-heading text-2xl font-bold">Company Not Found</h1>
        <Link to="/companies" className="mt-4 inline-block text-blue-600 font-semibold">
          Back to Companies
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link to="/companies" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600">
        <ArrowLeft size={16} /> Back to Organizations
      </Link>

      <section className="card-surface p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <CompanyAvatar company={company} name={company.name} size="lg" />
          <div>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {company.name}
            </h1>
            <p className="text-sm font-semibold text-blue-600 dark:text-cyan-400 mt-0.5">
              {company.industry}
            </p>
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              {company.description}
            </p>
            <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-1"><MapPin size={14} /> {company.location}</span>
              <span className="flex items-center gap-1"><Users size={14} /> {company.companySize}</span>
              <span className="flex items-center gap-1"><Calendar size={14} /> Founded {company.foundedYear}</span>
              {company.website && (
                <a href={company.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-blue-600 hover:underline">
                  <Globe size={14} /> Website
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-heading text-xl font-bold text-slate-900 dark:text-white">
          Open Opportunities ({opportunities.length})
        </h2>
        {opportunities.length === 0 ? (
          <EmptyState
            title="No active openings right now"
            description="Check back later or explore opportunities from other organizations."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {opportunities.map((opp) => (
              <OpportunityCard key={opp._id} opportunity={{ ...opp, company }} showMatch={false} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
