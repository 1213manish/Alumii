import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { CheckCircle, XCircle, Briefcase, MapPin, Clock, Building, Eye } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminJobs() {
  const queryClient = useQueryClient();

  const { data: jobs, isLoading } = useQuery({
    queryKey: ['admin-jobs-pending'],
    queryFn:  () => api.get('/admin/jobs').then(r => r.data.data),
  });

  const approveMutation = useMutation({
    mutationFn: (id) => api.put(`/admin/jobs/${id}/approve`),
    onSuccess:  () => { toast.success('Job approved and published!'); queryClient.invalidateQueries(['admin-jobs-pending']); },
  });

  const rejectMutation = useMutation({
    mutationFn: (id) => api.put(`/admin/jobs/${id}/reject`),
    onSuccess:  () => { toast.success('Job rejected'); queryClient.invalidateQueries(['admin-jobs-pending']); },
  });

  const jobList = Array.isArray(jobs) ? jobs : [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="section-title !mb-1 !text-2xl">Job Moderation</h2>
        <p className="text-slate-400 text-sm">{jobList.length} job(s) pending review</p>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[...Array(4)].map((_, i) => <div key={i} className="glass-card p-6 skeleton h-32" />)}
        </div>
      ) : jobList.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <CheckCircle className="w-16 h-16 text-emerald-600 mx-auto mb-4" />
          <h3 className="text-white font-semibold text-xl mb-2">All caught up!</h3>
          <p className="text-slate-400">No pending job postings to review</p>
        </div>
      ) : (
        <div className="space-y-4">
          {jobList.map((job) => (
            <div key={job.id || job._id} className="glass-card p-6">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-brand-500/20 flex items-center justify-center">
                    <Briefcase className="w-6 h-6 text-brand-400" />
                  </div>
                  <div>
                    <h3 className="text-white font-semibold text-lg">{job.title}</h3>
                    <div className="flex flex-wrap items-center gap-3 mt-1 text-sm text-slate-400">
                      <span className="flex items-center gap-1.5"><Building className="w-3.5 h-3.5" />{job.company}</span>
                      <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{job.location}</span>
                      <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" />
                        Submitted {formatDistanceToNow(new Date(job.created_at), { addSuffix: true })}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-3">
                      <span className={`badge ${job.type === 'job' ? 'badge-brand' : 'badge-success'}`}>{job.type}</span>
                      {job.skills_required?.slice(0, 3).map(s => (
                        <span key={s} className="badge badge-info text-xs">{s}</span>
                      ))}
                    </div>
                    <p className="text-slate-400 text-sm mt-3 max-w-2xl line-clamp-2">{job.description}</p>
                  </div>
                </div>

                <div className="flex flex-col gap-2 flex-shrink-0">
                  <div className="text-xs text-slate-500 text-right mb-1">
                    Posted by: <span className="text-slate-300">{job.poster?.name}</span>
                  </div>
                  <button onClick={() => approveMutation.mutate(job.id || job._id)}
                    disabled={approveMutation.isPending}
                    className="btn-primary py-2 px-5 text-sm">
                    <CheckCircle className="w-4 h-4" /> Approve
                  </button>
                  <button onClick={() => rejectMutation.mutate(job.id || job._id)}
                    disabled={rejectMutation.isPending}
                    className="btn-danger py-2 px-5 text-sm justify-center">
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
