import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Calendar, Star, MapPin, Users, CheckCircle } from 'lucide-react';
import { format } from 'date-fns';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function AdminEvents() {
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['admin-events'],
    queryFn:  () => api.get('/admin/events').then(r => r.data.data),
  });

  const featureMutation = useMutation({
    mutationFn: (id) => api.put(`/admin/events/${id}/feature`),
    onSuccess: () => { toast.success('Event featured!'); queryClient.invalidateQueries(['admin-events']); },
  });

  const approveMutation = useMutation({
    mutationFn: (id) => api.put(`/admin/events/${id}/approve`),
    onSuccess: () => { toast.success('Event approved!'); queryClient.invalidateQueries(['admin-events']); },
  });

  const events = data?.data ?? [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="section-title !mb-1 !text-2xl">Event Management</h2>
        <p className="text-slate-400 text-sm">{data?.total ?? events.length} events</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {[...Array(4)].map((_, i) => <div key={i} className="skeleton glass-card h-48" />)}
        </div>
      ) : events.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <Calendar className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-white font-semibold text-xl mb-2">No events yet</h3>
          <p className="text-slate-400">Events created on the platform will appear here</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {events.map((event) => (
            <div key={event.id || event._id} className="glass-card p-6">
              <div className="flex items-start justify-between gap-3 mb-4">
                <div>
                  <h3 className="text-white font-semibold text-lg">{event.title}</h3>
                  <div className="flex flex-wrap items-center gap-3 mt-1.5 text-sm text-slate-400">
                    <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />
                      {format(new Date(event.date), 'dd MMM yyyy')}
                    </span>
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{event.venue}</span>
                    <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />
                      {event.rsvp_list?.filter(r => r.status === 'going').length ?? 0} going
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  {event.is_featured && <span className="badge badge-warning"><Star className="w-3 h-3" />Featured</span>}
                  {!event.is_approved && <span className="badge badge-danger">Pending</span>}
                  <span className={`badge badge-${event.status === 'upcoming' ? 'brand' : event.status === 'ongoing' ? 'success' : 'info'}`}>
                    {event.status}
                  </span>
                </div>
              </div>
              <p className="text-slate-400 text-sm line-clamp-2 mb-4">{event.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 text-xs">By {event.organizer?.name}</span>
                <div className="flex gap-2">
                  {!event.is_approved && (
                    <button onClick={() => approveMutation.mutate(event.id || event._id)}
                      className="btn-primary py-1.5 px-4 text-xs flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" /> Approve
                    </button>
                  )}
                  {!event.is_featured && event.is_approved && (
                    <button onClick={() => featureMutation.mutate(event.id || event._id)}
                      className="btn-secondary py-1.5 px-4 text-xs text-amber-400">
                      <Star className="w-3.5 h-3.5" /> Feature
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
