import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Eye, Clock, Tag, Award } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import api from '../../lib/api';

export default function StoryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['story', id],
    queryFn:  () => api.get(`/stories/${id}`).then(r => r.data.data),
  });

  if (isLoading) return (
    <div className="max-w-3xl mx-auto space-y-6 animate-pulse">
      <div className="skeleton h-8 w-40" />
      <div className="skeleton h-72 w-full rounded-2xl" />
      <div className="glass-card p-8 space-y-4">
        <div className="skeleton h-8 w-3/4" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-5/6" />
        <div className="skeleton h-4 w-full" />
        <div className="skeleton h-4 w-2/3" />
      </div>
    </div>
  );

  if (!data) return null;
  const story = data;

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 hover:text-white text-sm transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Stories
      </button>

      {/* Cover Image */}
      {story.cover_image && (
        <div className="rounded-2xl overflow-hidden h-72">
          <img src={story.cover_image} alt={story.title} className="w-full h-full object-cover" />
        </div>
      )}

      {/* Article */}
      <div className="glass-card p-8 md:p-12">
        <div className="flex items-center gap-2 mb-6">
          <span className="badge badge-warning capitalize">{story.category}</span>
          {story.is_featured && <span className="badge badge-brand"><Award className="w-3 h-3" />Featured</span>}
        </div>

        <h1 className="font-display text-3xl md:text-4xl font-bold text-white mb-4 leading-tight">
          {story.title}
        </h1>

        {story.author && (
          <div className="flex items-center gap-4 mb-8 pb-8 border-b border-white/10">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center font-bold text-white">
              {story.author?.name?.[0]}
            </div>
            <div>
              <div className="text-white font-medium">{story.author?.name}</div>
              <div className="flex items-center gap-3 text-slate-400 text-sm mt-0.5">
                <span className="flex items-center gap-1"><Clock className="w-3 h-3" />
                  {format(new Date(story.created_at), 'dd MMM yyyy')}
                </span>
                <span className="flex items-center gap-1"><Eye className="w-3 h-3" />{story.views} views</span>
              </div>
            </div>
          </div>
        )}

        <div className="prose prose-invert prose-lg max-w-none text-slate-300 leading-relaxed whitespace-pre-line">
          {story.content}
        </div>

        {story.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-10 pt-8 border-t border-white/10">
            <Tag className="w-4 h-4 text-slate-400" />
            {story.tags.map(tag => (
              <span key={tag} className="badge bg-white/8 text-slate-300 border border-white/10">{tag}</span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
