import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { ArrowLeft, Calendar, MapPin, Users, Clock, CheckCircle, Image } from 'lucide-react';
import { format } from 'date-fns';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function EventDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['event', id],
    queryFn:  () => api.get(`/events/${id}`).then(r => r.data.data),
  });

  const rsvpMutation = useMutation({
    mutationFn: (status) => api.post(`/events/${id}/rsvp`, { status }),
    onSuccess:  () => toast.success('RSVP updated!'),
    onError:    () => toast.error('Failed to update RSVP'),
  });

  if (isLoading) return (
    <div className="animate-pulse space-y-6">
      <div className="skeleton h-64 w-full rounded-2xl" />
      <div className="glass-card p-8 space-y-4">
        <div className="skeleton h-8 w-1/2" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-2/3" />
      </div>
    </div>
  );

  const event = data;
  if (!event) return null;

  const goingCount = event.rsvp_list?.filter(r => r.status === 'going').length ?? 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 hover:text-white text-sm transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Events
      </button>

      {/* Banner */}
      <div className="relative rounded-2xl overflow-hidden h-72">
        {event.banner_url ? (
          <img src={event.banner_url} alt={event.title} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-brand-900 via-purple-900 to-slate-900 flex items-center justify-center">
            <Calendar className="w-24 h-24 text-brand-600/30" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
        <div className="absolute bottom-6 left-8">
          <div className="flex gap-2 mb-3">
            <span className="badge badge-brand capitalize">{event.type}</span>
            <span className="badge badge-warning capitalize">{event.status}</span>
          </div>
          <h1 className="font-display text-3xl font-bold text-white">{event.title}</h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main */}
        <div className="lg:col-span-2 space-y-6">
          <div className="glass-card p-8">
            <h2 className="text-white font-semibold text-xl mb-4">About this Event</h2>
            <p className="text-slate-300 leading-relaxed whitespace-pre-line">{event.description}</p>
          </div>

          {/* Gallery */}
          {event.gallery?.length > 0 && (
            <div className="glass-card p-6">
              <h2 className="text-white font-semibold text-xl mb-4 flex items-center gap-2">
                <Image className="w-5 h-5 text-brand-400" /> Gallery
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {event.gallery.map((url, i) => (
                  <img key={i} src={url} alt={`Gallery ${i + 1}`}
                    className="rounded-xl w-full h-32 object-cover hover:scale-105 transition-transform cursor-pointer" />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="glass-card p-6 space-y-4">
            <h3 className="text-white font-semibold">Event Details</h3>
            {[
              { icon: Calendar, label: format(new Date(event.date), 'dd MMM yyyy') },
              { icon: Clock,    label: format(new Date(event.date), 'hh:mm a') },
              { icon: MapPin,   label: event.venue },
              { icon: Users,    label: `${goingCount} going${event.capacity ? ` / ${event.capacity}` : ''}` },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-3 text-sm">
                <Icon className="w-4 h-4 text-brand-400 flex-shrink-0" />
                <span className="text-slate-300">{label}</span>
              </div>
            ))}
          </div>

          {event.status === 'upcoming' && (
            <div className="glass-card p-6">
              <h3 className="text-white font-semibold mb-4">Your RSVP</h3>
              <div className="space-y-2">
                {[['going', 'I\'m Going 🎉', 'btn-primary'], ['interested', 'Interested 👀', 'btn-secondary'], ['not_going', 'Can\'t Make It', 'btn-secondary']].map(([s, label, cls]) => (
                  <button key={s} onClick={() => rsvpMutation.mutate(s)}
                    className={`${cls} w-full justify-center py-2.5 text-sm`}
                    disabled={rsvpMutation.isPending}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {event.organizer && (
            <div className="glass-card p-6">
              <h3 className="text-white font-semibold mb-4">Organized By</h3>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center font-bold text-sm text-white">
                  {event.organizer?.name?.[0]}
                </div>
                <div>
                  <div className="text-white text-sm font-medium">{event.organizer?.name}</div>
                  <div className="text-slate-400 text-xs">Event Organizer</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
