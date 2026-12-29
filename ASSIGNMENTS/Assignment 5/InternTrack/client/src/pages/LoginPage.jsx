import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, LogIn, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';

export function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { loginStudent } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = location.state?.from || '/student/dashboard';

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm();

  async function onSubmit(values) {
    try {
      await loginStudent(values);
      toast.success('Signed in successfully!');
      navigate(fromPath, { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Invalid login credentials.'));
    }
  }

  function fillDemoStudent() {
    setValue('email', 'aarav.demo@interntrack.edu');
    setValue('password', 'Student@1234');
    toast.success('Demo student credentials filled. Click Sign In.');
  }

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="card-surface p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-cyan-400 flex items-center justify-center">
            <LogIn size={22} />
          </div>
          <div>
            <h1 className="font-heading text-2xl font-bold text-slate-900 dark:text-white">
              Student Login
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Access applications, resumes, and interviews
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label className="block text-sm font-semibold mb-1.5">College Email</label>
            <input
              type="email"
              placeholder="student@interntrack.edu"
              className="input-field"
              {...register('email', { required: 'Email is required' })}
            />
            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                className="input-field pr-11"
                {...register('password', { required: 'Password is required' })}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-rose-600 mt-1">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Sparkles size={14} className="text-blue-600" /> Demo Student Account
            </span>
            <button
              type="button"
              onClick={fillDemoStudent}
              className="text-xs font-bold text-blue-600 dark:text-cyan-400 hover:underline cursor-pointer"
            >
              Use Demo Credentials
            </button>
          </div>
          <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
            Fictional student account for exploring applications and resume features.
          </p>
        </div>

        <div className="mt-6 text-center space-y-2 text-sm text-slate-600 dark:text-slate-400">
          <p>
            New to InternTrack?{' '}
            <Link to="/register" className="font-semibold text-blue-600 dark:text-cyan-400 hover:underline">
              Create Student Profile
            </Link>
          </p>
          <p className="text-xs">
            Placement cell staff?{' '}
            <Link to="/admin/login" className="font-semibold text-indigo-600 dark:text-indigo-400 hover:underline">
              Administrator Portal →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
