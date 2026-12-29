import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';

export function AdminLoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { loginAdmin } = useAuthStore();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm();

  async function onSubmit(values) {
    try {
      await loginAdmin(values);
      toast.success('Administrator session verified.');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Administrator authentication failed.'));
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="card-surface p-6 sm:p-8 border-t-4 border-t-indigo-600">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h1 className="font-heading text-2xl font-bold text-slate-900 dark:text-white">
              Administrator Login
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Restricted Placement Cell management portal
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label className="block text-sm font-semibold mb-1.5">Administrator Email</label>
            <input
              type="email"
              placeholder="admin@interntrack.edu"
              className="input-field"
              {...register('email', { required: 'Administrator email is required' })}
            />
            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1.5">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter administrator password"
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
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm shadow-sm cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? 'Authenticating...' : 'Sign In as Administrator'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
          Authorized personnel only. Public administrator registration is disabled.{' '}
          <Link to="/login" className="text-blue-600 dark:text-cyan-400 font-semibold hover:underline">
            Student Login
          </Link>
        </p>
      </div>
    </div>
  );
}
