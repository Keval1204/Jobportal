import { Link } from 'react-router-dom';
import { MapPin, Clock, DollarSign, Bookmark, Star } from 'lucide-react';

const STATUS_COLORS = {
  'Full-time':   'bg-green-50 text-green-700',
  'Part-time':   'bg-blue-50 text-blue-700',
  'Contract':    'bg-orange-50 text-orange-700',
  'Internship':  'bg-purple-50 text-purple-700',
  'Freelance':   'bg-pink-50 text-pink-700',
};

export default function JobCard({ job }) {
  const company = job.employer?.employerProfile?.companyName || job.employer?.name || 'Company';
  const logo    = job.employer?.employerProfile?.companyLogo;
  const salary  = job.salary?.min && job.salary?.max
    ? `$${(job.salary.min / 1000).toFixed(0)}k – $${(job.salary.max / 1000).toFixed(0)}k`
    : 'Negotiable';

  return (
    <Link to={`/jobs/${job._id}`} className="card p-5 flex flex-col gap-4 group cursor-pointer block">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center overflow-hidden flex-shrink-0">
            {logo ? <img src={logo} alt="" className="w-full h-full object-cover" /> :
              <span className="font-display font-bold text-slate-600 text-lg">{company[0]}</span>}
          </div>
          <div>
            <h3 className="font-display font-semibold text-slate-900 group-hover:text-brand-600 transition-colors leading-tight">{job.title}</h3>
            <p className="text-sm text-slate-500">{company}</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          {job.isFeatured && <Star size={14} className="text-amber-400 fill-amber-400" />}
          <button className="p-1.5 rounded-lg text-slate-400 hover:text-brand-600 hover:bg-brand-50 transition-colors" onClick={e => e.preventDefault()}>
            <Bookmark size={16} />
          </button>
        </div>
      </div>

      <p className="text-sm text-slate-500 line-clamp-2 leading-relaxed">{job.description}</p>

      <div className="flex flex-wrap gap-1.5">
        {job.skills?.slice(0, 3).map(skill => (
          <span key={skill} className="badge bg-slate-100 text-slate-600">{skill}</span>
        ))}
        {job.skills?.length > 3 && <span className="badge bg-slate-100 text-slate-400">+{job.skills.length - 3}</span>}
      </div>

      <div className="flex items-center justify-between pt-2 border-t border-slate-50">
        <div className="flex items-center gap-3 text-xs text-slate-500">
          <span className="flex items-center gap-1"><MapPin size={12} /> {job.location}</span>
          <span className="flex items-center gap-1"><DollarSign size={12} /> {salary}</span>
        </div>
        <span className={`badge text-xs ${STATUS_COLORS[job.jobType] || 'bg-slate-100 text-slate-600'}`}>
          {job.jobType}
        </span>
      </div>
    </Link>
  );
}
