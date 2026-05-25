import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import { Calendar, MapPin, Clock, Users, Filter, ArrowRight } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const typeColors = { online: 'badge-brand', offline: 'badge-success', hybrid: 'badge-warning' };
const statusColors = { upcoming: 'badge-brand', ongoing: 'badge-success', completed: 'badge-info' };

export default function EventsPage() {
  const [filters, setFilters] = useState({ type: '', status: 'upcoming', search: '' });
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'super_admin' || user?.role === 'university_admin';
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['events', filters],
    queryFn:  () => api.get('/events', { params: filters }).then(r => r.data.data),
    keepPreviousData: true,
  });

  const rsvpMutation = useMutation({
    mutationFn: ({ id, status }) => api.post(`/events/${id}/rsvp`, { status }),
    onSuccess:  () => toast.success('RSVP updated!'),
    onError:    () => toast.error('Failed to RSVP'),
  });

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    const form = e.target;
    const formData = new FormData(form);
    const payload = {
      title: formData.get('title'),
      description: formData.get('description'),
      date: formData.get('date'),
      type: formData.get('type'),
      venue: formData.get('venue'),
      capacity: formData.get('capacity') ? parseInt(formData.get('capacity'), 10) : null,
    };

    setIsCreating(true);
    try {
      await api.post('/events', payload);
      toast.success(
        user?.role === 'super_admin'
          ? 'Event posted and live!'
          : 'Event posted! Awaiting Super Admin approval.'
      );
      setShowCreateModal(false);
      queryClient.invalidateQueries(['events']);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create event');
    } finally {
      setIsCreating(false);
    }
  };

  const events = data?.data ?? [];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="section-title !mb-1 !text-2xl">Events & Reunions</h2>
          <p className="text-slate-400 text-sm">{data?.total ?? '—'} events scheduled</p>
        </div>
        {isAdmin && (
          <button onClick={() => setShowCreateModal(true)} className="btn-primary py-2 px-5 text-sm">
            + Create Event
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        {/* Status */}
        <div className="flex gap-1 bg-white/5 border border-white/10 rounded-xl p-1">
          {['upcoming', 'ongoing', 'completed'].map(s => (
            <button key={s} onClick={() => setFilters(f => ({ ...f, status: s }))}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                filters.status === s ? 'bg-brand-600 text-white shadow-glow' : 'text-slate-400 hover:text-white'
              }`}>
              {s}
            </button>
          ))}
        </div>
        {/* Type */}
        <div className="flex gap-1 bg-white/5 border border-white/10 rounded-xl p-1">
          {[['', 'All'], ['online', 'Online'], ['offline', 'In-Person'], ['hybrid', 'Hybrid']].map(([v, l]) => (
            <button key={v} onClick={() => setFilters(f => ({ ...f, type: v }))}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filters.type === v ? 'bg-brand-600 text-white shadow-glow' : 'text-slate-400 hover:text-white'
              }`}>
              {l}
            </button>
          ))}
        </div>
        <input value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
          placeholder="Search events..." className="input-field text-sm flex-1 min-w-48" />
      </div>

      {/* Featured Event Banner */}
      {!isLoading && events[0] && (
        <Link to={`/events/${events[0]._id}`}
          className="block relative overflow-hidden rounded-2xl border border-white/10 group">
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/80 to-transparent z-10" />
          {events[0].banner_url ? (
            <img src={events[0].banner_url} alt={events[0].title}
              className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-500" />
          ) : (
            <div className="w-full h-64 bg-gradient-to-r from-brand-900 via-purple-900 to-slate-900" />
          )}
          <div className="absolute inset-0 z-20 flex flex-col justify-end p-8">
            <div className="flex items-center gap-2 mb-3">
              <span className="badge badge-warning">⭐ Featured</span>
              <span className={`badge ${typeColors[events[0].type]}`}>{events[0].type}</span>
            </div>
            <h3 className="font-display text-3xl font-bold text-white mb-2">{events[0].title}</h3>
            <div className="flex flex-wrap items-center gap-4 text-slate-300 text-sm">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" />
                {format(new Date(events[0].date), 'dd MMM yyyy, hh:mm a')}
              </span>
              <span className="flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />{events[0].venue}
              </span>
            </div>
          </div>
        </Link>
      )}

      {/* Event Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="glass-card overflow-hidden">
              <div className="skeleton h-48 w-full rounded-t-2xl rounded-b-none" />
              <div className="p-5 space-y-3">
                <div className="skeleton h-4 w-3/4" />
                <div className="skeleton h-3 w-1/2" />
                <div className="skeleton h-3 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {events.slice(1).map((event) => (
            <div key={event._id} className="glass-card overflow-hidden group hover:border-brand-600/40 transition-all duration-300 hover:-translate-y-1">
              {/* Card Image */}
              <div className="relative h-44 overflow-hidden">
                {event.banner_url ? (
                  <img src={event.banner_url} alt={event.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-brand-900/50 to-purple-900/50 flex items-center justify-center">
                    <Calendar className="w-16 h-16 text-brand-600/40" />
                  </div>
                )}
                <div className="absolute top-3 left-3 flex gap-2">
                  <span className={`badge ${typeColors[event.type]}`}>{event.type}</span>
                  <span className={`badge ${statusColors[event.status]}`}>{event.status}</span>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5">
                <Link to={`/events/${event._id}`}
                  className="text-white font-semibold hover:text-brand-300 transition-colors block mb-2 line-clamp-2">
                  {event.title}
                </Link>
                <div className="space-y-1.5 text-sm text-slate-400 mb-4">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5" />
                    {format(new Date(event.date), 'dd MMM yyyy · hh:mm a')}
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5" />
                    <span className="truncate">{event.venue}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-3.5 h-3.5" />
                    {event.rsvp_list?.filter(r => r.status === 'going').length ?? 0} going
                    {event.capacity ? ` / ${event.capacity} capacity` : ''}
                  </div>
                </div>

                {event.status === 'upcoming' && (
                  <div className="flex gap-2">
                    <button onClick={() => rsvpMutation.mutate({ id: event._id, status: 'going' })}
                      className="btn-primary py-2 px-4 text-xs flex-1 justify-center">
                      Going
                    </button>
                    <button onClick={() => rsvpMutation.mutate({ id: event._id, status: 'interested' })}
                      className="btn-secondary py-2 px-4 text-xs">
                      Interested
                    </button>
                    <Link to={`/events/${event._id}`} className="btn-secondary py-2 px-3 text-xs">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Event Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
          <div className="glass-card w-full max-w-lg p-6 space-y-6 relative max-h-[90vh] overflow-y-auto custom-scroll">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-display font-bold text-slate-800 dark:text-white">Create New Event</h3>
              <button onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors">
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Event Title</label>
                <input required type="text" name="title" placeholder="e.g. Alumni Meet 2026" className="input-field text-sm" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Description</label>
                <textarea required name="description" rows={4} placeholder="Describe the event details, guest speakers, etc." className="input-field text-sm resize-none" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Date & Time</label>
                  <input required type="datetime-local" name="date" className="input-field text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Event Type</label>
                  <select name="type" className="input-field text-sm">
                    <option value="online">Online</option>
                    <option value="offline">In-Person</option>
                    <option value="hybrid">Hybrid</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Venue / Link</label>
                  <input required type="text" name="venue" placeholder="e.g. Audi 2 / Zoom Link" className="input-field text-sm" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Capacity (Optional)</label>
                  <input type="number" name="capacity" placeholder="e.g. 100" className="input-field text-sm" min={1} />
                </div>
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn-secondary py-2.5 text-sm">
                  Cancel
                </button>
                <button type="submit" disabled={isCreating} className="btn-primary py-2.5 text-sm">
                  {isCreating ? 'Creating...' : 'Create Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
