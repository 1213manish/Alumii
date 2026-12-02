import { Outlet, Link } from 'react-router-dom';
import AnimatedCounter from '../components/AnimatedCounter';

export default function AuthLayout() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex transition-colors duration-300">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-hero-gradient relative overflow-hidden flex-col justify-between p-12">
        <div className="absolute inset-0 opacity-20"
          style={{ backgroundImage: 'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.15) 0%, transparent 60%)' }}
        />
        {/* Floating orbs */}
        {[...Array(4)].map((_, i) => (
          <div key={i} className="absolute rounded-full bg-white/8 animate-float"
            style={{
              width: `${96 + i * 42}px`, height: `${96 + i * 42}px`,
              left: `${8 + i * 18}%`, top: `${8 + i * 16}%`,
              animationDelay: `${i * 1.2}s`, animationDuration: `${6 + i}s`,
            }}
          />
        ))}
        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-3 mb-16 group inline-flex">
            <img 
              src="/lpu-logo.jpg" 
              alt="LPU Logo" 
              className="w-12 h-12 object-contain rounded-full border border-white/10 shadow-glow transition-transform group-hover:scale-105"
            />
            <div>
              <div className="font-display font-bold text-white text-xl group-hover:text-brand-400 transition-colors">LPU Alumni Portal</div>
              <div className="text-white/60 text-sm">Lovely Professional University</div>
            </div>
          </Link>
          <h2 className="font-display text-4xl font-bold text-white mb-6 leading-tight">
            Where Skills<br />Meet Opportunity
          </h2>
          <p className="text-white/75 text-lg leading-relaxed max-w-lg">
            Find skill matched jobs, apply with confidence, and connect with the LPU alumni community.
          </p>
        </div>
        <div className="relative z-10 grid grid-cols-2 gap-4">
          {[
            { value: 50, suffix: 'K+', label: 'Alumni', decimals: 0 },
            { value: 3.5, suffix: 'K+', label: 'Companies', decimals: 1 },
            { value: 85, suffix: '+', label: 'Countries', decimals: 0 },
            { value: 12, suffix: 'K+', label: 'Sessions', decimals: 0 },
          ].map(({ value, suffix, label, decimals }) => (
            <div key={label} className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
              <AnimatedCounter value={value} suffix={suffix} decimals={decimals} className="text-2xl font-display font-bold text-white" />
              <div className="text-white/60 text-sm">{label}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Right panel */}
      <div className="flex-1 flex flex-col justify-between p-6 lg:p-12 min-h-screen">
        <div className="flex justify-end">
          <Link to="/" className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white transition-colors flex items-center gap-1.5 text-sm font-medium bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-4 py-2 hover:bg-slate-200 dark:hover:bg-white/10">
            &larr; Back to Website
          </Link>
        </div>
        <div className="w-full max-w-md mx-auto my-auto py-12">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-10 lg:hidden">
            <img 
              src="/lpu-logo.jpg" 
              alt="LPU Logo" 
              className="w-10 h-10 object-contain rounded-full border border-white/10 shadow-glow"
            />
            <div className="font-display font-bold text-slate-800 dark:text-white">LPU Alumni Portal</div>
          </div>
          <Outlet />
        </div>
        <div className="h-6" /> {/* Bottom spacing */}
      </div>
    </div>
  );
}
