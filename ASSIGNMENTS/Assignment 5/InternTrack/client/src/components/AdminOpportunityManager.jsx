import { useEffect, useState } from 'react';
import { Edit2, Plus, Trash2, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { CardSkeleton } from '../components/UI';
import api, { getApiErrorMessage } from '../services/api';
import { formatCompensation, formatDate } from '../utils/formatters';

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

export function AdminOpportunityManager({ opportunityType = 'Internship', heading }) {
  const [items, setItems] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const defaultDeadline = new Date(Date.now() + 25 * 86400000).toISOString().slice(0, 10);
  const [form, setForm] = useState({
    title: '',
    company: '',
    category: 'Web Development',
    location: 'Bengaluru',
    workMode: 'Hybrid',
    employmentType: 'Full-time',
    durationMonths: 6,
    stipendMonthly: 25000,
    salaryPackageLpa: 8.5,
    minCgpa: 7.0,
    positions: 3,
    requiredSkills: 'React, Node.js, MongoDB',
    eligibleBranches: 'CSE, IT, ECE, AI & DS',
    deadline: defaultDeadline,
    description: '',
    status: 'Open',
  });

  async function loadAll() {
    setLoading(true);
    try {
      const [oppRes, compRes] = await Promise.all([
        api.get(`/opportunities?type=${opportunityType}&includeExpired=true&limit=60`),
        api.get('/companies'),
      ]);
      setItems(oppRes.data.items || []);
      const compList = compRes.data.companies || [];
      setCompanies(compList);
      if (!form.company && compList[0]) {
        setForm((p) => ({ ...p, company: compList[0]._id }));
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
  }, [opportunityType]);

  function openCreate() {
    setEditingId(null);
    setForm((p) => ({
      ...p,
      title: '',
      company: companies[0]?._id || '',
      description: '',
      deadline: defaultDeadline,
      status: 'Open',
    }));
    setModalOpen(true);
  }

  function openEdit(opp) {
    setEditingId(opp._id);
    setForm({
      title: opp.title,
      company: opp.company?._id || opp.company,
      category: opp.category,
      location: opp.location,
      workMode: opp.workMode,
      employmentType: opp.employmentType,
      durationMonths: opp.durationMonths || 6,
      stipendMonthly: opp.stipendMonthly || 0,
      salaryPackageLpa: opp.salaryPackageLpa || 0,
      minCgpa: opp.minCgpa || 0,
      positions: opp.positions || 1,
      requiredSkills: (opp.requiredSkills || []).join(', '),
      eligibleBranches: (opp.eligibleBranches || []).join(', '),
      deadline: opp.deadline ? new Date(opp.deadline).toISOString().slice(0, 10) : defaultDeadline,
      description: opp.description,
      status: opp.status,
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    const payload = {
      ...form,
      opportunityType,
      durationMonths: Number(form.durationMonths),
      stipendMonthly: opportunityType === 'Internship' ? Number(form.stipendMonthly) : 0,
      salaryPackageLpa: opportunityType === 'Placement' ? Number(form.salaryPackageLpa) : 0,
      minCgpa: Number(form.minCgpa),
      positions: Number(form.positions),
    };
    try {
      if (editingId) {
        await api.put(`/opportunities/${editingId}`, payload);
        toast.success(`${opportunityType} updated.`);
      } else {
        await api.post('/opportunities', payload);
        toast.success(`${opportunityType} published.`);
      }
      setModalOpen(false);
      await loadAll();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await api.delete(`/opportunities/${deleteTarget._id}`);
      toast.success('Listing deleted.');
      setDeleteTarget(null);
      await loadAll();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold">{heading}</h1>
          <p className="text-sm text-slate-500">Create, update, close, or remove listings in MongoDB.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
        >
          <Plus size={16} /> Publish {opportunityType}
        </button>
      </div>

      {loading ? (
        <CardSkeleton count={3} />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-bold uppercase text-slate-500">
                <th className="py-3.5 px-4">Title &amp; Company</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Compensation</th>
                <th className="py-3.5 px-4">Deadline</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {items.map((opp) => (
                <tr key={opp._id}>
                  <td className="py-3.5 px-4">
                    <p className="font-bold">{opp.title}</p>
                    <p className="text-xs text-slate-500">{opp.companyName} · {opp.workMode}</p>
                  </td>
                  <td className="py-3.5 px-4 text-xs">{opp.category}</td>
                  <td className="py-3.5 px-4 text-xs font-semibold">{formatCompensation(opp)}</td>
                  <td className="py-3.5 px-4 text-xs">{formatDate(opp.deadline)}</td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                      opp.status === 'Open' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {opp.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <div className="inline-flex gap-2">
                      <button
                        type="button"
                        onClick={() => openEdit(opp)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold cursor-pointer"
                      >
                        <Edit2 size={13} /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(opp)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 text-xs font-semibold cursor-pointer"
                      >
                        <Trash2 size={13} /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="card-surface w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-bold text-lg">
                {editingId ? `Edit ${opportunityType}` : `Publish New ${opportunityType}`}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="cursor-pointer"><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input type="text" placeholder="Job Title *" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field text-sm" required />
                <select value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className="input-field text-sm" required>
                  {companies.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="input-field text-sm">
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                <input type="text" placeholder="Location *" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="input-field text-sm" required />
                <select value={form.workMode} onChange={(e) => setForm({ ...form, workMode: e.target.value })} className="input-field text-sm">
                  <option value="Remote">Remote</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="On-site">On-site</option>
                </select>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {opportunityType === 'Internship' ? (
                  <input type="number" placeholder="Stipend INR" value={form.stipendMonthly} onChange={(e) => setForm({ ...form, stipendMonthly: e.target.value })} className="input-field text-sm" />
                ) : (
                  <input type="number" step="0.5" placeholder="Package LPA" value={form.salaryPackageLpa} onChange={(e) => setForm({ ...form, salaryPackageLpa: e.target.value })} className="input-field text-sm" />
                )}
                <input type="number" step="0.1" placeholder="Min CGPA" value={form.minCgpa} onChange={(e) => setForm({ ...form, minCgpa: e.target.value })} className="input-field text-sm" />
                <input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} className="input-field text-sm" required />
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field text-sm">
                  <option value="Open">Open</option>
                  <option value="Closed">Closed</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>
              <input type="text" placeholder="Required Skills (comma-separated)" value={form.requiredSkills} onChange={(e) => setForm({ ...form, requiredSkills: e.target.value })} className="input-field text-sm" required />
              <input type="text" placeholder="Eligible Branches (comma-separated)" value={form.eligibleBranches} onChange={(e) => setForm({ ...form, eligibleBranches: e.target.value })} className="input-field text-sm" />
              <textarea rows={4} placeholder="Role Description (min 15 characters) *" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field text-sm" required />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-sm font-semibold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold cursor-pointer">Save Listing</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Listing"
        message={`Permanently delete "${deleteTarget?.title}"?`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
