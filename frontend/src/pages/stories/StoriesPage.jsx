import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { BookOpen, Award, Newspaper, Search, Star, Eye, Clock, Heart, X } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import api from '../../lib/api';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

const categoryConfig = {
  achievement: { label: 'Achievement', icon: Award,     badge: 'badge-warning' },
  news:        { label: 'News',        icon: Newspaper, badge: 'badge-brand' },
  blog:        { label: 'Blog',        icon: BookOpen,  badge: 'badge-success' },
};

export default function StoriesPage() {
  const [category, setCategory] = useState('');
  const [search,   setSearch]   = useState('');
  const [activeStory, setActiveStory] = useState(null);
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['stories', category, search],
    queryFn:  () => api.get('/stories', { params: { category, search } }).then(r => r.data.data),
    keepPreviousData: true,
  });

  const { data: featuredData } = useQuery({
    queryKey: ['stories-featured'],
    queryFn:  () => api.get('/stories', { params: { featured: 1, per_page: 1 } }).then(r => r.data.data),
  });

  const likeMutation = useMutation({
    mutationFn: (id) => api.post(`/stories/${id}/like`),
    onSuccess: (res) => {
      if (activeStory && (activeStory.id || activeStory._id) === (res.data.data.id || res.data.data._id)) {
        setActiveStory(res.data.data);
      }
      queryClient.invalidateQueries(['stories']);
      queryClient.invalidateQueries(['stories-featured']);
    },
    onError: () => toast.error('Failed to toggle reaction'),
  });

  const stories  = data?.data ?? [];
  const featured = featuredData?.data?.[0];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="section-title !mb-1 !text-2xl">Stories & News</h2>
          <p className="text-slate-400 text-sm">Alumni achievements, campus news, and insights</p>
        </div>
        <Link to="/stories/new" className="btn-primary py-2.5 px-5 text-sm self-start">
          Share Your Story
        </Link>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-3">
        <div className="flex gap-1 bg-white/5 border border-white/10 rounded-xl p-1">
          {[['', 'All'], ['achievement', 'Achievements'], ['news', 'News'], ['blog', 'Blog']].map(([v, l]) => (
            <button key={v} onClick={() => setCategory(v)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                category === v ? 'bg-brand-600 text-white shadow-glow' : 'text-slate-400 hover:text-white'
              }`}>
              {l}
            </button>
          ))}
        </div>
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search stories..." className="input-field pl-10 text-sm" />
        </div>
      </div>

      {/* Featured Story */}
      {featured && (
        <div onClick={() => setActiveStory(featured)}
          className="cursor-pointer block relative rounded-2xl overflow-hidden border border-white/10 group h-72">
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/80 to-transparent z-10" />
          {featured.cover_image ? (
            <img src={featured.cover_image} alt={featured.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-brand-900 to-purple-900 flex items-center justify-center">
              <Award className="w-32 h-32 text-brand-600/20" />
            </div>
          )}
          <div className="absolute inset-0 z-20 flex flex-col justify-end p-8">
            <div className="flex items-center gap-2 mb-3">
              <span className="badge badge-warning"><Star className="w-3 h-3" />Featured</span>
              <span className={`badge ${categoryConfig[featured.category]?.badge}`}>
                {categoryConfig[featured.category]?.label}
              </span>
            </div>
            <h3 className="font-display text-3xl font-bold text-white mb-2 max-w-2xl">{featured.title}</h3>
            <p className="text-slate-300 text-sm max-w-xl line-clamp-2">{featured.excerpt}</p>
            <div className="flex items-center gap-4 mt-3 text-slate-400 text-xs">
              <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{featured.views} views</span>
              <span className="flex items-center gap-1"><Clock className="w-3 h-3" />
                {formatDistanceToNow(new Date(featured.created_at), { addSuffix: true })}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Stories Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="glass-card overflow-hidden">
              <div className="skeleton h-44 w-full" />
              <div className="p-5 space-y-3">
                <div className="skeleton h-4 w-full" /><div className="skeleton h-3 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : stories.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <BookOpen className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-white font-semibold text-xl mb-2">No stories found</h3>
          <p className="text-slate-400">Be the first to share your story!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {stories.map((story) => {
            const cfg = categoryConfig[story.category];
            return (
              <div key={story.id || story._id} onClick={() => setActiveStory(story)}
                className="cursor-pointer glass-card overflow-hidden group hover:border-brand-600/40 transition-all duration-300 hover:-translate-y-1 block">
                <div className="h-44 overflow-hidden relative">
                  {story.cover_image ? (
                    <img src={story.cover_image} alt={story.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-brand-900/40 to-purple-900/40 flex items-center justify-center">
                      {cfg && <cfg.icon className="w-16 h-16 text-brand-600/30" />}
                    </div>
                  )}
                  {cfg && <span className={`badge ${cfg.badge} absolute top-3 left-3`}>{cfg.label}</span>}
                </div>
                <div className="p-5">
                  <h3 className="text-white font-semibold mb-2 line-clamp-2 group-hover:text-brand-300 transition-colors">
                    {story.title}
                  </h3>
                  <p className="text-slate-400 text-sm line-clamp-2 mb-4">{story.excerpt}</p>
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{story.views}</span>
                    <span>{formatDistanceToNow(new Date(story.created_at), { addSuffix: true })}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Story Detail Dialog Overlay */}
      {activeStory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in overflow-y-auto">
          <div className="glass-card w-full max-w-2xl overflow-hidden animate-scale-in my-8 max-h-[90vh] flex flex-col">
            {/* Header section with cover image */}
            <div className="relative h-60 md:h-72 flex-shrink-0">
              {activeStory.cover_image ? (
                <img src={activeStory.cover_image} alt={activeStory.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-brand-900 to-purple-900 flex items-center justify-center">
                  <BookOpen className="w-20 h-20 text-brand-600/20" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent" />
              
              {/* Close Button */}
              <button onClick={() => setActiveStory(null)} 
                className="absolute top-4 right-4 w-9 h-9 bg-black/60 hover:bg-black/80 rounded-full flex items-center justify-center text-white border border-white/10 transition-colors z-30">
                <X className="w-4 h-4" />
              </button>

              <div className="absolute bottom-4 left-6 right-6 z-20">
                <div className="flex items-center gap-2 mb-2">
                  <span className={`badge ${categoryConfig[activeStory.category]?.badge}`}>
                    {categoryConfig[activeStory.category]?.label}
                  </span>
                  {activeStory.is_featured && <span className="badge badge-warning"><Star className="w-3 h-3" />Featured</span>}
                </div>
                <h2 className="font-display text-xl md:text-2xl font-bold text-white leading-tight">{activeStory.title}</h2>
              </div>
            </div>

            {/* Scrollable details/body section */}
            <div className="flex-1 overflow-y-auto custom-scroll p-6 md:p-8 space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-400 border-b border-white/8 pb-4 mb-4">
                <span className="font-medium text-brand-300">By {activeStory.author?.name || 'Anonymous User'}</span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {formatDistanceToNow(new Date(activeStory.created_at), { addSuffix: true })}
                </span>
              </div>
              
              <div 
                className="text-slate-300 leading-relaxed text-sm md:text-base space-y-4 story-content"
                dangerouslySetInnerHTML={{ __html: activeStory.content }}
              />
            </div>

            {/* Footer with Like & engagement option */}
            <div className="border-t border-white/8 p-4 bg-slate-950/60 flex items-center justify-between flex-shrink-0">
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => likeMutation.mutate(activeStory.id || activeStory._id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-semibold transition-all ${
                    activeStory.liked_by?.includes(user?.id || user?._id) 
                      ? 'bg-red-500/10 border-red-500/30 text-red-400' 
                      : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  <Heart className={`w-4 h-4 transition-transform duration-200 active:scale-125 ${
                    activeStory.liked_by?.includes(user?.id || user?._id) ? 'fill-red-400 text-red-400' : ''
                  }`} />
                  {activeStory.liked_by?.includes(user?.id || user?._id) ? 'Liked' : 'Like Story'}
                </button>
                <span className="text-slate-400 text-xs font-medium">
                  {activeStory.liked_by?.length ?? 0} {activeStory.liked_by?.length === 1 ? 'like' : 'likes'}
                </span>
              </div>
              
              <button onClick={() => setActiveStory(null)} className="btn-secondary py-2 px-5 text-sm">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
