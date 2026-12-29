import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronDown,
  Code2,
  Cpu,
  Database,
  FileCheck2,
  GraduationCap,
  Layers,
  MapPin,
  Search,
  Shield,
  Sparkles,
  Users,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { HeroCareerIllustration } from '../components/CareerIllustrations';
import { CompanyAvatar } from '../components/CompanyAvatar';
import { OpportunityCard } from '../components/OpportunityCard';
import { CardSkeleton } from '../components/UI';
import api from '../services/api';

const HERO_CATEGORIES = [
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

const HERO_LOCATIONS = ['All Locations', 'Remote', 'Bengaluru', 'Hyderabad', 'Pune', 'Noida', 'Gurugram', 'Mumbai', 'Chennai'];

const FAQS = [
  {
    q: 'How does InternTrack verify my eligibility before applying?',
    a: 'Every internship and placement drive specifies minimum CGPA, eligible academic branches, and graduation batches. InternTrack checks your student profile on both the UI and backend before accepting an application.',
  },
  {
    q: 'How are uploaded PDF resumes stored and protected?',
    a: 'Resumes (up to 2 MB, verified by %PDF- signature) are stored persistently in MongoDB GridFS. They are never exposed on public static URLs—only you and authorized placement administrators reviewing your application can open them.',
  },
  {
    q: 'What does the Profile Match percentage represent?',
    a: 'It calculates transparent alignment across technical skills (40%), preferred job role (20%), academic criteria (15%), location (10%), work mode (10%), and listing freshness (5%). It is an educational guide, not a hiring guarantee.',
  },
  {
    q: 'Can I withdraw a pending application or track interview schedules?',
    a: 'Yes. Pending applications can be withdrawn directly from My Applications, and scheduled interviews appear in your Interview Schedule with Indian Standard Time (IST) details and meeting links.',
  },
];

const PREP_RESOURCES = [
  {
    title: 'ATS-Friendly Engineering Resume Checklist',
    tag: 'Resume Guide',
    summary: 'Structure technical projects, GitHub links, and measurable engineering outcomes cleanly on a single-page PDF.',
    icon: FileCheck2,
  },
  {
    title: 'MERN & System Design Interview Prep',
    tag: 'Technical Prep',
    summary: 'Revise REST authentication, MongoDB indexing, React component state, and asymptotic complexity before interviews.',
    icon: Code2,
  },
  {
    title: 'Campus Placement Drive Etiquette',
    tag: 'Career Readiness',
    summary: 'Track deadlines early, verify branch/CGPA criteria, and review company profiles prior to scheduled rounds.',
    icon: Award,
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('All Locations');
  const [category, setCategory] = useState('');

  const [stats, setStats] = useState({
    openInternships: 0,
    openPlacements: 0,
    companiesCount: 0,
    studentsCount: 0,
  });
  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [latestInternships, setLatestInternships] = useState([]);
  const [upcomingDrives, setUpcomingDrives] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    let active = true;
    async function loadHomepageData() {
      setLoading(true);
      try {
        const [statsRes, featRes, latestRes, drivesRes, compRes] = await Promise.all([
          api.get('/opportunities/stats'),
          api.get('/opportunities?featured=true&limit=3'),
          api.get('/opportunities?type=Internship&sort=recent&limit=6'),
          api.get('/opportunities?type=Placement&sort=deadline&limit=3'),
          api.get('/companies'),
        ]);
        if (!active) return;
        setStats(statsRes.data.stats || {});
        setCategories(statsRes.data.categories || []);
        setFeatured(featRes.data.items || []);
        setLatestInternships(latestRes.data.items || []);
        setUpcomingDrives(drivesRes.data.items || []);
        setCompanies((compRes.data.companies || []).slice(0, 6));
      } catch {
        // graceful empty fallback
      } finally {
        if (active) setLoading(false);
      }
    }
    loadHomepageData();
    return () => {
      active = false;
    };
  }, []);

  function handleSearchSubmit(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('q', keyword.trim());
    if (location && location !== 'All Locations') params.set('location', location);
    if (category) params.set('category', category);
    navigate(`/internships?${params.toString()}`);
  }

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="lg:col-span-7 space-y-6"
            >
              <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-cyan-300 text-xs font-bold">
                <Sparkles size={14} />
                Discover Opportunities. Build Your Future.
              </span>

              <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.1]">
                Your Career Starts Here.
              </h1>

              <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
                Discover internships, explore placement opportunities and take the next step towards
                your professional future.
              </p>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/internships"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm transition"
                >
                  <span>Explore Opportunities</span>
                  <ArrowRight size={17} />
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800 font-semibold text-sm transition"
                >
                  Create Student Profile
                </Link>
              </div>

              {/* Search Bar */}
              <form
                onSubmit={handleSearchSubmit}
                className="card-surface p-2.5 grid grid-cols-1 sm:grid-cols-12 gap-2 shadow-lg"
              >
                <div className="sm:col-span-4 flex items-center gap-2 px-3">
                  <Search size={18} className="text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="Role, skill, or company..."
                    aria-label="Search internship keyword"
                    className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none py-2"
                  />
                </div>
                <div className="sm:col-span-3 flex items-center gap-2 px-3 sm:border-l border-slate-200 dark:border-slate-700">
                  <MapPin size={16} className="text-slate-400 shrink-0" />
                  <select
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    aria-label="Select location"
                    className="w-full bg-transparent text-sm text-slate-700 dark:text-slate-200 focus:outline-none py-2"
                  >
                    {HERO_LOCATIONS.map((loc) => (
                      <option key={loc} value={loc} className="dark:bg-slate-900">
                        {loc}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-3 flex items-center px-2 sm:border-l border-slate-200 dark:border-slate-700">
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    aria-label="Select job category"
                    className="w-full bg-transparent text-sm text-slate-700 dark:text-slate-200 focus:outline-none py-2"
                  >
                    <option value="" className="dark:bg-slate-900">All Categories</option>
                    {HERO_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat} className="dark:bg-slate-900">
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="sm:col-span-2 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer transition"
                >
                  Search
                </button>
              </form>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-5"
            >
              <HeroCareerIllustration />
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Live Platform Statistics */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Active Internships', value: stats.openInternships, icon: Briefcase, color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/60 dark:text-blue-400' },
            { label: 'Placement Drives', value: stats.openPlacements, icon: GraduationCap, color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 dark:text-indigo-400' },
            { label: 'Listed Organizations', value: stats.companiesCount, icon: Building2, color: 'text-cyan-600 bg-cyan-50 dark:bg-cyan-950/60 dark:text-cyan-400' },
            { label: 'Registered Students', value: stats.studentsCount, icon: Users, color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="card-surface p-5 flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${item.color}`}>
                  <Icon size={22} />
                </div>
                <div>
                  <p className="text-2xl font-extrabold font-heading text-slate-900 dark:text-white">
                    {item.value}
                  </p>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Featured Opportunities */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Featured Opportunities
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Highlighted roles from the live database (demonstration dataset).
            </p>
          </div>
          <Link to="/internships" className="text-sm font-semibold text-blue-600 dark:text-cyan-400 hover:underline">
            View all →
          </Link>
        </div>
        {loading ? (
          <CardSkeleton count={3} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {featured.map((opp) => (
              <OpportunityCard key={opp._id} opportunity={opp} showMatch={false} />
            ))}
          </div>
        )}
      </section>

      {/* 4. Popular Career Categories */}
      <section className="bg-white dark:bg-slate-900/50 border-y border-slate-200 dark:border-slate-800 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-2">
            Popular Career Categories
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mb-7">
            Browse opportunities across engineering, analytics, design, and security tracks.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
            {(categories.length > 0
              ? categories.slice(0, 8)
              : HERO_CATEGORIES.slice(0, 8).map((name) => ({ name, count: 0 }))
            ).map((cat, idx) => {
              const icons = [Code2, Layers, Cpu, Database, Shield, Sparkles, Briefcase, BookOpen];
              const Icon = icons[idx % icons.length];
              return (
                <Link
                  key={cat.name}
                  to={`/internships?category=${encodeURIComponent(cat.name)}`}
                  className="card-surface p-4 flex items-center justify-between gap-3 hover:border-blue-500 transition"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                      <Icon size={18} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{cat.name}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">{cat.count} open roles</p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Latest Internships */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Latest Internships
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Recently published student internships with monthly INR stipends.
            </p>
          </div>
          <Link to="/internships" className="text-sm font-semibold text-blue-600 dark:text-cyan-400 hover:underline">
            Explore all internships →
          </Link>
        </div>
        {loading ? (
          <CardSkeleton count={3} />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {latestInternships.map((opp) => (
              <OpportunityCard key={opp._id} opportunity={opp} showMatch={false} />
            ))}
          </div>
        )}
      </section>

      {/* 6. Upcoming Placement Drives */}
      <section className="bg-slate-100/70 dark:bg-slate-900/40 border-y border-slate-200 dark:border-slate-800 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                Upcoming Placement Drives
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Full-time campus placement drives ordered by upcoming application deadlines.
              </p>
            </div>
            <Link to="/placement-drives" className="text-sm font-semibold text-blue-600 dark:text-cyan-400 hover:underline">
              All placement drives →
            </Link>
          </div>
          {loading ? (
            <CardSkeleton count={3} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {upcomingDrives.map((opp) => (
                <OpportunityCard key={opp._id} opportunity={opp} showMatch={false} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 7. Explore Companies */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Explore Organizations
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Sample demonstration organizations listed in the portal catalog.
            </p>
          </div>
          <Link to="/companies" className="text-sm font-semibold text-blue-600 dark:text-cyan-400 hover:underline">
            View directory →
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {companies.map((comp) => (
            <Link
              key={comp._id}
              to={`/companies/${comp._id}`}
              className="card-surface p-5 flex items-start gap-4 hover:border-blue-500 transition"
            >
              <CompanyAvatar company={comp} name={comp.name} size="lg" />
              <div className="min-w-0">
                <h3 className="font-heading font-bold text-base text-slate-900 dark:text-white truncate">
                  {comp.name}
                </h3>
                <p className="text-xs text-blue-600 dark:text-cyan-400 font-semibold">{comp.industry}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  {comp.location} · {comp.openOpportunitiesCount || 0} open roles
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 8. How It Works */}
      <section id="how-it-works" className="bg-slate-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <h2 className="font-heading text-2xl sm:text-3xl font-bold">How InternTrack Works</h2>
            <p className="text-slate-300 text-sm mt-2">
              A transparent, structured workflow from student onboarding to scheduled interviews.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              ['01', 'Build Academic Profile', 'Register with your college roll number, CGPA, branch, technical skills, and upload your PDF resume to GridFS.'],
              ['02', 'Check Eligibility & Match', 'Filter opportunities automatically by CGPA, branch, work mode, stipend, and transparent skill alignment.'],
              ['03', 'Apply & Track Timeline', 'Submit applications with cover letters, track live review stages, or withdraw pending applications anytime.'],
              ['04', 'Attend Interviews', 'Receive real-time notifications for shortlisting, IST interview schedules, and placement cell updates.'],
            ].map(([step, title, desc]) => (
              <div key={step} className="rounded-2xl bg-slate-800/80 border border-slate-700 p-6">
                <span className="text-xs font-extrabold text-cyan-400 tracking-widest">STEP {step}</span>
                <h3 className="font-heading font-bold text-lg mt-2">{title}</h3>
                <p className="text-sm text-slate-300 mt-2 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Career Preparation Resources */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Career Preparation Resources
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Practical guides to sharpen your portfolio and interview readiness.
            </p>
          </div>
          <Link to="/resources" className="text-sm font-semibold text-blue-600 dark:text-cyan-400 hover:underline">
            All resources →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {PREP_RESOURCES.map((res) => {
            const Icon = res.icon;
            return (
              <Link key={res.title} to="/resources" className="card-surface p-6 hover:border-blue-500 transition">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-cyan-400">
                  <Icon size={15} /> {res.tag}
                </span>
                <h3 className="mt-3 font-heading font-bold text-lg text-slate-900 dark:text-white">
                  {res.title}
                </h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {res.summary}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 10. Frequently Asked Questions */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="text-center mb-8">
          <h2 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Answers on eligibility checks, resume security, and tracking workflows.
          </p>
        </div>
        <div className="space-y-3">
          {FAQS.map((item, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={item.q} className="card-surface overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-semibold text-sm sm:text-base text-slate-900 dark:text-white cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    size={18}
                    className={`shrink-0 transition-transform ${isOpen ? 'rotate-180 text-blue-600' : 'text-slate-400'}`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
