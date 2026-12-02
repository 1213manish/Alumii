import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Check, Plus, X } from 'lucide-react';
import api from '../lib/api';

export default function SkillsPicker({ value = [], onChange, placeholder = 'Type a skill and choose a suggestion' }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const { data: skills = [] } = useQuery({
    queryKey: ['skills'],
    queryFn: () => api.get('/skills').then(response => response.data),
    staleTime: 5 * 60 * 1000,
  });
  const selected = Array.isArray(value) ? value : [];
  const suggestions = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return skills.map(skill => skill.name).filter(name =>
      !selected.some(item => item.toLowerCase() === name.toLowerCase()) &&
      (!needle || name.toLowerCase().includes(needle))
    ).slice(0, 7);
  }, [query, selected, skills]);
  const addSkill = (name) => {
    const clean = name.trim().replace(/,$/, '');
    if (!clean) return;
    const match = skills.find(skill => skill.name.toLowerCase() === clean.toLowerCase());
    const normalized = match?.name || clean;
    if (!selected.some(item => item.toLowerCase() === normalized.toLowerCase())) onChange([...selected, normalized]);
    setQuery('');
    setOpen(false);
  };

  return (
    <div className="skills-picker">
      {selected.length > 0 && <div className="skills-picker__selected">{selected.map(skill => <span key={skill}>{skill}<button type="button" onClick={() => onChange(selected.filter(item => item !== skill))} aria-label={`Remove ${skill}`}><X size={13} /></button></span>)}</div>}
      <div className="skills-picker__input-wrap">
        <input
          value={query}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          onChange={event => { setQuery(event.target.value); setOpen(true); }}
          onKeyDown={event => {
            if (event.key === 'Enter' || event.key === ',') { event.preventDefault(); addSkill(suggestions[0] || query); }
            if (event.key === 'Backspace' && !query && selected.length) onChange(selected.slice(0, -1));
            if (event.key === 'Escape') setOpen(false);
          }}
          placeholder={placeholder}
          aria-label="Add a skill"
          aria-autocomplete="list"
          aria-expanded={open}
        />
        {query.trim() && !suggestions.some(name => name.toLowerCase() === query.trim().toLowerCase()) && <button type="button" className="skills-picker__add" onMouseDown={event => event.preventDefault()} onClick={() => addSkill(query)}><Plus size={14} /> Add "{query.trim()}"</button>}
      </div>
      {open && suggestions.length > 0 && <div className="skills-picker__suggestions" role="listbox">{suggestions.map(name => <button type="button" role="option" aria-selected="false" key={name} onMouseDown={event => event.preventDefault()} onClick={() => addSkill(name)}><span>{name}</span>{selected.includes(name) ? <Check size={14} /> : <Plus size={14} />}</button>)}</div>}
      <p className="skills-picker__hint">Choose a suggestion or press Enter to add your own skill.</p>
    </div>
  );
}
