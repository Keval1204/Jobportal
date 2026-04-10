import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, Users, Eye, Plus, Edit, Trash2, Loader, ChevronRight, ToggleLeft, ToggleRight } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const JOB_TYPES  = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'];
const CATEGORIES = ['Technology', 'Marketing', 'Finance', 'Healthcare', 'Education', 'Design', 'Sales', 'HR', 'Operations', 'Legal', 'Other'];
const EXP_LEVELS = ['Entry Level', 'Mid Level', 'Senior Level', 'Executive'];

const emptyJob = {
  title: '', description: '', location: '', jobType: 'Full-time', category: 'Technology',
  experienceLevel: 'Entry Level', requirements: '', responsibilities: '', skills: '',
  salary: { min: '', max: '', currency: 'USD', period: 'yearly' }, isRemote: false, status: 'active',
};

export default function EmployerDashboard() {
  const { user, refreshUser } = useAuth();
  const [jobs,    setJobs]    = useState([]);
  const [apps,    setApps]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab,     setTab]     = useState('jobs');
  const [showForm,setShowForm]= useState(false);
  const [editJob, setEditJob] = useState(null);
  const [saving,  setSaving]  = useState(false);
  const [form,    setForm]    = useState(emptyJob);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [jobsRes, appsRes] = await Promise.all([
        api.get('/jobs/employer/myjobs'),
        api.get('/applications/employer'),
      ]);
      setJobs(jobsRes.data.jobs);
      setApps(appsRes.data.applications);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => { setForm(emptyJob); setEditJob(null); setShowForm(true); };
  const openEdit   = (job) => {
    setForm({
      ...job,
      requirements:    job.requirements?.join('\n') || '',
      responsibilities:job.responsibilities?.join('\n') || '',
      skills:          job.skills?.join(', ') || '',
    });
    setEditJob(job._id);
    setShowForm(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        requirements:    form.requirements.split('\n').filter(Boolean),
        responsibilities:form.responsibilities.split('\n').filter(Boolean),
        skills:          form.skills.split(',').map(s => s.trim()).filter(Boolean),
      };
      if (editJob) {
        await api.put(`/jobs/${editJob}`, payload);
        toast.success('Job updated!');
      } else {
        await api.post('/jobs', payload);
        toast.success('Job posted!');
      }
      setShowForm(false);
      fetchData();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this job?')) return;
    try {
      await api.delete(`/jobs/${id}`);
      toast.success('Job deleted');
      fetchData();
    } catch { toast.error('Failed to delete'); }
  };

  const updateAppStatus = async (appId, status) => {
    try {
      await api.put(`/applications/${appId}/status`, { status });
      setApps(prev => prev.map(a => a._id === appId ? { ...a, status } : a));
      toast.success(`Status updated to ${status}`);
    } catch { toast.error('Failed to update status'); }
  };

  const stats = {
    totalJobs: jobs.length,
    activeJobs: jobs.filter(j => j.status === 'active').length,
    totalApps: apps.length,
    pending: apps.filter(a => a.status === 'pending').length,
  };

  if (showForm) return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-3xl mx-auto px-4">
        <button onClick={() => setShowForm(false)} className="text-sm text-slate-500 hover:text-slate-800 mb-6 flex items-center gap-1">← Back</button>
        <div className="card p-8">
          <h2 className="font-display text-2xl font-bold text-slate-900 mb-6">{editJob ? 'Edit Job' : 'Post New Job'}</h2>
          <form onSubmit={handleSave} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Job Title *</label>
                <input required value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  className="input-field" placeholder="e.g. Senior Frontend Developer" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Location *</label>
                <input required value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                  className="input-field" placeholder="City, Country" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Job Type *</label>
                <select value={form.jobType} onChange={e => setForm(f => ({ ...f, jobType: e.target.value }))} className="input-field">
                  {JOB_TYPES.map(t => <option key={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Category *</label>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} className="input-field">
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Experience Level</label>
                <select value={form.experienceLevel} onChange={e => setForm(f => ({ ...f, experienceLevel: e.target.value }))} className="input-field">
                  {EXP_LEVELS.map(l => <option key={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Min Salary (USD/yr)</label>
                <input type="number" value={form.salary.min} onChange={e => setForm(f => ({ ...f, salary: { ...f.salary, min: e.target.value } }))}
                  className="input-field" placeholder="50000" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Max Salary (USD/yr)</label>
                <input type="number" value={form.salary.max} onChange={e => setForm(f => ({ ...f, salary: { ...f.salary, max: e.target.value } }))}
                  className="input-field" placeholder="80000" />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="isRemote" checked={form.isRemote} onChange={e => setForm(f => ({ ...f, isRemote: e.target.checked }))} className="rounded" />
              <label htmlFor="isRemote" className="text-sm font-medium text-slate-700">Remote work available</label>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Description *</label>
              <textarea required value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                rows={5} className="input-field resize-none" placeholder="Describe the role..." />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Requirements (one per line)</label>
              <textarea value={form.requirements} onChange={e => setForm(f => ({ ...f, requirements: e.target.value }))}
                rows={4} className="input-field resize-none text-sm" placeholder="3+ years experience&#10;Strong communication skills" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Responsibilities (one per line)</label>
              <textarea value={form.responsibilities} onChange={e => setForm(f => ({ ...f, responsibilities: e.target.value }))}
                rows={4} className="input-field resize-none text-sm" placeholder="Lead frontend development&#10;Collaborate with designers" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Required Skills (comma separated)</label>
              <input value={form.skills} onChange={e => setForm(f => ({ ...f, skills: e.target.value }))}
                className="input-field" placeholder="React, TypeScript, Node.js" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Status</label>
              <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))} className="input-field">
                <option value="active">Active</option>
                <option value="draft">Draft</option>
                <option value="closed">Closed</option>
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                {saving ? <><Loader size={14} className="animate-spin" /> Saving...</> : editJob ? 'Update Job' : 'Post Job'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-slate-900">Employer Dashboard</h1>
            <p className="text-slate-500 mt-1">Welcome back, {user?.name} 👋</p>
          </div>
          <button onClick={openCreate} className="btn-primary flex items-center gap-2">
            <Plus size={16} /> Post a Job
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Jobs',    value: stats.totalJobs,  color: 'text-brand-600 bg-brand-50' },
            { label: 'Active Jobs',   value: stats.activeJobs, color: 'text-green-600 bg-green-50' },
            { label: 'Applications',  value: stats.totalApps,  color: 'text-purple-600 bg-purple-50' },
            { label: 'New/Pending',   value: stats.pending,    color: 'text-amber-600 bg-amber-50' },
          ].map(({ label, value, color }) => (
            <div key={label} className="card p-5">
              <p className={`font-display text-2xl font-bold ${color.split(' ')[0]}`}>{value}</p>
              <p className="text-sm text-slate-500 mt-1">{label}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-slate-200">
          {[['jobs', 'My Job Listings'], ['applications', 'Applications']].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${tab === key ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
              {label} {key === 'applications' && stats.pending > 0 && <span className="ml-1.5 bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5">{stats.pending}</span>}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><Loader size={32} className="animate-spin text-brand-500" /></div>
        ) : tab === 'jobs' ? (
          <div className="space-y-3">
            {jobs.length === 0 ? (
              <div className="card p-12 text-center">
                <Briefcase size={40} className="mx-auto text-slate-300 mb-3" />
                <p className="text-slate-500 mb-4">No jobs posted yet</p>
                <button onClick={openCreate} className="btn-primary">Post Your First Job</button>
              </div>
            ) : jobs.map(job => (
              <div key={job._id} className="card p-5 flex items-center justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-slate-900">{job.title}</h3>
                    <span className={`badge text-xs ${job.status === 'active' ? 'bg-green-50 text-green-700' : job.status === 'draft' ? 'bg-slate-100 text-slate-500' : 'bg-red-50 text-red-600'}`}>
                      {job.status}
                    </span>
                  </div>
                  <p className="text-sm text-slate-500 mt-0.5">{job.location} · {job.jobType} · {job.applicantsCount} applicants</p>
                </div>
                <div className="flex items-center gap-2">
                  <Link to={`/jobs/${job._id}`} className="p-2 text-slate-400 hover:text-brand-600 rounded-lg hover:bg-brand-50 transition-colors"><Eye size={16} /></Link>
                  <button onClick={() => openEdit(job)} className="p-2 text-slate-400 hover:text-amber-600 rounded-lg hover:bg-amber-50 transition-colors"><Edit size={16} /></button>
                  <button onClick={() => handleDelete(job._id)} className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {apps.length === 0 ? (
              <div className="card p-12 text-center">
                <Users size={40} className="mx-auto text-slate-300 mb-3" />
                <p className="text-slate-500">No applications yet</p>
              </div>
            ) : apps.map(app => (
              <div key={app._id} className="card p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center font-semibold overflow-hidden">
                      {app.applicant?.avatar ? <img src={app.applicant.avatar} className="w-full h-full object-cover" /> : app.applicant?.name?.[0]}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{app.applicant?.name}</p>
                      <p className="text-sm text-slate-500">{app.applicant?.email}</p>
                      <p className="text-xs text-slate-400">For: {app.job?.title}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {app.resumeUrl && (
                      <a href={app.resumeUrl} target="_blank" rel="noreferrer" className="btn-secondary text-xs py-1.5 px-3">Resume</a>
                    )}
                    <select value={app.status}
                      onChange={e => updateAppStatus(app._id, e.target.value)}
                      className="text-sm border border-slate-200 rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-500">
                      {['pending','reviewed','shortlisted','interview','rejected','hired'].map(s => (
                        <option key={s} value={s} className="capitalize">{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                      ))}
                    </select>
                  </div>
                </div>
                {app.coverLetter && (
                  <div className="mt-3 pt-3 border-t border-slate-100">
                    <p className="text-xs font-medium text-slate-500 mb-1">Cover Letter</p>
                    <p className="text-sm text-slate-600 line-clamp-3">{app.coverLetter}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
