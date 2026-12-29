import { useEffect, useState } from 'react';
import { Search, ShieldAlert, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { CardSkeleton } from '../../components/UI';
import api, { getApiErrorMessage } from '../../services/api';

export function ManageStudentsPage() {
  const [students, setStudents] = useState([]);
  const [q, setQ] = useState('');
  const [branch, setBranch] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadStudents() {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (branch) params.set('branch', branch);
      const res = await api.get(`/admin/students?${params.toString()}`);
      setStudents(res.data.students || []);
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const t = setTimeout(loadStudents, 200);
    return () => clearTimeout(t);
  }, [q, branch]);

  async function handleToggle(student) {
    try {
      await api.patch(`/admin/students/${student._id}/status`);
      toast.success(`Updated status for ${student.name}.`);
      await loadStudents();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold">Manage Students</h1>
          <p className="text-sm text-slate-500">
            Search registered students, verify academic criteria, and manage account access.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Name, roll no, skill..."
              className="input-field !pl-9 text-sm !w-60"
            />
          </div>
          <select value={branch} onChange={(e) => setBranch(e.target.value)} className="input-field text-sm !w-36">
            <option value="">All Branches</option>
            <option value="CSE">CSE</option>
            <option value="IT">IT</option>
            <option value="ECE">ECE</option>
            <option value="AI & DS">AI &amp; DS</option>
          </select>
        </div>
      </div>

      {loading ? (
        <CardSkeleton count={3} />
      ) : (
        <div className="card-surface overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[760px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-xs font-bold uppercase text-slate-500">
                <th className="py-3.5 px-4">Student</th>
                <th className="py-3.5 px-4">Roll No</th>
                <th className="py-3.5 px-4">Branch / Batch</th>
                <th className="py-3.5 px-4">CGPA</th>
                <th className="py-3.5 px-4">Resumes</th>
                <th className="py-3.5 px-4">Account</th>
                <th className="py-3.5 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {students.map((s) => (
                <tr key={s._id}>
                  <td className="py-3.5 px-4">
                    <p className="font-bold">{s.name}</p>
                    <p className="text-xs text-slate-500">{s.email}</p>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs">{s.rollNumber}</td>
                  <td className="py-3.5 px-4 text-xs">
                    {s.branch || '—'} · {s.graduationYear || '—'}
                  </td>
                  <td className="py-3.5 px-4 font-semibold">{s.cgpa ?? '—'}</td>
                  <td className="py-3.5 px-4 text-xs">{s.resumes?.length || 0} PDF(s)</td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        s.isActive
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300'
                      }`}
                    >
                      {s.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => handleToggle(s)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold hover:bg-slate-200 cursor-pointer"
                    >
                      {s.isActive ? <ShieldAlert size={14} /> : <ShieldCheck size={14} />}
                      {s.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
