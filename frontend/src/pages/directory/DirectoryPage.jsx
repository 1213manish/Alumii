import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Building2, Check, Filter, GraduationCap, Link as LinkIcon, Search, UserPlus, UsersRound, X } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const DEPARTMENTS = ['CSE', 'ECE', 'MBA', 'Law', 'Pharma', 'Agriculture', 'Design', 'Architecture'];
const YEARS = Array.from({ length: 15 }, (_, i) => 2024 - i);
const AVATAR_TONES = ['apricot', 'violet', 'blue', 'mint'];

export default function DirectoryPage() {
  const [filters, setFilters] = useState({ search: '', department: '', graduation_year: '', company: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [sentIds, setSentIds] = useState(() => new Set());
  const [pendingIds, setPendingIds] = useState(() => new Set());

  const { data, isLoading } = useQuery({
    queryKey: ['directory', filters],
    queryFn: () => api.get('/directory', { params: filters }).then(r => r.data),
    keepPreviousData: true,
  });

  const handleConnect = async (person) => {
    if (sentIds.has(person.id)) {
      toast(`You already sent a request to ${person.name}.`, { icon: '✓' });
      return;
    }

    setPendingIds(current => new Set(current).add(person.id));
    try {
      const response = await api.post(`/alumni/${person.id}/connect`);
      setSentIds(current => new Set(current).add(person.id));
      if (response.status === 200) toast(`You already sent a request to ${person.name}.`, { icon: '✓' });
      else toast.success(`Connection request sent to ${person.name}.`);
    } catch (error) {
      toast.error(error?.response?.data?.detail || 'Failed to send request');
    } finally {
      setPendingIds(current => {
        const next = new Set(current);
        next.delete(person.id);
        return next;
      });
    }
  };

  const alumni = Array.isArray(data) ? data : (data?.results ?? []);
  const departmentCount = new Set(alumni.map(person => person.department).filter(Boolean)).size;
  const activeFilterCount = [filters.department, filters.graduation_year, filters.company].filter(Boolean).length;
  const clearFilters = () => setFilters({ search: '', department: '', graduation_year: '', company: '' });

  return (
    <section className="directory-page animate-fade-in">
      <header className="directory-hero">
        <div className="directory-hero__copy">
          <div className="directory-eyebrow"><span><UsersRound size={14} /></span> The Alumii network</div>
          <h1>Good people. Shared beginnings.</h1>
          <p>Find alumni who can share advice, experience, and a path forward.</p>
        </div>
        <div className="directory-highlights" aria-label="Directory overview">
          <div className="directory-highlight"><span className="directory-highlight__icon"><UsersRound size={16} /></span><span><strong>{alumni.length}</strong><small>{alumni.length === 1 ? 'alumnus' : 'alumni'} shown</small></span></div>
          <span className="directory-highlights__divider" />
          <div className="directory-highlight"><span className="directory-highlight__icon directory-highlight__icon--departments"><GraduationCap size={17} /></span><span><strong>{departmentCount}</strong><small>{departmentCount === 1 ? 'department' : 'departments'}</small></span></div>
        </div>
      </header>

      <div className="directory-toolbar">
        <label className="directory-search">
          <Search size={18} aria-hidden="true" />
          <input
            aria-label="Search alumni"
            value={filters.search}
            onChange={event => setFilters(current => ({ ...current, search: event.target.value }))}
            placeholder="Search by name, role, company, or skill"
          />
          {filters.search && <button type="button" aria-label="Clear search" onClick={() => setFilters(current => ({ ...current, search: '' }))}><X size={16} /></button>}
        </label>
        <button type="button" onClick={() => setShowFilters(open => !open)} className={`directory-filter-button ${showFilters ? 'is-open' : ''}`} aria-expanded={showFilters}>
          <Filter size={16} /> Filters {activeFilterCount > 0 && <span className="directory-filter-count">{activeFilterCount}</span>}
        </button>
        <span className="directory-result-count">{isLoading ? 'Updating directory…' : `${alumni.length} ${alumni.length === 1 ? 'person' : 'people'}`}</span>
      </div>

      {showFilters && (
        <div className="directory-filter-panel animate-slide-down">
          <div className="directory-filter-panel__heading"><div><strong>Refine your search</strong><span>Find the right person by class and experience.</span></div><button type="button" onClick={() => setShowFilters(false)} aria-label="Close filters"><X size={17} /></button></div>
          <div className="directory-filter-fields">
            <label><span>Department</span><select value={filters.department} onChange={event => setFilters(current => ({ ...current, department: event.target.value }))}><option value="">All departments</option>{DEPARTMENTS.map(department => <option key={department} value={department}>{department}</option>)}</select></label>
            <label><span>Graduation year</span><select value={filters.graduation_year} onChange={event => setFilters(current => ({ ...current, graduation_year: event.target.value }))}><option value="">Any year</option>{YEARS.map(year => <option key={year} value={year}>{year}</option>)}</select></label>
            <label><span>Company</span><input value={filters.company} onChange={event => setFilters(current => ({ ...current, company: event.target.value }))} placeholder="Type a company name" /></label>
            <button type="button" className="directory-clear-button" onClick={clearFilters}>Clear all</button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div className="directory-grid" aria-label="Loading alumni">
          {Array.from({ length: 6 }, (_, index) => <div className="directory-skeleton" key={index}><span /><i /><i /><i /></div>)}
        </div>
      ) : alumni.length === 0 ? (
        <div className="directory-empty"><span><UsersRound size={23} /></span><h2>No alumni match those filters</h2><p>Try a different name, company, department, or graduation year.</p><button type="button" onClick={clearFilters}>Clear search and filters</button></div>
      ) : (
        <div className="directory-grid">
          {alumni.map((person, index) => (
            <article key={person.id} className={`alumni-card pointer-glow alumni-card--${AVATAR_TONES[index % AVATAR_TONES.length]}`}>
              <div className="alumni-card__cover"><span className="alumni-card__cover-mark">LPU <i>·</i> ALUMNI</span>{person.graduation_year && <span className="alumni-card__class">CLASS OF {person.graduation_year}</span>}</div>
              <div className="alumni-card__body">
                <div className="alumni-card__identity">
                  <div className="alumni-avatar" aria-hidden="true">{person.name?.[0]?.toUpperCase() || '?'}</div>
                  <div className="alumni-card__name-wrap"><Link to={`/profile/${person.id}`} className="alumni-card__name">{person.name}<ArrowUpRight size={14} /></Link><p>{person.designation || 'LPU graduate'}</p></div>
                </div>
                <div className="alumni-card__details">
                  {person.current_company && <div><Building2 size={15} /><span>{person.current_company}</span></div>}
                  {(person.department || person.graduation_year) && <div><GraduationCap size={15} /><span>{[person.department, person.graduation_year].filter(Boolean).join(' · ')}</span></div>}
                  {person.bio && <p className="alumni-card__bio">{person.bio}</p>}
                </div>
                <div className="alumni-card__skills">
                  {person.skills?.length ? <>{person.skills.slice(0, 3).map(skill => <span key={skill}>{skill}</span>)}{person.skills.length > 3 && <span className="alumni-card__more">+{person.skills.length - 3}</span>}</> : <span className="alumni-card__no-skills">Alumni community</span>}
                </div>
                <footer className="alumni-card__footer">
                  <button
                    type="button"
                    className={sentIds.has(person.id) ? 'is-sent' : ''}
                    disabled={sentIds.has(person.id) || pendingIds.has(person.id)}
                    aria-label={sentIds.has(person.id) ? `Connection request sent to ${person.name}` : `Connect with ${person.name}`}
                    onClick={() => handleConnect(person)}
                  >
                    {sentIds.has(person.id) ? <Check size={15} /> : <UserPlus size={15} />}
                    {pendingIds.has(person.id) ? 'Sending...' : sentIds.has(person.id) ? 'Request sent' : 'Connect'}
                  </button>
                  {person.linkedin_url && <a href={person.linkedin_url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${person.name}'s LinkedIn profile`}><LinkIcon size={16} /></a>}
                </footer>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
