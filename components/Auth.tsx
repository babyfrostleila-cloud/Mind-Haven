
import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { AVATARS } from '../types';
import { Mountain, Palette, Heart, Eye, ArrowRight, Mail, User, Sparkles, Loader2 } from 'lucide-react';

const Auth: React.FC = () => {
  const { login, register, googleLogin } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState(AVATARS[0].id);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth - 0.5) * 20,
        y: (e.clientY / window.innerHeight - 0.5) * 20,
      });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      login(email);
    } else {
      if (name && email) register(email, name, selectedAvatar);
    }
  };

  const handleGoogleLogin = async () => {
      setIsGoogleLoading(true);
      try {
          await googleLogin();
      } finally {
          setIsGoogleLoading(false);
      }
  };

  const getIcon = (name: string) => {
    switch(name) {
      case 'Mountain': return <Mountain size={18} />;
      case 'Palette': return <Palette size={18} />;
      case 'Heart': return <Heart size={18} />;
      case 'Eye': return <Eye size={18} />;
      default: return <Mountain size={18} />;
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-950 overflow-hidden font-sans relative selection:bg-purple-500 selection:text-white">
        
      {/* Unified Interactive Background */}
      <div className="absolute inset-0 pointer-events-none">
          <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20"></div>
          <div 
              className="absolute top-1/4 left-1/4 w-[50vw] h-[50vw] bg-purple-600/20 rounded-full blur-[100px] animate-pulse-slow"
              style={{ transform: `translate(${mousePos.x * -2}px, ${mousePos.y * -2}px)` }}
          ></div>
          <div 
              className="absolute bottom-1/4 right-1/4 w-[50vw] h-[50vw] bg-cyan-600/20 rounded-full blur-[100px] animate-float"
              style={{ transform: `translate(${mousePos.x * 2}px, ${mousePos.y * 2}px)` }}
          ></div>
      </div>

      {/* Glass Card Container - Unified Design */}
      <div className="relative z-10 w-full max-w-5xl mx-4 flex flex-col lg:flex-row rounded-[3rem] overflow-hidden shadow-2xl border border-white/10 bg-slate-900/40 backdrop-blur-xl min-h-[600px]">
           
           {/* Visual Side */}
           <div className="relative lg:w-5/12 p-12 flex flex-col justify-between overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-purple-500/20 via-transparent to-cyan-500/20"></div>
                
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-8">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-white/10 to-white/5 border border-white/20 flex items-center justify-center backdrop-blur-md shadow-lg">
                            <Sparkles className="text-purple-300" size={20} />
                        </div>
                        <span className="text-xl font-bold text-white tracking-wide font-fantasy">Mind Haven</span>
                    </div>
                    
                    <h1 className="text-4xl lg:text-5xl font-black text-white leading-tight mb-6">
                        Find your <br/>
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-cyan-300">inner calm.</span>
                    </h1>
                    <p className="text-slate-300/80 text-lg leading-relaxed max-w-sm">
                        Your AI-powered sanctuary for journaling, visualization, and mental clarity.
                    </p>
                </div>

                <div className="relative z-10 mt-8 lg:mt-0">
                     <div className="flex items-center gap-2 text-xs font-bold text-white/50 uppercase tracking-widest">
                        <div className="w-8 h-px bg-white/30"></div>
                        <span>Trusted Companion</span>
                     </div>
                </div>
           </div>

           {/* Form Side - Blended seamlessly */}
           <div className="relative w-full lg:w-7/12 bg-white/5 backdrop-blur-md p-8 lg:p-12 flex flex-col justify-center border-t lg:border-t-0 lg:border-l border-white/10">
                
                <div className="max-w-md mx-auto w-full">
                    {/* Toggle Header */}
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-2xl font-bold text-white tracking-tight">{isLogin ? 'Welcome Back' : 'Begin Journey'}</h2>
                        <div className="p-1 rounded-full bg-black/20 backdrop-blur-sm border border-white/5 flex relative">
                            <button 
                                onClick={() => setIsLogin(true)}
                                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all relative z-10 ${isLogin ? 'text-white shadow-sm' : 'text-white/40 hover:text-white/80'}`}
                            >
                                Sign In
                            </button>
                            <button 
                                onClick={() => setIsLogin(false)}
                                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all relative z-10 ${!isLogin ? 'text-white shadow-sm' : 'text-white/40 hover:text-white/80'}`}
                            >
                                Join
                            </button>
                            {/* Sliding Pill */}
                            <div className={`absolute top-1 bottom-1 w-[calc(50%-4px)] bg-white/10 rounded-full transition-all duration-300 ${isLogin ? 'left-1' : 'left-[calc(50%+2px)]'}`}></div>
                        </div>
                    </div>

                    <button 
                        onClick={handleGoogleLogin}
                        disabled={isGoogleLoading}
                        className="w-full py-3.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all flex items-center justify-center gap-3 text-white font-medium mb-6 group disabled:opacity-50 active:scale-[0.99]"
                    >
                        {isGoogleLoading ? (
                            <Loader2 className="animate-spin" size={20} />
                        ) : (
                            <>
                                <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
                                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                                </svg>
                                <span className="group-hover:translate-x-1 transition-transform">Continue with Google</span>
                            </>
                        )}
                    </button>

                    <div className="relative py-2 mb-6">
                        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-white/5"></div></div>
                        <div className="relative flex justify-center text-[10px] font-bold uppercase tracking-widest text-slate-500"><span className="bg-[#0f1522] px-2 rounded-full shadow-sm border border-white/5">Or via Email</span></div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-4">
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                                <input 
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Email Address"
                                    className="w-full pl-12 pr-4 py-3.5 bg-black/20 border border-white/10 rounded-xl outline-none focus:border-cyan-500/50 focus:bg-black/40 transition-all text-white placeholder-slate-500 text-sm shadow-inner"
                                />
                            </div>

                            {!isLogin && (
                                <div className="space-y-4 animate-in slide-in-from-right fade-in duration-300">
                                    <div className="relative group">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-cyan-400 transition-colors" size={18} />
                                        <input 
                                            type="text"
                                            required
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="Preferred Name"
                                            className="w-full pl-12 pr-4 py-3.5 bg-black/20 border border-white/10 rounded-xl outline-none focus:border-cyan-500/50 focus:bg-black/40 transition-all text-white placeholder-slate-500 text-sm shadow-inner"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 ml-1">Choose Archetype</label>
                                        <div className="grid grid-cols-2 gap-2">
                                            {AVATARS.map(avatar => (
                                                <button
                                                    key={avatar.id}
                                                    type="button"
                                                    onClick={() => setSelectedAvatar(avatar.id)}
                                                    className={`p-2 rounded-xl border transition-all flex items-center gap-3 group/btn ${
                                                    selectedAvatar === avatar.id 
                                                        ? 'bg-cyan-500/10 border-cyan-500/50 text-white shadow-[0_0_15px_rgba(6,182,212,0.2)]' 
                                                        : 'bg-white/5 border-white/5 hover:bg-white/10 text-slate-400'
                                                    }`}
                                                >
                                                    <div className={`w-8 h-8 rounded-full bg-gradient-to-br ${avatar.gradient} flex items-center justify-center text-white shadow-sm group-hover/btn:scale-110 transition-transform`}>
                                                        {getIcon(avatar.iconName)}
                                                    </div>
                                                    <div className="text-xs font-bold">{avatar.name}</div>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        <button 
                            type="submit"
                            className="w-full py-4 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white font-bold rounded-xl shadow-lg shadow-purple-500/20 hover:shadow-cyan-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 mt-6 group relative overflow-hidden"
                        >
                            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                            <span className="relative z-10">{isLogin ? 'Enter Sanctuary' : 'Begin Journey'}</span>
                            <ArrowRight size={18} className="relative z-10 group-hover:translate-x-1 transition-transform" />
                        </button>
                    </form>
                </div>
           </div>
      </div>
      
      <div className="absolute bottom-4 text-center text-[10px] text-white/20 font-mono">
         SECURE CONNECTION • MIND HAVEN © 2024
      </div>
    </div>
  );
};

export default Auth;
