import { Link } from 'react-router-dom';
import {
  GraduationCap, Users, Briefcase, Calendar, Heart,
  Star, ArrowRight, Award, Globe, MessageSquare
} from 'lucide-react';
import { motion } from 'framer-motion';
import AnimatedCounter from '../components/AnimatedCounter';
import TiltedCard from '../components/TiltedCard';
import AppleCardsCarouselDemo from '../components/apple-cards-carousel-demo';

const stats = [
  { label: 'Alumni Worldwide', value: 50000, suffix: '+', icon: GraduationCap },
  { label: 'Companies Represented', value: 3500, suffix: '+', icon: Briefcase },
  { label: 'Mentorship Sessions', value: 12000, suffix: '+', icon: Users },
  { label: 'Countries', value: 85, suffix: '+', icon: Globe },
];

const features = [
  { icon: Users, title: 'Alumni Directory', desc: 'Search and connect with 50,000+ LPU alumni worldwide by batch, department, or company.' },
  { icon: Briefcase, title: 'Job & Internship Board', desc: 'Exclusive opportunities posted by LPU alumni and recruiters. Apply with one click.' },
  { icon: Calendar, title: 'Events & Reunions', desc: 'Stay updated on alumni meets, webinars, and university events. RSVP instantly.' },
  { icon: Star, title: 'Mentorship Portal', desc: 'Get guided by industry experts. Alumni mentors help students navigate their career paths.' },
  { icon: MessageSquare, title: 'Networking Hub', desc: 'Real-time messaging, discussion forums, and alumni groups for meaningful connections.' },
  { icon: Heart, title: 'Give Back', desc: 'Support scholarships and university initiatives through transparent donation campaigns.' },
];

const successStories = [
  { name: 'Priya Sharma', batch: 'B.Tech CSE 2018', company: 'Google', role: 'Senior SWE', avatar: '/spotlight-priya.png' },
  { name: 'Rahul Gupta', batch: 'MBA 2019', company: 'McKinsey', role: 'Consultant', avatar: '/spotlight-rahul.png' },
  { name: 'Anjali Singh', batch: 'B.Pharma 2017', company: 'Cipla', role: 'R&D Lead', avatar: '/spotlight-anjali.png' },
];

const floatingParticles = Array.from({ length: 20 }, (_, i) => ({
  size: 2 + ((i * 7) % 7),
  left: (i * 19) % 100,
  top: (i * 13) % 100,
  delay: (i % 6) * 0.8,
  duration: 4 + (i % 5),
}));

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white overflow-x-hidden">

      {/* ── HEADER (Non-sticky, transparent overlay) ── */}
      <header className="absolute top-0 inset-x-0 z-50 px-6 py-6 bg-transparent">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img 
              src="/lpu-logo.jpg" 
              alt="LPU Logo" 
              className="w-10 h-10 object-contain rounded-full border border-white/10 shadow-glow"
            />
            <div>
              <div className="font-display font-bold text-white leading-tight tracking-wide text-sm md:text-base">LPU Alumni</div>
              <div className="text-[10px] md:text-xs text-slate-300">Lovely Professional University</div>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link to="/login" className="text-slate-300 hover:text-white transition-colors text-sm font-medium">
              Sign In
            </Link>
            <Link to="/register" className="bg-white/10 hover:bg-white/20 border border-white/20 hover:border-white/35 rounded-full px-5 py-2 text-sm text-white font-medium backdrop-blur-sm transition-all duration-300">
              Join Now
            </Link>
          </div>
        </div>
      </header>

      {/* ── HERO ── */}
      <section className="relative min-h-screen flex items-center justify-center pt-20 overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0">
          <img
            src="/lpu-campus.jpg"
            alt="LPU Campus Background"
            className="w-full h-full object-cover object-center opacity-85"
          />
          {/* Radial overlay: Clear in the center where the campus is, dark at the edges to make text pop */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(15,23,42,0.15)_0%,rgba(15,23,42,0.85)_75%)]" />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-transparent to-slate-950" />
        </div>
        <div className="absolute inset-0">
          {floatingParticles.map((particle, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-white/5 animate-float"
              style={{
                width: `${particle.size}px`,
                height: `${particle.size}px`,
                left: `${particle.left}%`,
                top: `${particle.top}%`,
                animationDelay: `${particle.delay}s`,
                animationDuration: `${particle.duration}s`,
              }}
            />
          ))}
        </div>

        <div className="relative z-10 max-w-5xl mx-auto text-center px-6">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-5 py-2 text-sm text-slate-200 mb-8 backdrop-blur-sm animate-fade-in">
            <Award className="w-4 h-4 text-gold-400" />
            India's Most Connected Alumni Network
          </div>

          <h1 className="font-display text-5xl md:text-7xl lg:text-[6.5rem] xl:text-[7rem] font-extrabold text-white mb-6 leading-[1.05] tracking-tight animate-slide-up">
            Where LPU Alumni
            <span className="block bg-gradient-to-r from-brand-300 via-amber-400 to-yellow-300 bg-clip-text text-transparent">
              Shape the Future
            </span>
          </h1>

          <p className="text-slate-300 text-lg md:text-xl mb-10 max-w-2xl mx-auto animate-slide-up" style={{ animationDelay: '0.1s' }}>
            Connect, mentor, hire, and give back. Your LPU journey never ends - it just evolves.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '0.2s' }}>
            <Link to="/register" className="btn-primary text-lg px-8 py-4">
              Join the Network <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/login" className="btn-secondary text-lg px-8 py-4">
              Sign In
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20 animate-slide-up" style={{ animationDelay: '0.3s' }}>
            {stats.map(({ label, value, suffix, icon: Icon }, i) => (
              <div key={label} className="glass-card p-6 text-center animate-slide-up" style={{ animationDelay: `${0.35 + i * 0.06}s` }}>
                <Icon className="w-8 h-8 text-brand-400 mx-auto mb-3" />
                <AnimatedCounter value={value} suffix={suffix} className="text-3xl font-display font-bold text-white" />
                <div className="text-slate-400 text-sm mt-1">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="py-12 md:py-16 max-w-7xl mx-auto overflow-hidden">
        <div className="text-center mb-6 flex flex-col items-center justify-center">
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="font-display text-4xl md:text-5xl lg:text-6xl font-extrabold bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent py-2 mb-2 tracking-tight text-center"
          >
            Everything You Need
          </motion.h2>
          <motion.p 
            className="section-subtitle"
            initial={{ opacity: 0, y: 15 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ delay: 0.2, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            A comprehensive platform built for the LPU community
          </motion.p>
        </div>
        <AppleCardsCarouselDemo />
      </section>

      {/* ── SUCCESS STORIES ── */}
      <section className="py-16 md:py-20 px-6 bg-white/2">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-10 flex flex-col items-center justify-center">
            <motion.h2 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="font-display text-4xl md:text-5xl lg:text-6xl font-extrabold bg-gradient-to-r from-brand-300 via-amber-400 to-yellow-300 bg-clip-text text-transparent py-2 mb-2 tracking-tight text-center"
            >
              Alumni Spotlight
            </motion.h2>
            <p className="section-subtitle">Celebrating LPU's brightest stars</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {successStories.map((story) => (
              <div key={story.name} className="relative group w-full h-[380px] rounded-[15px] overflow-hidden">
                <TiltedCard
                  imageSrc={story.avatar}
                  altText={story.name}
                  captionText={story.name}
                  containerHeight="380px"
                  containerWidth="100%"
                  imageHeight="380px"
                  imageWidth="100%"
                  rotateAmplitude={8}
                  scaleOnHover={1.05}
                  showMobileWarning={false}
                  showTooltip={false}
                  displayOverlayContent={true}
                  overlayContent={
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-transparent rounded-[15px] p-6 flex flex-col justify-end text-left transition-all duration-300 border border-white/5 group-hover:border-brand-500/35">
                      {/* Name & Role | Company */}
                      <div>
                        <span className="text-[9px] uppercase tracking-widest font-semibold text-brand-400 mb-2 bg-brand-500/10 border border-brand-500/20 px-2 py-0.5 rounded-full w-max block">
                          Alumni Spotlight
                        </span>
                        <h3 className="text-xl font-display font-bold text-white group-hover:text-brand-300 transition-colors duration-300 leading-snug">
                          {story.name}
                        </h3>
                        <p className="text-slate-300 text-sm font-medium mt-0.5">
                          {story.role} | {story.company}
                        </p>
                      </div>

                      {/* Expandable Company & Batch details on hover */}
                      <div className="max-h-0 opacity-0 group-hover:max-h-[100px] group-hover:opacity-100 group-hover:mt-3 transition-all duration-500 ease-out overflow-hidden">
                        <div className="flex items-center gap-1.5 text-brand-400 text-xs font-semibold bg-brand-500/10 border border-brand-500/20 px-2.5 py-1 rounded-lg w-max mb-2">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                          <span>Verified LPU Alumnus</span>
                        </div>
                        <p className="text-slate-400 text-xs font-normal">
                          {story.batch}
                        </p>
                      </div>
                    </div>
                  }
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-6 relative overflow-hidden">
        {/* Ambient background glow for the section */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-brand-500/10 blur-[120px] rounded-full pointer-events-none" />
        
        <motion.div 
          className="max-w-5xl mx-auto relative rounded-[2.5rem] overflow-hidden border border-white/10 bg-slate-900/40 backdrop-blur-3xl shadow-2xl"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
        >
          {/* Subtle grid pattern inside the card */}
          <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:32px_32px]" />
          
          {/* Animated top glow */}
          <motion.div 
            className="absolute -top-32 left-1/2 -translate-x-1/2 w-full max-w-lg h-64 bg-brand-500/40 rounded-full blur-[80px]"
            animate={{ opacity: [0.5, 0.8, 0.5], scale: [1, 1.1, 1] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          />

          <div className="relative z-10 px-6 py-20 md:p-24 flex flex-col items-center text-center">
            {/* Avatars showing community */}
            <motion.div 
              className="flex -space-x-4 mb-8"
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2, duration: 0.6, type: "spring", bounce: 0.4 }}
            >
              <img src="/spotlight-priya.png" alt="Alumni" className="w-16 h-16 rounded-full border-4 border-slate-900 object-cover shadow-xl" />
              <img src="/spotlight-rahul.png" alt="Alumni" className="w-16 h-16 rounded-full border-4 border-slate-900 object-cover shadow-xl" />
              <img src="/spotlight-anjali.png" alt="Alumni" className="w-16 h-16 rounded-full border-4 border-slate-900 object-cover shadow-xl" />
              <div className="w-16 h-16 rounded-full border-4 border-slate-900 bg-slate-800 flex items-center justify-center text-sm font-bold text-white shadow-xl">
                +50k
              </div>
            </motion.div>

            <motion.h2 
              className="font-display text-4xl md:text-6xl font-extrabold text-white mb-6 tracking-tight"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3, duration: 0.7 }}
            >
              Your Network is Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-300 via-amber-300 to-yellow-500">Net Worth</span>
            </motion.h2>
            
            <motion.p 
              className="text-slate-300 text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4, duration: 0.7 }}
            >
              Join 50,000+ LPU alumni making an impact globally. Reconnect, mentor, hire, and grow together in an exclusive community.
            </motion.p>
            
            <motion.div 
              className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.5, duration: 0.7 }}
            >
              <Link to="/register" className="w-full sm:w-auto">
                <motion.button 
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white text-slate-950 rounded-full px-8 py-4 text-base font-bold shadow-[0_0_30px_rgba(255,255,255,0.2)]"
                  whileHover={{ scale: 1.05, y: -2, boxShadow: "0 0 40px rgba(255,255,255,0.4)" }}
                  whileTap={{ scale: 0.95 }}
                >
                  Join the Network <ArrowRight className="w-5 h-5" />
                </motion.button>
              </Link>
              <Link to="/directory" className="w-full sm:w-auto">
                <motion.button 
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-slate-800/80 hover:bg-slate-700 text-white border border-slate-700 rounded-full px-8 py-4 text-base font-bold backdrop-blur-md"
                  whileHover={{ scale: 1.05, y: -2 }}
                  whileTap={{ scale: 0.95 }}
                >
                  Explore Directory
                </motion.button>
              </Link>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* ── FOOTER ── */}
      <motion.footer 
        className="border-t border-white/10 py-10 px-6 text-center text-slate-500"
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8 }}
      >
        <motion.div 
          className="flex items-center justify-center gap-2 mb-3"
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.1, duration: 0.6 }}
        >
          <div className="w-8 h-8 bg-gradient-to-br from-brand-500 to-purple-600 rounded-lg flex items-center justify-center">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <span className="font-display font-bold text-white">LPU Alumni Portal</span>
        </motion.div>
        <motion.p 
          className="text-sm"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.25, duration: 0.5 }}
        >
          © 2025 Lovely Professional University. All rights reserved.
        </motion.p>
        <motion.p 
          className="text-xs mt-1.5 text-slate-600"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4, duration: 0.5 }}
        >
          Built with ❤️ for the LPU Community
        </motion.p>
      </motion.footer>
    </div>
  );
}
