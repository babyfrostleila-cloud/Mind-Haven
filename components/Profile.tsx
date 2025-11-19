
import React, { useState, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { AVATARS, BADGES, FontFamily } from '../types';
import { generateImage } from '../services/gemini';
import { requestNotificationPermission, sendNotification, scheduleDailyCheckIn } from '../services/notifications';
import { Bell, BellOff, Mountain, Palette, Heart, Eye, UserCheck, Trophy, Edit2, Save, Share2, Sparkles, Type, Camera, Upload, Loader2, X, Image as ImageIcon } from 'lucide-react';

const Profile: React.FC = () => {
  const { user, updateUser, logout } = useAuth();
  const { textPreferences, setTextPreferences } = useTheme();
  
  const [activeTab, setActiveTab] = useState<'overview' | 'appearance'>('overview');
  const [isNotifLoading, setIsNotifLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  
  // Avatar Customization State
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);
  const [avatarPrompt, setAvatarPrompt] = useState('');
  const [isGeneratingAvatar, setIsGeneratingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // Local state for editing
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [mantra, setMantra] = useState(user?.mantra || '');
  const [accentColor, setAccentColor] = useState(user?.accentColor || '#6366f1');

  if (!user) return null;

  const handleAvatarPresetChange = (avatarId: string) => {
    updateUser({ avatarId, customAvatarUrl: undefined }); // Clear custom if preset selected
  };

  const handleSaveProfile = () => {
    updateUser({ name, bio, mantra, accentColor, textPreferences });
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setName(user.name);
    setBio(user.bio || '');
    setMantra(user.mantra || '');
    setAccentColor(user.accentColor || '#6366f1');
    setIsEditing(false);
  };

  const toggleNotifications = async () => {
    setIsNotifLoading(true);
    if (!user.notificationsEnabled) {
      const granted = await requestNotificationPermission();
      if (granted) {
        updateUser({ notificationsEnabled: true });
        sendNotification("Notifications Enabled", "We'll gently nudge you to check in with your mind.");
        scheduleDailyCheckIn();
      } else {
        alert("Permission denied. Please enable notifications in your browser settings.");
      }
    } else {
      updateUser({ notificationsEnabled: false });
    }
    setIsNotifLoading(false);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateUser({ customAvatarUrl: reader.result as string });
        setIsAvatarModalOpen(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAiGenerateAvatar = async () => {
    if (!avatarPrompt) return;
    setIsGeneratingAvatar(true);
    // Using standard image model to create avatar
    const url = await generateImage(`A high quality artistic avatar of ${avatarPrompt}, centered, digital art style, icon style, minimal background`);
    if (url) {
        updateUser({ customAvatarUrl: url });
        setIsAvatarModalOpen(false);
    } else {
        alert("Failed to generate avatar. Please try again.");
    }
    setIsGeneratingAvatar(false);
  };

  const getIcon = (name: string) => {
     switch(name) {
       case 'Mountain': return <Mountain size={20} />;
       case 'Palette': return <Palette size={20} />;
       case 'Heart': return <Heart size={20} />;
       case 'Eye': return <Eye size={20} />;
       default: return <Mountain size={20} />;
     }
   };

  const getRarityColor = (rarity: string) => {
    switch(rarity) {
      case 'legendary': return 'bg-gradient-to-br from-yellow-300 via-amber-400 to-orange-500 border-yellow-200';
      case 'epic': return 'bg-gradient-to-br from-purple-400 to-indigo-600 border-purple-300';
      case 'rare': return 'bg-gradient-to-br from-blue-400 to-cyan-500 border-blue-300';
      default: return 'bg-gradient-to-br from-slate-200 to-slate-400 border-slate-300';
    }
  };

  const userAvatar = AVATARS.find(a => a.id === user.avatarId);

  return (
    <div className="max-w-6xl mx-auto animate-in slide-in-from-bottom-4 duration-500">
      
      {/* Tabs */}
      <div className="flex justify-center mb-8">
         <div className="bg-white/20 backdrop-blur-md p-1 rounded-full flex gap-1 shadow-sm border border-white/20">
            <button 
               onClick={() => setActiveTab('overview')}
               className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${activeTab === 'overview' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-500 hover:bg-white/10 hover:text-slate-700'}`}
            >
               Profile & Stats
            </button>
            <button 
               onClick={() => setActiveTab('appearance')}
               className={`px-6 py-2 rounded-full text-sm font-bold transition-all ${activeTab === 'appearance' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-500 hover:bg-white/10 hover:text-slate-700'}`}
            >
               Appearance & Text
            </button>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      
        {/* Left Column: Personal Info Card */}
        <div className="lg:col-span-1 space-y-6">
            <div className="bg-white/60 backdrop-blur-md border border-white/40 rounded-3xl p-6 shadow-sm text-center relative overflow-hidden group">
                {/* Dynamic Accent Background */}
                <div className="absolute top-0 left-0 w-full h-28 opacity-30 transition-colors duration-500" style={{ backgroundColor: user.accentColor || '#6366f1' }}></div>
                
                <div className="relative z-10 mt-10">
                    <div className="relative w-32 h-32 mx-auto mb-4 group/avatar cursor-pointer" onClick={() => setIsAvatarModalOpen(true)}>
                        {user.customAvatarUrl ? (
                            <img src={user.customAvatarUrl} alt="Avatar" className="w-full h-full rounded-full object-cover border-4 border-white shadow-xl transition-transform group-hover/avatar:scale-105" />
                        ) : (
                            <div className={`w-full h-full rounded-full bg-gradient-to-br ${userAvatar?.gradient} flex items-center justify-center text-white text-5xl shadow-xl border-4 border-white transition-transform group-hover/avatar:scale-105`}>
                                {getIcon(userAvatar?.iconName || 'Mountain')}
                            </div>
                        )}
                        <button 
                           className="absolute bottom-0 right-0 p-2.5 bg-white rounded-full shadow-md text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors border border-slate-100 group-hover/avatar:scale-110"
                           title="Edit Avatar"
                        >
                           <Camera size={16} />
                        </button>
                    </div>

                    {isEditing ? (
                        <div className="mb-4">
                             <input 
                                value={name}
                                onChange={e => setName(e.target.value)}
                                className="w-full p-2 bg-white/80 border border-slate-200 rounded-lg text-center font-bold text-xl text-slate-900 outline-none focus:ring-2 focus:ring-indigo-200"
                                placeholder="Your Name"
                             />
                        </div>
                    ) : (
                        <h2 className="text-2xl font-bold text-slate-800 mb-1">{user.name}</h2>
                    )}
                    <p className="text-sm text-slate-500 mb-4 font-medium">{user.customAvatarUrl ? 'Custom Persona' : userAvatar?.name}</p>
                    
                    {isEditing ? (
                        <div className="space-y-4 text-left mt-6 bg-white/50 p-5 rounded-2xl border border-white/40 shadow-sm animate-in fade-in">
                            <div>
                                <div className="flex justify-between items-end mb-1">
                                    <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Bio</label>
                                    <span className={`text-[10px] font-mono ${bio.length > 280 ? 'text-red-500' : 'text-slate-400'}`}>{bio.length}/300</span>
                                </div>
                                <textarea 
                                    value={bio} 
                                    onChange={e => setBio(e.target.value)} 
                                    maxLength={300}
                                    className="w-full p-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all resize-none" 
                                    rows={4} 
                                    placeholder="Tell us about yourself..."
                                />
                            </div>
                            <div>
                                <div className="flex justify-between items-end mb-1">
                                    <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Personal Mantra</label>
                                    <span className={`text-[10px] font-mono ${mantra.length > 50 ? 'text-red-500' : 'text-slate-400'}`}>{mantra.length}/60</span>
                                </div>
                                <input 
                                    value={mantra} 
                                    onChange={e => setMantra(e.target.value)} 
                                    maxLength={60}
                                    className="w-full p-3 rounded-xl bg-white border border-slate-200 text-sm text-slate-900 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 transition-all" 
                                    placeholder="A short phrase that guides you..."
                                />
                            </div>
                            <div>
                                <label className="text-[10px] font-bold uppercase text-slate-400 tracking-wider mb-2 block">Soul Color</label>
                                <div className="flex items-center gap-3 bg-white p-2 rounded-xl border border-slate-200">
                                    <input type="color" value={accentColor} onChange={e => setAccentColor(e.target.value)} className="w-8 h-8 rounded cursor-pointer border-none p-0 bg-transparent" />
                                    <span className="text-xs text-slate-500 font-mono flex-1">{accentColor}</span>
                                </div>
                            </div>
                            <div className="flex gap-2 pt-2">
                                <button onClick={handleCancelEdit} className="flex-1 py-3 bg-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-300 transition-colors text-xs uppercase tracking-wide">Cancel</button>
                                <button onClick={handleSaveProfile} className="flex-[2] py-3 bg-slate-800 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-slate-900 transition-colors shadow-lg text-xs uppercase tracking-wide">
                                    <Save size={16}/> Save Changes
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="mt-6 space-y-4">
                            {user.mantra && (
                            <div className="p-4 bg-indigo-50/80 text-indigo-900 rounded-2xl italic font-serif text-sm border border-indigo-100/50 relative">
                                <span className="absolute top-2 left-3 text-indigo-200 text-2xl font-serif">"</span>
                                {user.mantra}
                                <span className="absolute bottom-0 right-3 text-indigo-200 text-2xl font-serif leading-none">"</span>
                            </div>
                            )}
                            {user.bio ? (
                                <p className="text-sm text-slate-600 leading-relaxed px-2 text-left">{user.bio}</p>
                            ) : (
                                <p className="text-xs text-slate-400 italic px-2">No bio added yet.</p>
                            )}
                            <button onClick={() => setIsEditing(true)} className="w-full py-2.5 border border-slate-200 rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-50 hover:border-slate-300 transition-all flex items-center justify-center gap-2"><Edit2 size={14}/> Edit Profile</button>
                        </div>
                    )}
                </div>
            </div>
        </div>

        {/* Right Column Content */}
        <div className="lg:col-span-2 space-y-6">
            
            {activeTab === 'appearance' ? (
                <div className="bg-white/60 backdrop-blur-md border border-white/40 rounded-3xl p-8 shadow-sm animate-in fade-in slide-in-from-right-4">
                     <h3 className="font-serif font-bold text-2xl text-slate-800 mb-6 flex items-center gap-2">
                        <Type className="text-indigo-500" /> Text Customization
                     </h3>

                     {/* Font Family */}
                     <div className="mb-8">
                        <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Font Style</label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                            {[
                                { name: 'Modern', font: 'Nunito', family: 'Nunito' },
                                { name: 'Classic', font: 'Playfair Display', family: 'Playfair Display' },
                                { name: 'Readable', font: 'Inter', family: 'Inter' },
                                { name: 'Fantasy', font: 'Cinzel', family: 'Cinzel' }
                            ].map((style) => (
                                <button 
                                    key={style.name}
                                    onClick={() => {
                                        setTextPreferences({ ...textPreferences, fontFamily: style.family as FontFamily });
                                        updateUser({ textPreferences: { ...textPreferences, fontFamily: style.family as FontFamily } });
                                    }}
                                    className={`p-4 rounded-xl border transition-all text-center hover:scale-[1.02] ${
                                        textPreferences.fontFamily === style.family 
                                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg ring-2 ring-indigo-200' 
                                        : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700'
                                    }`}
                                >
                                    <span className="text-2xl block mb-2" style={{ fontFamily: style.family }}>Ag</span>
                                    <span className="text-[10px] font-bold uppercase opacity-80 tracking-wider">{style.name}</span>
                                </button>
                            ))}
                        </div>
                     </div>

                     {/* Font Size */}
                     <div className="mb-8">
                        <div className="flex justify-between mb-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Text Size</label>
                            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">{textPreferences.baseFontSize}px</span>
                        </div>
                        <input 
                            type="range" 
                            min="12" 
                            max="24" 
                            step="1" 
                            value={textPreferences.baseFontSize}
                            onChange={(e) => {
                                const newVal = Number(e.target.value);
                                setTextPreferences({ ...textPreferences, baseFontSize: newVal });
                                updateUser({ textPreferences: { ...textPreferences, baseFontSize: newVal } });
                            }}
                            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 hover:accent-indigo-500"
                        />
                        <div className="flex justify-between text-[10px] text-slate-400 mt-2 font-medium uppercase tracking-wider">
                            <span>Compact</span>
                            <span>Standard</span>
                            <span>Large</span>
                        </div>
                     </div>

                     {/* Opacity */}
                     <div>
                        <div className="flex justify-between mb-2">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Text Contrast</label>
                            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">{Math.round(textPreferences.opacity * 100)}%</span>
                        </div>
                        <input 
                            type="range" 
                            min="0.5" 
                            max="1.0" 
                            step="0.05" 
                            value={textPreferences.opacity}
                            onChange={(e) => {
                                const newVal = Number(e.target.value);
                                setTextPreferences({ ...textPreferences, opacity: newVal });
                                updateUser({ textPreferences: { ...textPreferences, opacity: newVal } });
                            }}
                            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600 hover:accent-indigo-500"
                        />
                     </div>
                </div>
            ) : (
                <>
                    {/* Trophy Case */}
                    <div className="bg-white/60 backdrop-blur-md border border-white/40 rounded-3xl p-8 shadow-sm animate-in fade-in">
                        <h3 className="font-serif font-bold text-2xl text-slate-800 mb-6 flex items-center gap-2">
                            <Trophy className="text-amber-500" /> Trophy Case
                        </h3>
                        
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {BADGES.map(badge => {
                                const isUnlocked = user.badges.includes(badge.id);
                                return (
                                    <div key={badge.id} className={`relative group p-4 rounded-2xl border-2 flex flex-col items-center text-center transition-all ${isUnlocked ? 'bg-white border-slate-100 shadow-md' : 'bg-slate-100 border-transparent opacity-50 grayscale'}`}>
                                        <div className={`w-16 h-16 rounded-full flex items-center justify-center text-3xl mb-3 shadow-inner ${isUnlocked ? getRarityColor(badge.rarity) : 'bg-slate-300'} text-white`}>
                                            {badge.icon}
                                        </div>
                                        <h4 className="font-bold text-sm text-slate-800">{badge.name}</h4>
                                        <p className="text-[10px] text-slate-500 uppercase font-bold mt-1">{badge.rarity}</p>
                                        
                                        {/* Tooltip for description */}
                                        <div className="absolute inset-0 bg-black/90 text-white p-4 rounded-2xl flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 backdrop-blur-sm">
                                            <p className="text-xs font-medium leading-relaxed">{badge.description}</p>
                                            {isUnlocked && <div className="mt-2 text-[10px] uppercase text-green-400 font-bold flex items-center gap-1"><Sparkles size={10}/> Unlocked</div>}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                        
                        <div className="mt-6 flex justify-end">
                        <button className="flex items-center gap-2 text-sm font-bold text-indigo-600 hover:bg-indigo-50 px-4 py-2 rounded-lg transition-colors">
                            <Share2 size={16} /> Share Achievements
                        </button>
                        </div>
                    </div>

                    <div className="bg-white/60 backdrop-blur-md border border-white/40 rounded-3xl p-8 shadow-sm">
                        <div className="flex items-center gap-4 mb-6">
                            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-700">
                                <UserCheck size={24} />
                            </div>
                            <div>
                                <h3 className="text-xl font-bold text-slate-800">Identity Archetype</h3>
                                <p className="text-sm text-slate-500">Select the visual theme that resonates with your inner self.</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {AVATARS.map(avatar => (
                            <button
                                key={avatar.id}
                                onClick={() => handleAvatarPresetChange(avatar.id)}
                                className={`relative p-4 rounded-2xl border-2 transition-all text-left group overflow-hidden ${
                                user.avatarId === avatar.id && !user.customAvatarUrl
                                    ? 'border-slate-800 bg-slate-50 shadow-md' 
                                    : 'border-transparent bg-white hover:border-slate-200'
                                }`}
                            >
                                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${avatar.gradient} flex items-center justify-center text-white mb-3 shadow-sm group-hover:scale-110 transition-transform`}>
                                    {getIcon(avatar.iconName)}
                                </div>
                                <h4 className="font-bold text-xs text-slate-800">{avatar.name}</h4>
                                {user.avatarId === avatar.id && !user.customAvatarUrl && (
                                    <div className="absolute top-2 right-2 w-2 h-2 bg-green-500 rounded-full ring-2 ring-white"></div>
                                )}
                            </button>
                            ))}
                        </div>
                    </div>

                    <div className="bg-white/60 backdrop-blur-md border border-white/40 rounded-3xl p-8 shadow-sm flex justify-between items-center">
                        <div className="flex items-center gap-4">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${user.notificationsEnabled ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                                {user.notificationsEnabled ? <Bell size={24} /> : <BellOff size={24} />}
                            </div>
                            <div>
                                <h3 className="font-bold text-slate-800">Mindful Nudges</h3>
                                <p className="text-xs text-slate-500">Daily reminders for mental check-ins.</p>
                            </div>
                        </div>
                        
                        <button
                            onClick={toggleNotifications}
                            disabled={isNotifLoading}
                            className={`px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                                user.notificationsEnabled 
                                ? 'bg-slate-200 text-slate-700 hover:bg-slate-300' 
                                : 'bg-slate-800 text-white hover:bg-slate-900 shadow-lg shadow-slate-500/20'
                            }`}
                        >
                            {user.notificationsEnabled ? 'Disable' : 'Enable'}
                        </button>
                    </div>

                    <div className="text-center pt-4">
                        <button 
                            onClick={logout}
                            className="text-red-500 hover:text-red-700 font-medium underline decoration-red-200 hover:decoration-red-500 transition-all"
                        >
                            Sign Out of Mind Haven
                        </button>
                    </div>
                </>
            )}

        </div>
      </div>

      {/* Avatar Studio Modal */}
      {isAvatarModalOpen && (
        <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xl flex items-center justify-center p-4 animate-in fade-in duration-300">
             <div className="bg-white/90 w-full max-w-lg rounded-[2rem] p-8 shadow-2xl relative border border-white/20 backdrop-blur-xl transform transition-all scale-100 animate-in zoom-in-95 duration-300">
                <button 
                    onClick={() => setIsAvatarModalOpen(false)} 
                    className="absolute top-4 right-4 p-2 hover:bg-slate-100 rounded-full text-slate-500 hover:text-slate-900 transition-colors"
                >
                    <X size={24}/>
                </button>
                
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 mb-4 shadow-lg shadow-purple-500/30 text-white transform -rotate-6">
                        <ImageIcon size={32} />
                    </div>
                    <h3 className="text-3xl font-black text-slate-800 tracking-tight">Avatar Studio</h3>
                    <p className="text-slate-500 mt-2 text-sm font-medium">Create a persona that represents your inner world.</p>
                </div>
                
                <div className="space-y-8">
                    {/* Option 1: Upload */}
                    <div 
                        className="border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center hover:border-indigo-500 hover:bg-indigo-50/50 transition-all cursor-pointer bg-slate-50/50 group relative overflow-hidden" 
                        onClick={() => fileInputRef.current?.click()}
                    >
                         <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
                         <Upload className="mx-auto text-slate-400 group-hover:text-indigo-500 mb-3 transition-colors transform group-hover:-translate-y-1 duration-300" size={32} />
                         <p className="font-bold text-slate-700 relative z-10">Upload Image</p>
                         <p className="text-xs text-slate-400 mt-1 relative z-10">JPG or PNG from your device</p>
                         <input type="file" ref={fileInputRef} onChange={handleFileUpload} accept="image/*" className="hidden" />
                    </div>

                    <div className="flex items-center gap-3 text-slate-400 text-[10px] font-bold uppercase tracking-widest">
                         <div className="h-px bg-slate-200 flex-1"></div>
                         OR CREATE WITH AI
                         <div className="h-px bg-slate-200 flex-1"></div>
                    </div>

                    {/* Option 2: AI Gen */}
                    <div className="bg-white p-1 rounded-2xl shadow-sm border border-slate-200">
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-2 pl-2 pt-2 tracking-wide">Describe your avatar</label>
                        <div className="flex gap-2 p-1">
                            <input 
                              value={avatarPrompt} 
                              onChange={(e) => setAvatarPrompt(e.target.value)}
                              placeholder="e.g. A wise owl in a library, digital art..." 
                              className="flex-1 p-3 rounded-xl bg-slate-50 border-none outline-none focus:ring-2 focus:ring-indigo-100 transition-all text-sm text-slate-700 placeholder-slate-400"
                              onKeyDown={(e) => e.key === 'Enter' && handleAiGenerateAvatar()}
                            />
                            <button 
                                onClick={handleAiGenerateAvatar}
                                disabled={!avatarPrompt || isGeneratingAvatar}
                                className="p-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-500/25 disabled:opacity-50 hover:scale-105 active:scale-95 transition-all flex items-center justify-center w-12 h-12"
                            >
                                {isGeneratingAvatar ? <Loader2 className="animate-spin" size={20} /> : <Sparkles size={20} />}
                            </button>
                        </div>
                    </div>
                    
                    <p className="text-center text-[10px] text-slate-400">
                        AI Generation uses <span className="font-bold text-indigo-400">Gemini Imagen</span> to create unique art based on your prompt.
                    </p>
                </div>
             </div>
        </div>
      )}
    </div>
  );
};

export default Profile;
