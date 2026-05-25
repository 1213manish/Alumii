import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Star, Users, BookOpen, ChevronRight, Loader2,
  MessageSquare, CheckCircle, XCircle, Clock
} from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import useAuthStore from '../../store/authStore';

const statusColors = {
  pending:   'badge-warning',
  active:    'badge-success',
  completed: 'badge-info',
  cancelled: 'badge-danger',
};

export default function MentorshipPage() {
  const [tab, setTab]           = useState('mentors');
  const [requestModal, setRequestModal] = useState(null);
  const [goals, setGoals]       = useState('');
  const [subject, setSubject]   = useState('');
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const { data: mentors, isLoading: loadingMentors } = useQuery({
    queryKey: ['mentors'],
    queryFn:  () => api.get('/mentorships/mentors').then(r => r.data.data),
    enabled: tab === 'mentors',
  });

  const { data: myMentorships, isLoading: loadingMine } = useQuery({
    queryKey: ['my-mentorships'],
    queryFn:  () => api.get('/mentorships').then(r => r.data.data),
    enabled: tab === 'my',
  });

  const requestMutation = useMutation({
    mutationFn: () => api.post('/mentorships/request', { mentor_id: requestModal?._id, goals, subject }),
    onSuccess: () => {
      toast.success('Mentorship request sent!');
      setRequestModal(null); setGoals(''); setSubject('');
      queryClient.invalidateQueries(['my-mentorships']);
    },
    onError: () => toast.error('Failed to send request'),
  });

  const acceptMutation = useMutation({
    mutationFn: (id) => api.put(`/mentorships/${id}/accept`),
    onSuccess:  () => { toast.success('Mentorship accepted!'); queryClient.invalidateQueries(['my-mentorships']); },
  });

  const mentorList = mentors?.data ?? [];
  const mineList   = Array.isArray(myMentorships) ? myMentorships : myMentorships?.data ?? [];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h2 className="section-title !mb-1 !text-2xl">Mentorship Portal</h2>
        <p className="text-slate-400 text-sm">Connect with experienced alumni mentors</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white/5 border border-white/10 rounded-xl p-1 w-fit">
        {[['mentors', 'Find Mentors', Star], ['my', 'My Mentorships', BookOpen]].map(([key, label, Icon]) => (
          <button key={key} onClick={() => setTab(key)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-all ${
              tab === key ? 'bg-brand-600 text-white shadow-glow' : 'text-slate-400 hover:text-white'
            }`}>
            <Icon className="w-4 h-4" />{label}
          </button>
        ))}
      </div>

      {/* Mentors Tab */}
      {tab === 'mentors' && (
        loadingMentors ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="glass-card p-6 space-y-4">
                <div className="flex gap-4">
                  <div className="skeleton w-16 h-16 rounded-full" />
                  <div className="flex-1 space-y-2"><div className="skeleton h-4 w-3/4" /><div className="skeleton h-3 w-1/2" /></div>
                </div>
                <div className="skeleton h-3 w-full" /><div className="skeleton h-3 w-2/3" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {mentorList.map((mentor) => (
              <div key={mentor._id} className="glass-card p-6 group hover:border-brand-600/40 transition-all duration-300 hover:-translate-y-1">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-xl font-bold text-white flex-shrink-0 shadow-glow">
                    {mentor.user?.name?.[0]?.toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-white font-semibold truncate">{mentor.user?.name}</h3>
                    <p className="text-slate-400 text-sm truncate">{mentor.designation}</p>
                    <p className="text-brand-400 text-xs">{mentor.current_company}</p>
                  </div>
                </div>

                {mentor.mentor_domains?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {mentor.mentor_domains.slice(0, 3).map(d => (
                      <span key={d} className="badge badge-brand text-xs">{d}</span>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between text-xs text-slate-500 mb-4">
                  <span>{mentor.graduation_year} Graduate</span>
                  <span>{mentor.department}</span>
                </div>

                <button onClick={() => setRequestModal(mentor)}
                  className="btn-primary w-full justify-center py-2.5 text-sm">
                  <MessageSquare className="w-4 h-4" /> Request Mentorship
                </button>
              </div>
            ))}
          </div>
        )
      )}

      {/* My Mentorships Tab */}
      {tab === 'my' && (
        loadingMine ? (
          <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="glass-card p-6 skeleton h-24" />)}</div>
        ) : mineList.length === 0 ? (
          <div className="glass-card p-16 text-center">
            <BookOpen className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-white font-semibold text-xl mb-2">No mentorships yet</h3>
            <p className="text-slate-400 mb-6">Find a mentor to get started on your journey</p>
            <button onClick={() => setTab('mentors')} className="btn-primary">Browse Mentors</button>
          </div>
        ) : (
          <div className="space-y-4">
            {mineList.map((m) => (
              <div key={m._id} className="glass-card p-6">
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div>
                    <h3 className="text-white font-semibold">{m.subject}</h3>
                    <p className="text-slate-400 text-sm mt-1">{m.goals}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-xs text-slate-400">
                        {m.mentor_id === user?.id ? (
                          <span>Mentee: <strong className="text-brand-300">{m.mentee?.name || 'Loading...'}</strong></span>
                        ) : (
                          <span>Mentor: <strong className="text-brand-300">{m.mentor?.name || 'Loading...'}</strong></span>
                        )}
                      </span>
                      <span className="text-slate-500">•</span>
                      <span className={`badge ${statusColors[m.status]}`}>{m.status}</span>
                      <span className="text-slate-500 text-xs flex items-center gap-1">
                        <Clock className="w-3 h-3" />{m.sessions?.length ?? 0} sessions
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {m.status === 'pending' && m.mentor_id === user?.id && (
                      <>
                        <button onClick={() => acceptMutation.mutate(m._id)}
                          className="btn-primary py-2 px-4 text-sm">
                          <CheckCircle className="w-4 h-4" /> Accept
                        </button>
                        <button className="btn-danger py-2 px-4 text-sm">
                          <XCircle className="w-4 h-4" /> Decline
                        </button>
                      </>
                    )}
                    {m.status === 'active' && (
                      <button className="btn-secondary py-2 px-4 text-sm">
                        <ChevronRight className="w-4 h-4" /> View Details
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Request Modal */}
      {requestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="glass-card w-full max-w-lg p-8 animate-scale-in">
            <h2 className="font-display text-2xl font-bold text-white mb-2">Request Mentorship</h2>
            <p className="text-slate-400 text-sm mb-6">
              Send a request to <span className="text-white font-medium">{requestModal.user?.name}</span>
            </p>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Subject</label>
                <input value={subject} onChange={e => setSubject(e.target.value)}
                  placeholder="e.g. Career guidance for ML engineering" className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Your Goals</label>
                <textarea value={goals} onChange={e => setGoals(e.target.value)}
                  rows={4} placeholder="Describe what you hope to achieve through this mentorship..."
                  className="input-field resize-none" />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => requestMutation.mutate()}
                disabled={!goals || !subject || requestMutation.isPending}
                className="btn-primary flex-1 justify-center">
                {requestMutation.isPending ? <><Loader2 className="w-4 h-4 animate-spin" />Sending...</> : 'Send Request'}
              </button>
              <button onClick={() => setRequestModal(null)} className="btn-secondary px-5">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
