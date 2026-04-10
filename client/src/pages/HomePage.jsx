import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, TrendingUp, Users, Briefcase, CheckCircle, ArrowRight, Star } from 'lucide-react';
import api from '../utils/api';
import JobCard from '../components/shared/JobCard';

const CATEGORIES = [
  { label: 'Technology',  icon: '💻', color: 'bg-blue-50 text-blue-700' },
  { label: 'Marketing',   icon: '📢', color: 'bg-pink-50 text-pink-700' },
  { label: 'Finance',     icon: '💰', color: 'bg-green-50 text-green-700' },
  { label: 'Healthcare',  icon: '🏥', color: 'bg-red-50 text-red-700' },
  { label: 'Design',      icon: '🎨', color: 'bg-purple-50 text-purple-700' },
  { label: 'Education',   icon: '📚', color: 'bg-amber-50 text-amber-700' },
];

export default function HomePage() {
  const [keyword,  setKeyword]  = useState('');
  const [location, setLocation] = useState('');
  const [featured, setFeatured] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/jobs?limit=6&sort=-createdAt').then(r => setFeatured(r.data.jobs)).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword)  params.set('keyword',  keyword);
    if (location) params.set('location', location);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative bg-gradient-to-br from-slate-900 via-brand-900 to-slate-900 text-white overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(59,130,246,0.15)_0%,_transparent_60%)]" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'0.02\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="max-w-3xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 text-sm mb-6 animate-fade-in">
              <Star size={14} className="text-amber-400 fill-amber-400" /> <span>Over 10,000 jobs available now</span>
            </div>
            <h1 className="font-display text-4xl md:text-6xl font-bold leading-tight mb-6 animate-slide-up">
              Find Your <span className="text-brand-400">Dream Job</span> Today
            </h1>
            <p className="text-lg text-slate-300 mb-10 animate-slide-up" style={{ animationDelay: '0.1s' }}>
              Connect with top employers and discover opportunities that match your skills and ambitions.
            </p>

            {/* Search bar */}
            <form onSubmit={handleSearch}
              className="flex flex-col sm:flex-row gap-3 bg-white rounded-2xl p-2 shadow-2xl animate-slide-up"
              style={{ animationDelay: '0.2s' }}>
              <div className="flex items-center gap-2 flex-1 px-3">
                <Search size={18} className="text-slate-400 flex-shrink-0" />
                <input value={keyword} onChange={e => setKeyword(e.target.value)}
                  placeholder="Job title, skills, keywords..."
                  className="flex-1 py-2 text-slate-800 placeholder-slate-400 outline-none text-sm" />
              </div>
              <div className="flex items-center gap-2 flex-1 px-3 border-t sm:border-t-0 sm:border-l border-slate-100">
                <MapPin size={18} className="text-slate-400 flex-shrink-0" />
                <input value={location} onChange={e => setLocation(e.target.value)}
                  placeholder="Location..."
                  className="flex-1 py-2 text-slate-800 placeholder-slate-400 outline-none text-sm" />
              </div>
              <button type="submit" className="btn-primary whitespace-nowrap">Search Jobs</button>
            </form>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { label: 'Active Jobs',     value: '10,000+', icon: Briefcase, color: 'text-brand-600' },
              { label: 'Companies',       value: '2,500+',  icon: TrendingUp, color: 'text-green-600' },
              { label: 'Job Seekers',     value: '50,000+', icon: Users,    color: 'text-purple-600' },
              { label: 'Placements Made', value: '8,200+',  icon: CheckCircle, color: 'text-amber-600' },
            ].map(({ label, value, icon: Icon, color }) => (
              <div key={label} className="flex flex-col items-center gap-2">
                <div className={`${color} bg-current/10 p-2 rounded-xl`} style={{ background: 'transparent' }}>
                  <Icon size={24} className={color} />
                </div>
                <p className="font-display text-2xl font-bold text-slate-900">{value}</p>
                <p className="text-sm text-slate-500">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-10">
          <h2 className="font-display text-3xl font-bold text-slate-900 mb-2">Browse by Category</h2>
          <p className="text-slate-500">Explore opportunities across all industries</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {CATEGORIES.map(({ label, icon, color }) => (
            <button key={label} onClick={() => navigate(`/jobs?category=${label}`)}
              className={`card p-4 flex flex-col items-center gap-2 cursor-pointer hover:scale-105 transition-transform ${color.split(' ')[0]}`}>
              <span className="text-2xl">{icon}</span>
              <span className="text-xs font-semibold">{label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="bg-slate-50 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="font-display text-3xl font-bold text-slate-900">Latest Jobs</h2>
              <p className="text-slate-500 mt-1">Fresh opportunities added daily</p>
            </div>
            <button onClick={() => navigate('/jobs')}
              className="flex items-center gap-2 text-brand-600 hover:text-brand-700 font-medium text-sm transition-colors">
              View all <ArrowRight size={16} />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {featured.map(job => <JobCard key={job._id} job={job} />)}
            {featured.length === 0 && (
              <div className="col-span-3 text-center py-16 text-slate-400">
                <Briefcase size={40} className="mx-auto mb-3 opacity-30" />
                <p>No jobs found. Check back soon!</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-brand-700 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="font-display text-3xl font-bold mb-4">Ready to Find Your Next Opportunity?</h2>
          <p className="text-brand-200 mb-8">Join thousands of professionals who found their dream jobs through JobPortal.</p>
          <div className="flex items-center justify-center gap-4 flex-wrap">
            <button onClick={() => navigate('/register?role=jobseeker')}
              className="bg-white text-brand-700 font-semibold px-6 py-3 rounded-xl hover:bg-brand-50 transition-colors">
              Get Started – It's Free
            </button>
            <button onClick={() => navigate('/register?role=employer')}
              className="border border-white/40 text-white font-medium px-6 py-3 rounded-xl hover:bg-white/10 transition-colors">
              Post a Job
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
