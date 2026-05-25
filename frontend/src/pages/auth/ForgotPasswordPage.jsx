import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, ArrowLeft, Loader2, CheckCircle, KeyRound, Lock } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import OtpInput from '../../components/ui/OtpInput';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  
  // Step 2 fields
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/auth/forgot-password', { email });
      setStep(2);
      toast.success('OTP sent to your email!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (password !== passwordConfirmation) {
      return toast.error('Passwords do not match');
    }
    
    setLoading(true);
    try {
      await api.post('/auth/reset-password', { otp: otp.replace(/\s/g, ''), password, password_confirmation: passwordConfirmation });
      setSuccess(true);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="text-center animate-scale-in">
        <div className="w-20 h-20 bg-brand-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-brand-400" />
        </div>
        <h2 className="font-display text-2xl font-bold text-white mb-3">Password Reset Successful!</h2>
        <p className="text-slate-400 mb-6">You can now login with your new password.</p>
        <button onClick={() => navigate('/login')} className="btn-primary justify-center w-full">Login Now</button>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div className="animate-slide-left">
        <button onClick={() => setStep(1)} className="flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-8 transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>
        <div className="mb-10">
          <div className="w-16 h-16 bg-brand-500/20 rounded-2xl flex items-center justify-center mb-6">
            <KeyRound className="w-8 h-8 text-brand-400" />
          </div>
          <h1 className="font-display text-3xl font-bold text-white mb-2">Enter OTP</h1>
          <p className="text-slate-400">We sent a 6-digit code to <strong className="text-white">{email}</strong>.</p>
        </div>
        <form onSubmit={handleResetPassword} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">6-Digit OTP</label>
            <OtpInput value={otp} onChange={setOtp} />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">New Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input value={password} onChange={e => setPassword(e.target.value)}
                type="password" placeholder="••••••••" required minLength={8} className="input-field pl-11" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Confirm New Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input value={passwordConfirmation} onChange={e => setPasswordConfirmation(e.target.value)}
                type="password" placeholder="••••••••" required minLength={8} className="input-field pl-11" />
            </div>
          </div>
          <button type="submit" disabled={loading || otp.replace(/\s/g, '').length !== 6} className="btn-primary w-full justify-center py-3.5">
            {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Resetting...</> : 'Reset Password'}
          </button>
        </form>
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
          <Mail className="w-8 h-8 text-brand-400" />
        </div>
        <h1 className="font-display text-3xl font-bold text-white mb-2">Forgot Password?</h1>
        <p className="text-slate-400">Enter your email and we'll send you an OTP.</p>
      </div>
      <form onSubmit={handleRequestOtp} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Email Address</label>
          <input value={email} onChange={e => setEmail(e.target.value)}
            type="email" placeholder="you@email.com" required className="input-field" />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3.5">
          {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Sending...</> : 'Send OTP'}
        </button>
      </form>
    </div>
  );
}
