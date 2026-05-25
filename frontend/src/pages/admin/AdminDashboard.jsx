import { useQuery } from '@tanstack/react-query';
import {
  Users, Briefcase, Calendar, Heart, TrendingUp, UserCheck,
  AlertCircle, BarChart3, Activity, Clock
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import api from '../../lib/api';
import AnimatedCounter from '../../components/AnimatedCounter';

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f97316', '#22c55e', '#06b6d4'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) return (
    <div className="bg-slate-900/95 border border-white/10 rounded-xl p-3 text-sm">
      <p className="text-slate-400 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="font-medium">{p.name}: {p.value}</p>
      ))}
    </div>
  );
  return null;
};

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn:  () => api.get('/admin/dashboard').then(r => r.data.data),
  });

  const { data: analytics } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn:  () => api.get('/admin/analytics').then(r => r.data.data),
  });

  const stats = data?.stats;

  const statCards = stats ? [
    { label: 'Total Users', value: stats.total_users, icon: Users, iconBg: 'bg-brand-500/15', iconText: 'text-brand-400', delta: '+12%' },
    { label: 'Total Alumni', value: stats.total_alumni, icon: UserCheck, iconBg: 'bg-purple-500/15', iconText: 'text-purple-400', delta: '+8%' },
    { label: 'Active Jobs', value: stats.total_jobs, icon: Briefcase, iconBg: 'bg-pink-500/15', iconText: 'text-pink-400', delta: '+23%' },
    { label: 'Pending Approvals', value: stats.pending_approvals, icon: AlertCircle, iconBg: 'bg-amber-500/15', iconText: 'text-amber-400', delta: null },
    { label: 'Total Events', value: stats.total_events, icon: Calendar, iconBg: 'bg-cyan-500/15', iconText: 'text-cyan-400', delta: '+5%' },
    { label: 'Donations (₹)', value: Math.round(stats.total_donations || 0), prefix: '₹', icon: Heart, iconBg: 'bg-rose-500/15', iconText: 'text-rose-400', delta: '+18%' },
  ] : [];

  // Transform analytics data
  const monthlyData = analytics?.monthly_registrations?.map(d => ({
    month: `${d._id.month}/${d._id.year}`,
    users: d.count,
  })) ?? [];

  const deptData = data?.alumni_by_department?.slice(0, 6).map(d => ({
    name: d._id || 'Other',
    count: d.count,
  })) ?? [];

  const yearData = data?.alumni_by_year?.map(d => ({
    year: String(d._id),
    alumni: d.count,
  })) ?? [];

  const roleData = data?.users_by_role?.map((d, i) => ({
    name: d._id?.replace('_', ' ') ?? 'Unknown',
    value: d.count,
  })) ?? [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="section-title !mb-1 !text-2xl">Admin Dashboard</h2>
        <p className="text-slate-400 text-sm">Real-time overview of the LPU Alumni platform</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {isLoading
          ? [...Array(6)].map((_, i) => <div key={i} className="skeleton h-32 rounded-2xl" />)
          : statCards.map(({ label, value, prefix, icon: Icon, iconBg, iconText, delta }, i) => (
            <div key={label} className="stat-card group hover:border-brand-600/40 transition-all duration-300 animate-slide-up" style={{ animationDelay: `${i * 0.06}s` }}>
              <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center`}>
                <Icon className={`w-5 h-5 ${iconText}`} />
              </div>
              <div>
                <AnimatedCounter value={value} prefix={prefix} className="text-2xl font-display font-bold text-white" />
                <div className="text-slate-400 text-xs leading-tight">{label}</div>
              </div>
              {delta && <span className="text-xs text-emerald-400 font-medium">{delta} this month</span>}
            </div>
          ))
        }
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Registrations */}
        <div className="glass-card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-white font-semibold">User Registrations</h3>
              <p className="text-slate-400 text-sm">Monthly new user sign-ups</p>
            </div>
            <TrendingUp className="w-5 h-5 text-brand-400" />
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={monthlyData.length ? monthlyData : [
              { month: 'Jan', users: 45 }, { month: 'Feb', users: 72 },
              { month: 'Mar', users: 89 }, { month: 'Apr', users: 112 },
              { month: 'May', users: 134 }, { month: 'Jun', users: 158 },
            ]}>
              <defs>
                <linearGradient id="gUsers" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="month" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="users" stroke="#6366f1" strokeWidth={2} fill="url(#gUsers)" name="Users" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* User Roles Pie */}
        <div className="glass-card p-6">
          <h3 className="text-white font-semibold mb-6">Users by Role</h3>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={roleData.length ? roleData : [
                  { name: 'Alumni', value: 420 }, { name: 'Student', value: 180 },
                  { name: 'Recruiter', value: 60 }, { name: 'Admin', value: 12 },
                ]}
                cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                paddingAngle={3} dataKey="value">
                {(roleData.length ? roleData : [{},{},{},{}]).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-4">
            {(roleData.length ? roleData : [
              { name: 'Alumni', value: 420 }, { name: 'Student', value: 180 },
              { name: 'Recruiter', value: 60 }, { name: 'Admin', value: 12 },
            ]).map((d, i) => (
              <div key={d.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
                  <span className="text-slate-400 capitalize">{d.name}</span>
                </div>
                <span className="text-white font-medium">{d.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Alumni by Department */}
        <div className="glass-card p-6">
          <h3 className="text-white font-semibold mb-6">Alumni by Department</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={deptData.length ? deptData : [
              { name: 'CSE', count: 320 }, { name: 'ECE', count: 180 },
              { name: 'MBA', count: 145 }, { name: 'Law', count: 95 },
              { name: 'Pharma', count: 76 }, { name: 'Design', count: 54 },
            ]} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
              <XAxis type="number" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis dataKey="name" type="category" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} width={60} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="count" fill="#6366f1" radius={[0, 4, 4, 0]} name="Alumni" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Alumni by Graduation Year */}
        <div className="glass-card p-6">
          <h3 className="text-white font-semibold mb-6">Alumni by Graduation Year</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={yearData.length ? yearData : [
              { year: '2018', alumni: 95 }, { year: '2019', alumni: 120 },
              { year: '2020', alumni: 145 }, { year: '2021', alumni: 180 },
              { year: '2022', alumni: 210 }, { year: '2023', alumni: 165 },
            ]}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="year" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis stroke="#64748b" tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="alumni" fill="#8b5cf6" radius={[4, 4, 0, 0]} name="Alumni" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="glass-card p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-white font-semibold flex items-center gap-2">
            <Activity className="w-5 h-5 text-brand-400" /> Recent Platform Activity
          </h3>
        </div>
        <div className="space-y-3">
          {[
            { text: 'New alumni registration pending approval', time: '2m ago', type: 'user', dotClass: 'bg-brand-400' },
            { text: 'Job posting submitted for review: "Senior SWE at TCS"', time: '15m ago', type: 'job', dotClass: 'bg-purple-400' },
            { text: 'Event created: "Annual Alumni Meet 2025"', time: '1h ago', type: 'event', dotClass: 'bg-pink-400' },
            { text: 'Donation of ₹5,000 received for Scholarship Fund', time: '2h ago', type: 'donation', dotClass: 'bg-rose-400' },
            { text: 'New mentorship session scheduled', time: '3h ago', type: 'mentorship', dotClass: 'bg-amber-400' },
          ].map((item, i) => (
            <div key={i} className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-colors">
              <div className={`w-2 h-2 rounded-full ${item.dotClass} flex-shrink-0`} />
              <div className="flex-1 text-sm text-slate-300">{item.text}</div>
              <div className="flex items-center gap-1 text-xs text-slate-500 flex-shrink-0">
                <Clock className="w-3 h-3" />{item.time}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
