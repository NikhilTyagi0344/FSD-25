import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

const ITEMS = [
  ['Who can register on InternTrack?', 'Students can create an account via Student Registration with a unique college email and roll number. Administrator accounts are provisioned strictly on the backend and cannot be registered publicly.'],
  ['Why am I blocked from applying to certain internships?', 'InternTrack validates your CGPA, branch, graduation year, and listing deadline on both the frontend and backend before submitting any application.'],
  ['What file format and size are supported for resumes?', 'Only authentic PDF files (.pdf verified with %PDF- signature) up to 2 MB are accepted and stored in MongoDB GridFS.'],
  ['Can I upload different resumes for different roles?', 'Yes. Resume Manager lets you keep multiple PDF versions, switch your default resume, replace an older version, or preview PDFs directly in your browser.'],
  ['How are interview times displayed?', 'Interview timestamps are stored consistently in UTC and formatted in Indian Standard Time (IST / Asia/Kolkata).'],
  ['Can I withdraw an application after applying?', 'Yes. Pending applications (Applied, Under Review, Shortlisted, or Interview Scheduled) can be withdrawn from My Applications or Application Details.'],
];

export function FaqPage() {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div className="text-center">
        <h1 className="font-heading text-3xl font-extrabold text-slate-900 dark:text-white">
          Frequently Asked Questions
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
          Detailed answers for students and placement administrators.
        </p>
      </div>

      <div className="space-y-3">
        {ITEMS.map(([q, a], idx) => {
          const open = openIdx === idx;
          return (
            <div key={q} className="card-surface overflow-hidden">
              <button
                type="button"
                onClick={() => setOpenIdx(open ? -1 : idx)}
                className="w-full px-5 py-4 flex items-center justify-between text-left font-semibold text-sm sm:text-base cursor-pointer"
              >
                <span>{q}</span>
                <ChevronDown size={18} className={`transition-transform ${open ? 'rotate-180 text-blue-600' : 'text-slate-400'}`} />
              </button>
              {open && (
                <div className="px-5 pb-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
