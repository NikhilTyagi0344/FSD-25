import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, GraduationCap } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { getApiErrorMessage } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';

function evaluatePasswordStrength(pwd = '') {
  let score = 0;
  if (pwd.length >= 8) score += 1;
  if (/[A-Z]/.test(pwd)) score += 1;
  if (/[0-9]/.test(pwd)) score += 1;
  if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
  const labels = ['Too short', 'Weak', 'Fair', 'Strong', 'Very strong'];
  const colors = ['bg-rose-500', 'bg-rose-500', 'bg-amber-500', 'bg-blue-600', 'bg-emerald-600'];
  return { score, label: pwd ? labels[score] : '', color: colors[score] };
}

export function RegisterPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { registerStudent } = useAuthStore();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      branch: 'CSE',
      academicYear: '2nd Year',
      graduationYear: 2027,
      cgpa: '',
    },
  });

  const passwordVal = watch('password', '');
  const strength = useMemo(() => evaluatePasswordStrength(passwordVal), [passwordVal]);

  async function onSubmit(values) {
    try {
      await registerStudent(values);
      toast.success('Student profile created! Welcome to InternTrack.');
      navigate('/student/dashboard');
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Registration failed.'));
    }
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-12">
      <div className="card-surface p-6 sm:p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-cyan-400 flex items-center justify-center">
            <GraduationCap size={24} />
          </div>
          <div>
            <h1 className="font-heading text-2xl font-bold text-slate-900 dark:text-white">
              Student Registration
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Create your verified campus placement account
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5">Full Name *</label>
              <input
                type="text"
                placeholder="e.g., Nikhil Tyagi"
                className="input-field"
                {...register('name', { required: 'Full name is required', minLength: { value: 2, message: 'Minimum 2 characters' } })}
              />
              {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name.message}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1.5">Roll Number *</label>
              <input
                type="text"
                placeholder="e.g., CS2025099"
                className="input-field uppercase"
                {...register('rollNumber', { required: 'Roll number is required' })}
              />
              {errors.rollNumber && <p className="text-xs text-rose-600 mt-1">{errors.rollNumber.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1.5">College Email Address *</label>
            <input
              type="email"
              placeholder="name@college.edu"
              className="input-field"
              {...register('email', {
                required: 'College email is required',
                pattern: { value: /^\S+@\S+\.\S+$/, message: 'Enter a valid email address' },
              })}
            />
            {errors.email && <p className="text-xs text-rose-600 mt-1">{errors.email.message}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5">Branch</label>
              <select className="input-field" {...register('branch')}>
                <option value="CSE">CSE</option>
                <option value="IT">IT</option>
                <option value="ECE">ECE</option>
                <option value="AI & DS">AI &amp; DS</option>
                <option value="ME">ME</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5">Graduation Year</label>
              <input
                type="number"
                min="2024"
                max="2032"
                className="input-field"
                {...register('graduationYear')}
              />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1.5">Current CGPA</label>
              <input
                type="number"
                step="0.01"
                min="0"
                max="10"
                placeholder="e.g., 8.5"
                className="input-field"
                {...register('cgpa', {
                  min: { value: 0, message: 'Min 0' },
                  max: { value: 10, message: 'Max 10' },
                })}
              />
              {errors.cgpa && <p className="text-xs text-rose-600 mt-1">{errors.cgpa.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1.5">Password *</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Minimum 8 characters"
                className="input-field pr-11"
                {...register('password', {
                  required: 'Password is required',
                  minLength: { value: 8, message: 'Password must be at least 8 characters' },
                })}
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

            {passwordVal && (
              <div className="mt-2">
                <div className="grid grid-cols-4 gap-1.5 h-1.5">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`rounded-full ${
                        strength.score >= step ? strength.color : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Strength: <strong>{strength.label}</strong>
                </p>
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm shadow-sm cursor-pointer disabled:opacity-60 transition"
          >
            {isSubmitting ? 'Creating Account...' : 'Create Student Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-blue-600 dark:text-cyan-400 hover:underline">
            Sign in as Student
          </Link>
        </p>
      </div>
    </div>
  );
}
