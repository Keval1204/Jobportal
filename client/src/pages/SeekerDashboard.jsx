import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, FileText, Clock, CheckCircle, XCircle, Eye, User, Upload, Loader } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const STATUS_STYLES = {
  pending:     'bg-yellow-50 text-yellow-700',
  reviewed:    'bg-blue-50 text-blue-700',
  shortlisted: 'bg-purple-50 text-purple-700',
  interview:   'bg-brand-50 text-brand-700',
  rejected:    'bg-red-50 text-red-700',
  hired:       'bg-green-50 text-green-700',
};

export default function SeekerDashboard() {
  const { user, refreshUser } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [tab, setTab] = useState('applications');

  useEffect(() => {
    api.get('/applications/my')
      .then(r => setApplications(r.data.applications))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('resume', file);
    setUploading(true);
    try {
      await api.post('/profile/resume', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      await refreshUser();
      toast.success('Resume uploaded successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally { setUploading(false); }
  };

  const stats = {
    total:       applications.length,
    pending:     applications.filter(a => a.status === 'pending').length,
    shortlisted: applications.filter(a => a.status === 'shortlisted').length,
    hired:       applications.filter(a => a.status === 'hired').length,
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-slate-900">My Dashboard</h1>
            <p className="text-slate-500 mt-1">Welcome back, {user?.name} 👋</p>
          </div>
          <Link to="/jobs" className="btn-primary flex items-center gap-2">
            <Briefcase size={16} /> Browse Jobs
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Applied',  value: stats.total,       icon: FileText,     color: 'text-brand-600 bg-brand-50' },
            { label: 'Pending',        value: stats.pending,     icon: Clock,        color: 'text-yellow-600 bg-yellow-50' },
            { label: 'Shortlisted',    value: stats.shortlisted, icon: CheckCircle,  color: 'text-purple-600 bg-purple-50' },
            { label: 'Hired',          value: stats.hired,       icon: CheckCircle,  color: 'text-green-600 bg-green-50' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="card p-5">
              <div className={`w-10 h-10 rounded-xl ${color.split(' ')[1]} flex items-center justify-center mb-3`}>
                <Icon size={20} className={color.split(' ')[0]} />
              </div>
              <p className="font-display text-2xl font-bold text-slate-900">{value}</p>
              <p className="text-sm text-slate-500 mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Resume Alert */}
        {!user?.seekerProfile?.resume && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                <Upload size={18} className="text-amber-600" />
              </div>
              <div>
                <p className="font-medium text-amber-800">Upload Your Resume</p>
                <p className="text-sm text-amber-600">You need a resume to apply for jobs</p>
              </div>
            </div>
            <label className="btn-primary cursor-pointer text-sm py-2 flex items-center gap-2 whitespace-nowrap">
              {uploading ? <><Loader size={14} className="animate-spin" /> Uploading...</> : <><Upload size={14} /> Upload Resume</>}
              <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={handleResumeUpload} disabled={uploading} />
            </label>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-slate-200">
          {[
            { key: 'applications', label: 'My Applications' },
            { key: 'profile',      label: 'My Profile' },
          ].map(({ key, label }) => (
            <button key={key} onClick={() => setTab(key)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${tab === key ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
              {label}
            </button>
          ))}
        </div>

        {/* Applications Tab */}
        {tab === 'applications' && (
          <div className="space-y-3">
            {loading ? (
              <div className="flex justify-center py-16"><Loader size={32} className="animate-spin text-brand-500" /></div>
            ) : applications.length === 0 ? (
              <div className="card p-12 text-center">
                <Briefcase size={40} className="mx-auto text-slate-300 mb-3" />
                <p className="text-slate-500">No applications yet</p>
                <Link to="/jobs" className="btn-primary inline-flex mt-4">Browse Jobs</Link>
              </div>
            ) : applications.map(app => {
              const job = app.job;
              const company = job?.employer?.employerProfile?.companyName || job?.employer?.name;
              return (
                <div key={app._id} className="card p-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center font-display font-bold text-slate-600 flex-shrink-0">
                      {company?.[0] || '?'}
                    </div>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{job?.title || 'Job'}</p>
                      <p className="text-sm text-slate-500 truncate">{company} · {job?.location}</p>
                      <p className="text-xs text-slate-400 mt-0.5">Applied {new Date(app.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className={`badge capitalize ${STATUS_STYLES[app.status] || 'bg-slate-100 text-slate-600'}`}>{app.status}</span>
                    {job?._id && <Link to={`/jobs/${job._id}`} className="p-2 text-slate-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors"><Eye size={16} /></Link>}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Profile Tab */}
        {tab === 'profile' && <SeekerProfileForm user={user} onRefresh={refreshUser} onResumeUpload={handleResumeUpload} uploading={uploading} />}
      </div>
    </div>
  );
}

function SeekerProfileForm({ user, onRefresh, onResumeUpload, uploading }) {
  const [form, setForm] = useState({
    name:       user?.name || '',
    headline:   user?.seekerProfile?.headline || '',
    bio:        user?.seekerProfile?.bio || '',
    location:   user?.seekerProfile?.location || '',
    phone:      user?.seekerProfile?.phone || '',
    experience: user?.seekerProfile?.experience || '',
    education:  user?.seekerProfile?.education || '',
    skills:     user?.seekerProfile?.skills?.join(', ') || '',
    linkedin:   user?.seekerProfile?.linkedin || '',
    portfolio:  user?.seekerProfile?.portfolio || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put('/profile/seeker', { ...form, skills: form.skills.split(',').map(s => s.trim()).filter(Boolean) });
      await onRefresh();
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); }
    finally { setSaving(false); }
  };

  return (
    <form onSubmit={handleSave} className="card p-6 space-y-5">
      <h2 className="font-display font-semibold text-lg text-slate-900">Edit Profile</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[
          { key: 'name',     label: 'Full Name',  placeholder: 'John Doe' },
          { key: 'headline', label: 'Headline',   placeholder: 'e.g. Senior React Developer' },
          { key: 'location', label: 'Location',   placeholder: 'City, Country' },
          { key: 'phone',    label: 'Phone',      placeholder: '+1 234 567 8900' },
          { key: 'linkedin', label: 'LinkedIn',   placeholder: 'https://linkedin.com/in/...' },
          { key: 'portfolio',label: 'Portfolio',  placeholder: 'https://yoursite.com' },
        ].map(({ key, label, placeholder }) => (
          <div key={key}>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">{label}</label>
            <input value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
              className="input-field" placeholder={placeholder} />
          </div>
        ))}
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Skills (comma separated)</label>
        <input value={form.skills} onChange={e => setForm(f => ({ ...f, skills: e.target.value }))}
          className="input-field" placeholder="React, Node.js, MongoDB..." />
      </div>
      <div>
        <label className="block text-sm font-medium text-slate-700 mb-1.5">Bio</label>
        <textarea value={form.bio} onChange={e => setForm(f => ({ ...f, bio: e.target.value }))}
          rows={3} className="input-field resize-none" placeholder="Tell employers about yourself..." />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Experience</label>
          <textarea value={form.experience} onChange={e => setForm(f => ({ ...f, experience: e.target.value }))}
            rows={3} className="input-field resize-none text-sm" placeholder="Describe your experience..." />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1.5">Education</label>
          <textarea value={form.education} onChange={e => setForm(f => ({ ...f, education: e.target.value }))}
            rows={3} className="input-field resize-none text-sm" placeholder="Your educational background..." />
        </div>
      </div>

      {/* Resume section */}
      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
        <div>
          <p className="font-medium text-sm text-slate-700">Resume</p>
          <p className="text-xs text-slate-500 mt-0.5">
            {user?.seekerProfile?.resumeName || 'No resume uploaded'}
          </p>
        </div>
        <label className="btn-secondary text-sm py-2 cursor-pointer flex items-center gap-2">
          {uploading ? <Loader size={14} className="animate-spin" /> : <Upload size={14} />}
          {user?.seekerProfile?.resume ? 'Replace' : 'Upload'}
          <input type="file" accept=".pdf,.doc,.docx" className="hidden" onChange={onResumeUpload} disabled={uploading} />
        </label>
      </div>

      <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
        {saving ? <><Loader size={14} className="animate-spin" /> Saving...</> : 'Save Profile'}
      </button>
    </form>
  );
}
