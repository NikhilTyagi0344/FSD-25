import { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, CheckCircle2, FileText, Upload } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api, { getApiErrorMessage } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { formatCompensation, formatDate, formatFileSize } from '../utils/formatters';

export function ApplyPage() {
  const { opportunityId } = useParams();
  const { user, setUser } = useAuthStore();
  const navigate = useNavigate();

  const [opportunity, setOpportunity] = useState(null);
  const [eligibility, setEligibility] = useState(null);
  const [resumes, setResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadFormContext() {
      setLoading(true);
      try {
        const [oppRes, resRes] = await Promise.all([
          api.get(`/opportunities/${opportunityId}`),
          api.get('/resumes'),
        ]);
        if (!active) return;
        setOpportunity(oppRes.data.opportunity);
        setEligibility(oppRes.data.studentContext?.eligibility);

        if (oppRes.data.studentContext?.alreadyApplied) {
          toast('You have already applied for this opportunity.');
          navigate(`/student/applications/${oppRes.data.studentContext.application._id}`, { replace: true });
          return;
        }

        const list = resRes.data.resumes || [];
        setResumes(list);
        const def = list.find((r) => r.isDefault) || list[0];
        if (def) setSelectedResumeId(String(def.fileId));
      } catch (err) {
        if (active) toast.error(getApiErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    loadFormContext();
    return () => {
      active = false;
    };
  }, [opportunityId, navigate]);

  async function handleQuickResumeUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      toast.error('PDF resume must not exceed 2 MB.');
      return;
    }

    const formData = new FormData();
    formData.append('resume', file);
    formData.append('isDefault', 'true');

    setUploading(true);
    try {
      const res = await api.post('/resumes', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const updatedList = res.data.resumes || [];
      setResumes(updatedList);
      setSelectedResumeId(String(res.data.uploaded.fileId));
      if (user) setUser({ ...user, resumes: updatedList });
      toast.success('PDF resume uploaded to GridFS and selected.');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Resume upload failed.'));
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedResumeId) {
      toast.error('Please upload or select a PDF resume.');
      return;
    }
    if (!confirmed) {
      toast.error('Please confirm your academic details before submitting.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/applications', {
        opportunityId,
        resumeFileId: selectedResumeId,
        coverLetter,
      });
      toast.success('Application submitted successfully!');
      navigate(`/student/applications/${res.data.application._id}`);
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Unable to submit application.'));
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <div className="max-w-3xl mx-auto px-4 py-12"><div className="card-surface p-8 animate-pulse h-80" /></div>;
  }

  if (!opportunity) {
    return <div className="max-w-3xl mx-auto px-4 py-12 text-center">Opportunity not found.</div>;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-6">
      <Link
        to={opportunity.opportunityType === 'Placement' ? `/placement-drives/${opportunity._id}` : `/internships/${opportunity._id}`}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600"
      >
        <ArrowLeft size={16} /> Back to Opportunity Details
      </Link>

      <div className="card-surface p-6 sm:p-8 space-y-6">
        <div className="border-b border-slate-200 dark:border-slate-800 pb-5">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
            Submit Application
          </span>
          <h1 className="font-heading text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            {opportunity.title}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            {opportunity.companyName} · {opportunity.location} · {formatCompensation(opportunity)} · Deadline {formatDate(opportunity.deadline)}
          </p>
        </div>

        {eligibility && !eligibility.eligible && (
          <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-800 flex items-start gap-3 text-sm text-rose-800 dark:text-rose-200">
            <AlertCircle size={20} className="shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">You do not currently meet eligibility requirements:</p>
              <ul className="list-disc list-inside text-xs mt-1 space-y-0.5">
                {eligibility.reasons.map((r) => <li key={r}>{r}</li>)}
              </ul>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Student Snapshot */}
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
            <div><span className="text-slate-500 block">Applicant</span><strong>{user?.name}</strong></div>
            <div><span className="text-slate-500 block">Roll No.</span><strong>{user?.rollNumber}</strong></div>
            <div><span className="text-slate-500 block">Branch</span><strong>{user?.branch || 'Not set'}</strong></div>
            <div><span className="text-slate-500 block">CGPA</span><strong>{user?.cgpa ?? 'Not set'}</strong></div>
          </div>

          {/* Resume Selection or Upload */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <label className="text-sm font-bold text-slate-900 dark:text-white">
                Select or Upload PDF Resume (Max 2 MB) *
              </label>
              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-cyan-300 text-xs font-bold cursor-pointer hover:bg-blue-100">
                <Upload size={14} /> {uploading ? 'Uploading...' : 'Upload New PDF'}
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handleQuickResumeUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            </div>

            {resumes.length === 0 ? (
              <p className="text-xs text-amber-700 dark:text-amber-400 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40">
                No resume uploaded yet. Use &quot;Upload New PDF&quot; above to attach your resume.
              </p>
            ) : (
              <div className="space-y-2">
                {resumes.map((r) => (
                  <label
                    key={String(r.fileId)}
                    className={`flex items-center justify-between p-3.5 rounded-xl border cursor-pointer transition ${
                      selectedResumeId === String(r.fileId)
                        ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/30'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <input
                        type="radio"
                        name="resumeFileId"
                        value={String(r.fileId)}
                        checked={selectedResumeId === String(r.fileId)}
                        onChange={(e) => setSelectedResumeId(e.target.value)}
                      />
                      <FileText size={18} className="text-blue-600" />
                      <div>
                        <p className="text-sm font-semibold">{r.filename}</p>
                        <p className="text-xs text-slate-500">
                          {formatFileSize(r.sizeBytes)} {r.isDefault ? '· Default Resume' : ''}
                        </p>
                      </div>
                    </div>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Cover Letter */}
          <div>
            <label className="block text-sm font-bold mb-1.5">Cover Letter / Note to Reviewers</label>
            <textarea
              rows={5}
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              placeholder="Highlight relevant coursework, projects, or internships that align with this role..."
              className="input-field"
              maxLength={3000}
            />
          </div>

          <label className="flex items-start gap-2.5 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => setConfirmed(e.target.checked)}
              className="mt-1 rounded border-slate-300"
            />
            <span className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed">
              I confirm that my CGPA, branch, graduation batch, and selected PDF resume are accurate and authorize the Placement Cell to review this application.
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting || (eligibility && !eligibility.eligible)}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <CheckCircle2 size={18} />
            {submitting ? 'Submitting Application...' : 'Confirm & Submit Application'}
          </button>
        </form>
      </div>
    </div>
  );
}
