
import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { AVATARS, MoodLog } from '../types';
import { Sun, CloudRain, Headphones, Gamepad2, Sparkles, ArrowRight, Heart, Zap, Quote, Loader2 } from 'lucide-react';
import { generateDailyInsight } from '../services/gemini';

const Dashboard: React.FC = () => {
  const { theme, getGlassStyles } = useTheme();
  const { user } = useAuth();
  const [greeting, setGreeting] = useState('');
  const [insight, setInsight] = useState('');
  const [loadingInsight, setLoadingInsight] = useState(true);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [scrollY, setScrollY] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Handle Time Greeting
  useEffect(() => {
    const hr = new Date().getHours();
    if (hr < 12) setGreeting('Good Morning');
    else if (hr < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  }, []);

  // Handle Mouse Move for Parallax
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
        if (!containerRef.current) return;
        const { innerWidth, innerHeight } = window;
        // Normalize mouse position from -1 to 1
        const x = (e.clientX - innerWidth / 2) / (innerWidth / 2);
        const y = (e.clientY - innerHeight / 2) / (innerHeight / 2);
        setMousePos({ x, y });
    };

    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Handle Scroll for Parallax
  useEffect(() => {
      const main = document.querySelector('main');
      if (!main) return;

      const handleScroll = () => {
          requestAnimationFrame(() => {
              setScrollY(main.scrollTop);
          });
      };

      main.addEventListener('scroll', handleScroll);
      return () => main.removeEventListener('scroll', handleScroll);
  }, []);

  // Handle Daily Insight Generation
  useEffect(() => {
    const fetchInsight = async () => {
        if (!user) return;
        const today = new Date().toDateString();
        const cachedKey = `mindhaven_insight_${user.id}_${today}`;
        const cached = localStorage.getItem(cachedKey);

        if (cached) {
            setInsight(cached);
            setLoadingInsight(false);
        } else {
            // Get recent logs
            const savedLogs = localStorage.getItem('ivy_mood_logs');
            const logs: MoodLog[] = savedLogs ? JSON.parse(savedLogs) : [];
            
            const newInsight = await generateDailyInsight(user.name, logs);
            setInsight(newInsight);
            localStorage.setItem(cachedKey, newInsight);
            setLoadingInsight(false);
        }
    };
    fetchInsight();
  }, [user]);

  const avatar = user ? AVATARS.find(a => a.id === user.avatarId) : null;

  const BentoCard = ({ to, title, subtitle, icon: Icon, color, size = 'small', delay, parallaxFactor = 1 }: any) => {
     // Calculate parallax transform
     const transformX = mousePos.x * 10 * parallaxFactor;
     const transformY = mousePos.y * 10 * parallaxFactor;
     
     // Scroll Parallax: 
     // Make cards float slightly differently based on their "depth" (parallaxFactor)
     const scrollOffset = scrollY * 0.08 * (parallaxFactor - 0.5);

     return (
        <Link 
        to={to}
        className={`group relative overflow-hidden rounded-[2rem] p-6 transition-all duration-500 hover:shadow-2xl preserve-3d ${getGlassStyles()} ${size === 'large' ? 'md:col-span-2' : ''}`}
        style={{ 
            animationDelay: delay,
            transform: `translate3d(${transformX}px, ${transformY - scrollOffset}px, 0) scale(1)`,
        }}
        >
            <div className={`absolute top-0 right-0 w-32 h-32 rounded-full blur-[60px] -translate-y-1/2 translate-x-1/2 transition-all duration-700 group-hover:scale-150 ${color}`}></div>
            
            <div className="relative z-10 flex flex-col h-full justify-between transform transition-transform duration-300 group-hover:translate-z-10">
                <div className="flex justify-between items-start">
                    <div className={`p-3 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-white shadow-lg group-hover:rotate-12 transition-transform duration-300`}>
                        <Icon size={24} />
                    </div>
                    <div className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity -rotate-45 group-hover:rotate-0">
                        <ArrowRight size={16} />
                    </div>
                </div>
                
                <div>
                    <h3 className="text-2xl font-bold mb-1 tracking-tight">{title}</h3>
                    <p className="opacity-70 text-sm font-medium">{subtitle}</p>
                </div>
            </div>
        </Link>
     );
  };

  return (
    <div ref={containerRef} className="space-y-8 animate-in fade-in duration-700 pb-12 perspective-1000">
      
      {/* Hero Section */}
      <header 
        className="flex flex-col md:flex-row items-center justify-between gap-6 mb-12 transition-opacity duration-300" 
        style={{ 
            transform: `translate3d(${mousePos.x * -5}px, ${mousePos.y * -5 + scrollY * 0.2}px, 0)`,
            opacity: Math.max(0, 1 - scrollY / 400) 
        }}
      >
         <div className="text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 border border-white/20 backdrop-blur-md text-sm font-bold mb-4 animate-bounce-slow">
               <Sparkles size={14} className="text-yellow-400" />
               <span>Ready for a fresh start?</span>
            </div>
            <h2 className="text-5xl md:text-6xl font-black tracking-tighter mb-2">
              {greeting}, <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">{user?.name}</span>
            </h2>
            <p className="text-lg opacity-70 font-medium max-w-lg">Your sanctuary is ready. Let's clear your mind and spark your soul today.</p>
         </div>
         
         {avatar && (
            <div className="relative group hover:scale-105 transition-transform duration-500">
               <div className={`absolute inset-0 bg-gradient-to-br ${avatar.gradient} blur-[40px] opacity-50 group-hover:opacity-80 transition-opacity`}></div>
               {user?.customAvatarUrl ? (
                   <img src={user.customAvatarUrl} alt={user.name} className="relative w-24 h-24 md:w-32 md:h-32 rounded-[2rem] object-cover shadow-2xl transform rotate-3 group-hover:rotate-6 transition-transform duration-500 border-4 border-white/20" />
               ) : (
                   <div className={`relative w-24 h-24 md:w-32 md:h-32 rounded-[2rem] bg-gradient-to-br ${avatar.gradient} flex items-center justify-center text-white shadow-2xl transform rotate-3 group-hover:rotate-6 transition-transform duration-500`}>
                       <span className="text-4xl">✨</span>
                   </div>
               )}
            </div>
         )}
      </header>

      {/* Bento Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
         <BentoCard 
            to="/therapist"
            title="Mind Haven"
            subtitle="Chat with your soulful AI companion."
            icon={Heart}
            color="bg-rose-500"
            size="large"
            delay="0ms"
            parallaxFactor={1.2}
         />
         <BentoCard 
            to="/mindhaven"
            title="Sound Realm"
            subtitle="Generate Lo-Fi & ASMR."
            icon={Headphones}
            color="bg-purple-500"
            delay="100ms"
            parallaxFactor={0.8}
         />
         <BentoCard 
            to="/games"
            title="Quests"
            subtitle="Interactive therapy games."
            icon={Gamepad2}
            color="bg-emerald-500"
            delay="200ms"
            parallaxFactor={0.9}
         />
         <BentoCard 
            to="/tracker"
            title="Journal"
            subtitle="Track your mood energy."
            icon={Sun}
            color="bg-orange-500"
            delay="300ms"
            parallaxFactor={1.1}
         />
         <BentoCard 
            to="/report"
            title="Insights"
            subtitle="AI analysis of your growth."
            icon={Zap}
            color="bg-blue-500"
            size="large"
            delay="400ms"
            parallaxFactor={1.3}
         />
         
         {/* Daily Insight Card */}
         <div 
           className={`md:col-span-2 rounded-[2rem] p-8 flex flex-col justify-center relative overflow-hidden ${getGlassStyles()}`}
           style={{ 
               transform: `translate3d(${mousePos.x * 5}px, ${mousePos.y * 5 - scrollY * 0.05}px, 0)`,
               transition: 'transform 0.1s ease-out'
           }}
         >
            <div className="absolute -left-10 -top-10 text-white/5 rotate-12">
                <Quote size={180} />
            </div>
            
            <div className="relative z-10">
               <div className="flex items-center gap-2 mb-3">
                  <span className="text-[10px] font-bold uppercase tracking-widest opacity-50 flex items-center gap-1">
                     <Sparkles size={10} /> Daily Wisdom
                  </span>
                  {loadingInsight && <Loader2 size={12} className="animate-spin opacity-50" />}
               </div>
               
               {loadingInsight ? (
                  <div className="h-16 w-full bg-white/5 animate-pulse rounded-xl"></div>
               ) : (
                  <h3 className="text-xl md:text-2xl font-serif italic leading-relaxed text-slate-800/90">
                    "{insight}"
                  </h3>
               )}
            </div>
         </div>
      </div>
    </div>
  );
};

export default Dashboard;
