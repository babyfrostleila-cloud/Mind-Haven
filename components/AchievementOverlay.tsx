
import React, { useEffect, useState } from 'react';
import { Badge } from '../types';
import { X, Trophy, Star, Sparkles } from 'lucide-react';

interface AchievementOverlayProps {
  badge: Badge;
  onClose: () => void;
}

const AchievementOverlay: React.FC<AchievementOverlayProps> = ({ badge, onClose }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    // Auto close after 6 seconds if not interacted
    const timer = setTimeout(() => {
       setVisible(false);
       setTimeout(onClose, 500);
    }, 6000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const handleClose = () => {
    setVisible(false);
    setTimeout(onClose, 500);
  };

  const getRarityColor = (rarity: string) => {
    switch(rarity) {
      case 'legendary': return 'from-yellow-400 via-amber-500 to-orange-600 text-yellow-100 shadow-yellow-500/50';
      case 'epic': return 'from-purple-500 via-indigo-500 to-blue-600 text-indigo-100 shadow-purple-500/50';
      case 'rare': return 'from-cyan-400 via-blue-500 to-teal-500 text-cyan-100 shadow-cyan-500/50';
      default: return 'from-slate-400 via-slate-500 to-gray-600 text-white shadow-slate-500/50';
    }
  };

  if (!visible && !badge) return null;

  return (
    <div className={`fixed inset-0 z-[100] flex items-center justify-center transition-all duration-500 ${visible ? 'bg-black/80 backdrop-blur-md' : 'bg-black/0 pointer-events-none'}`}>
        {/* Particles - Simulated via CSS */}
        <div className={`absolute inset-0 overflow-hidden ${visible ? 'opacity-100' : 'opacity-0'}`}>
             {[...Array(20)].map((_, i) => (
                <div key={i} 
                     className="absolute bg-white rounded-full animate-float"
                     style={{
                        top: '50%',
                        left: '50%',
                        width: Math.random() * 8 + 2 + 'px',
                        height: Math.random() * 8 + 2 + 'px',
                        animationDuration: Math.random() * 2 + 1 + 's',
                        animationDelay: Math.random() * 0.5 + 's',
                        transform: `translate(${Math.random() * 400 - 200}px, ${Math.random() * 400 - 200}px)`
                     }}
                />
             ))}
        </div>

        <div className={`relative transform transition-all duration-700 ${visible ? 'scale-100 rotate-0 opacity-100' : 'scale-50 rotate-12 opacity-0'}`}>
            {/* Glowing Ring Background */}
            <div className={`absolute inset-0 -m-20 rounded-full bg-gradient-to-r ${getRarityColor(badge.rarity)} opacity-30 blur-3xl animate-pulse-slow`}></div>
            
            {/* Card */}
            <div className="relative w-80 md:w-96 bg-black/90 border-2 border-white/20 rounded-[2.5rem] p-8 text-center shadow-2xl overflow-hidden">
                {/* Light Beams */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-gradient-to-b from-white/10 to-transparent opacity-50 transform rotate-45"></div>
                
                <div className="relative z-10">
                    <div className="text-xs font-black tracking-[0.5em] text-white/50 uppercase mb-4">Achievement Unlocked</div>
                    
                    {/* Icon Container */}
                    <div className="relative w-32 h-32 mx-auto mb-6">
                        <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${getRarityColor(badge.rarity)} animate-spin-slow opacity-50 blur-md`}></div>
                        <div className={`relative w-full h-full rounded-full bg-gradient-to-br ${getRarityColor(badge.rarity)} flex items-center justify-center text-6xl shadow-inner border-4 border-white/20`}>
                            {badge.icon}
                        </div>
                        <div className="absolute -top-2 -right-2">
                            <Sparkles className="text-white animate-bounce" size={32} />
                        </div>
                    </div>

                    <h2 className="text-3xl font-black text-white mb-2 font-fantasy leading-tight">{badge.name}</h2>
                    <div className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest mb-4 bg-gradient-to-r ${getRarityColor(badge.rarity)}`}>
                        {badge.rarity} Tier
                    </div>
                    <p className="text-white/70 text-sm leading-relaxed mb-8">{badge.description}</p>
                    
                    <button 
                       onClick={handleClose}
                       className="px-8 py-3 rounded-full bg-white text-black font-bold uppercase tracking-widest hover:scale-105 transition-transform"
                    >
                       Collect
                    </button>
                </div>
            </div>
        </div>
    </div>
  );
};

export default AchievementOverlay;
