import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2 } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';

const schema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export default function LoginPage() {
  const [showPass, setShowPass] = useState(false);
  const { login, isLoading } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const verified = searchParams.get('verified');
    const error = searchParams.get('error');

    if (verified === 'true') {
      toast.success('Email verified successfully! You can now log in.');
    } else if (error) {
      toast.error(decodeURIComponent(error));
    }
  }, [searchParams]);

  const { register, handleSubmit, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data) => {
    try {
      const result = await login(data.email, data.password);
      const user = result?.user;

      if (!result?.success || !user) {
        toast.error('Login failed: invalid response');
        return;
      }

      if (user.name) {
        toast.success(`Welcome back, ${user.name}!`);
      }
      const role = user.role;
      navigate(role === 'super_admin' || role === 'university_admin' ? '/admin' : '/dashboard');
    } catch (err) {
      if (err.response?.data?.errors?.email_unverified) {
        toast.error('Please verify your email to continue.');
        navigate(`/verify-email?email=${encodeURIComponent(data.email)}`);
        return;
      }
      const msg = err.response?.data?.errors?.email?.[0] || err.response?.data?.message || 'Login failed';
      toast.error(msg);
    }
  };

  return (
    <div className="animate-slide-up">
      <div className="mb-10">
        <h1 className="font-display text-3xl font-bold text-slate-800 dark:text-white mb-2">Welcome back</h1>
        <p className="text-slate-500 dark:text-slate-400">Sign in to your LPU Alumni account</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Email Address</label>
          <input
            {...register('email')}
            type="email"
            placeholder="Enter your email"
            className="input-field"
          />
          {errors.email && <p className="text-red-400 text-sm mt-1.5">{errors.email.message}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
            <Link to="/forgot-password" className="text-xs text-brand-500 dark:text-brand-400 hover:text-brand-600 dark:hover:text-brand-300 transition-colors">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              {...register('password')}
              type={showPass ? 'text' : 'password'}
              placeholder="••••••••"
              className="input-field pr-12"
            />
            <button type="button" onClick={() => setShowPass(!showPass)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors">
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="text-red-400 text-sm mt-1.5">{errors.password.message}</p>}
        </div>

        <button type="submit" disabled={isLoading} className="btn-primary w-full justify-center py-3.5 mt-6">
          {isLoading ? <><Loader2 className="w-5 h-5 animate-spin" /> Signing in...</> : 'Sign In'}
        </button>
      </form>

      {/* Demo credentials */}
      <div className="mt-8 p-5 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <p className="text-slate-700 dark:text-slate-300 font-semibold mb-3 flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
          Quick-Click Demo Accounts
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { label: 'Super Admin', email: 'admin@example.com', color: 'bg-rose-500/10 text-rose-600 border-rose-500/20 dark:bg-rose-500/5 dark:text-rose-400' },
            { label: 'Alumni', email: 'alumni@example.com', color: 'bg-blue-500/10 text-blue-600 border-blue-500/20 dark:bg-blue-500/5 dark:text-blue-400' },
            { label: 'Student', email: 'student@example.com', color: 'bg-amber-500/10 text-amber-600 border-amber-500/20 dark:bg-amber-500/5 dark:text-amber-400' },
            { label: 'Recruiter', email: 'recruiter@example.com', color: 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20 dark:bg-emerald-500/5 dark:text-emerald-400' }
          ].map((acc) => (
            <button
              key={acc.label}
              type="button"
              onClick={() => {
                setValue('email', acc.email);
                setValue('password', 'password');
                toast.success(`Autofilled ${acc.label} credentials!`);
              }}
              className={`p-2.5 text-xs text-left rounded-xl border ${acc.color} hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 font-medium flex flex-col justify-between cursor-pointer`}
            >
              <span>{acc.label}</span>
              <span className="text-[10px] opacity-75 mt-0.5 font-normal truncate">{acc.email}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="text-center text-slate-500 dark:text-slate-400 mt-8">
        Don't have an account?{' '}
        <Link to="/register" className="text-brand-600 dark:text-brand-400 hover:text-brand-700 dark:hover:text-brand-300 font-medium transition-colors">
          Sign up
        </Link>
      </p>
    </div>
  );
}
