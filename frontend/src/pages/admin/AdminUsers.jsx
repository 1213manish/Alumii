import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Search, UserCheck, UserX, Shield, ChevronDown,
  MoreHorizontal, Trash2, Eye, Filter, Edit3
} from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import useAuthStore from '../../store/authStore';

const roleColors = {
  super_admin:      'badge-danger',
  university_admin: 'badge-warning',
  alumni:           'badge-brand',
  student:          'badge-success',
  recruiter:        'badge-info',
};
const statusColors = { active: 'badge-success', pending: 'badge-warning', suspended: 'badge-danger' };

export default function AdminUsers() {
  const { user: currentUser } = useAuthStore();
  const [filters, setFilters] = useState({ role: '', status: '', search: '', page: 1 });
  const [openMenu, setOpenMenu] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'alumni',
    status: 'active',
  });
  const queryClient = useQueryClient();

  const canEditUser = (target) => {
    if (!currentUser) return false;
    const targetId = target.id || target._id;
    const currentId = currentUser.id || currentUser._id;
    
    // Super admins cannot change other super admins' details
    if (target.role === 'super_admin') {
      return targetId === currentId;
    }
    
    // Admins (university_admin) cannot change other admins' or super admins' details
    if (target.role === 'university_admin') {
      return currentUser.role === 'super_admin' || targetId === currentId;
    }
    
    // Super admins can change students and admins
    // Admins can change students, alumni, recruiters
    return currentUser.role === 'super_admin' || currentUser.role === 'university_admin';
  };

  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', filters],
    queryFn:  () => api.get('/admin/users', { params: filters }).then(r => r.data.data),
    keepPreviousData: true,
  });

  const addMutation = useMutation({
    mutationFn: (newUser) => api.post('/admin/users', newUser),
    onSuccess: () => {
      toast.success('User added successfully!');
      setIsModalOpen(false);
      setFormData({
        name: '',
        email: '',
        password: '',
        role: 'alumni',
        status: 'active',
      });
      queryClient.invalidateQueries(['admin-users']);
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Failed to add user. Check if email is unique.';
      toast.error(msg);
    }
  });

  const editMutation = useMutation({
    mutationFn: (updatedUser) => api.put(`/admin/users/${editingUser.id || editingUser._id}`, updatedUser),
    onSuccess: () => {
      toast.success('User updated successfully!');
      setIsModalOpen(false);
      setEditingUser(null);
      setFormData({
        name: '',
        email: '',
        password: '',
        role: 'alumni',
        status: 'active',
      });
      queryClient.invalidateQueries(['admin-users']);
    },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Failed to update user.';
      toast.error(msg);
    }
  });

  const verifyMutation = useMutation({
    mutationFn: (id) => api.put(`/admin/users/${id}/verify`),
    onSuccess:  () => { toast.success('User approved!'); queryClient.invalidateQueries(['admin-users']); },
    onError: (err) => {
      const msg = err.response?.data?.message || 'Approval failed';
      toast.error(msg);
    }
  });

  const suspendMutation = useMutation({
    mutationFn: (id) => api.put(`/admin/users/${id}/suspend`),
    onSuccess:  () => { toast.success('User suspended'); queryClient.invalidateQueries(['admin-users']); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => api.delete(`/admin/users/${id}`),
    onSuccess:  () => { toast.success('User deleted'); queryClient.invalidateQueries(['admin-users']); },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (editingUser) {
      const payload = { ...formData };
      if (!payload.password) delete payload.password;
      editMutation.mutate(payload);
    } else {
      addMutation.mutate(formData);
    }
  };

  const handleOpenAddModal = () => {
    setEditingUser(null);
    setFormData({
      name: '',
      email: '',
      password: '',
      role: 'alumni',
      status: 'active',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (target) => {
    setEditingUser(target);
    setFormData({
      name: target.name,
      email: target.email,
      password: '',
      role: target.role,
      status: target.status,
    });
    setIsModalOpen(true);
  };

  const users = data?.data ?? [];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="section-title !mb-1 !text-2xl">User Management</h2>
          <p className="text-slate-400 text-sm">{data?.total ?? '—'} total users</p>
        </div>
        <button onClick={handleOpenAddModal} className="btn-primary py-2.5 px-5 text-sm self-start flex items-center gap-2">
          Add User
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
            placeholder="Search users..." className="input-field pl-10 text-sm" />
        </div>
        <select value={filters.role} onChange={e => setFilters(f => ({ ...f, role: e.target.value }))}
          className="input-field text-sm w-44">
          <option value="">All Roles</option>
          {['super_admin', 'university_admin', 'alumni', 'student', 'recruiter'].map(r => (
            <option key={r} value={r}>{r.replace('_', ' ')}</option>
          ))}
        </select>
        <select value={filters.status} onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
          className="input-field text-sm w-40">
          <option value="">All Status</option>
          {['active', 'pending', 'suspended'].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                {['User', 'Role', 'Status', 'Joined', 'Actions'].map(h => (
                  <th key={h} className="text-left text-slate-400 font-medium px-6 py-4">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {isLoading
                ? [...Array(8)].map((_, i) => (
                  <tr key={i} className="border-b border-white/5">
                    {[...Array(5)].map((_, j) => (
                      <td key={j} className="px-6 py-4"><div className="skeleton h-4 w-24" /></td>
                    ))}
                  </tr>
                ))
                : users.map((user) => (
                  <tr key={user.id || user._id} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                    {/* User */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center font-bold text-sm text-white flex-shrink-0">
                          {user.name?.[0]?.toUpperCase()}
                        </div>
                        <div>
                          <div className="text-white font-medium">{user.name}</div>
                          <div className="text-slate-400 text-xs">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    {/* Role */}
                    <td className="px-6 py-4">
                      <span className={`badge ${roleColors[user.role] || 'badge-info'} capitalize text-xs`}>
                        {user.role?.replace('_', ' ')}
                      </span>
                    </td>
                    {/* Status */}
                    <td className="px-6 py-4">
                      <span className={`badge ${statusColors[user.status] || 'badge-info'} text-xs`}>
                        {user.status}
                      </span>
                    </td>
                    {/* Joined */}
                    <td className="px-6 py-4 text-slate-400 text-xs">
                      {new Date(user.created_at).toLocaleDateString('en-IN')}
                    </td>
                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {user.status === 'pending' && (
                          <button onClick={() => verifyMutation.mutate(user.id || user._id)}
                            className="btn-primary py-1.5 px-3 text-xs">
                            <UserCheck className="w-3.5 h-3.5" /> Approve
                          </button>
                        )}
                        {user.status === 'active' && (
                          <button onClick={() => suspendMutation.mutate(user.id || user._id)}
                            className="btn-secondary py-1.5 px-3 text-xs text-amber-400 border-amber-500/30 hover:bg-amber-500/10">
                            <UserX className="w-3.5 h-3.5" /> Suspend
                          </button>
                        )}
                        {user.status === 'suspended' && (
                          <button onClick={() => verifyMutation.mutate(user.id || user._id)}
                            className="btn-secondary py-1.5 px-3 text-xs text-emerald-400">
                            Reactivate
                          </button>
                        )}
                        {canEditUser(user) ? (
                          <button onClick={() => handleOpenEditModal(user)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-brand-400 hover:bg-brand-500/10 transition-colors"
                            title="Edit User">
                            <Edit3 className="w-4 h-4" />
                          </button>
                        ) : (
                          <button disabled
                            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-600 cursor-not-allowed opacity-40"
                            title="Hierarchy Restriction: Cannot edit other admins/super admins">
                            <Edit3 className="w-4 h-4 animate-none" />
                          </button>
                        )}
                        {currentUser?.role === 'super_admin' || canEditUser(user) ? (
                          <button onClick={() => deleteMutation.mutate(user.id || user._id)}
                            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition-colors"
                            title="Delete User">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        ) : (
                          <button disabled
                            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-600 cursor-not-allowed opacity-40"
                            title="Hierarchy Restriction: Cannot delete other admins/super admins">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              }
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {data?.last_page > 1 && (
          <div className="flex items-center justify-between px-6 py-4 border-t border-white/8">
            <span className="text-slate-400 text-sm">
              Showing {data.from}–{data.to} of {data.total} users
            </span>
            <div className="flex items-center gap-2">
              <button onClick={() => setFilters(f => ({ ...f, page: Math.max(1, f.page - 1) }))}
                disabled={filters.page <= 1}
                className="btn-secondary py-2 px-4 text-sm disabled:opacity-40">Previous</button>
              <span className="text-white text-sm px-3">{filters.page} / {data.last_page}</span>
              <button onClick={() => setFilters(f => ({ ...f, page: Math.min(data.last_page, f.page + 1) }))}
                disabled={filters.page >= data.last_page}
                className="btn-secondary py-2 px-4 text-sm disabled:opacity-40">Next</button>
            </div>
          </div>
        )}
      </div>

      {/* ── Add/Edit User Modal ── */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div 
            className="w-full max-w-lg bg-slate-900 border border-white/10 rounded-2xl p-6 relative shadow-glow animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-white hover:bg-white/5 p-2 rounded-xl transition-all"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Modal Title */}
            <div className="mb-6">
              <h3 className="font-display text-2xl font-bold text-white flex items-center gap-2.5">
                {editingUser ? `Edit User: ${editingUser.name}` : 'Add a New User'}
              </h3>
              <p className="text-slate-400 text-sm mt-1">
                {editingUser 
                  ? 'Update this user account details, credentials, or administrative roles.' 
                  : 'Create a verified or pending user record directly from the administrator dashboard.'}
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Molshree Sharma"
                  value={formData.name}
                  onChange={e => setFormData(f => ({ ...f, name: e.target.value }))}
                  className="input-field text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. molshree@alumii.com"
                  value={formData.email}
                  onChange={e => setFormData(f => ({ ...f, email: e.target.value }))}
                  className="input-field text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">
                  {editingUser ? 'New Password (optional)' : 'Initial Password *'}
                </label>
                <input
                  type="password"
                  required={!editingUser}
                  placeholder={editingUser ? "Leave blank to keep current password" : "Minimum 6 characters"}
                  value={formData.password}
                  onChange={e => setFormData(f => ({ ...f, password: e.target.value }))}
                  className="input-field text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Role *</label>
                  <select
                    value={formData.role}
                    onChange={e => setFormData(f => ({ ...f, role: e.target.value }))}
                    className="input-field text-sm py-3 bg-slate-900 border border-white/10 text-slate-300 rounded-xl"
                  >
                    <option value="student">Student</option>
                    <option value="alumni">Alumni</option>
                    <option value="recruiter">Recruiter</option>
                    <option value="university_admin">University Admin</option>
                    {currentUser?.role === 'super_admin' && (
                      <option value="super_admin">Super Admin</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Status *</label>
                  <select
                    value={formData.status}
                    onChange={e => setFormData(f => ({ ...f, status: e.target.value }))}
                    className="input-field text-sm py-3 bg-slate-900 border border-white/10 text-slate-300 rounded-xl"
                  >
                    <option value="active">Active (Pre-verified)</option>
                    <option value="pending">Pending Approval</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-white/10 mt-6">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-secondary py-2.5 px-5 text-sm"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={addMutation.isPending || editMutation.isPending}
                  className="btn-primary py-2.5 px-6 text-sm justify-center min-w-32"
                >
                  {editingUser 
                    ? (editMutation.isPending ? 'Saving...' : 'Save Changes') 
                    : (addMutation.isPending ? 'Adding...' : 'Add User')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
