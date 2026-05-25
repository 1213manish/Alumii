import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Send, Search, ArrowLeft, MessageSquare, Loader2, Check, CheckCheck
} from 'lucide-react';
import { formatDistanceToNow, format } from 'date-fns';
import api from '../../lib/api';
import useAuthStore from '../../store/authStore';

export default function MessagesPage() {
  const { id: conversationId } = useParams();
  const { user } = useAuthStore();
  const [content, setContent] = useState('');
  const [search, setSearch]   = useState('');
  const [activeConv, setActiveConv] = useState(conversationId || null);
  const messagesEndRef = useRef(null);
  const queryClient   = useQueryClient();

  // Conversations list
  const { data: conversations } = useQuery({
    queryKey: ['conversations'],
    queryFn:  () => api.get('/messages/conversations').then(r => r.data.data),
    refetchInterval: 10000,
  });

  // Messages in active conversation
  const { data: messagesData } = useQuery({
    queryKey: ['messages', activeConv],
    queryFn:  () => api.get(`/messages/conversations/${activeConv}`).then(r => r.data.data),
    enabled: !!activeConv,
    refetchInterval: 5000,
  });

  const sendMutation = useMutation({
    mutationFn: (data) => api.post('/messages', data),
    onSuccess: () => {
      setContent('');
      queryClient.invalidateQueries(['messages', activeConv]);
      queryClient.invalidateQueries(['conversations']);
    },
  });

  const handleSend = (e) => {
    e.preventDefault();
    if (!content.trim() || !activeConv) return;
    sendMutation.mutate({ receiver_id: activeConv, content, type: 'text' });
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messagesData]);

  const convList = Array.isArray(conversations) ? conversations : [];
  const messages = Array.isArray(messagesData) ? messagesData : [];

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-5 animate-fade-in">
      {/* Conversations sidebar */}
      <div className={`w-80 flex-shrink-0 glass-card flex flex-col ${activeConv ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b border-white/8">
          <h2 className="text-white font-semibold mb-3">Messages</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search conversations..." className="input-field pl-10 text-sm py-2" />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto custom-scroll">
          {convList.length === 0 ? (
            <div className="p-8 text-center">
              <MessageSquare className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">No conversations yet</p>
              <p className="text-slate-500 text-xs mt-1">Connect with alumni to start messaging</p>
            </div>
          ) : (
            convList.map((conv) => {
              const lastMsg = conv.last_message;
              const isActive = activeConv === conv._id;
              return (
                <button key={conv._id} onClick={() => setActiveConv(conv._id)}
                  className={`w-full flex items-start gap-3 p-4 border-b border-white/5 hover:bg-white/5 transition-colors text-left ${isActive ? 'bg-brand-600/10 border-l-2 border-l-brand-500' : ''}`}>
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center font-bold text-sm text-white flex-shrink-0">
                    {lastMsg?.sender_id === user?.id ? '?' : '?'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-white text-sm font-medium truncate">Conversation</span>
                      {lastMsg?.created_at && (
                        <span className="text-slate-500 text-xs flex-shrink-0">
                          {formatDistanceToNow(new Date(lastMsg.created_at), { addSuffix: false })}
                        </span>
                      )}
                    </div>
                    <p className="text-slate-400 text-xs truncate mt-0.5">{lastMsg?.content ?? 'No messages yet'}</p>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Chat area */}
      {activeConv ? (
        <div className="flex-1 glass-card flex flex-col">
          {/* Chat header */}
          <div className="flex items-center gap-3 p-4 border-b border-white/8">
            <button onClick={() => setActiveConv(null)} className="md:hidden text-slate-400 hover:text-white transition-colors mr-1">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center font-bold text-sm text-white">
              U
            </div>
            <div>
              <div className="text-white font-medium text-sm">Conversation</div>
              <div className="text-emerald-400 text-xs flex items-center gap-1">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" />Online
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto custom-scroll p-4 space-y-3">
            {messages.map((msg) => {
              const isMine = msg.sender_id === user?.id;
              return (
                <div key={msg._id} className={`flex ${isMine ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs md:max-w-md lg:max-w-lg rounded-2xl px-4 py-3 ${
                    isMine
                      ? 'bg-brand-600 text-white rounded-br-sm'
                      : 'bg-white/10 text-slate-100 rounded-bl-sm'
                  }`}>
                    <p className="text-sm leading-relaxed">{msg.content}</p>
                    <div className={`flex items-center gap-1 mt-1 ${isMine ? 'justify-end' : 'justify-start'}`}>
                      <span className="text-xs opacity-60">
                        {format(new Date(msg.created_at), 'hh:mm a')}
                      </span>
                      {isMine && (
                        msg.is_read
                          ? <CheckCheck className="w-3 h-3 text-brand-300" />
                          : <Check className="w-3 h-3 opacity-60" />
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input */}
          <form onSubmit={handleSend} className="p-4 border-t border-white/8 flex items-center gap-3">
            <input value={content} onChange={e => setContent(e.target.value)}
              placeholder="Type a message..."
              className="input-field flex-1 py-3" />
            <button type="submit" disabled={!content.trim() || sendMutation.isPending}
              className="btn-primary py-3 px-5 flex-shrink-0">
              {sendMutation.isPending
                ? <Loader2 className="w-4 h-4 animate-spin" />
                : <Send className="w-4 h-4" />}
            </button>
          </form>
        </div>
      ) : (
        <div className="flex-1 glass-card hidden md:flex items-center justify-center flex-col gap-4 text-center">
          <div className="w-24 h-24 rounded-full bg-white/5 flex items-center justify-center">
            <MessageSquare className="w-12 h-12 text-slate-600" />
          </div>
          <h3 className="text-white font-semibold text-xl">Select a Conversation</h3>
          <p className="text-slate-400">Choose a conversation from the sidebar to start messaging</p>
        </div>
      )}
    </div>
  );
}
