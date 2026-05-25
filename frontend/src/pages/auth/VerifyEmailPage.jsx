import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { MailCheck, ArrowLeft, Loader2, CheckCircle } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import OtpInput from '../../components/ui/OtpInput';

export default function VerifyEmailPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const defaultEmail = searchParams.get('email') || '';
  
  const [email, setEmail] = useState(defaultEmail);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/verify-email', { email, otp: otp.replace(/\s/g, '') });
      setSuccess(true);
      toast.success('Email verified successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email) {
      toast.error('Please enter your email address first.');
      return;
    }
    setResendLoading(true);
    try {
      await api.post('/auth/resend-verification', { email });
      toast.success('A new OTP has been sent to your email.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setResendLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center animate-scale-in">
        <div className="w-20 h-20 bg-brand-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-brand-400" />
        </div>
        <h2 className="font-display text-2xl font-bold text-white mb-3">Email Verified!</h2>
        <p className="text-slate-400 mb-6">Your account is now active. You can log in.</p>
        <button onClick={() => navigate('/login')} className="btn-primary justify-center w-full">Go to Login</button>
      </div>
    );
  }

  return (
    <div className="animate-slide-up">
      <Link to="/login" className="flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Login
      </Link>
      <div className="mb-10">
        <div className="w-16 h-16 bg-brand-500/20 rounded-2xl flex items-center justify-center mb-6">
          <MailCheck className="w-8 h-8 text-brand-400" />
        </div>
        <h1 className="font-display text-3xl font-bold text-white mb-2">Verify Your Email</h1>
        <p className="text-slate-400">We sent a 6-digit OTP to your email address.</p>
      </div>
      <form onSubmit={handleVerify} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Email Address</label>
          <input value={email} onChange={e => setEmail(e.target.value)}
            type="email" placeholder="you@email.com" required className="input-field" />
        </div>
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">6-Digit OTP</label>
          <OtpInput value={otp} onChange={setOtp} />
        </div>
        <button type="submit" disabled={loading || resendLoading || otp.replace(/\s/g, '').length !== 6} className="btn-primary w-full justify-center py-3.5">
          {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Verifying...</> : 'Verify Email'}
        </button>
      </form>
      
      <div className="mt-6 text-center">
        <button 
          type="button" 
          onClick={handleResend}
          disabled={resendLoading || loading}
          className="text-sm text-brand-400 hover:text-brand-300 font-medium transition-colors disabled:opacity-50"
        >
          {resendLoading ? 'Sending...' : 'Didn\'t receive an OTP? Resend'}
        </button>
      </div>
    </div>
  );
}
