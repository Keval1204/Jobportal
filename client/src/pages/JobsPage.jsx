import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, MapPin, Filter, X, ChevronDown, Loader, Briefcase } from 'lucide-react';
import api from '../utils/api';
import JobCard from '../components/shared/JobCard';

const JOB_TYPES     = ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'];
const CATEGORIES    = ['Technology', 'Marketing', 'Finance', 'Healthcare', 'Education', 'Design', 'Sales', 'HR', 'Operations', 'Legal', 'Other'];
const EXP_LEVELS    = ['Entry Level', 'Mid Level', 'Senior Level', 'Executive'];

export default function JobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs,    setJobs]    = useState([]);
  const [total,   setTotal]   = useState(0);
  const [pages,   setPages]   = useState(1);
  const [loading, setLoading] = useState(true);
  const [showFilter, setShowFilter] = useState(false);

  const [filters, setFilters] = useState({
    keyword:         searchParams.get('keyword')  || '',
    location:        searchParams.get('location') || '',
    jobType:         searchParams.get('jobType')  || '',
    category:        searchParams.get('category') || '',
    experienceLevel: searchParams.get('experienceLevel') || '',
    isRemote:        searchParams.get('isRemote') || '',
    page:            1,
  });

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== ''));
      const res = await api.get('/jobs', { params });
      setJobs(res.data.jobs);
      setTotal(res.data.total);
      setPages(res.data.pages);
    } catch {
      setJobs([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchJobs(); }, [filters.page, filters.jobType, filters.category, filters.experienceLevel, filters.isRemote]);

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters(f => ({ ...f, page: 1 }));
    fetchJobs();
  };

  const clearFilter = (key) => setFilters(f => ({ ...f, [key]: '', page: 1 }));

  const activeFilters = Object.entries(filters).filter(([k, v]) => v && !['keyword', 'location', 'page'].includes(k));

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-100 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl font-bold text-slate-900 mb-6">Browse Jobs</h1>
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="flex items-center gap-2 flex-1 input-field">
              <Search size={18} className="text-slate-400 flex-shrink-0" />
              <input value={filters.keyword} onChange={e => setFilters(f => ({ ...f, keyword: e.target.value }))}
                placeholder="Job title, skills, keywords..." className="flex-1 outline-none bg-transparent text-sm" />
            </div>
            <div className="flex items-center gap-2 sm:w-56 input-field">
              <MapPin size={18} className="text-slate-400 flex-shrink-0" />
              <input value={filters.location} onChange={e => setFilters(f => ({ ...f, location: e.target.value }))}
                placeholder="Location..." className="flex-1 outline-none bg-transparent text-sm" />
            </div>
            <button type="submit" className="btn-primary">Search</button>
            <button type="button" onClick={() => setShowFilter(!showFilter)}
              className="btn-secondary flex items-center gap-2">
              <Filter size={16} /> Filters {activeFilters.length > 0 && <span className="bg-brand-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">{activeFilters.length}</span>}
            </button>
          </form>

          {/* Filter panel */}
          {showFilter && (
            <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-2 md:grid-cols-4 gap-4 animate-fade-in">
              {[
                { key: 'jobType', label: 'Job Type', options: JOB_TYPES },
                { key: 'category', label: 'Category', options: CATEGORIES },
                { key: 'experienceLevel', label: 'Experience', options: EXP_LEVELS },
              ].map(({ key, label, options }) => (
                <div key={key}>
                  <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">{label}</label>
                  <select value={filters[key]} onChange={e => setFilters(f => ({ ...f, [key]: e.target.value, page: 1 }))}
                    className="input-field text-sm py-2">
                    <option value="">All</option>
                    {options.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </div>
              ))}
              <div>
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5 block">Work Type</label>
                <select value={filters.isRemote} onChange={e => setFilters(f => ({ ...f, isRemote: e.target.value, page: 1 }))}
                  className="input-field text-sm py-2">
                  <option value="">All</option>
                  <option value="true">Remote</option>
                  <option value="false">On-site</option>
                </select>
              </div>
            </div>
          )}

          {/* Active filter tags */}
          {activeFilters.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {activeFilters.map(([key, val]) => (
                <span key={key} className="inline-flex items-center gap-1.5 bg-brand-50 text-brand-700 text-xs font-medium px-3 py-1.5 rounded-full">
                  {val}
                  <button onClick={() => clearFilter(key)}><X size={12} /></button>
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-slate-500">
            {loading ? 'Loading...' : `${total} job${total !== 1 ? 's' : ''} found`}
          </p>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader size={32} className="animate-spin text-brand-500" />
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-24 text-slate-400">
            <Briefcase size={48} className="mx-auto mb-4 opacity-30" />
            <p className="text-lg font-medium">No jobs found</p>
            <p className="text-sm mt-1">Try adjusting your search filters</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {jobs.map(job => <JobCard key={job._id} job={job} />)}
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-10">
            {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => setFilters(f => ({ ...f, page: p }))}
                className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${filters.page === p ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:border-brand-300'}`}>
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
