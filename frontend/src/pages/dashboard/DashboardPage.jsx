import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Users, Briefcase, Calendar, Star, TrendingUp,
  ArrowRight, Bell, UserCheck, Clock
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import useAuthStore from '../../store/authStore';
import api from '../../lib/api';
import AnimatedCounter from '../../components/AnimatedCounter';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f97316', '#22c55e'];

const activityData = [
  { month: 'Jan', alumni: 120, jobs: 45, events: 8  },
  { month: 'Feb', alumni: 145, jobs: 52, events: 12 },
  { month: 'Mar', alumni: 180, jobs: 67, events: 15 },
  { month: 'Apr', alumni: 220, jobs: 78, events: 18 },
  { month: 'May', alumni: 265, jobs: 95, events: 22 },
  { month: 'Jun', alumni: 310, jobs: 115, events: 28 },
];

export default function DashboardPage() {
  const { user, isAdmin } = useAuthStore();

  const { data: statsData } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn:  () => isAdmin() ? api.get('/admin/dashboard').then(r => r.data.data) : null,
    enabled: isAdmin(),
  });

  const { data: jobsData } = useQuery({
    queryKey: ['jobs-recent'],
    queryFn:  () => api.get('/jobs?per_page=3').then(r => r.data.data),
  });

  const { data: eventsData } = useQuery({
    queryKey: ['events-recent'],
    queryFn:  () => api.get('/events?status=upcoming&per_page=3').then(r => r.data.data),
  });

  const stats = statsData?.stats;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-brand-800 via-brand-700 to-purple-800 p-8">
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(circle at 80% 50%, rgba(255,255,255,0.2) 0%, transparent 60%)' }} />
        <div className="relative z-10">
          <h2 className="font-display text-3xl font-bold text-white mb-2">
            Welcome back, {user?.name?.split(' ')[0]}! 👋
          </h2>
          <p className="text-brand-200 text-lg">
            {isAdmin()
              ? "Here's what's happening in your alumni network today."
              : "Explore connections, opportunities, and events tailored for you."}
          </p>
        </div>
      </div>

      {/* Stats Grid (Admin) */}
      {isAdmin() && stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: 'Total Alumni', value: stats.total_alumni, icon: Users, iconBg: 'bg-brand-500/15', iconText: 'text-brand-400' },
            { label: 'Active Jobs', value: stats.total_jobs, icon: Briefcase, iconBg: 'bg-purple-500/15', iconText: 'text-purple-400' },
            { label: 'Total Events', value: stats.total_events, icon: Calendar, iconBg: 'bg-pink-500/15', iconText: 'text-pink-400' },
            { label: 'Pending Approvals', value: stats.pending_approvals, icon: UserCheck, iconBg: 'bg-amber-500/15', iconText: 'text-amber-400' },
          ].map(({ label, value, icon: Icon, iconBg, iconText }, i) => (
            <div key={label} className="stat-card animate-slide-up" style={{ animationDelay: `${i * 0.06}s` }}>
              <div className={`w-12 h-12 rounded-xl ${iconBg} flex items-center justify-center`}>
                <Icon className={`w-6 h-6 ${iconText}`} />
              </div>
              <div>
                <AnimatedCounter value={value} className="text-2xl font-display font-bold text-white" />
                <div className="text-slate-400 text-sm">{label}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Quick Actions (Non-Admin) */}
      {!isAdmin() && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Find Alumni', icon: Users, to: '/directory', iconBg: 'bg-brand-500/15', iconText: 'text-brand-400' },
            { label: 'Browse Jobs', icon: Briefcase, to: '/jobs', iconBg: 'bg-purple-500/15', iconText: 'text-purple-400' },
            { label: 'View Events', icon: Calendar, to: '/events', iconBg: 'bg-pink-500/15', iconText: 'text-pink-400' },
            { label: 'Get Mentored', icon: Star, to: '/mentorship', iconBg: 'bg-amber-500/15', iconText: 'text-amber-400' },
          ].map(({ label, icon: Icon, to, iconBg, iconText }) => (
            <Link key={to} to={to}
              className="stat-card hover:border-brand-600/40 transition-all duration-300 hover:-translate-y-1 group cursor-pointer">
              <div className={`w-12 h-12 rounded-xl ${iconBg} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                <Icon className={`w-6 h-6 ${iconText}`} />
              </div>
              <div className="font-medium text-white">{label}</div>
              <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-brand-400 group-hover:translate-x-1 transition-all" />
            </Link>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="glass-card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-white font-semibold text-lg">Network Activity</h3>
              <p className="text-slate-400 text-sm">Alumni registrations and job postings over time</p>
            </div>
            <TrendingUp className="w-5 h-5 text-brand-400" />
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={activityData}>
              <defs>
                <linearGradient id="colorAlumni" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="colorJobs" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#8b5cf6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} />
              <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} />
              <Tooltip
                contentStyle={{ background: 'rgba(15,23,42,0.95)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', color: '#f1f5f9' }}
              />
              <Area type="monotone" dataKey="alumni" stroke="#6366f1" strokeWidth={2} fill="url(#colorAlumni)" name="Alumni" />
              <Area type="monotone" dataKey="jobs"   stroke="#8b5cf6" strokeWidth={2} fill="url(#colorJobs)"   name="Jobs" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Jobs */}
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-white font-semibold">Latest Jobs</h3>
            <Link to="/jobs" className="text-brand-400 hover:text-brand-300 text-sm flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-4">
            {jobsData?.data?.slice(0, 3).map((job) => (
              <Link key={job._id} to={`/jobs/${job._id}`}
                className="flex items-start gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors group">
                <div className="w-10 h-10 rounded-xl bg-brand-500/20 flex items-center justify-center flex-shrink-0">
                  <Briefcase className="w-5 h-5 text-brand-400" />
                </div>
                <div className="min-w-0">
                  <div className="text-white text-sm font-medium truncate group-hover:text-brand-300 transition-colors">{job.title}</div>
                  <div className="text-slate-400 text-xs mt-0.5">{job.company} · {job.location}</div>
                  <span className={`badge mt-1.5 ${job.type === 'job' ? 'badge-brand' : 'badge-success'}`}>
                    {job.type}
                  </span>
                </div>
              </Link>
            )) ?? (
              [...Array(3)].map((_, i) => (
                <div key={i} className="flex gap-3">
                  <div className="skeleton w-10 h-10 rounded-xl" />
                  <div className="flex-1 space-y-2">
                    <div className="skeleton h-3 w-3/4" />
                    <div className="skeleton h-2 w-1/2" />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Upcoming Events */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-white font-semibold text-lg">Upcoming Events</h3>
          <Link to="/events" className="text-brand-400 hover:text-brand-300 text-sm flex items-center gap-1">
            View all <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {eventsData?.data?.slice(0, 3).map((event) => (
            <Link key={event._id} to={`/events/${event._id}`}
              className="p-5 rounded-xl bg-white/5 hover:bg-white/8 border border-white/8 transition-all duration-200 group hover:-translate-y-0.5">
              <div className="flex items-center gap-2 mb-3">
                <span className={`badge ${event.type === 'online' ? 'badge-brand' : event.type === 'offline' ? 'badge-success' : 'badge-warning'}`}>
                  {event.type}
                </span>
              </div>
              <h4 className="text-white font-medium text-sm mb-2 group-hover:text-brand-300 transition-colors">{event.title}</h4>
              <div className="flex items-center gap-1.5 text-slate-400 text-xs">
                <Clock className="w-3.5 h-3.5" />
                {new Date(event.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </div>
            </Link>
          )) ?? (
            [...Array(3)].map((_, i) => (
              <div key={i} className="p-5 rounded-xl bg-white/5 space-y-3">
                <div className="skeleton h-5 w-16 rounded-full" />
                <div className="skeleton h-3 w-full" />
                <div className="skeleton h-2 w-1/2" />
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
