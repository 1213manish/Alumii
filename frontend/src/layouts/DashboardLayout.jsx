import { useState, useRef, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Briefcase, Calendar, Star,
  MessageSquare, BookOpen, Heart, Bell, LogOut, Menu, X,
  GraduationCap, ChevronRight, Settings, Shield, Sun, Moon
} from 'lucide-react';
import useAuthStore from '../store/authStore';
import { useQuery } from '@tanstack/react-query';
import api from '../lib/api';

const navItems = [
  { to: '/dashboard',  icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/directory',  icon: Users,           label: 'Directory' },
  { to: '/jobs',       icon: Briefcase,       label: 'Jobs & Internships' },
  { to: '/events',     icon: Calendar,        label: 'Events' },
  { to: '/mentorship', icon: Star,            label: 'Mentorship' },
  { to: '/messages',   icon: MessageSquare,   label: 'Messages' },
  { to: '/stories',    icon: BookOpen,        label: 'Stories & News' },
  { to: '/donations',  icon: Heart,           label: 'Give Back' },
];

const adminItems = [
  { to: '/admin',        icon: Shield,  label: 'Admin Dashboard' },
  { to: '/admin/users',  icon: Users,   label: 'User Management' },
  { to: '/admin/jobs',   icon: Briefcase, label: 'Job Moderation' },
  { to: '/admin/events', icon: Calendar, label: 'Event Management' },
];

export default function DashboardLayout({ isAdmin }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('theme') || 'dark';
  });

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const location  = useLocation();
  const navigate  = useNavigate();
  const { user, logout, isAdmin: checkAdmin } = useAuthStore();

  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const notifRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        setShowNotifDropdown(false);
      }
    }
    if (showNotifDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showNotifDropdown]);

  const { data: notifData } = useQuery({
    queryKey: ['notifications-unread'],
    queryFn:  () => api.get('/notifications').then(r => r.data.data),
    refetchInterval: 30000,
  });

  const { data: recentJobs } = useQuery({
    queryKey: ['recent-jobs-notification'],
    queryFn:  () => api.get('/jobs').then(r => r.data.data),
  });

  const { data: recentEvents } = useQuery({
    queryKey: ['recent-events-notification'],
    queryFn:  () => api.get('/events').then(r => r.data.data),
  });

  const unreadCount = notifData?.data?.filter(n => !n.is_read)?.length || 0;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const items = checkAdmin() ? [...navItems, ...adminItems] : navItems;

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden transition-colors duration-300">

      {/* ── Sidebar ── */}
      <aside className={`
        ${sidebarOpen ? 'w-72' : 'w-20'} flex-shrink-0
        flex flex-col bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl
        border-r border-slate-200 dark:border-white/8 transition-all duration-300 ease-in-out
        z-40 relative
      `}>
        {/* Logo */}
        <div className="flex items-center gap-3 p-5 border-b border-slate-200 dark:border-white/8">
          <img 
            src="/lpu-logo.jpg" 
            alt="LPU Logo" 
            className="w-10 h-10 object-contain rounded-full border border-white/10 shadow-glow"
          />
          {sidebarOpen && (
            <div className="animate-fade-in overflow-hidden">
              <div className="font-display font-bold text-slate-800 dark:text-white text-sm whitespace-nowrap">LPU Alumni</div>
              <div className="text-slate-400 dark:text-slate-500 text-xs whitespace-nowrap">Portal</div>
            </div>
          )}
          <button onClick={() => setSidebarOpen(!sidebarOpen)}
            className="ml-auto text-slate-400 dark:text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-white/8">
            {sidebarOpen ? <ChevronRight className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-3 space-y-1 overflow-y-auto custom-scroll">
          {checkAdmin() && sidebarOpen && (
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 py-2">Main</p>
          )}
          {navItems.map(({ to, icon: Icon, label }) => {
            const active = location.pathname === to;
            return (
              <Link key={to} to={to} className={active ? 'nav-link-active' : 'nav-link'} title={!sidebarOpen ? label : undefined}>
                <Icon className="w-5 h-5 flex-shrink-0" />
                {sidebarOpen && <span className="animate-fade-in whitespace-nowrap">{label}</span>}
              </Link>
            );
          })}

          {checkAdmin() && (
            <>
              {sidebarOpen && <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 py-2 mt-4">Admin</p>}
              {adminItems.map(({ to, icon: Icon, label }) => {
                const active = location.pathname === to;
                return (
                  <Link key={to} to={to} className={active ? 'nav-link-active' : 'nav-link'} title={!sidebarOpen ? label : undefined}>
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    {sidebarOpen && <span className="animate-fade-in whitespace-nowrap">{label}</span>}
                  </Link>
                );
              })}
            </>
          )}
        </nav>

        {/* User section */}
        <div className="p-3 border-t border-slate-200 dark:border-white/8">
          <div className={`flex items-center gap-3 px-3 py-3 rounded-xl ${sidebarOpen ? 'bg-slate-100 dark:bg-white/5' : ''}`}>
            <div className="w-9 h-9 flex-shrink-0 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center font-bold text-sm text-white shadow-glow">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            {sidebarOpen && (
              <div className="flex-1 min-w-0 animate-fade-in">
                <div className="text-sm font-medium text-slate-800 dark:text-white truncate">{user?.name}</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 capitalize">{user?.role?.replace('_', ' ')}</div>
              </div>
            )}
            {sidebarOpen && (
              <button onClick={handleLogout} className="text-slate-400 hover:text-red-500 dark:hover:text-red-400 transition-colors" title="Logout">
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
          {!sidebarOpen && (
            <button onClick={handleLogout} className="nav-link justify-center mt-1 text-slate-400 hover:text-red-500 dark:hover:text-red-400">
              <LogOut className="w-5 h-5" />
            </button>
          )}
        </div>
      </aside>

      {/* ── Main content ── */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="relative z-50 flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-white/8 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl flex-shrink-0 transition-colors duration-300">
          <h1 className="text-slate-800 dark:text-white font-display font-semibold text-lg capitalize tracking-tight">
            {location.pathname.split('/').filter(Boolean).slice(-1)[0]?.replace('-', ' ') || 'Dashboard'}
          </h1>
          <div className="flex items-center gap-3">
            {/* Theme Toggle Button */}
            <button onClick={toggleTheme}
              className="w-9 h-9 rounded-full bg-slate-100 dark:bg-white/8 border border-slate-200 dark:border-white/15 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-white/15 transition-colors focus:outline-none"
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}>
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-amber-500 dark:text-amber-400 animate-pulse-slow" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              )}
            </button>

            <div className="relative" ref={notifRef}>
              <button onClick={() => setShowNotifDropdown(!showNotifDropdown)} 
                className="relative w-9 h-9 rounded-full bg-slate-100 dark:bg-white/8 border border-slate-200 dark:border-white/15 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-white/15 transition-colors focus:outline-none">
                <Bell className="w-4 h-4 text-slate-600 dark:text-slate-300" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full text-xs flex items-center justify-center text-white font-bold">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {showNotifDropdown && (
                <div className="absolute right-0 mt-2 w-80 md:w-96 bg-slate-900/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-4 z-50 animate-scale-in text-left">
                    <div className="flex items-center justify-between border-b border-white/8 pb-3 mb-3">
                      <span className="text-white font-semibold text-sm">Updates & Notifications</span>
                      <span className="text-slate-400 text-xs">{unreadCount} unread</span>
                    </div>

                    <div className="space-y-4 max-h-[350px] overflow-y-auto custom-scroll pr-1">
                      {/* Upcoming Events Section */}
                      <div>
                        <div className="text-xs font-semibold text-brand-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> Upcoming Events
                        </div>
                        <div className="space-y-2">
                          {(recentEvents?.data ?? []).slice(0, 2).map(event => (
                            <Link to="/events" onClick={() => setShowNotifDropdown(false)} key={event.id || event._id} 
                              className="block p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all">
                              <div className="text-white font-medium text-xs truncate">{event.title}</div>
                              <div className="text-slate-400 text-[10px] mt-0.5 truncate">{event.venue} • {event.date ? new Date(event.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' }) : 'Soon'}</div>
                            </Link>
                          ))}
                          {(!recentEvents?.data || recentEvents.data.length === 0) && (
                            <div className="text-slate-500 text-xs pl-2 italic">No upcoming events</div>
                          )}
                        </div>
                      </div>

                      {/* Latest Jobs Section */}
                      <div>
                        <div className="text-xs font-semibold text-amber-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                          <Briefcase className="w-3 h-3" /> Latest Jobs
                        </div>
                        <div className="space-y-2">
                          {(recentJobs?.data ?? []).slice(0, 2).map(job => (
                            <Link to="/jobs" onClick={() => setShowNotifDropdown(false)} key={job.id || job._id} 
                              className="block p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-all">
                              <div className="text-white font-medium text-xs truncate">{job.title}</div>
                              <div className="text-slate-400 text-[10px] mt-0.5 truncate">{job.company} • {job.location}</div>
                            </Link>
                          ))}
                          {(!recentJobs?.data || recentJobs.data.length === 0) && (
                            <div className="text-slate-500 text-xs pl-2 italic">No new jobs posted</div>
                          )}
                        </div>
                      </div>

                      {/* Notifications Section */}
                      <div>
                        <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                          <Bell className="w-3 h-3" /> System Notifications
                        </div>
                        <div className="space-y-2">
                          {(notifData?.data ?? []).slice(0, 2).map(n => (
                            <div key={n.id || n._id} className={`p-2 rounded-xl border border-white/5 transition-all ${n.is_read ? 'bg-white/2' : 'bg-brand-900/10 border-brand-500/20'}`}>
                              <div className="text-slate-200 text-xs font-medium">{n.title || n.message}</div>
                              <div className="text-slate-400 text-[10px] mt-0.5">{n.description || n.message}</div>
                            </div>
                          ))}
                          {(!notifData?.data || notifData.data.length === 0) && (
                            <div className="text-slate-500 text-xs pl-2 italic">No notifications</div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
              )}
            </div>
            <Link to="/profile" className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center font-bold text-sm text-white hover:scale-110 transition-transform shadow-glow">
              {user?.name?.[0]?.toUpperCase()}
            </Link>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto custom-scroll p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
