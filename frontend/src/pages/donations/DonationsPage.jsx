import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Heart, Target, TrendingUp, CheckCircle, Loader2, Calendar, IndianRupee } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function DonationsPage() {
  const [donateModal, setDonateModal] = useState(null);
  const [amount, setAmount]           = useState('');
  const [message, setMessage]         = useState('');
  const [anonymous, setAnonymous]     = useState(false);
  const queryClient = useQueryClient();

  const { data: campaigns, isLoading } = useQuery({
    queryKey: ['campaigns'],
    queryFn:  () => api.get('/donations/campaigns').then(r => r.data.data),
  });

  const { data: myDonations } = useQuery({
    queryKey: ['my-donations'],
    queryFn:  () => api.get('/donations/my').then(r => r.data.data),
  });

  const donateMutation = useMutation({
    mutationFn: (data) => api.post('/donations', data),
    onSuccess: () => {
      toast.success('Thank you for your donation! 🙏');
      setDonateModal(null); setAmount(''); setMessage('');
      queryClient.invalidateQueries(['campaigns']);
      queryClient.invalidateQueries(['my-donations']);
    },
    onError: () => toast.error('Donation failed. Please try again.'),
  });

  const handleDonate = () => {
    if (!amount || isNaN(Number(amount)) || Number(amount) < 1) {
      toast.error('Please enter a valid amount'); return;
    }
    donateMutation.mutate({
      campaign_id: donateModal._id,
      amount: Number(amount),
      payment_id: `demo_${Date.now()}`, // In production: Razorpay payment_id
      anonymous, message,
    });
  };

  const campaignList  = Array.isArray(campaigns) ? campaigns : [];
  const myDonationList = Array.isArray(myDonations) ? myDonations : [];

  const quickAmounts = [500, 1000, 2500, 5000, 10000];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-rose-900 via-pink-900 to-purple-900 p-8">
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(circle at 80% 50%, rgba(255,255,255,0.2) 0%, transparent 60%)' }} />
        <div className="relative z-10 flex items-center gap-5">
          <div className="w-16 h-16 bg-white/10 rounded-2xl flex items-center justify-center">
            <Heart className="w-8 h-8 text-rose-300" />
          </div>
          <div>
            <h2 className="font-display text-3xl font-bold text-white mb-1">Give Back to LPU</h2>
            <p className="text-rose-200">Support scholarships, infrastructure, and student welfare programs</p>
          </div>
        </div>
      </div>

      {/* Campaigns */}
      <div>
        <h3 className="text-white font-semibold text-xl mb-5">Active Campaigns</h3>
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="glass-card p-6 space-y-4">
                <div className="skeleton h-5 w-3/4" /><div className="skeleton h-4 w-full" />
                <div className="skeleton h-3 w-full rounded-full" />
                <div className="skeleton h-10 w-full rounded-xl" />
              </div>
            ))}
          </div>
        ) : campaignList.length === 0 ? (
          <div className="glass-card p-12 text-center">
            <Heart className="w-16 h-16 text-slate-600 mx-auto mb-4" />
            <h3 className="text-white font-semibold text-xl mb-2">No active campaigns</h3>
            <p className="text-slate-400">Check back soon for fundraising opportunities</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {campaignList.map((campaign) => {
              const pct = Math.min(100, Math.round((campaign.raised_amount / campaign.goal_amount) * 100));
              return (
                <div key={campaign._id} className="glass-card p-6 flex flex-col gap-4 hover:border-rose-600/40 transition-all duration-300 hover:-translate-y-1">
                  {campaign.banner_url && (
                    <img src={campaign.banner_url} alt={campaign.title}
                      className="rounded-xl h-36 w-full object-cover" />
                  )}
                  <div>
                    <h4 className="text-white font-semibold text-lg mb-1">{campaign.title}</h4>
                    <p className="text-slate-400 text-sm line-clamp-2">{campaign.description}</p>
                  </div>

                  {/* Progress */}
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-white font-medium">
                        ₹{campaign.raised_amount?.toLocaleString('en-IN')} raised
                      </span>
                      <span className="text-slate-400">
                        of ₹{campaign.goal_amount?.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-rose-500 to-pink-500 rounded-full transition-all duration-1000"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-rose-400 text-sm font-medium">{pct}% funded</span>
                      {campaign.end_date && (
                        <span className="text-slate-500 text-xs flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Ends {new Date(campaign.end_date).toLocaleDateString('en-IN')}
                        </span>
                      )}
                    </div>
                  </div>

                  <button onClick={() => setDonateModal(campaign)}
                    className="mt-auto w-full py-3 px-6 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500
                               text-white font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2
                               hover:-translate-y-0.5 shadow-lg hover:shadow-rose-500/30">
                    <Heart className="w-4 h-4" /> Donate Now
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* My Donation History */}
      {myDonationList.length > 0 && (
        <div>
          <h3 className="text-white font-semibold text-xl mb-5">Your Donation History</h3>
          <div className="glass-card overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-white/10">
                  {['Campaign', 'Amount', 'Date', 'Status', 'Receipt'].map(h => (
                    <th key={h} className="text-left text-slate-400 font-medium px-6 py-4">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {myDonationList.map((d) => (
                  <tr key={d._id} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                    <td className="px-6 py-4 text-white">{d.campaign?.title ?? '—'}</td>
                    <td className="px-6 py-4 text-emerald-400 font-medium">
                      ₹{Number(d.amount).toLocaleString('en-IN')}
                    </td>
                    <td className="px-6 py-4 text-slate-400">
                      {new Date(d.created_at).toLocaleDateString('en-IN')}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`badge ${d.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>
                        {d.status}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button onClick={() => window.open(`/api/v1/donations/${d._id}/receipt`)}
                        className="text-brand-400 hover:text-brand-300 text-xs transition-colors">
                        Download
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Donate Modal */}
      {donateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="glass-card w-full max-w-md p-8 animate-scale-in">
            <h2 className="font-display text-2xl font-bold text-white mb-1">Make a Donation</h2>
            <p className="text-slate-400 text-sm mb-6">{donateModal.title}</p>

            <div className="space-y-5">
              {/* Quick amounts */}
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-3">Select Amount (₹)</label>
                <div className="grid grid-cols-5 gap-2 mb-3">
                  {quickAmounts.map(a => (
                    <button key={a} onClick={() => setAmount(String(a))}
                      className={`py-2 rounded-xl text-sm font-medium border transition-all ${
                        amount === String(a)
                          ? 'bg-rose-600 border-rose-500 text-white'
                          : 'bg-white/5 border-white/10 text-slate-400 hover:border-rose-500/50 hover:text-white'
                      }`}>
                      {a >= 1000 ? `${a/1000}k` : a}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input value={amount} onChange={e => setAmount(e.target.value)}
                    placeholder="Or enter custom amount"
                    type="number" min="1" className="input-field pl-10" />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-300 mb-2">Message (Optional)</label>
                <textarea value={message} onChange={e => setMessage(e.target.value)}
                  rows={3} placeholder="Leave a note with your donation..." className="input-field resize-none" />
              </div>

              <label className="flex items-center gap-3 cursor-pointer">
                <input type="checkbox" checked={anonymous} onChange={e => setAnonymous(e.target.checked)}
                  className="w-4 h-4 rounded accent-rose-500" />
                <span className="text-slate-300 text-sm">Donate anonymously</span>
              </label>
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={handleDonate} disabled={donateMutation.isPending}
                className="flex-1 py-3 px-6 bg-gradient-to-r from-rose-600 to-pink-600 hover:from-rose-500 hover:to-pink-500
                           text-white font-semibold rounded-xl transition-all flex items-center justify-center gap-2">
                {donateMutation.isPending
                  ? <><Loader2 className="w-4 h-4 animate-spin" />Processing...</>
                  : <><CheckCircle className="w-4 h-4" />Confirm Donation</>}
              </button>
              <button onClick={() => setDonateModal(null)} className="btn-secondary px-5">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
