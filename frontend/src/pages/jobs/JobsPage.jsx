import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Search, Briefcase, MapPin, Clock, BookmarkPlus, Filter, ArrowRight, X, Loader2 } from 'lucide-react';
import api from '../../lib/api';
import { formatDistanceToNow } from 'date-fns';
import toast from 'react-hot-toast';

export default function JobsPage() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({ type: '', search: '', location: '' });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    description: '',
    type: 'job',
    location: '',
    salary_min: '',
    salary_max: '',
    skills_required: '',
    deadline: '',
  });

  const { data, isLoading } = useQuery({
    queryKey: ['jobs', filters],
    queryFn:  () => api.get('/jobs', { params: filters }).then(r => r.data.data),
    keepPreviousData: true,
  });

  const { data: locationsData } = useQuery({
    queryKey: ['job-locations'],
    queryFn:  () => api.get('/jobs/locations').then(r => r.data.data),
  });
  const locations = locationsData ?? [];

  const postMutation = useMutation({
    mutationFn: (newJob) => api.post('/jobs', newJob),
    onSuccess: () => {
      toast.success('Opportunity posted successfully, pending admin approval!');
      setIsModalOpen(false);
      setFormData({
        title: '',
        company: '',
        description: '',
        type: 'job',
        location: '',
        salary_min: '',
        salary_max: '',
        skills_required: '',
        deadline: '',
      });
      queryClient.invalidateQueries(['jobs']);
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Failed to post opportunity. Please check all fields.';
      toast.error(msg);
    }
  });

  const handleSave = async (id) => {
    try {
      await api.post(`/jobs/${id}/save`);
      toast.success('Job saved!');
    } catch { toast.error('Failed to save'); }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const payload = {
      title: formData.title,
      company: formData.company,
      description: formData.description,
      type: formData.type,
      location: formData.location,
      skills_required: formData.skills_required ? formData.skills_required.split(',').map(s => s.trim()).filter(Boolean) : [],
      deadline: formData.deadline,
    };

    if (formData.salary_min || formData.salary_max) {
      payload.salary_range = {
        min: formData.salary_min ? parseInt(formData.salary_min) : null,
        max: formData.salary_max ? parseInt(formData.salary_max) : null,
      };
    }

    postMutation.mutate(payload);
  };

  const jobs = data?.data ?? [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="section-title !mb-1 !text-2xl">Jobs & Internships</h2>
          <p className="text-slate-400 text-sm">{data?.total ?? '—'} opportunities posted by alumni & recruiters</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)} 
          className="btn-primary py-2.5 px-5 text-sm self-start"
        >
          Post Opportunity
        </button>
      </div>

      {/* Search & Filter Row */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
            placeholder="Search jobs, companies..." className="input-field pl-11 text-sm" />
        </div>
        <div className="flex gap-3">
          <div className="flex gap-1 bg-white/5 border border-white/10 rounded-xl p-1">
            {['', 'job', 'internship'].map(type => (
              <button key={type} onClick={() => setFilters(f => ({ ...f, type }))}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  filters.type === type ? 'bg-brand-600 text-white shadow-glow' : 'text-slate-400 hover:text-white'
                }`}>
                {type === '' ? 'All' : type === 'job' ? 'Jobs' : 'Internships'}
              </button>
            ))}
          </div>
          <select value={filters.location} onChange={e => setFilters(f => ({ ...f, location: e.target.value }))}
            className="input-field text-sm w-44 py-2 bg-slate-900 border border-white/10 rounded-xl text-slate-300">
            <option value="">All Locations</option>
            {locations.map(loc => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Job Cards */}
      {isLoading ? (
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="glass-card p-6 flex gap-5">
              <div className="skeleton w-14 h-14 rounded-xl flex-shrink-0" />
              <div className="flex-1 space-y-3">
                <div className="skeleton h-4 w-2/3" />
                <div className="skeleton h-3 w-1/3" />
                <div className="flex gap-2">
                  <div className="skeleton h-6 w-16 rounded-full" />
                  <div className="skeleton h-6 w-20 rounded-full" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <Briefcase className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-white font-semibold text-xl mb-2">No jobs found</h3>
          <p className="text-slate-400">Try different search terms or filters</p>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map((job) => (
            <div key={job.id || job._id} className="glass-card p-6 hover:border-brand-600/30 transition-all duration-300 group">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-brand-600/20 to-purple-600/20 flex items-center justify-center border border-white/10 flex-shrink-0">
                    <Briefcase className="w-7 h-7 text-brand-400" />
                  </div>
                  <div className="min-w-0">
                    <Link to={`/jobs/${job.id || job._id}`}
                      className="text-white font-semibold text-lg hover:text-brand-300 transition-colors block truncate group-hover:text-brand-300">
                      {job.title}
                    </Link>
                    <p className="text-slate-400 text-sm">{job.company}</p>
                    <div className="flex flex-wrap items-center gap-3 mt-2.5 text-sm text-slate-400">
                      <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{job.location}</span>
                      {job.deadline && (
                        <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />
                          Closes {formatDistanceToNow(new Date(job.deadline), { addSuffix: true })}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <span className={`badge ${job.type === 'job' ? 'badge-brand' : 'badge-success'}`}>
                        {job.type === 'job' ? 'Full Time' : 'Internship'}
                      </span>
                      {job.salary_range?.min && (
                        <span className="badge badge-warning">
                          ₹{(() => {
                            const formatVal = (v) => {
                              const num = Number(v);
                              if (num >= 100000) {
                                return num % 100000 === 0 ? num / 100000 : num / 10000;
                              }
                              return num;
                            };
                            return `${formatVal(job.salary_range.min)}–${formatVal(job.salary_range.max)}`;
                          })()} LPA
                        </span>
                      )}
                      {job.skills_required?.slice(0, 2).map(s => (
                        <span key={s} className="badge badge-info">{s}</span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-2 flex-shrink-0">
                  <Link to={`/jobs/${job.id || job._id}`} className="btn-primary py-2 px-5 text-sm">
                    Apply <ArrowRight className="w-4 h-4" />
                  </Link>
                  <button onClick={() => handleSave(job.id || job._id)} className="btn-secondary py-2 px-5 text-sm justify-center">
                    <BookmarkPlus className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Post Opportunity Modal ── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div 
            className="w-full max-w-2xl bg-slate-900 border border-white/10 rounded-2xl p-6 md:p-8 relative max-h-[90vh] overflow-y-auto custom-scroll shadow-glow animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-white hover:bg-white/5 p-2 rounded-xl transition-all"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Modal Title */}
            <div className="mb-6">
              <h3 className="font-display text-2xl font-bold text-white flex items-center gap-2.5">
                <Briefcase className="w-6 h-6 text-brand-400" /> Post a New Opportunity
              </h3>
              <p className="text-slate-400 text-sm mt-1">Submit a job or internship opportunity for the alumni network. Your post will be active once approved by administration.</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Job / Internship Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Senior Software Engineer"
                    value={formData.title}
                    onChange={e => setFormData(f => ({ ...f, title: e.target.value }))}
                    className="input-field text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Company Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Google India"
                    value={formData.company}
                    onChange={e => setFormData(f => ({ ...f, company: e.target.value }))}
                    className="input-field text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Opportunity Type *</label>
                  <select
                    value={formData.type}
                    onChange={e => setFormData(f => ({ ...f, type: e.target.value }))}
                    className="input-field text-sm py-3"
                  >
                    <option value="job">Full-time Job</option>
                    <option value="internship">Internship</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Location *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Bangalore, India (Hybrid)"
                    value={formData.location}
                    onChange={e => setFormData(f => ({ ...f, location: e.target.value }))}
                    className="input-field text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Description & Requirements *</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Provide a detailed description of the role, responsibilities, eligibility, and referral process..."
                  value={formData.description}
                  onChange={e => setFormData(f => ({ ...f, description: e.target.value }))}
                  className="input-field text-sm resize-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Salary Range (LPA in ₹)</label>
                  <div className="flex gap-2 items-center">
                    <input
                      type="number"
                      placeholder="Min"
                      value={formData.salary_min}
                      onChange={e => setFormData(f => ({ ...f, salary_min: e.target.value }))}
                      className="input-field text-sm"
                    />
                    <span className="text-slate-500">—</span>
                    <input
                      type="number"
                      placeholder="Max"
                      value={formData.salary_max}
                      onChange={e => setFormData(f => ({ ...f, salary_max: e.target.value }))}
                      className="input-field text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Application Deadline *</label>
                  <input
                    type="date"
                    required
                    value={formData.deadline}
                    onChange={e => setFormData(f => ({ ...f, deadline: e.target.value }))}
                    className="input-field text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Required Skills (Comma separated)</label>
                <input
                  type="text"
                  placeholder="e.g. React, Node.js, TypeScript, Docker"
                  value={formData.skills_required}
                  onChange={e => setFormData(f => ({ ...f, skills_required: e.target.value }))}
                  className="input-field text-sm"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-secondary py-2.5 px-5 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={postMutation.isPending}
                  className="btn-primary py-2.5 px-6 text-sm justify-center min-w-32"
                >
                  {postMutation.isPending ? (
                    <><Loader2 className="w-4 h-4 animate-spin" /> Posting...</>
                  ) : (
                    'Submit'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
