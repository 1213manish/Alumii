import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BadgeCheck, Briefcase, Check, FileText, GraduationCap, Pencil, Plus, ShieldCheck, Trash2, Users, X } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

const blankUser = { name: '', email: '', password: '', role: 'student', phone: '', department: '', graduation_year: '', current_company: '', designation: '' };

export default function AdminWorkspacePage() {
  const [tab, setTab] = useState('overview');
  const [newUser, setNewUser] = useState(blankUser);
  const [showAddUser, setShowAddUser] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const queryClient = useQueryClient();
  const { data: overview = {}, isLoading } = useQuery({ queryKey: ['admin-overview'], queryFn: () => api.get('/admin/overview').then(response => response.data) });
  const { data: users = [], isLoading: usersLoading } = useQuery({ queryKey: ['admin-users'], queryFn: () => api.get('/admin/users').then(response => response.data), enabled: tab === 'users' });
  const { data: stories = [], isLoading: storiesLoading } = useQuery({ queryKey: ['admin-stories'], queryFn: () => api.get('/admin/stories').then(response => response.data), enabled: tab === 'approvals' });
  const saveUser = useMutation({
    mutationFn: () => editingUser ? api.patch(`/admin/users/${editingUser.id}`, { ...newUser, password: newUser.password || undefined, graduation_year: newUser.graduation_year || null }) : api.post('/admin/users', { ...newUser, graduation_year: newUser.graduation_year || null }),
    onSuccess: () => { toast.success(editingUser ? 'User details updated' : 'User added'); setNewUser(blankUser); setEditingUser(null); setShowAddUser(false); queryClient.invalidateQueries({ queryKey: ['admin-users'] }); queryClient.invalidateQueries({ queryKey: ['admin-overview'] }); },
    onError: error => { const errors = error.response?.data || {}; const firstError = Object.values(errors)[0]; toast.error(Array.isArray(firstError) ? firstError[0] : firstError || 'Could not save user'); },
  });
  const deleteUser = useMutation({
    mutationFn: id => api.delete(`/admin/users/${id}`),
    onSuccess: () => { toast.success('User removed'); queryClient.invalidateQueries({ queryKey: ['admin-users'] }); queryClient.invalidateQueries({ queryKey: ['admin-overview'] }); },
    onError: error => toast.error(error.response?.data?.detail || 'Could not delete user'),
  });
  const reviewStory = useMutation({
    mutationFn: ({ id, status }) => api.patch(`/admin/stories/${id}/review`, { status }),
    onSuccess: (_, variables) => { toast.success(variables.status === 'approved' ? 'Post approved and published' : 'Post rejected'); queryClient.invalidateQueries({ queryKey: ['admin-stories'] }); queryClient.invalidateQueries({ queryKey: ['stories'] }); queryClient.invalidateQueries({ queryKey: ['admin-overview'] }); },
    onError: error => toast.error(error.response?.data?.detail || 'Could not update this post'),
  });

  const tabs = [['overview', 'Overview'], ['users', 'Users'], ['approvals', `Post approvals${overview.pending_stories ? ` (${overview.pending_stories})` : ''}`]];
  const metrics = [[Briefcase, overview.jobs, 'Active opportunities'], [FileText, overview.applications, 'Applications'], [GraduationCap, overview.students, 'Students'], [Users, overview.alumni, 'Alumni']];
  const openUserForm = person => {
    setEditingUser(person || null);
    setNewUser(person ? { name: person.name || '', email: person.email || '', password: '', role: person.role || 'student', phone: person.phone || '', department: person.department || '', graduation_year: person.graduation_year || '', current_company: person.current_company || '', designation: person.designation || '' } : blankUser);
    setShowAddUser(true);
  };

  return <div className="admin-workspace space-y-6">
    <section className="admin-workspace__hero"><div><p>ALUMII ADMINISTRATION</p><h1>Admin workspace</h1><span>Manage people and review community posts from one place.</span></div><ShieldCheck size={35} /></section>
    <nav className="admin-tabs" aria-label="Admin sections">{tabs.map(([key, label]) => <button type="button" key={key} onClick={() => setTab(key)} className={tab === key ? 'is-active' : ''}>{label}</button>)}</nav>

    {tab === 'overview' && <>
      <section className="admin-metrics">{metrics.map(([Icon, value, label]) => <div className="admin-metric glass-card pointer-glow" key={label}><span><Icon size={19} /></span><strong>{isLoading ? '...' : value ?? 0}</strong><small>{label}</small></div>)}</section>
      <section><h2 className="admin-section-title">Workspace actions</h2><div className="admin-actions">
        <button type="button" className="admin-action-card" onClick={() => setTab('users')}><Users size={20} /><strong>Manage users</strong><span>Add accounts or remove users from the portal.</span></button>
        <button type="button" className="admin-action-card" onClick={() => setTab('approvals')}><BadgeCheck size={20} /><strong>Review posts</strong><span>Approve or reject stories, news, and donation posts.</span></button>
        <Link className="admin-action-card" to="/admin/jobs"><Briefcase size={20} /><strong>Manage opportunities</strong><span>Review roles and publish a new opportunity.</span></Link>
      </div></section>
      <p className="admin-footnote"><ShieldCheck size={14} /> User and content changes are recorded in the portal database.</p>
    </>}

    {tab === 'users' && <section className="admin-panel glass-card">
      <div className="admin-panel__header"><div><h2>Portal users</h2><p>Edit account details and roles, create users, or remove accounts.</p></div><button type="button" className="btn-primary" onClick={() => showAddUser ? (setShowAddUser(false), setEditingUser(null)) : openUserForm()}><Plus size={16} /> Add user</button></div>
      {showAddUser && <form className="admin-user-form" onSubmit={event => { event.preventDefault(); saveUser.mutate(); }}>
        <label>Full name<input required value={newUser.name} onChange={event => setNewUser({ ...newUser, name: event.target.value })} placeholder="Name" /></label>
        <label>Email<input required type="email" value={newUser.email} onChange={event => setNewUser({ ...newUser, email: event.target.value })} placeholder="person@example.com" /></label>
        <label>{editingUser ? 'New password (optional)' : 'Temporary password'}<input required={!editingUser} minLength={8} type="password" value={newUser.password} onChange={event => setNewUser({ ...newUser, password: event.target.value })} placeholder={editingUser ? 'Leave blank to keep current password' : 'At least 8 characters'} /></label>
        <label>Role<select value={newUser.role} onChange={event => setNewUser({ ...newUser, role: event.target.value })}><option value="student">Student</option><option value="alumni">Alumni</option><option value="admin">Admin</option></select></label>
        <label>Phone<input value={newUser.phone} onChange={event => setNewUser({ ...newUser, phone: event.target.value })} placeholder="Optional" /></label>
        <label>Department<input value={newUser.department} onChange={event => setNewUser({ ...newUser, department: event.target.value })} placeholder="Department" /></label>
        <label>Graduation year<input type="number" value={newUser.graduation_year} onChange={event => setNewUser({ ...newUser, graduation_year: event.target.value })} placeholder="Year" /></label>
        <label>Current company<input value={newUser.current_company} onChange={event => setNewUser({ ...newUser, current_company: event.target.value })} placeholder="Company" /></label>
        <label>Role / designation<input value={newUser.designation} onChange={event => setNewUser({ ...newUser, designation: event.target.value })} placeholder="Job title" /></label>
        <div className="admin-user-form__actions"><button type="button" className="btn-secondary" onClick={() => { setShowAddUser(false); setEditingUser(null); }}>Cancel</button><button className="btn-primary" disabled={saveUser.isPending}>{saveUser.isPending ? 'Saving...' : editingUser ? 'Save changes' : 'Create account'}</button></div>
      </form>}
      {usersLoading ? <div className="admin-list-empty">Loading users...</div> : <div className="admin-user-list">{users.map(person => <article className="admin-user-row" key={person.id}><span className="admin-user-avatar">{person.name?.[0]?.toUpperCase()}</span><div className="admin-user-info"><strong>{person.name}</strong><small>{person.email}</small></div><span className={`admin-role admin-role--${person.role}`}>{person.role}</span><button type="button" aria-label={`Edit ${person.name}`} title="Edit user" disabled={saveUser.isPending} onClick={() => openUserForm(person)}><Pencil size={15} /></button><button type="button" aria-label={`Delete ${person.name}`} title="Delete user" disabled={deleteUser.isPending} onClick={() => { if (window.confirm(`Delete ${person.name}'s account?`)) deleteUser.mutate(person.id); }}><Trash2 size={16} /></button></article>)}</div>}
    </section>}

    {tab === 'approvals' && <section className="admin-panel glass-card">
      <div className="admin-panel__header"><div><h2>Community post approvals</h2><p>Review stories, news, and donation requests before they appear publicly.</p></div><span className="admin-pending-count">{stories.filter(story => story.status === 'pending').length} awaiting review</span></div>
      {storiesLoading ? <div className="admin-list-empty">Loading submissions...</div> : stories.filter(story => story.status === 'pending').length === 0 ? <div className="admin-list-empty"><BadgeCheck size={24} /><strong>You're all caught up</strong><span>New community posts will appear here for review.</span></div> : <div className="admin-review-list">{stories.filter(story => story.status === 'pending').map(story => <article className="admin-review-card" key={story.id}><div className="admin-review-card__top"><span className={`admin-post-type admin-post-type--${story.category}`}>{story.category === 'donation' ? 'Donation request' : story.category}</span><small>By {story.author}</small></div><h3>{story.title}</h3><p>{story.content}</p><footer><button type="button" disabled={reviewStory.isPending} onClick={() => reviewStory.mutate({ id: story.id, status: 'rejected' })}><X size={15} /> Reject</button><button type="button" disabled={reviewStory.isPending} onClick={() => reviewStory.mutate({ id: story.id, status: 'approved' })}><Check size={15} /> Approve and publish</button></footer></article>)}</div>}
    </section>}
  </div>;
}
