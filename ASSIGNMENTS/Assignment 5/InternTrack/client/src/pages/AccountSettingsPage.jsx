import { useForm } from 'react-hook-form';
import { KeyRound, Moon, Sun } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getApiErrorMessage } from '../services/api';
import { useThemeStore } from '../store/useThemeStore';

export function AccountSettingsPage() {
  const { darkMode, toggleTheme } = useThemeStore();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  async function onChangePassword(values) {
    if (values.newPassword !== values.confirmPassword) {
      toast.error('New password and confirmation do not match.');
      return;
    }
    try {
      await api.put('/auth/change-password', {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      toast.success('Password updated successfully.');
      reset();
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-extrabold text-slate-900 dark:text-white">
          Account Settings
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Manage your appearance preferences and account security.
        </p>
      </div>

      <section className="card-surface p-6 flex items-center justify-between">
        <div>
          <h2 className="font-heading font-bold text-base">Display Theme</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Currently using {darkMode ? 'Dark Mode' : 'Light Mode'}.
          </p>
        </div>
        <button
          type="button"
          onClick={toggleTheme}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-semibold cursor-pointer"
        >
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
          Switch to {darkMode ? 'Light' : 'Dark'}
        </button>
      </section>

      <section className="card-surface p-6">
        <h2 className="font-heading font-bold text-lg flex items-center gap-2 mb-4">
          <KeyRound size={18} className="text-blue-600" /> Change Password
        </h2>
        <form onSubmit={handleSubmit(onChangePassword)} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1">Current Password</label>
            <input
              type="password"
              className="input-field"
              {...register('currentPassword', { required: 'Current password is required' })}
            />
            {errors.currentPassword && (
              <p className="text-xs text-rose-600 mt-1">{errors.currentPassword.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">New Password</label>
            <input
              type="password"
              className="input-field"
              {...register('newPassword', {
                required: 'New password is required',
                minLength: { value: 8, message: 'Minimum 8 characters' },
              })}
            />
            {errors.newPassword && (
              <p className="text-xs text-rose-600 mt-1">{errors.newPassword.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Confirm New Password</label>
            <input
              type="password"
              className="input-field"
              {...register('confirmPassword', { required: 'Confirm your new password' })}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </section>
    </div>
  );
}
