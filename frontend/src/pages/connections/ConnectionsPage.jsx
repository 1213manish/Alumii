import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, Clock3, GraduationCap, Users, X } from 'lucide-react';
import api from '../../lib/api';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

export default function ConnectionsPage() {
  const user = useAuthStore(state => state.user);
  const queryClient = useQueryClient();
  const incoming = user?.role === 'alumni';
  const { data: requests = [], isLoading } = useQuery({ queryKey: ['connection-requests'], queryFn: () => api.get('/connections/requests').then(response => response.data) });
  const respond = useMutation({
    mutationFn: ({ id, status }) => api.patch(`/connections/requests/${id}`, { status }),
    onSuccess: (_, variables) => {
      toast.success(variables.status === 'accepted' ? 'Connection accepted' : 'Request declined');
      queryClient.invalidateQueries({ queryKey: ['connection-requests'] });
      queryClient.invalidateQueries({ queryKey: ['admin-overview'] });
    },
    onError: error => toast.error(error.response?.data?.detail || 'Could not update this request'),
  });
  const statusLabel = status => ({ pending: 'Awaiting response', accepted: 'Connected', declined: 'Declined' }[status] || status);

  return (
    <section className="connections-page">
      <header className="connections-heading"><span><Users size={19} /></span><div><p>ALUMII NETWORK</p><h1>{incoming ? 'Connection requests' : 'My connections'}</h1><small>{incoming ? 'Review requests from students and fellow alumni.' : 'Follow the status of the alumni you have reached out to.'}</small></div></header>
      {isLoading ? <div className="connections-empty">Loading requests...</div> : requests.length === 0 ? (
        <div className="connections-empty"><span><Clock3 size={22} /></span><h2>{incoming ? 'No requests yet' : 'No requests sent yet'}</h2><p>{incoming ? 'New connection requests will appear here.' : 'Visit the alumni directory to find someone to connect with.'}</p></div>
      ) : <div className="connections-list">{requests.map(request => {
        const status = request.status || 'pending';
        const displayName = incoming ? request.requester_name : request.recipient_name;
        const displayRole = incoming ? request.requester_designation : request.recipient_designation;
        const displayCompany = incoming ? request.requester_current_company : request.recipient_current_company;
        return <article className="connection-card" key={request.id}>
          <div className="connection-avatar">{displayName?.[0]?.toUpperCase() || '?'}</div>
          <div className="connection-info"><h2>{displayName}</h2><p>{displayRole || 'LPU community member'}{displayCompany ? ` at ${displayCompany}` : ''}</p><div className="connection-meta">{incoming && request.requester_department && <span><GraduationCap size={13} />{request.requester_department}{request.requester_graduation_year ? ` | ${request.requester_graduation_year}` : ''}</span>}<span><Clock3 size={13} />{new Date(request.created_at).toLocaleDateString()}</span></div>{incoming && request.requester_skills?.length > 0 && <div className="connection-skills">{request.requester_skills.slice(0, 4).map(skill => <span key={skill}>{skill}</span>)}</div>}</div>
          {incoming && status === 'pending' ? <div className="connection-actions"><button disabled={respond.isPending} onClick={() => respond.mutate({ id: request.id, status: 'accepted' })}><Check size={15} />Accept</button><button disabled={respond.isPending} onClick={() => respond.mutate({ id: request.id, status: 'declined' })}><X size={15} />Decline</button></div> : <span className={`connection-status connection-status--${status}`}>{statusLabel(status)}</span>}
        </article>;
      })}</div>}
    </section>
  );
}
