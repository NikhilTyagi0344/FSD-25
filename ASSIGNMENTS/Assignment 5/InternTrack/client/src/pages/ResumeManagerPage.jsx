import { useEffect, useState } from 'react';
import { CheckCircle2, Download, Eye, FileText, RefreshCw, ShieldCheck, Trash2, Upload, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { EmptyState } from '../components/EmptyState';
import { CardSkeleton } from '../components/UI';
import api, { getApiErrorMessage } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { formatDate, formatFileSize } from '../utils/formatters';

export function ResumeManagerPage() {
  const { user, setUser } = useAuthStore();
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [previewTitle, setPreviewTitle] = useState('');

  async function loadResumes() {
    setLoading(true);
    try {
      const res = await api.get('/resumes');
      const list = res.data.resumes || [];
      setResumes(list);
      if (user) setUser({ ...user, resumes: list });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadResumes();
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, []);

  async function handleUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Maximum resume size is 2 MB.');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);
    setUploading(true);
    try {
      await api.post('/resumes', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Resume uploaded to MongoDB GridFS.');
      await loadResumes();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleReplace(fileId, file) {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Maximum resume size is 2 MB.');
      return;
    }
    const formData = new FormData();
    formData.append('resume', file);
    try {
      await api.put(`/resumes/${fileId}`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      toast.success('Resume version replaced.');
      await loadResumes();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  async function handleSetDefault(fileId) {
    try {
      await api.patch(`/resumes/${fileId}/default`);
      toast.success('Default resume updated.');
      await loadResumes();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/resumes/${deleteTarget.fileId}`);
      toast.success('Resume deleted.');
      setDeleteTarget(null);
      await loadResumes();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    } finally {
      setDeleting(false);
    }
  }

  async function openPreview(resume) {
    try {
      const res = await api.get(`/resumes/${resume.fileId}`, { responseType: 'blob' });
      const blobUrl = URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
      if (previewUrl) URL.revokeObjectURL(previewUrl);
      setPreviewUrl(blobUrl);
      setPreviewTitle(resume.filename);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Unable to load PDF preview.'));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-extrabold text-slate-900 dark:text-white">
            Resume Manager
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage multiple PDF resume versions stored securely in MongoDB GridFS (2 MB limit).
          </p>
        </div>

        <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer shadow-sm self-start">
          <Upload size={17} />
          <span>{uploading ? 'Uploading...' : 'Upload PDF Resume'}</span>
          <input
            type="file"
            accept="application/pdf,.pdf"
            onChange={handleUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </div>

      <div className="p-4 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 flex items-center gap-3 text-xs text-blue-900 dark:text-cyan-200">
        <ShieldCheck size={18} className="text-blue-600 shrink-0" />
        <span>
          Resumes are validated by PDF signature (<code className="font-mono font-semibold">%PDF-</code>) and protected against unauthorized public URL access.
        </span>
      </div>

      {loading ? (
        <CardSkeleton count={2} />
      ) : resumes.length === 0 ? (
        <EmptyState
          title="No PDF resumes uploaded"
          description="Upload at least one PDF resume (up to 2 MB) to apply for internships and placement drives."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {resumes.map((resume) => (
            <article key={String(resume.fileId)} className="card-surface p-5 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
                    <FileText size={22} />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-sm text-slate-900 dark:text-white truncate">
                      {resume.filename}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {formatFileSize(resume.sizeBytes)} · Uploaded {formatDate(resume.uploadedAt)}
                    </p>
                  </div>
                </div>

                {resume.isDefault && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 shrink-0">
                    <CheckCircle2 size={12} /> Default
                  </span>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => openPreview(resume)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold hover:bg-slate-200 cursor-pointer"
                >
                  <Eye size={14} /> Preview
                </button>
                <a
                  href={`/api/resumes/${resume.fileId}?download=true`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold hover:bg-slate-200"
                >
                  <Download size={14} /> Download
                </a>
                {!resume.isDefault && (
                  <button
                    type="button"
                    onClick={() => handleSetDefault(resume.fileId)}
                    className="px-3 py-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-cyan-300 text-xs font-semibold cursor-pointer"
                  >
                    Set Default
                  </button>
                )}
                <label className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold cursor-pointer">
                  <RefreshCw size={13} /> Replace
                  <input
                    type="file"
                    accept="application/pdf,.pdf"
                    onChange={(e) => handleReplace(resume.fileId, e.target.files?.[0])}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(resume)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 text-rose-600 text-xs font-semibold cursor-pointer"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Secure Blob PDF Preview Modal */}
      {previewUrl && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/75 flex items-center justify-center p-4"
          onClick={() => setPreviewUrl('')}
        >
          <div
            className="card-surface w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
              <h2 className="font-heading font-bold text-base">{previewTitle}</h2>
              <button
                type="button"
                onClick={() => setPreviewUrl('')}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>
            <iframe title={previewTitle} src={previewUrl} className="flex-1 w-full bg-slate-200" />
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Resume"
        message={`Delete "${deleteTarget?.filename}" permanently from GridFS storage?`}
        confirmLabel="Delete Resume"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
