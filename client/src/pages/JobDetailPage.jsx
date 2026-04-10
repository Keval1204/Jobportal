import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Clock, DollarSign, Users, Eye, Calendar, CheckCircle, Loader, ArrowLeft, Star, Send } from 'lucide-react';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function JobDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [job,    setJob]    = useState(null);
  const [loading,setLoading]= useState(true);
  const [applying,setApplying]= useState(false);
  const [applied, setApplied] = useState(false);
  const [showApply, setShowApply] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');

  useEffect(() => {
    api.get(`/jobs/${id}`)
      .then(r => setJob(r.data.job))
      .catch(() => navigate('/jobs'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user) return navigate('/login');
    setApplying(true);
    try {
      await api.post(`/applications/${id}`, { coverLetter });
      setApplied(true);
      setShowApply(false);
      toast.success('Application submitted successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply');
    } finally { setApplying(false); }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader size={36} className="animate-spin text-brand-500" />
    </div>
  );
  if (!job) return null;

  const company  = job.employer?.employerProfile?.companyName || job.employer?.name;
  const logo     = job.employer?.employerProfile?.companyLogo;
  const salary   = job.salary?.min && job.salary?.max
    ? `$${(job.salary.min/1000).toFixed(0)}k – $${(job.salary.max/1000).toFixed(0)}k / ${job.salary.period}`
    : 'Salary Negotiable';

  return (
    <div className="min-h-screen bg-slate-50 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <button onClick={() => navigate('/jobs')}
          className="flex items-center gap-2 text-slate-500 hover:text-slate-800 mb-6 transition-colors text-sm">
          <ArrowLeft size={16} /> Back to Jobs
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-5">
            {/* Header */}
            <div className="card p-6">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-xl bg-slate-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {logo ? <img src={logo} alt="" className="w-full h-full object-cover" /> :
                    <span className="font-display font-bold text-2xl text-slate-600">{company?.[0]}</span>}
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between">
                    <div>
                      <h1 className="font-display text-2xl font-bold text-slate-900">{job.title}</h1>
                      <p className="text-slate-500 mt-0.5">{company}</p>
                    </div>
                    {job.isFeatured && (
                      <span className="badge bg-amber-50 text-amber-700 flex items-center gap-1">
                        <Star size={12} className="fill-amber-400 text-amber-400" /> Featured
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-3 mt-3 text-sm text-slate-500">
                    <span className="flex items-center gap-1.5"><MapPin size={14} /> {job.location}{job.isRemote ? ' (Remote)' : ''}</span>
                    <span className="flex items-center gap-1.5"><DollarSign size={14} /> {salary}</span>
                    <span className="flex items-center gap-1.5"><Clock size={14} /> {job.jobType}</span>
                    <span className="flex items-center gap-1.5"><Eye size={14} /> {job.views} views</span>
                    <span className="flex items-center gap-1.5"><Users size={14} /> {job.applicantsCount} applicants</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="card p-6">
              <h2 className="font-display font-semibold text-lg text-slate-900 mb-4">Job Description</h2>
              <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{job.description}</p>
            </div>

            {job.responsibilities?.length > 0 && (
              <div className="card p-6">
                <h2 className="font-display font-semibold text-lg text-slate-900 mb-4">Responsibilities</h2>
                <ul className="space-y-2">
                  {job.responsibilities.map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-slate-600 text-sm">
                      <CheckCircle size={16} className="text-brand-500 mt-0.5 flex-shrink-0" /> {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {job.requirements?.length > 0 && (
              <div className="card p-6">
                <h2 className="font-display font-semibold text-lg text-slate-900 mb-4">Requirements</h2>
                <ul className="space-y-2">
                  {job.requirements.map((r, i) => (
                    <li key={i} className="flex items-start gap-2 text-slate-600 text-sm">
                      <CheckCircle size={16} className="text-green-500 mt-0.5 flex-shrink-0" /> {r}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-5">
            <div className="card p-6 sticky top-24">
              {applied ? (
                <div className="text-center py-4">
                  <CheckCircle size={40} className="text-green-500 mx-auto mb-2" />
                  <p className="font-semibold text-slate-900">Applied!</p>
                  <p className="text-sm text-slate-500 mt-1">Your application was submitted</p>
                </div>
              ) : (
                <>
                  {!showApply ? (
                    <button onClick={() => user ? setShowApply(true) : navigate('/login')}
                      className="btn-primary w-full flex items-center justify-center gap-2">
                      <Send size={16} /> Apply Now
                    </button>
                  ) : (
                    <form onSubmit={handleApply} className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1.5">Cover Letter</label>
                        <textarea value={coverLetter} onChange={e => setCoverLetter(e.target.value)}
                          rows={5} className="input-field resize-none text-sm"
                          placeholder="Tell the employer why you're a great fit..." />
                      </div>
                      <button type="submit" disabled={applying}
                        className="btn-primary w-full flex items-center justify-center gap-2">
                        {applying ? <><Loader size={14} className="animate-spin" /> Submitting...</> : 'Submit Application'}
                      </button>
                      <button type="button" onClick={() => setShowApply(false)} className="btn-secondary w-full text-sm">Cancel</button>
                    </form>
                  )}
                </>
              )}

              <div className="mt-5 pt-5 border-t border-slate-100 space-y-3 text-sm">
                {[
                  { label: 'Job Type',    value: job.jobType },
                  { label: 'Category',   value: job.category },
                  { label: 'Experience', value: job.experienceLevel },
                  { label: 'Posted',     value: new Date(job.createdAt).toLocaleDateString() },
                  job.deadline && { label: 'Deadline', value: new Date(job.deadline).toLocaleDateString() },
                ].filter(Boolean).map(({ label, value }) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-slate-500">{label}</span>
                    <span className="font-medium text-slate-800">{value}</span>
                  </div>
                ))}
              </div>
            </div>

            {job.skills?.length > 0 && (
              <div className="card p-5">
                <h3 className="font-display font-semibold text-slate-900 mb-3">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map(s => (
                    <span key={s} className="badge bg-brand-50 text-brand-700">{s}</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
