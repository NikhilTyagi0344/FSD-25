import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { EmptyState } from '../components/EmptyState';
import { OpportunityCard } from '../components/OpportunityCard';
import { CardSkeleton } from '../components/UI';
import api, { getApiErrorMessage } from '../services/api';

export function SavedOpportunitiesPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  async function loadSaved() {
    setLoading(true);
    try {
      const res = await api.get('/saved');
      setItems(res.data.items || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSaved();
  }, []);

  async function handleRemove(opportunity) {
    try {
      await api.delete(`/saved/${opportunity._id}`);
      setItems((prev) => prev.filter((item) => item.opportunity._id !== opportunity._id));
      toast.success('Removed from Saved Opportunities.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-slate-900 dark:text-white">
          Saved Opportunities
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Bookmarked internships and placement drives you plan to review or apply to.
        </p>
      </div>

      {loading ? (
        <CardSkeleton count={3} />
      ) : items.length === 0 ? (
        <EmptyState
          title="No saved opportunities yet"
          description="Click the bookmark icon on any internship or placement drive to save it here."
          actionLabel="Explore Internships"
          onAction={() => navigate('/internships')}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((entry) => (
            <OpportunityCard
              key={entry.savedId}
              opportunity={entry.opportunity}
              onToggleSave={handleRemove}
              showMatch
            />
          ))}
        </div>
      )}
    </div>
  );
}
