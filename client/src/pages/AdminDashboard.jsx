import { useState, useEffect } from 'react';
import { Users, Briefcase, FileText, TrendingUp, Shield, Loader, Trash2, ToggleLeft, ToggleRight, Star } from 'lucide-react';
import api from '../utils/api';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const [stats,  setStats]  = useState(null);
  const [users,  setUsers]  = useState([]);
  const [jobs,   setJobs]   = useState([]);
  const [loading,setLoading]= useState(true);
  const [tab,    setTab]    = useState('overview');

  const fetchData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, jobsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users'),
        api.get('/admin/jobs'),
      ]);
      setStats(statsRes.data.stats);
      setUsers(usersRes.data.users);
      setJobs(jobsRes.data.jobs);
    } catch (err) { toast.error('Failed to load admin data'); }
    finally { setLoading(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const toggleUser = async (id) => {
    try {
      const res = await api.put(`/admin/users/${id}/toggle`);
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: res.data.isActive } : u));
      toast.success(res.data.message);
    } catch { toast.error('Failed'); }
  };

  const deleteUser = async (id) => {
    if (!confirm('Permanently delete this user?')) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(prev => prev.filter(u => u._id !== id));
      toast.success('User deleted');
    } catch { toast.error('Failed to delete user'); }
  };

  const toggleFeature = async (id) => {
    try {
      const res = await api.put(`/admin/jobs/${id}/feature`);
      setJobs(prev => prev.map(j => j._id === id ? { ...j, isFeatured: res.data.isFeatured } : j));
      toast.success(res.data.isFeatured ? 'Job featured!' : 'Removed from featured');
    } catch { toast.error('Failed'); }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader size={36} className="animate-spin text-brand-500" />
    </div>
  );

  const ROLE_BADGE = { admin: 'bg-red-50 text-red-700', employer: 'bg-brand-50 text-brand-700', jobseeker: 'bg-green-50 text-green-700' };

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex items-center gap-3 mb-8">
          <div className="w-12 h-12 bg-red-600 rounded-xl flex items-center justify-center">
            <Shield size={24} className="text-white" />
          </div>
          <div>
            <h1 className="font-display text-3xl font-bold text-slate-900">Admin Dashboard</h1>
            <p className="text-slate-500 text-sm">Platform overview and management</p>
          </div>
        </div>

        {/* Stats Grid */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
            {[
              { label: 'Total Users',    value: stats.totalUsers,       color: 'text-brand-600' },
              { label: 'Employers',      value: stats.totalEmployers,    color: 'text-purple-600' },
              { label: 'Job Seekers',    value: stats.totalSeekers,      color: 'text-green-600' },
              { label: 'Total Jobs',     value: stats.totalJobs,         color: 'text-amber-600' },
              { label: 'Active Jobs',    value: stats.activeJobs,        color: 'text-teal-600' },
              { label: 'Applications',   value: stats.totalApplications, color: 'text-red-600' },
            ].map(({ label, value, color }) => (
              <div key={label} className="card p-4 text-center">
                <p className={`font-display text-2xl font-bold ${color}`}>{value}</p>
                <p className="text-xs text-slate-500 mt-1">{label}</p>
              </div>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b border-slate-200">
          {[['overview','Overview'], ['users','Users'], ['jobs','Jobs']].map(([key, label]) => (
            <button key={key} onClick={() => setTab(key)}
              className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors ${tab === key ? 'border-brand-600 text-brand-600' : 'border-transparent text-slate-500 hover:text-slate-800'}`}>
              {label}
            </button>
          ))}
        </div>

        {/* Overview Tab */}
        {tab === 'overview' && stats && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card p-6">
              <h3 className="font-display font-semibold text-slate-900 mb-4">Recent Users</h3>
              <div className="space-y-3">
                {stats.recentUsers?.map(u => (
                  <div key={u._id} className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center font-semibold text-slate-600 text-sm overflow-hidden">
                      {u.avatar ? <img src={u.avatar} className="w-full h-full object-cover" /> : u.name[0]}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{u.name}</p>
                      <p className="text-xs text-slate-400 truncate">{u.email}</p>
                    </div>
                    <span className={`badge text-xs ${ROLE_BADGE[u.role]}`}>{u.role}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="card p-6">
              <h3 className="font-display font-semibold text-slate-900 mb-4">Recent Job Postings</h3>
              <div className="space-y-3">
                {stats.recentJobs?.map(j => (
                  <div key={j._id} className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{j.title}</p>
                      <p className="text-xs text-slate-400">{j.employer?.employerProfile?.companyName || j.employer?.name}</p>
                    </div>
                    <span className={`badge text-xs ${j.status === 'active' ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'}`}>{j.status}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {tab === 'users' && (
          <div className="space-y-2">
            {users.map(u => (
              <div key={u._id} className={`card p-4 flex items-center justify-between gap-4 ${!u.isActive ? 'opacity-60' : ''}`}>
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-semibold text-slate-600 text-sm overflow-hidden flex-shrink-0">
                    {u.avatar ? <img src={u.avatar} className="w-full h-full object-cover" /> : u.name[0]}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 truncate">{u.name}</p>
                    <p className="text-sm text-slate-500 truncate">{u.email}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`badge text-xs ${ROLE_BADGE[u.role]}`}>{u.role}</span>
                  <button onClick={() => toggleUser(u._id)}
                    className={`p-2 rounded-lg transition-colors ${u.isActive ? 'text-green-600 hover:bg-green-50' : 'text-slate-400 hover:bg-slate-100'}`}>
                    {u.isActive ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
                  </button>
                  <button onClick={() => deleteUser(u._id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Jobs Tab */}
        {tab === 'jobs' && (
          <div className="space-y-2">
            {jobs.map(j => (
              <div key={j._id} className="card p-4 flex items-center justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-slate-900 truncate">{j.title}</p>
                    {j.isFeatured && <Star size={14} className="text-amber-400 fill-amber-400 flex-shrink-0" />}
                  </div>
                  <p className="text-sm text-slate-500">{j.employer?.employerProfile?.companyName || j.employer?.name} · {j.location}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <span className={`badge text-xs ${j.status === 'active' ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'}`}>{j.status}</span>
                  <button onClick={() => toggleFeature(j._id)}
                    className={`p-2 rounded-lg transition-colors ${j.isFeatured ? 'text-amber-500 hover:bg-amber-50' : 'text-slate-400 hover:bg-slate-50'}`}
                    title={j.isFeatured ? 'Remove from featured' : 'Feature this job'}>
                    <Star size={16} className={j.isFeatured ? 'fill-amber-400' : ''} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
