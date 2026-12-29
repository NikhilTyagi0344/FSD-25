import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { MessageSquarePlus, Send } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getApiErrorMessage } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { formatDate } from '../utils/formatters';

export function ContactPage() {
  const { user } = useAuthStore();
  const [myFeedback, setMyFeedback] = useState([]);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      email: user?.email || '',
      category: 'General Inquiry',
    },
  });

  useEffect(() => {
    if (!user) return;
    api
      .get('/feedback/my')
      .then((res) => setMyFeedback(res.data.feedback || []))
      .catch(() => null);
  }, [user]);

  async function onSubmit(values) {
    try {
      const res = await api.post('/feedback', values);
      toast.success(res.data.message);
      if (user) {
        setMyFeedback((prev) => [res.data.feedback, ...prev]);
      }
      reset({ name: user?.name || '', email: user?.email || '', category: 'General Inquiry', subject: '', message: '' });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="card-surface p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-cyan-400 flex items-center justify-center">
            <MessageSquarePlus size={22} />
          </div>
          <div>
            <h1 className="font-heading text-2xl font-extrabold">Contact &amp; Feedback</h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Send placement queries, report technical issues, or suggest platform improvements.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Your Name *</label>
              <input type="text" className="input-field" {...register('name', { required: 'Name is required' })} />
              {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Email Address *</label>
              <input type="email" className="input-field" {...register('email', { required: 'Email is required' })} />
              {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Category</label>
              <select className="input-field" {...register('category')}>
                <option value="General Inquiry">General Inquiry</option>
                <option value="Placement Support">Placement Support</option>
                <option value="Feature Request">Feature Request</option>
                <option value="Bug Report">Bug Report</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Subject *</label>
              <input type="text" className="input-field" {...register('subject', { required: 'Subject is required' })} />
              {errors.subject && <p className="text-xs text-rose-600 mt-1">{errors.subject.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Message *</label>
            <textarea
              rows={4}
              className="input-field"
              placeholder="Describe your question or feedback..."
              {...register('message', {
                required: 'Message is required',
                minLength: { value: 10, message: 'At least 10 characters required' },
              })}
            />
            {errors.message && <p className="text-xs text-rose-600 mt-1">{errors.message.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer"
          >
            <Send size={16} />
            {isSubmitting ? 'Sending...' : 'Submit Feedback'}
          </button>
        </form>
      </div>

      {myFeedback.length > 0 && (
        <section className="card-surface p-6 space-y-4">
          <h2 className="font-heading text-lg font-bold">Your Submitted Feedback</h2>
          <div className="space-y-3">
            {myFeedback.map((fb) => (
              <div key={fb._id} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <strong>{fb.subject}</strong>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-cyan-300 font-semibold">
                    {fb.status}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{fb.message}</p>
                {fb.adminReply && (
                  <p className="mt-2 p-2.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/30 text-xs text-emerald-800 dark:text-emerald-300">
                    <strong>Placement Cell Reply:</strong> {fb.adminReply}
                  </p>
                )}
                <span className="block text-[11px] text-slate-400 mt-1.5">{formatDate(fb.createdAt)}</span>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
