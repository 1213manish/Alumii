import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'react-router-dom';
import {
  Camera, Edit3, Save, X, Building, GraduationCap,
  MapPin, Briefcase, Phone, Mail, Link as LinkIcon, Star,
  UserPlus, Check, Loader2, Upload, Calendar, Shield
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import api from '../../lib/api';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

const SKILLS_SUGGESTIONS = ['React', 'Node.js', 'Python', 'Java', 'Machine Learning', 'Data Science', 'AWS', 'Docker', 'Flutter', 'Management'];

export default function ProfilePage() {
  const { id } = useParams();
  const { user, updateUser } = useAuthStore();
  const isOwnProfile = !id || id === user?.id;
  const queryClient  = useQueryClient();
  const [editing, setEditing]  = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [accountFormData, setAccountFormData] = useState({
    name: '',
    email: '',
    phone: '',
    current_password: '',
    password: '',
    password_confirmation: ''
  });

  // Initialize account settings form data when user profile is loaded
  useState(() => {
    if (user) {
      setAccountFormData({
        name: user.name ?? '',
        email: user.email ?? '',
        phone: user.phone ?? '',
        current_password: '',
        password: '',
        password_confirmation: ''
      });
    }
  }, [user]);

  const accountUpdateMutation = useMutation({
    mutationFn: (data) => api.put('/auth/profile', data),
    onSuccess: (res) => {
      toast.success('Account settings updated successfully!');
      updateUser(res.data.data);
      // Clear password fields
      setAccountFormData(prev => ({
        ...prev,
        current_password: '',
        password: '',
        password_confirmation: ''
      }));
      setShowSettings(false);
      queryClient.invalidateQueries(['alumni-profile']);
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Failed to update account settings.';
      toast.error(msg);
    }
  });

  const handleAccountSubmit = (e) => {
    e.preventDefault();
    if (accountFormData.password && accountFormData.password !== accountFormData.password_confirmation) {
      toast.error('New passwords do not match.');
      return;
    }
    const payload = {
      name: accountFormData.name,
      email: accountFormData.email,
      phone: accountFormData.phone,
    };
    if (accountFormData.password) {
      payload.current_password = accountFormData.current_password;
      payload.password = accountFormData.password;
      payload.password_confirmation = accountFormData.password_confirmation;
    }
    accountUpdateMutation.mutate(payload);
  };

  const [skills, setSkills]    = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [experiences, setExperiences] = useState([]);
  
  // Form states for new experience entries
  const [newExpCompany, setNewExpCompany] = useState('');
  const [newExpTitle, setNewExpTitle] = useState('');
  const [newExpDuration, setNewExpDuration] = useState('');
  const [newExpDesc, setNewExpDesc] = useState('');
  const [showAddExp, setShowAddExp] = useState(false);

  const { data: profile, isLoading } = useQuery({
    queryKey: ['alumni-profile', id ?? 'me'],
    queryFn:  () =>
      isOwnProfile
        ? api.get('/auth/me').then(r => r.data.data?.alumni_profile)
        : api.get(`/alumni/${id}`).then(r => r.data.data),
  });

  const organizerId = isOwnProfile ? user?.id : (profile?.user_id || id);
  const { data: myEvents, isLoading: loadingEvents } = useQuery({
    queryKey: ['profile-events', organizerId],
    queryFn: () => api.get('/events', { params: { organizer_id: organizerId, all: 1 } }).then(r => r.data.data),
    enabled: !!organizerId,
  });

  const { register, handleSubmit, reset, formState: { isDirty } } = useForm({
    values: profile ? {
      current_company: profile.current_company ?? '',
      designation:     profile.designation ?? '',
      department:      profile.department ?? '',
      graduation_year: profile.graduation_year ?? '',
      program:         profile.program ?? '',
      school:          profile.school ?? '',
      linkedin_url:    profile.linkedin_url ?? '',
      bio:             profile.bio ?? '',
      is_public:       profile.is_public ?? true,
      is_mentor:       profile.is_mentor ?? false,
    } : {},
  });

  const updateMutation = useMutation({
    mutationFn: (data) => api.put('/alumni/profile', { ...data, skills, experience: experiences }),
    onSuccess: () => {
      toast.success('Profile updated!');
      setEditing(false);
      queryClient.invalidateQueries(['alumni-profile']);
    },
    onError: () => toast.error('Failed to update profile'),
  });

  const avatarMutation = useMutation({
    mutationFn: (file) => {
      const form = new FormData(); form.append('avatar', file);
      return api.post('/alumni/upload/avatar', form, { headers: { 'Content-Type': 'multipart/form-data' } });
    },
    onSuccess: (data) => {
      updateUser({ avatar: data.data.data.avatar_url });
      toast.success('Avatar updated!');
    },
  });

  const connectMutation = useMutation({
    mutationFn: () => api.post(`/alumni/${id}/connect`),
    onSuccess:  () => toast.success('Connection request sent!'),
    onError:    () => toast.error('Failed to send request'),
  });

  const addSkill = (s) => {
    const skill = s || skillInput.trim();
    if (skill && !skills.includes(skill)) setSkills(prev => [...prev, skill]);
    setSkillInput('');
  };
  const removeSkill = (s) => setSkills(prev => prev.filter(x => x !== s));

  // Init skills from profile
  useState(() => { if (profile?.skills) setSkills(profile.skills); }, [profile]);

  // Init experience from profile
  useState(() => { if (profile?.experience) setExperiences(profile.experience); }, [profile]);

  if (isLoading) return (
    <div className="max-w-3xl mx-auto space-y-6 animate-pulse">
      <div className="glass-card p-8">
        <div className="flex gap-6">
          <div className="skeleton w-28 h-28 rounded-full" />
          <div className="flex-1 space-y-3 pt-2">
            <div className="skeleton h-7 w-1/2" /><div className="skeleton h-4 w-1/3" />
            <div className="skeleton h-4 w-2/3" />
          </div>
        </div>
      </div>
    </div>
  );

  const displayProfile = profile;
  const displayUser    = isOwnProfile ? user : displayProfile?.user;

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      {/* Profile Header Card */}
      <div className="glass-card p-8">
        <div className="flex flex-col md:flex-row items-start gap-6">
          {/* Avatar */}
          <div className="relative flex-shrink-0">
            <div className="w-28 h-28 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-4xl font-bold text-white shadow-glow">
              {displayUser?.avatar
                ? <img src={displayUser.avatar} alt="avatar" className="w-full h-full rounded-full object-cover" />
                : displayUser?.name?.[0]?.toUpperCase()}
            </div>
            {isOwnProfile && (
              <label className="absolute bottom-0 right-0 w-9 h-9 bg-brand-600 rounded-full flex items-center justify-center cursor-pointer hover:bg-brand-500 transition-colors shadow-lg">
                <Camera className="w-4 h-4 text-white" />
                <input type="file" accept="image/*" className="hidden"
                  onChange={e => e.target.files[0] && avatarMutation.mutate(e.target.files[0])} />
              </label>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl font-bold text-white">{displayUser?.name}</h1>
                <p className="text-slate-400 mt-0.5">
                  {displayProfile?.designation}
                  {displayProfile?.current_company && ` at ${displayProfile.current_company}`}
                </p>
                <div className="flex items-center gap-3 mt-2">
                  <span className="badge badge-brand capitalize">{displayUser?.role?.replace('_', ' ')}</span>
                  {displayProfile?.is_mentor && <span className="badge badge-warning"><Star className="w-3 h-3" />Mentor</span>}
                  {displayProfile?.is_public !== false
                    ? <span className="badge badge-success">Public Profile</span>
                    : <span className="badge badge-danger">Private</span>}
                </div>
              </div>
              <div className="flex gap-2">
                {isOwnProfile ? (
                  editing ? (
                    <>
                      <button onClick={handleSubmit(d => updateMutation.mutate(d))}
                        disabled={updateMutation.isPending}
                        className="btn-primary py-2 px-4 text-sm">
                        {updateMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                        Save
                      </button>
                      <button onClick={() => { setEditing(false); reset(); }} className="btn-secondary py-2 px-4 text-sm">
                        <X className="w-4 h-4" /> Cancel
                      </button>
                    </>
                  ) : (
                    <div className="flex gap-2">
                      <button onClick={() => { setEditing(true); setShowSettings(false); }} className="btn-secondary py-2 px-4 text-sm">
                        <Edit3 className="w-4 h-4" /> Edit Profile
                      </button>
                      <button onClick={() => setShowSettings(!showSettings)} className="btn-secondary py-2 px-4 text-sm border-purple-500/30 hover:bg-purple-500/10 text-purple-400">
                        {showSettings ? <X className="w-4 h-4" /> : <Shield className="w-4 h-4" />}
                        {showSettings ? 'Close Settings' : 'Account Security'}
                      </button>
                    </div>
                  )
                ) : (
                  <button onClick={() => connectMutation.mutate()}
                    disabled={connectMutation.isPending || connectMutation.isSuccess}
                    className="btn-primary py-2 px-4 text-sm">
                    {connectMutation.isSuccess ? <Check className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                    {connectMutation.isSuccess ? 'Requested' : 'Connect'}
                  </button>
                )}
              </div>
            </div>

            {/* Quick info chips */}
            <div className="flex flex-wrap gap-3 mt-4 text-sm text-slate-400">
              {displayProfile?.department && <span className="flex items-center gap-1.5"><GraduationCap className="w-3.5 h-3.5" />{displayProfile.department} · {displayProfile.graduation_year}</span>}
              {displayProfile?.current_company && <span className="flex items-center gap-1.5"><Building className="w-3.5 h-3.5" />{displayProfile.current_company}</span>}
              {user?.email && <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" />{user.email}</span>}
            </div>
          </div>
        </div>
      </div>

      {/* Account Settings / Security Form */}
      {isOwnProfile && showSettings && (
        <div className="glass-card p-8 animate-slide-down text-left">
          <h2 className="text-white font-bold text-xl mb-2 flex items-center gap-2">
            <Shield className="w-5 h-5 text-purple-400" /> Account Details & Security Settings
          </h2>
          <p className="text-slate-400 text-sm mb-6">Change your personal details, email address, or update your password securely.</p>
          
          <form onSubmit={handleAccountSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Full Name *</label>
                <input
                  type="text"
                  required
                  value={accountFormData.name}
                  onChange={e => setAccountFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="input-field text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Email Address *</label>
                <input
                  type="email"
                  required
                  value={accountFormData.email}
                  onChange={e => setAccountFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="input-field text-sm"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Phone Number</label>
                <input
                  type="text"
                  value={accountFormData.phone}
                  onChange={e => setAccountFormData(prev => ({ ...prev, phone: e.target.value }))}
                  className="input-field text-sm"
                  placeholder="e.g. +91 98765 43210"
                />
              </div>

              <div className="md:col-span-2 border-t border-white/5 pt-4 mt-2">
                <h3 className="text-white font-semibold text-sm mb-2 text-purple-300">Change Password</h3>
                <p className="text-slate-400 text-xs mb-4">To update your password, fill in the fields below. Otherwise, leave them blank.</p>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Current Password</label>
                <input
                  type="password"
                  placeholder="Required only to set a new password"
                  value={accountFormData.current_password}
                  onChange={e => setAccountFormData(prev => ({ ...prev, current_password: e.target.value }))}
                  className="input-field text-sm"
                  required={!!accountFormData.password}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">New Password</label>
                <input
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={accountFormData.password}
                  onChange={e => setAccountFormData(prev => ({ ...prev, password: e.target.value }))}
                  className="input-field text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5">Confirm New Password</label>
                <input
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={accountFormData.password_confirmation}
                  onChange={e => setAccountFormData(prev => ({ ...prev, password_confirmation: e.target.value }))}
                  className="input-field text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-white/10 mt-6">
              <button
                type="button"
                onClick={() => setShowSettings(false)}
                className="btn-secondary py-2.5 px-5 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={accountUpdateMutation.isPending}
                className="btn-primary py-2.5 px-6 text-sm justify-center min-w-32"
              >
                {accountUpdateMutation.isPending ? 'Saving...' : 'Update Settings'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Form */}
      {editing && (
        <div className="glass-card p-8 animate-slide-down">
          <h2 className="text-white font-semibold text-xl mb-6">Edit Profile</h2>
          <form className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[
              ['current_company', 'Current Company', Building],
              ['designation',     'Designation',     Briefcase],
              ['department',      'Department',      GraduationCap],
              ['graduation_year', 'Graduation Year', GraduationCap],
              ['program',         'Program/Course',  GraduationCap],
              ['school',          'School',          GraduationCap],
              ['linkedin_url',    'LinkedIn URL',    LinkIcon],
            ].map(([field, label, Icon]) => (
              <div key={field}>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">{label}</label>
                <div className="relative">
                  <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input {...register(field)} placeholder={label} className="input-field pl-10 text-sm" />
                </div>
              </div>
            ))}
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Bio</label>
              <textarea {...register('bio')} rows={3} placeholder="Tell your story..." className="input-field resize-none text-sm" />
            </div>
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register('is_public')} className="accent-brand-500 w-4 h-4" />
                <span className="text-slate-300 text-sm">Public profile</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" {...register('is_mentor')} className="accent-brand-500 w-4 h-4" />
                <span className="text-slate-300 text-sm">Available as mentor</span>
              </label>
            </div>
          </form>

          {/* Skills editor */}
          <div className="mt-6">
            <label className="block text-xs font-medium text-slate-400 mb-3">Skills</label>
            <div className="flex flex-wrap gap-2 mb-3">
              {skills.map(s => (
                <span key={s} className="badge badge-brand flex items-center gap-1">
                  {s}
                  <button onClick={() => removeSkill(s)} className="hover:text-white transition-colors">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input value={skillInput} onChange={e => setSkillInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
                placeholder="Type a skill and press Enter" className="input-field text-sm flex-1" />
              <button onClick={() => addSkill()} className="btn-secondary py-2 px-4 text-sm">Add</button>
            </div>
            <div className="flex flex-wrap gap-2 mt-3">
              {SKILLS_SUGGESTIONS.filter(s => !skills.includes(s)).slice(0, 5).map(s => (
                <button key={s} onClick={() => addSkill(s)}
                  className="badge bg-white/5 border border-white/10 text-slate-400 hover:text-white hover:border-brand-500/50 transition-all cursor-pointer text-xs">
                  + {s}
                </button>
              ))}
            </div>
          </div>

          {/* Employment History Editor */}
          <div className="mt-8 border-t border-white/8 pt-6">
            <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2 uppercase tracking-wider">
              <Briefcase className="w-4 h-4 text-brand-400" /> Employment History
            </h3>
            
            {/* List of current experiences */}
            <div className="space-y-3 mb-6">
              {experiences.map((exp, idx) => (
                <div key={idx} className="flex items-start justify-between p-4 rounded-xl bg-white/5 border border-white/8 text-left">
                  <div>
                    <h4 className="text-white font-semibold text-sm">{exp.title}</h4>
                    <p className="text-brand-400 text-xs mt-0.5">{exp.company} • <span className="text-slate-400">{exp.duration}</span></p>
                    {exp.description && <p className="text-slate-400 text-xs mt-1.5 line-clamp-2">{exp.description}</p>}
                  </div>
                  <button type="button" onClick={() => setExperiences(prev => prev.filter((_, i) => i !== idx))}
                    className="p-1 text-slate-400 hover:text-red-500 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {experiences.length === 0 && (
                <div className="text-slate-500 text-sm italic pl-2">No employment history added yet.</div>
              )}
            </div>

            {/* Add experience button / form */}
            {!showAddExp ? (
              <button type="button" onClick={() => setShowAddExp(true)} className="btn-secondary py-2 px-4 text-xs font-semibold">
                + Add Experience
              </button>
            ) : (
              <div className="p-5 rounded-xl bg-white/3 border border-white/5 space-y-4 animate-slide-down text-left">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Company *</label>
                    <input value={newExpCompany} onChange={e => setNewExpCompany(e.target.value)}
                      placeholder="e.g. Google" className="input-field text-xs py-2 px-3" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Role / Job Title *</label>
                    <input value={newExpTitle} onChange={e => setNewExpTitle(e.target.value)}
                      placeholder="e.g. Software Engineer" className="input-field text-xs py-2 px-3" />
                  </div>
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Duration *</label>
                    <input value={newExpDuration} onChange={e => setNewExpDuration(e.target.value)}
                      placeholder="e.g. 2023 - Present" className="input-field text-xs py-2 px-3" />
                  </div>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">Role Description</label>
                  <textarea value={newExpDesc} onChange={e => setNewExpDesc(e.target.value)} rows={2}
                    placeholder="Briefly explain your key accomplishments..." className="input-field text-xs py-2 px-3 resize-none" />
                </div>
                <div className="flex gap-2 justify-end">
                  <button type="button" onClick={() => setShowAddExp(false)} className="btn-secondary py-1.5 px-3 text-xs">
                    Cancel
                  </button>
                  <button type="button" 
                    onClick={() => {
                      if (!newExpCompany.trim() || !newExpTitle.trim() || !newExpDuration.trim()) {
                        toast.error('Please fill in all required fields!');
                        return;
                      }
                      setExperiences(prev => [
                        ...prev,
                        {
                          company: newExpCompany.trim(),
                          title: newExpTitle.trim(),
                          duration: newExpDuration.trim(),
                          description: newExpDesc.trim()
                        }
                      ]);
                      setNewExpCompany('');
                      setNewExpTitle('');
                      setNewExpDuration('');
                      setNewExpDesc('');
                      setShowAddExp(false);
                    }} 
                    className="btn-primary py-1.5 px-3 text-xs"
                  >
                    Add to List
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Skills & Info (view mode) */}
      {!editing && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* About Bio */}
          {displayProfile?.bio && (
            <div className="glass-card p-6 md:col-span-2 text-left">
              <h3 className="text-white font-semibold mb-3">About</h3>
              <p className="text-slate-300 leading-relaxed text-sm md:text-base">{displayProfile.bio}</p>
            </div>
          )}

          {/* Current Job Position Card */}
          {displayProfile?.current_company && (
            <div className="glass-card p-6 md:col-span-2 flex items-center justify-between border-l-4 border-brand-500 bg-brand-950/10 text-left">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
                  <Briefcase className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[10px] font-bold text-brand-400 uppercase tracking-widest">Current Position</span>
                  <h4 className="text-white font-bold text-base mt-0.5">{displayProfile.designation || 'Specialist'}</h4>
                  <p className="text-slate-300 text-sm">{displayProfile.current_company}</p>
                </div>
              </div>
            </div>
          )}

          {/* Employment History (Career Timeline) */}
          {displayProfile?.experience && displayProfile.experience.length > 0 && (
            <div className="glass-card p-6 md:col-span-2 text-left">
              <h3 className="text-white font-bold text-base mb-6 flex items-center gap-2 uppercase tracking-wider">
                <Briefcase className="w-4 h-4 text-brand-400" /> Career Journey
              </h3>
              <div className="relative border-l border-white/10 pl-6 space-y-8 ml-3">
                {displayProfile.experience.map((exp, idx) => (
                  <div key={idx} className="relative">
                    {/* Timeline Dot */}
                    <span className="absolute -left-[31px] top-1.5 w-4 h-4 rounded-full bg-brand-500 border-4 border-slate-900 shadow-glow" />
                    <div>
                      <span className="text-slate-400 text-xs font-semibold">{exp.duration}</span>
                      <h4 className="text-white font-semibold text-sm mt-1">{exp.title}</h4>
                      <p className="text-brand-300 text-xs font-medium">{exp.company}</p>
                      {exp.description && <p className="text-slate-400 text-xs mt-2 leading-relaxed">{exp.description}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Events Posted Section */}
          {myEvents?.data && myEvents.data.length > 0 && (
            <div className="glass-card p-6 md:col-span-2 text-left">
              <h3 className="text-white font-bold text-base mb-6 flex items-center gap-2 uppercase tracking-wider">
                <Calendar className="w-4 h-4 text-amber-400" /> Events Posted
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {myEvents.data.map(event => (
                  <div key={event._id || event.id} className="p-4 rounded-xl bg-white/5 border border-white/8 hover:border-brand-500/30 transition-all flex flex-col justify-between">
                    <div>
                      <div className="flex justify-between items-start">
                        <span className="badge badge-brand text-[10px] py-0.5 px-2 capitalize">{event.type}</span>
                        <span className={`text-[10px] font-bold uppercase tracking-wider ${event.is_approved ? 'text-green-400' : 'text-amber-400'}`}>
                          {event.is_approved ? 'Approved' : 'Pending Approval'}
                        </span>
                      </div>
                      <h4 className="text-white font-semibold text-sm mt-3 line-clamp-1">{event.title}</h4>
                      <p className="text-slate-400 text-xs mt-1 truncate">{event.venue}</p>
                    </div>
                    <p className="text-slate-500 text-[10px] mt-4 border-t border-white/5 pt-2">
                      {event.date ? new Date(event.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Soon'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Skills list */}
          {displayProfile?.skills?.length > 0 && (
            <div className="glass-card p-6 text-left">
              <h3 className="text-white font-semibold mb-4">Skills</h3>
              <div className="flex flex-wrap gap-2">
                {displayProfile.skills.map(s => (
                  <span key={s} className="badge badge-brand">{s}</span>
                ))}
              </div>
            </div>
          )}

          {/* Contact Details */}
          <div className="glass-card p-6 text-left">
            <h3 className="text-white font-semibold mb-4">Contact</h3>
            <div className="space-y-3 text-sm">
              {displayUser?.email && <div className="flex items-center gap-2 text-slate-400"><Mail className="w-4 h-4" />{displayUser.email}</div>}
              {displayUser?.phone && <div className="flex items-center gap-2 text-slate-400"><Phone className="w-4 h-4" />{displayUser.phone}</div>}
              {displayProfile?.linkedin_url && (
                <a href={displayProfile.linkedin_url} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-2 text-brand-400 hover:text-brand-300 transition-colors">
                  <LinkIcon className="w-4 h-4" />LinkedIn Profile
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
