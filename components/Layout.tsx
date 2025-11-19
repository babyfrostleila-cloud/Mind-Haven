
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { AppTheme, AVATARS } from '../types';
import AchievementOverlay from './AchievementOverlay';
import { 
  Home, 
  MessageCircleHeart, 
  PenLine, 
  BarChart2, 
  Phone, 
  Headphones, 
  Menu, 
  X,
  Sun,
  TreePine,
  Moon,
  Gamepad2,
  User,
  Sparkles,
  Info
} from 'lucide-react';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { theme, setTheme, getThemeStyles, getGlassStyles } = useTheme();
  const { user, unlockedBadgeQueue, clearBadgeQueue } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showCredits, setShowCredits] = useState(false);
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Hub', icon: Home },
    { path: '/therapist', label: 'Mind Haven', icon: MessageCircleHeart },
    { path: '/games', label: 'Quests', icon: Gamepad2 },
    { path: '/tracker', label: 'Journal', icon: PenLine },
    { path: '/report', label: 'Insights', icon: BarChart2 },
    { path: '/mindhaven', label: 'Sound Realm', icon: Headphones },
    { path: '/profile', label: 'Character', icon: User },
    { path: '/crisis', label: 'SOS', icon: Phone, highlight: true },
  ];

  const getActiveLinkClass = (path: string, highlight?: boolean) => {
    const isActive = location.pathname === path;
    
    if (highlight) {
      return "bg-gradient-to-r from-red-500 to-rose-600 text-white shadow-lg hover:scale-105";
    }

    if (isActive) {
       if (theme === AppTheme.SUNRISE) return "bg-white text-purple-600 shadow-md scale-105 font-bold";
       return "bg-white/20 text-white shadow-[0_0_10px_rgba(255,255,255,0.3)] scale-105 font-bold border border-white/20";
    }

    return "opacity-70 hover:opacity-100 hover:bg-white/10 hover:translate-x-1";
  };

  const userAvatar = user ? AVATARS.find(a => a.id === user.avatarId) : null;

  return (
    <div className={`min-h-screen flex transition-colors duration-1000 overflow-hidden relative ${getThemeStyles()}`}>
      
      {/* Achievement Overlay System */}
      {unlockedBadgeQueue.length > 0 && (
        <AchievementOverlay 
          badge={unlockedBadgeQueue[0]} 
          onClose={clearBadgeQueue} 
        />
      )}

      {/* Animated Background Particles (CSS only for performance) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
         <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30"></div>
         <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-purple-500/20 blur-[100px] animate-float"></div>
         <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-cyan-500/20 blur-[100px] animate-pulse-slow"></div>
      </div>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 w-full z-50 px-4 py-3 flex justify-between items-center backdrop-blur-xl border-b border-white/10">
        <span className="font-fantasy text-xl font-bold flex items-center gap-2">
           <Sparkles size={18} className="text-purple-400" /> Mind Haven
        </span>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 rounded-full bg-white/10">
          {isSidebarOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed lg:static top-0 left-0 h-screen w-72 transform transition-transform duration-300 z-40
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0
        flex flex-col py-6 px-4
      `}>
        <div className={`h-full rounded-3xl flex flex-col ${getGlassStyles()}`}>
            <div className="p-8 flex flex-col gap-1 mt-8 lg:mt-0">
            <h1 className="font-fantasy text-2xl font-bold tracking-tight flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center text-white shadow-lg">
                    <Sparkles size={16} />
                </div>
                Mind Haven
            </h1>
            <p className="text-xs uppercase tracking-widest opacity-60 font-bold pl-10">Soulful AI Companion</p>
            </div>

            {/* User Mini Profile */}
            {user && (
            <div className="px-6 pb-6">
                <Link to="/profile" className={`group p-3 rounded-2xl bg-white/5 border border-white/10 flex items-center gap-3 hover:bg-white/10 transition-all hover:scale-[1.02]`}>
                    {user.customAvatarUrl ? (
                       <img src={user.customAvatarUrl} alt={user.name} className="w-10 h-10 rounded-full object-cover border-2 border-white/20 shadow-md" />
                    ) : (
                       <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${userAvatar?.gradient || 'from-gray-500 to-gray-700'} flex items-center justify-center text-white text-xs font-bold shadow-md group-hover:rotate-12 transition-transform`}>
                           {user.name.charAt(0)}
                       </div>
                    )}
                    <div className="overflow-hidden">
                        <p className="font-bold text-sm truncate">{user.name}</p>
                        <p className="text-[10px] opacity-60 truncate uppercase tracking-wide">{userAvatar?.name || 'Custom'}</p>
                    </div>
                </Link>
            </div>
            )}

            <nav className="flex-1 px-4 space-y-2 overflow-y-auto scrollbar-hide">
            {navItems.map((item) => (
                <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsSidebarOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-300 font-bold text-sm ${getActiveLinkClass(item.path, item.highlight)}`}
                >
                <item.icon size={18} className={location.pathname === item.path ? "animate-bounce-slow" : ""} />
                {item.label}
                </Link>
            ))}
            </nav>

            {/* Theme Switcher & Credits */}
            <div className="p-6 border-t border-white/10 relative">
                <div className="flex justify-between bg-black/20 p-1 rounded-full backdrop-blur-sm mb-4">
                    <button 
                    onClick={() => setTheme(AppTheme.SUNRISE)}
                    className={`flex-1 p-2 rounded-full transition-all flex justify-center ${theme === AppTheme.SUNRISE ? 'bg-white text-orange-500 shadow-sm' : 'text-white/50 hover:text-white'}`}
                    title="Cotton Candy"
                    >
                    <Sun size={16} />
                    </button>
                    <button 
                    onClick={() => setTheme(AppTheme.FOREST)}
                    className={`flex-1 p-2 rounded-full transition-all flex justify-center ${theme === AppTheme.FOREST ? 'bg-emerald-500 text-white shadow-sm' : 'text-white/50 hover:text-white'}`}
                    title="Ethereal Forest"
                    >
                    <TreePine size={16} />
                    </button>
                    <button 
                    onClick={() => setTheme(AppTheme.MIDNIGHT)}
                    className={`flex-1 p-2 rounded-full transition-all flex justify-center ${theme === AppTheme.MIDNIGHT ? 'bg-indigo-600 text-white shadow-sm' : 'text-white/50 hover:text-white'}`}
                    title="Neon Tokyo"
                    >
                    <Moon size={16} />
                    </button>
                </div>
                
                <button 
                  onClick={() => setShowCredits(!showCredits)}
                  className="w-full flex items-center justify-center gap-2 text-[10px] uppercase tracking-widest opacity-40 hover:opacity-100 transition-opacity"
                >
                  <Info size={12} /> About App
                </button>
                
                {showCredits && (
                  <div className="absolute bottom-full left-0 w-full p-4 mb-2">
                     <div className="bg-black/80 backdrop-blur-xl border border-white/20 text-white p-4 rounded-2xl shadow-2xl animate-in slide-in-from-bottom-4">
                        <div className="flex justify-between items-start mb-2">
                           <h4 className="font-fantasy font-bold text-sm text-purple-300">Mind Haven</h4>
                           <button onClick={() => setShowCredits(false)}><X size={14} /></button>
                        </div>
                        <p className="text-xs opacity-80 leading-relaxed">
                          Made with love by <br/>
                          <span className="font-bold text-cyan-300">Christian Ian Munene</span>.
                        </p>
                        <div className="mt-3 flex gap-1">
                           <div className="h-1 w-1 rounded-full bg-red-500 animate-pulse"></div>
                           <div className="h-1 w-1 rounded-full bg-yellow-500 animate-pulse delay-75"></div>
                           <div className="h-1 w-1 rounded-full bg-green-500 animate-pulse delay-150"></div>
                        </div>
                     </div>
                  </div>
                )}
            </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 lg:p-6 pt-20 lg:pt-6 overflow-y-auto h-screen scrollbar-hide perspective-1000">
        <div className="max-w-7xl mx-auto h-full">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
