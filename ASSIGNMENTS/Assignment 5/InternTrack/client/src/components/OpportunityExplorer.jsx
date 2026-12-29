import { useEffect, useState } from 'react';
import { Filter, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState } from './EmptyState';
import { OpportunityCard } from './OpportunityCard';
import { CardSkeleton } from './UI';
import api, { getApiErrorMessage } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';

const CATEGORIES = [
  'Software Development',
  'Web Development',
  'Data Science',
  'Machine Learning',
  'Artificial Intelligence',
  'Cybersecurity',
  'Cloud Computing',
  'UI/UX Design',
  'Mobile Development',
  'Data Analytics',
  'Marketing',
  'Business Development',
];

export function OpportunityExplorer({
  opportunityType = 'Internship',
  heading,
  subheading,
}) {
  const { user } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [debouncedQ, setDebouncedQ] = useState(q);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [workMode, setWorkMode] = useState(searchParams.get('workMode') || '');
  const [employmentType, setEmploymentType] = useState('');
  const [skill, setSkill] = useState('');
  const [company, setCompany] = useState('');
  const [minStipend, setMinStipend] = useState('');
  const [maxDuration, setMaxDuration] = useState('');
  const [branch, setBranch] = useState('');
  const [minCgpa, setMinCgpa] = useState('');
  const [eligibleOnly, setEligibleOnly] = useState(false);
  const [sort, setSort] = useState('recent');
  const [page, setPage] = useState(1);

  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Debounce search query
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQ(q);
      setPage(1);
    }, 280);
    return () => clearTimeout(t);
  }, [q]);

  // Search suggestions autocomplete
  useEffect(() => {
    let active = true;
    async function loadSuggestions() {
      if (q.trim().length < 2) {
        setSuggestions([]);
        return;
      }
      try {
        const res = await api.get(`/opportunities/suggestions?q=${encodeURIComponent(q.trim())}`);
        if (active) setSuggestions(res.data.suggestions || []);
      } catch {
        if (active) setSuggestions([]);
      }
    }
    loadSuggestions();
    return () => {
      active = false;
    };
  }, [q]);

  useEffect(() => {
    let active = true;
    async function fetchOpportunities() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.set('type', opportunityType);
        params.set('sort', sort);
        params.set('page', String(page));
        params.set('limit', '9');

        if (debouncedQ.trim()) params.set('q', debouncedQ.trim());
        if (category) params.set('category', category);
        if (location.trim()) params.set('location', location.trim());
        if (workMode) params.set('workMode', workMode);
        if (employmentType) params.set('employmentType', employmentType);
        if (skill.trim()) params.set('skill', skill.trim());
        if (company.trim()) params.set('company', company.trim());
        if (minStipend) params.set('minStipend', minStipend);
        if (maxDuration) params.set('maxDuration', maxDuration);
        if (branch) params.set('branch', branch);
        if (minCgpa) params.set('minCgpa', minCgpa);
        if (eligibleOnly && user?.role === 'student') params.set('eligibleOnly', 'true');

        const res = await api.get(`/opportunities?${params.toString()}`);
        if (!active) return;
        setItems(res.data.items || []);
        setTotal(res.data.total || 0);
        setTotalPages(res.data.totalPages || 1);
      } catch (err) {
        if (active) toast.error(getApiErrorMessage(err, 'Unable to load opportunities.'));
      } finally {
        if (active) setLoading(false);
      }
    }
    fetchOpportunities();
    return () => {
      active = false;
    };
  }, [
    opportunityType,
    debouncedQ,
    category,
    location,
    workMode,
    employmentType,
    skill,
    company,
    minStipend,
    maxDuration,
    branch,
    minCgpa,
    eligibleOnly,
    sort,
    page,
    user?.role,
  ]);

  function clearFilters() {
    setQ('');
    setCategory('');
    setLocation('');
    setWorkMode('');
    setEmploymentType('');
    setSkill('');
    setCompany('');
    setMinStipend('');
    setMaxDuration('');
    setBranch('');
    setMinCgpa('');
    setEligibleOnly(false);
    setSort('recent');
    setPage(1);
    setSearchParams({});
  }

  async function handleToggleSave(opportunity) {
    if (!user || user.role !== 'student') {
      toast.error('Please sign in as a student to save opportunities.');
      return;
    }
    try {
      if (opportunity.isSaved) {
        await api.delete(`/saved/${opportunity._id}`);
        toast.success('Removed from Saved Opportunities.');
      } else {
        await api.post(`/saved/${opportunity._id}`);
        toast.success('Saved to your bookmarks.');
      }
      setItems((prev) =>
        prev.map((item) =>
          item._id === opportunity._id ? { ...item, isSaved: !item.isSaved } : item
        )
      );
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            {heading}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{subheading}</p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setFiltersOpen((p) => !p)}
            className="lg:hidden inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm font-semibold cursor-pointer"
          >
            <SlidersHorizontal size={16} /> Filters
          </button>
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            aria-label="Sort opportunities"
            className="input-field !w-auto text-sm font-medium"
          >
            <option value="recent">Sort: Recently Posted</option>
            <option value="deadline">Sort: Upcoming Deadline</option>
            <option value="stipend">Sort: Highest Compensation</option>
          </select>
        </div>
      </div>

      {/* Search Bar with Autocomplete Suggestions */}
      <div className="relative mb-6">
        <div className="card-surface p-2 flex items-center gap-2">
          <Search size={18} className="ml-3 text-slate-400 shrink-0" />
          <input
            type="search"
            value={q}
            onFocus={() => setShowSuggestions(true)}
            onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
            onChange={(e) => {
              setQ(e.target.value);
              setShowSuggestions(true);
            }}
            placeholder="Search by job title, technical skill (React, Python), company, or city..."
            aria-label="Search opportunities"
            className="w-full bg-transparent text-sm py-2 px-1 focus:outline-none"
          />
          {q && (
            <button
              type="button"
              onClick={() => setQ('')}
              className="px-3 py-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute left-0 right-0 mt-1.5 card-surface shadow-xl z-20 divide-y divide-slate-100 dark:divide-slate-800">
            {suggestions.map((item) => (
              <Link
                key={item.id}
                to={
                  item.type === 'Placement'
                    ? `/placement-drives/${item.id}`
                    : `/internships/${item.id}`
                }
                className="flex items-center justify-between px-4 py-2.5 text-sm hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                <span className="font-medium text-slate-800 dark:text-slate-100">{item.label}</span>
                <span className="text-xs text-blue-600 dark:text-cyan-400">{item.category}</span>
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Filter Sidebar */}
        <aside
          className={`lg:col-span-3 card-surface p-5 space-y-4 ${
            filtersOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="flex items-center justify-between">
            <span className="font-heading font-bold text-sm flex items-center gap-2">
              <Filter size={16} className="text-blue-600" /> Advanced Filters
            </span>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-cyan-400 hover:underline cursor-pointer"
            >
              <RotateCcw size={13} /> Clear
            </button>
          </div>

          {user?.role === 'student' && (
            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 cursor-pointer">
              <input
                type="checkbox"
                checked={eligibleOnly}
                onChange={(e) => {
                  setEligibleOnly(e.target.checked);
                  setPage(1);
                }}
                className="rounded border-slate-300 text-blue-600"
              />
              <span className="text-xs font-semibold text-blue-800 dark:text-cyan-300">
                Eligible Opportunities Only
              </span>
            </label>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="input-field text-sm"
            >
              <option value="">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">
              Work Mode
            </label>
            <select
              value={workMode}
              onChange={(e) => {
                setWorkMode(e.target.value);
                setPage(1);
              }}
              className="input-field text-sm"
            >
              <option value="">Any Work Mode</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">
              Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                setPage(1);
              }}
              placeholder="e.g., Bengaluru, Remote"
              className="input-field text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">
              Skill Filter
            </label>
            <input
              type="text"
              value={skill}
              onChange={(e) => {
                setSkill(e.target.value);
                setPage(1);
              }}
              placeholder="e.g., React, Python"
              className="input-field text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">
              Company
            </label>
            <input
              type="text"
              value={company}
              onChange={(e) => {
                setCompany(e.target.value);
                setPage(1);
              }}
              placeholder="Company name"
              className="input-field text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">
                Branch
              </label>
              <select
                value={branch}
                onChange={(e) => {
                  setBranch(e.target.value);
                  setPage(1);
                }}
                className="input-field text-sm"
              >
                <option value="">All</option>
                <option value="CSE">CSE</option>
                <option value="IT">IT</option>
                <option value="ECE">ECE</option>
                <option value="AI & DS">AI &amp; DS</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">
                My CGPA ≤
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={minCgpa}
                onChange={(e) => {
                  setMinCgpa(e.target.value);
                  setPage(1);
                }}
                placeholder="8.0"
                className="input-field text-sm"
              />
            </div>
          </div>

          {opportunityType === 'Internship' && (
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">
                  Min Stipend (₹)
                </label>
                <input
                  type="number"
                  step="5000"
                  min="0"
                  value={minStipend}
                  onChange={(e) => {
                    setMinStipend(e.target.value);
                    setPage(1);
                  }}
                  placeholder="20000"
                  className="input-field text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">
                  Max Months
                </label>
                <input
                  type="number"
                  min="1"
                  max="12"
                  value={maxDuration}
                  onChange={(e) => {
                    setMaxDuration(e.target.value);
                    setPage(1);
                  }}
                  placeholder="6"
                  className="input-field text-sm"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-slate-500 mb-1">
              Employment Type
            </label>
            <select
              value={employmentType}
              onChange={(e) => {
                setEmploymentType(e.target.value);
                setPage(1);
              }}
              className="input-field text-sm"
            >
              <option value="">All Types</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
            </select>
          </div>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-9 space-y-5">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Showing {items.length} of {total} open {opportunityType.toLowerCase()} listing(s)
          </p>

          {loading ? (
            <CardSkeleton count={6} />
          ) : items.length === 0 ? (
            <EmptyState
              title="No matching opportunities found"
              description="Try widening your CGPA, stipend, location, or keyword filters to see more results."
              actionLabel="Clear All Filters"
              onAction={clearFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {items.map((opp) => (
                  <OpportunityCard
                    key={opp._id}
                    opportunity={opp}
                    onToggleSave={user?.role === 'student' ? handleToggleSave : null}
                    showMatch={user?.role === 'student'}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    Previous
                  </button>
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-300 px-3">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
