import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, Loader2, CheckCircle } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import SkillsPicker from '../../components/SkillsPicker';
import toast from 'react-hot-toast';

const schema = z.object({
  name:             z.string().min(2, 'Name must be at least 2 characters'),
  email:            z.string().email('Invalid email address'),
  password:         z.string().min(8, 'Password must be at least 8 characters'),
  password_confirmation: z.string(),
  role:             z.enum(['alumni', 'student']),
  phone:            z.string().optional(),
  skills:            z.array(z.string()).default([]),
}).refine(d => d.password === d.password_confirmation, {
  message: "Passwords don't match",
  path: ['password_confirmation'],
});

export default function RegisterPage() {
  const [showPass, setShowPass] = useState(false);
  const navigate = useNavigate();
  const { register: registerUser, isLoading } = useAuthStore();

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { role: 'alumni', skills: [] },
  });

  const onSubmit = async (data) => {
    try {
      await registerUser(data);
      toast.success('Account created. You can now sign in.');
      navigate('/login');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed';
      toast.error(msg);
    }
  };

  return (
    <div className="animate-slide-up">
      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-white mb-2">Create Account</h1>
        <p className="text-slate-400">Join the LPU Alumni community today</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Full Name</label>
          <input {...register('name')} placeholder="Your full name" className="input-field" />
          {errors.name && <p className="text-red-400 text-sm mt-1">{errors.name.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Email Address</label>
          <input {...register('email')} type="email" placeholder="you@email.com" className="input-field" />
          {errors.email && <p className="text-red-400 text-sm mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">I am a</label>
          <select {...register('role')} className="input-field">
            <option value="alumni">Alumni</option>
            <option value="student">Current Student</option>

          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Your skills</label>
          <SkillsPicker value={watch('skills') || []} onChange={skills => setValue('skills', skills, { shouldDirty: true, shouldValidate: true })} />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Phone (Optional)</label>
          <input {...register('phone')} placeholder="+91 98765 43210" className="input-field" />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Password</label>
          <div className="relative">
            <input {...register('password')} type={showPass ? 'text' : 'password'}
              placeholder="Min. 8 characters" className="input-field pr-12" />
            <button type="button" onClick={() => setShowPass(!showPass)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors">
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="text-red-400 text-sm mt-1">{errors.password.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Confirm Password</label>
          <input {...register('password_confirmation')} type="password"
            placeholder="Repeat password" className="input-field" />
          {errors.password_confirmation && <p className="text-red-400 text-sm mt-1">{errors.password_confirmation.message}</p>}
        </div>

        <button type="submit" disabled={isLoading} className="btn-primary w-full justify-center py-3.5 mt-2">
          {isLoading ? <><Loader2 className="w-5 h-5 animate-spin" /> Creating account...</> : 'Create Account'}
        </button>
      </form>

      <p className="text-center text-slate-400 mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-brand-400 hover:text-brand-300 font-medium transition-colors">Sign in</Link>
      </p>
    </div>
  );
}
