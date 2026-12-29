import { useForm } from 'react-hook-form';
import { ArrowLeft, Save } from 'lucide-react';
import toast from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import api, { getApiErrorMessage } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';

export function EditProfilePage() {
  const { user, setUser } = useAuthStore();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      branch: user?.branch || 'CSE',
      academicYear: user?.academicYear || '2nd Year',
      graduationYear: user?.graduationYear || 2027,
      cgpa: user?.cgpa ?? '',
      phone: user?.phone || '',
      bio: user?.bio || '',
      skills: (user?.skills || []).join(', '),
      preferredRoles: (user?.preferredRoles || []).join(', '),
      preferredLocations: (user?.preferredLocations || []).join(', '),
      workModePreference: user?.workModePreference || 'Any',
      githubUrl: user?.githubUrl || '',
      linkedinUrl: user?.linkedinUrl || '',
      portfolioUrl: user?.portfolioUrl || '',
    },
  });

  async function onSubmit(values) {
    try {
      const res = await api.put('/students/profile', values);
      setUser(res.data.user);
      toast.success('Profile saved successfully!');
      navigate('/student/profile');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <Link to="/student/profile" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600">
        <ArrowLeft size={16} /> Back to Profile
      </Link>

      <div className="card-surface p-6 sm:p-8">
        <h1 className="font-heading text-2xl font-extrabold mb-1">Edit Student Profile</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
          Keep your academic metrics and technical skills updated for accurate recommendations.
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Full Name</label>
              <input type="text" className="input-field" {...register('name', { required: true })} />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Phone</label>
              <input type="text" className="input-field" placeholder="+91 98XXXXXXXX" {...register('phone')} />
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Branch</label>
              <select className="input-field" {...register('branch')}>
                <option value="CSE">CSE</option>
                <option value="IT">IT</option>
                <option value="ECE">ECE</option>
                <option value="AI & DS">AI &amp; DS</option>
                <option value="ME">ME</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Academic Year</label>
              <select className="input-field" {...register('academicYear')}>
                <option value="1st Year">1st Year</option>
                <option value="2nd Year">2nd Year</option>
                <option value="3rd Year">3rd Year</option>
                <option value="4th Year">4th Year</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Graduation Year</label>
              <input type="number" min="2024" max="2032" className="input-field" {...register('graduationYear')} />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">CGPA</label>
              <input type="number" step="0.01" min="0" max="10" className="input-field" {...register('cgpa')} />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Technical Skills (comma-separated)</label>
            <input type="text" className="input-field" placeholder="React, Node.js, MongoDB, Express, TypeScript" {...register('skills')} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">Preferred Roles</label>
              <input type="text" className="input-field" placeholder="Web Development, Software Development" {...register('preferredRoles')} />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Preferred Locations</label>
              <input type="text" className="input-field" placeholder="Bengaluru, Remote, Noida" {...register('preferredLocations')} />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Work Mode</label>
              <select className="input-field" {...register('workModePreference')}>
                <option value="Any">Any</option>
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">Bio</label>
            <textarea rows={3} className="input-field" {...register('bio')} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">GitHub URL</label>
              <input type="url" className="input-field" placeholder="https://github.com/..." {...register('githubUrl')} />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">LinkedIn URL</label>
              <input type="url" className="input-field" placeholder="https://linkedin.com/in/..." {...register('linkedinUrl')} />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-1">Portfolio URL</label>
              <input type="url" className="input-field" placeholder="https://..." {...register('portfolioUrl')} />
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            <Save size={16} />
            {isSubmitting ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
