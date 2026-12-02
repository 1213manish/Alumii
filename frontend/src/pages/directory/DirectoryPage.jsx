import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Search, Filter, MapPin, Building, GraduationCap, Link as LinkIcon, UserPlus, X } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const DEPARTMENTS = ['CSE', 'ECE', 'MBA', 'Law', 'Pharma', 'Agriculture', 'Design', 'Architecture'];
const YEARS = Array.from({ length: 15 }, (_, i) => 2024 - i);

export default function DirectoryPage() {
  const [filters, setFilters] = useState({ search: '', department: '', graduation_year: '', company: '' });
  const [showFilters, setShowFilters] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['directory', filters],
    queryFn:  () => api.get('/directory', { params: filters }).then(r => r.data.data),
    keepPreviousData: true,
  });

  const handleConnect = async (id) => {
    try {
      await api.post(`/alumni/${id}/connect`);
      toast.success('Connection request sent!');
    } catch { toast.error('Failed to send request'); }
  };

  const alumni = data?.data ?? [];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="section-title !mb-1 !text-2xl">Alumni Directory</h2>
          <p className="text-slate-400 text-sm">{data?.total?.toLocaleString() ?? '—'} alumni worldwide</p>
        </div>
        <button onClick={() => setShowFilters(!showFilters)} className="btn-secondary py-2 px-4 text-sm self-start md:self-auto">
          <Filter className="w-4 h-4" /> Filters
          {Object.values(filters).some(Boolean) && <span className="w-2 h-2 bg-brand-400 rounded-full" />}
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          value={filters.search}
          onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
          placeholder="Search by name, company, or role..."
          className="input-field pl-12"
        />
        {filters.search && (
          <button onClick={() => setFilters(f => ({ ...f, search: '' }))}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="glass-card p-5 grid grid-cols-1 md:grid-cols-3 gap-4 animate-slide-down">
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2">Department</label>
            <select value={filters.department} onChange={e => setFilters(f => ({ ...f, department: e.target.value }))} className="input-field text-sm">
              <option value="">All Departments</option>
              {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2">Graduation Year</label>
            <select value={filters.graduation_year} onChange={e => setFilters(f => ({ ...f, graduation_year: e.target.value }))} className="input-field text-sm">
              <option value="">Any Year</option>
              {YEARS.map(y => <option key={y} value={y}>{y}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2">Company</label>
            <input value={filters.company} onChange={e => setFilters(f => ({ ...f, company: e.target.value }))}
              placeholder="e.g. Google, Infosys..." className="input-field text-sm" />
          </div>
          <button onClick={() => setFilters({ search: '', department: '', graduation_year: '', company: '' })}
            className="text-slate-400 hover:text-white text-sm transition-colors">
            Clear all filters
          </button>
        </div>
      )}

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(9)].map((_, i) => (
            <div key={i} className="glass-card p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="skeleton w-16 h-16 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-3/4" />
                  <div className="skeleton h-3 w-1/2" />
                </div>
              </div>
              <div className="skeleton h-3 w-full" />
              <div className="skeleton h-3 w-2/3" />
            </div>
          ))}
        </div>
      ) : alumni.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <GraduationCap className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-white font-semibold text-xl mb-2">No alumni found</h3>
          <p className="text-slate-400">Try adjusting your search filters</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {alumni.map((a) => (
            <div key={a._id} className="glass-card p-6 group hover:border-brand-600/40 transition-all duration-300 hover:-translate-y-1">
              <div className="flex items-start gap-4 mb-4">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-xl font-bold text-white flex-shrink-0 shadow-glow">
                  {a.user?.name?.[0]?.toUpperCase()}
                </div>
                <div className="min-w-0 flex-1">
                  <Link to={`/profile/${a._id}`} className="text-white font-semibold hover:text-brand-300 transition-colors block truncate">
                    {a.user?.name}
                  </Link>
                  <p className="text-slate-400 text-sm truncate">{a.designation}</p>
                  {a.is_mentor && <span className="badge badge-brand mt-1">Mentor</span>}
                </div>
              </div>

              <div className="space-y-2 text-sm mb-4">
                {a.current_company && (
                  <div className="flex items-center gap-2 text-slate-400">
                    <Building className="w-4 h-4 flex-shrink-0" /> <span className="truncate">{a.current_company}</span>
                  </div>
                )}
                {a.department && (
                  <div className="flex items-center gap-2 text-slate-400">
                    <GraduationCap className="w-4 h-4 flex-shrink-0" /> {a.department} · {a.graduation_year}
                  </div>
                )}
              </div>

              {a.skills?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-4">
                  {a.skills.slice(0, 3).map(s => (
                    <span key={s} className="badge badge-info text-xs">{s}</span>
                  ))}
                  {a.skills.length > 3 && <span className="badge bg-white/5 text-slate-400 text-xs">+{a.skills.length - 3}</span>}
                </div>
              )}

              <div className="flex items-center gap-2 pt-4 border-t border-white/8">
                <button onClick={() => handleConnect(a._id)}
                  className="flex-1 btn-primary py-2 text-sm justify-center">
                  <UserPlus className="w-4 h-4" /> Connect
                </button>
                {a.linkedin_url && (
                  <a href={a.linkedin_url} target="_blank" rel="noopener noreferrer"
                    className="btn-secondary py-2 px-3 text-sm">
                    <LinkIcon className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {data?.last_page > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          {[...Array(Math.min(data.last_page, 5))].map((_, i) => (
            <button key={i} className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${
              data.current_page === i + 1
                ? 'bg-brand-600 text-white shadow-glow'
                : 'bg-white/8 text-slate-400 hover:bg-white/15 hover:text-white'
            }`}>
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
