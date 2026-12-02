import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import { GraduationCap, Pencil, Save, User, UserPlus } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import SkillsPicker from '../../components/SkillsPicker';

export default function ProfilePage() {
  const { id } = useParams();
  const { user, updateUser } = useAuthStore();
  const own = !id || String(id) === String(user?.id);
  const queryClient = useQueryClient();
  const { data: profile } = useQuery({ queryKey: ['profile', id || 'me'], queryFn: () => own ? api.get('/auth/me').then(r => r.data) : api.get(`/alumni/${id}`).then(r => r.data) });
  const [skills, setSkills] = useState([]);
  const [bio, setBio] = useState('');
  const [department, setDepartment] = useState('');
  const [year, setYear] = useState('');
  const [company, setCompany] = useState('');
  const [designation, setDesignation] = useState('');
  const [synced, setSynced] = useState('');
  const [editingSkills, setEditingSkills] = useState(false);
  const current = profile || user;
  const key = JSON.stringify(current || {});

  useEffect(() => {
    if (current && key !== synced) {
      setSkills(current.skills || []);
      setBio(current.bio || '');
      setDepartment(current.department || '');
      setYear(current.graduation_year || '');
      setCompany(current.current_company || '');
      setDesignation(current.designation || '');
      setSynced(key);
    }
  }, [key, synced, current]);

  const save = useMutation({
    mutationFn: () => api.patch('/auth/me', { bio, department, graduation_year: year || null, current_company: company, designation, skills }),
    onSuccess: response => { updateUser(response.data); queryClient.invalidateQueries({ queryKey: ['profile'] }); queryClient.invalidateQueries({ queryKey: ['skills'] }); toast.success('Profile updated'); },
    onError: () => toast.error('Could not update profile'),
  });
  const saveSkills = useMutation({
    mutationFn: () => api.patch('/auth/me', { skills }),
    onSuccess: response => { updateUser(response.data); queryClient.invalidateQueries({ queryKey: ['profile'] }); queryClient.invalidateQueries({ queryKey: ['skills'] }); setEditingSkills(false); toast.success('Skills updated'); },
    onError: () => toast.error('Could not update skills'),
  });
  const connect = useMutation({ mutationFn: () => api.post(`/alumni/${id}/connect`), onSuccess: response => toast(response.status === 200 ? 'You already sent a connection request.' : 'Connection request sent.', { icon: '✓' }), onError: error => toast.error(error.response?.data?.detail || 'Could not connect') });

  return (
    <div className="profile-page mx-auto max-w-3xl space-y-6">
      <section className="glass-card p-7 sm:p-8">
        <div className="flex flex-wrap items-center gap-5">
          <div className="grid h-20 w-20 place-items-center rounded-[24px] bg-gradient-to-br from-orange-100 to-orange-200 text-orange-700 shadow-sm"><User size={31} /></div>
          <div className="min-w-0 flex-1"><h1 className="text-2xl font-bold text-slate-900">{current?.name}</h1><p className="mt-1 text-sm capitalize text-slate-500">{current?.role} | {current?.email}</p><p className="mt-2 text-sm text-slate-600">{current?.designation}{current?.current_company ? ` at ${current.current_company}` : ''}</p></div>
          {!own && <button onClick={() => connect.mutate()} disabled={connect.isPending} className="btn-primary"><UserPlus className="h-4 w-4" />{connect.isPending ? 'Sending...' : 'Connect'}</button>}
        </div>
        {current?.bio && <p className="mt-5 text-sm leading-6 text-slate-600">{current.bio}</p>}
        {(own || current?.skills?.length > 0) && <div className="profile-skills-block">
          <div className="profile-skills-block__heading"><h2>Skills</h2>{own && <button type="button" onClick={() => { if (editingSkills) setSkills(current?.skills || []); setEditingSkills(value => !value); }}><Pencil size={13} />{editingSkills ? 'Cancel' : 'Edit'}</button>}</div>
          {editingSkills ? <><SkillsPicker value={skills} onChange={setSkills} /><button type="button" className="btn-primary profile-skills-save" disabled={saveSkills.isPending} onClick={() => saveSkills.mutate()}><Save size={14} />{saveSkills.isPending ? 'Saving...' : 'Save skills'}</button></> : current?.skills?.length ? <div className="mt-3 flex flex-wrap gap-2">{current.skills.map(skill => <span key={skill} className="rounded-full border border-orange-100 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-800">{skill}</span>)}</div> : <p className="profile-skills-empty">Add skills to improve your job matches.</p>}
        </div>}
      </section>
      {own && <form className="glass-card space-y-5 p-7 sm:p-8" onSubmit={event => { event.preventDefault(); save.mutate(); }}>
        <div><p className="mb-1 flex items-center gap-2 text-xs font-bold uppercase tracking-[.14em] text-orange-700"><GraduationCap size={15} /> Career profile</p><h2 className="text-xl font-bold text-slate-900">Keep your profile up to date</h2></div>
        <label className="block text-sm font-semibold text-slate-600">About you<textarea className="input-field mt-2 min-h-28" value={bio} onChange={event => setBio(event.target.value)} /></label>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-600">Department<input className="input-field mt-2" value={department} onChange={event => setDepartment(event.target.value)} /></label>
          <label className="block text-sm font-semibold text-slate-600">Graduation year<input type="number" className="input-field mt-2" value={year} onChange={event => setYear(event.target.value)} /></label>
          <label className="block text-sm font-semibold text-slate-600">Current company<input className="input-field mt-2" value={company} onChange={event => setCompany(event.target.value)} /></label>
          <label className="block text-sm font-semibold text-slate-600">Role / designation<input className="input-field mt-2" value={designation} onChange={event => setDesignation(event.target.value)} /></label>
        </div>
        <button className="btn-primary" disabled={save.isPending}><Save className="h-4 w-4" />{save.isPending ? 'Saving...' : 'Save profile'}</button>
      </form>}
    </div>
  );
}
