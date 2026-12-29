import { useEffect, useState } from 'react';
import { Archive, Edit2, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { CompanyAvatar } from '../../components/CompanyAvatar';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { CardSkeleton } from '../../components/UI';
import api, { getApiErrorMessage } from '../../services/api';

const EMPTY_FORM = {
  name: '',
  industry: '',
  location: '',
  website: '',
  companySize: '50-200 employees',
  description: '',
  logoColor: '#2563EB',
};

export function ManageCompaniesPage() {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [archiveTarget, setArchiveTarget] = useState(null);

  async function loadCompanies() {
    setLoading(true);
    try {
      const res = await api.get('/companies?includeInactive=true');
      setCompanies(res.data.companies || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCompanies();
  }, []);

  function openCreate() {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  }

  function openEdit(c) {
    setEditingId(c._id);
    setForm({
      name: c.name,
      industry: c.industry,
      location: c.location,
      website: c.website || '',
      companySize: c.companySize || '',
      description: c.description,
      logoColor: c.logoColor || '#2563EB',
    });
    setModalOpen(true);
  }

  async function handleSave(e) {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/companies/${editingId}`, form);
        toast.success('Company updated.');
      } else {
        await api.post('/companies', form);
        toast.success('Company added.');
      }
      setModalOpen(false);
      await loadCompanies();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  async function handleArchive() {
    if (!archiveTarget) return;
    try {
      await api.delete(`/companies/${archiveTarget._id}`);
      toast.success('Company archived.');
      setArchiveTarget(null);
      await loadCompanies();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold">Manage Companies</h1>
          <p className="text-sm text-slate-500">Add and maintain organization profiles linked to opportunities.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
        >
          <Plus size={16} /> Add Company
        </button>
      </div>

      {loading ? (
        <CardSkeleton count={3} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {companies.map((c) => (
            <article key={c._id} className="card-surface p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start gap-3">
                <CompanyAvatar company={c} name={c.name} />
                <div className="min-w-0">
                  <h2 className="font-heading font-bold text-base truncate">{c.name}</h2>
                  <p className="text-xs text-blue-600 dark:text-cyan-400">{c.industry}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{c.location} · {c.isActive ? 'Active' : 'Archived'}</p>
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">{c.description}</p>
              <div className="flex gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => openEdit(c)}
                  className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold cursor-pointer"
                >
                  <Edit2 size={13} /> Edit
                </button>
                {c.isActive && (
                  <button
                    type="button"
                    onClick={() => setArchiveTarget(c)}
                    className="flex-1 inline-flex items-center justify-center gap-1 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 text-xs font-semibold cursor-pointer"
                  >
                    <Archive size={13} /> Archive
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="card-surface w-full max-w-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-heading font-bold text-lg">{editingId ? 'Edit Company' : 'Add Company'}</h2>
              <button type="button" onClick={() => setModalOpen(false)} className="cursor-pointer"><X size={20} /></button>
            </div>
            <form onSubmit={handleSave} className="space-y-3">
              <input type="text" placeholder="Company Name *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field text-sm" required />
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="Industry *" value={form.industry} onChange={(e) => setForm({ ...form, industry: e.target.value })} className="input-field text-sm" required />
                <input type="text" placeholder="Location *" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="input-field text-sm" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="text" placeholder="Company Size" value={form.companySize} onChange={(e) => setForm({ ...form, companySize: e.target.value })} className="input-field text-sm" />
                <input type="color" value={form.logoColor} onChange={(e) => setForm({ ...form, logoColor: e.target.value })} className="input-field h-10 p-1" />
              </div>
              <textarea rows={3} placeholder="Description *" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field text-sm" required />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 rounded-xl border text-sm font-semibold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2 rounded-xl bg-blue-600 text-white text-sm font-semibold cursor-pointer">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        title="Archive Company"
        message={`Archive ${archiveTarget?.name}? Associated open listings will be closed.`}
        confirmLabel="Archive"
        onConfirm={handleArchive}
        onCancel={() => setArchiveTarget(null)}
      />
    </div>
  );
}
