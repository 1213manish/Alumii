import { useParams, Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft, Briefcase, MapPin, Clock, Building, BookmarkPlus,
  CheckCircle, ExternalLink, Users, Calendar, Loader2
} from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { useState } from 'react';
import useAuthStore from '../../store/authStore';

export default function JobDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const [showApply, setShowApply] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['job', id],
    queryFn:  () => api.get(`/jobs/${id}`).then(r => r.data),
  });

  const { data: applications = [] } = useQuery({
    queryKey: ['job-applications', id],
    queryFn: () => api.get(`/jobs/${id}/applications`).then(r => r.data),
    enabled: ['alumni', 'admin'].includes(user?.role),
  });
  const reviewMutation = useMutation({
    mutationFn: ({ applicationId, status }) => api.patch(`/applications/${applicationId}`, { status }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['job-applications', id] }),
    onError: () => toast.error('Could not update application status'),
  });

  const applyMutation = useMutation({
    mutationFn: () => api.post(`/jobs/${id}/apply`, { cover_letter: coverLetter }),
    onSuccess:  () => { toast.success('Application submitted!'); setShowApply(false); },
    onError:    () => toast.error('Failed to apply'),
  });

  const saveMutation = useMutation({
    mutationFn: () => Promise.resolve(),
    onSuccess:  () => toast.success('Job saved!'),
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="skeleton h-8 w-48" />
        <div className="glass-card p-8 space-y-4">
          <div className="skeleton h-8 w-2/3" />
          <div className="skeleton h-4 w-1/3" />
          <div className="skeleton h-32 w-full" />
        </div>
      </div>
    );
  }

  if (!data) return null;
  const job = data;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors text-sm">
        <ArrowLeft className="w-4 h-4" /> Back to Jobs
      </button>

      {/* Header Card */}
      <div className="glass-card p-8">
        <div className="flex items-start gap-6">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-600/30 to-purple-600/30 border border-brand-500/20 flex items-center justify-center flex-shrink-0">
            <Briefcase className="w-10 h-10 text-brand-400" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="font-display text-2xl md:text-3xl font-bold text-white mb-1">{job.title}</h1>
                <p className="text-slate-400 text-lg">{job.company}</p>
              </div>
              <div className="flex gap-3 flex-shrink-0">
                {user?.role === 'student' && <button onClick={() => setShowApply(true)} className="btn-primary py-2.5 px-6">Apply Now</button>}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 mt-4 text-sm text-slate-400">
              <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" />{job.location}</span>
              {job.deadline && (
                <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" />
                  Closes {formatDistanceToNow(new Date(job.deadline), { addSuffix: true })}
                </span>
              )}
              <span className="flex items-center gap-1.5">
                <Users className="w-4 h-4" />{job.applications_count ?? 0} applicants
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />Posted {formatDistanceToNow(new Date(job.created_at), { addSuffix: true })}
              </span>
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              <span className={`badge ${job.type === 'job' ? 'badge-brand' : 'badge-success'} text-sm`}>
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
              {job.skills_required?.map(s => (
                <span key={s} className="badge badge-info">{s}</span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Job Description */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-8">
            <h2 className="text-white font-semibold text-xl mb-5">Job Description</h2>
            <div className="prose prose-invert prose-sm max-w-none text-slate-300 leading-relaxed whitespace-pre-line">
              {job.description}
            </div>
          </div>
          {['alumni', 'admin'].includes(user?.role) && <div className="glass-card p-8">
            <h2 className="text-white font-semibold text-xl mb-4">Applications ({applications.length})</h2>
            {applications.length === 0 ? <p className="text-slate-400">No applications yet, or this job belongs to another poster.</p> : <div className="space-y-4">{applications.map(application => <div key={application.id} className="flex flex-wrap justify-between items-center gap-3 border-b border-white/10 pb-3"><div><p className="text-white font-medium">{application.applicant_name}</p><p className="text-slate-400 text-sm">{application.cover_letter || 'No cover letter provided'}</p></div><select className="input-field w-auto" value={application.status} onChange={e => reviewMutation.mutate({applicationId:application.id,status:e.target.value})}><option value="submitted">Submitted</option><option value="reviewing">Reviewing</option><option value="accepted">Accepted</option><option value="rejected">Rejected</option></select></div>)}</div>}
          </div>}

          {/* Apply Form (shown inline) */}
          {showApply && (
            <div className="glass-card p-8 border-brand-600/40 animate-slide-up">
              <h2 className="text-white font-semibold text-xl mb-5">Submit Application</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Cover Letter</label>
                  <textarea
                    value={coverLetter}
                    onChange={e => setCoverLetter(e.target.value)}
                    rows={6}
                    placeholder="Tell the recruiter why you're a great fit..."
                    className="input-field resize-none"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => applyMutation.mutate()}
                    disabled={applyMutation.isPending}
                    className="btn-primary flex-1 justify-center"
                  >
                    {applyMutation.isPending
                      ? <><Loader2 className="w-4 h-4 animate-spin" />Submitting...</>
                      : <><CheckCircle className="w-4 h-4" />Submit Application</>}
                  </button>
                  <button onClick={() => setShowApply(false)} className="btn-secondary px-5">Cancel</button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="glass-card p-6">
            <h3 className="text-white font-semibold mb-4">Job Overview</h3>
            <div className="space-y-3 text-sm">
              {[
                { label: 'Job Type',  value: job.type === 'job' ? 'Full Time' : 'Internship' },
                { label: 'Location', value: job.location },
                { label: 'Deadline', value: job.deadline ? format(new Date(job.deadline), 'dd MMM yyyy') : 'Open' },
                { label: 'Salary',   value: job.salary_range?.min ? (() => {
                  const formatVal = (v) => {
                    const num = Number(v);
                    if (num >= 100000) {
                      return num % 100000 === 0 ? num / 100000 : num / 10000;
                    }
                    return num;
                  };
                  return `₹${formatVal(job.salary_range.min)}–${formatVal(job.salary_range.max)} LPA`;
                })() : 'Negotiable' },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between">
                  <span className="text-slate-400">{label}</span>
                  <span className="text-white font-medium">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {job.poster && (
            <div className="glass-card p-6">
              <h3 className="text-white font-semibold mb-4">Posted By</h3>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center font-bold text-sm text-white">
                  {job.poster?.name?.[0]}
                </div>
                <div>
                  <div className="text-white text-sm font-medium">{job.poster?.name}</div>
                  <div className="text-slate-400 text-xs capitalize">{job.poster?.role?.replace('_', ' ')}</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
