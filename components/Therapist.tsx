
import React, { useState, useRef, useEffect } from 'react';
import { generateTherapyResponse, generateImage, generateVideo, generateSpeechFromText, generateAudioScript } from '../services/gemini';
import { Send, Sparkles, Image as ImageIcon, Video as VideoIcon, Loader2, Volume2, VolumeX, Mic, MicOff, Trash2, CheckCheck, Search, Settings, Palette, X, Music, Check, User, Play, Square, AudioLines, RotateCcw } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { AppTheme, ChatMessage, VOICES, VoiceProfile, ChatPreferences } from '../types';

const DEFAULT_CHAT_PREFS: ChatPreferences = {
   userBubbleColor: '#1e293b',
   userTextColor: '#ffffff',
   modelBubbleColor: '#ffffff',
   modelTextColor: '#334155',
   borderRadius: 16
};

const Therapist: React.FC = () => {
  const { theme } = useTheme();
  const { user, updateUser, triggerEvent } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMediaLoading, setIsMediaLoading] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState<VoiceProfile>(VOICES[0]);
  const [isSpeechEnabled, setIsSpeechEnabled] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isListening, setIsListening] = useState(false);
  
  // New State for features
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchActive, setIsSearchActive] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<'appearance' | 'voice'>('appearance');
  const [chatPrefs, setChatPrefs] = useState<ChatPreferences>(DEFAULT_CHAT_PREFS);

  // Voice Preview State
  const [previewVoiceId, setPreviewVoiceId] = useState<string | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);
  const previewAudioRef = useRef<HTMLAudioElement>(new Audio());

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(new Audio());
  const recognitionRef = useRef<any>(null);
  const hasInitialized = useRef(false);

  // Load history and prefs on mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('mindhaven_chat_history');
    if (savedHistory && user) {
       setMessages(JSON.parse(savedHistory));
       hasInitialized.current = true;
    } else if (user && !hasInitialized.current) {
      const initialMsg: ChatMessage = { 
        id: 'init', 
        role: 'model', 
        text: `Hello ${user.name}, I'm Mind Haven. I'm your truthful friend here to support you. How are you feeling today?`,
        timestamp: new Date().toISOString(),
        read: true
      };
      setMessages([initialMsg]);
      hasInitialized.current = true;
    }

    // Load chat preferences if they exist in user profile
    if (user?.chatPreferences) {
        setChatPrefs(user.chatPreferences);
    }

    // Load persisted voice selection
    const savedVoiceId = localStorage.getItem('mindhaven_voice_id');
    if (savedVoiceId) {
      const voice = VOICES.find(v => v.id === savedVoiceId);
      if (voice) setSelectedVoice(voice);
    }
  }, [user]);

  // Save history on change
  useEffect(() => {
     if (messages.length > 0 && user) {
        localStorage.setItem('mindhaven_chat_history', JSON.stringify(messages));
     }
  }, [messages, user]);

  // Save prefs to user when changed
  const updateChatPrefs = (newPrefs: Partial<ChatPreferences>) => {
      const updated = { ...chatPrefs, ...newPrefs };
      setChatPrefs(updated);
      if (user) {
          updateUser({ chatPreferences: updated });
      }
  };

  const handleVoiceSelect = (voice: VoiceProfile) => {
    setSelectedVoice(voice);
    localStorage.setItem('mindhaven_voice_id', voice.id);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading, isMediaLoading]);

  const playTextToSpeech = async (text: string) => {
    if (!isSpeechEnabled) return;
    
    setIsPlaying(true);
    const cleanText = text.replace(/[*#]/g, '');
    
    const base64Audio = await generateSpeechFromText(cleanText, selectedVoice.geminiVoiceName);
    if (base64Audio) {
        const audioSrc = `data:audio/mp3;base64,${base64Audio}`;
        audioRef.current.src = audioSrc;
        audioRef.current.play();
        audioRef.current.onended = () => setIsPlaying(false);
    } else {
        setIsPlaying(false);
    }
  };

  const handleVoicePreview = async (e: React.MouseEvent, voice: VoiceProfile) => {
    e.stopPropagation();

    // Stop current preview if playing
    if (previewVoiceId === voice.id) {
        previewAudioRef.current.pause();
        previewAudioRef.current.currentTime = 0;
        setPreviewVoiceId(null);
        return;
    }

    // Stop any other playing audio
    previewAudioRef.current.pause();
    setIsPreviewLoading(true);
    setPreviewVoiceId(voice.id);

    try {
        const sampleText = `Hello, I am ${voice.name}. I am here to listen and support you.`;
        const base64Audio = await generateSpeechFromText(sampleText, voice.geminiVoiceName);
        
        if (base64Audio) {
            const audioSrc = `data:audio/mp3;base64,${base64Audio}`;
            previewAudioRef.current.src = audioSrc;
            previewAudioRef.current.play();
            previewAudioRef.current.onended = () => {
                setPreviewVoiceId(null);
            };
        } else {
            setPreviewVoiceId(null);
        }
    } catch (error) {
        console.error("Preview Error", error);
        setPreviewVoiceId(null);
    } finally {
        setIsPreviewLoading(false);
    }
  };

  const toggleListening = () => {
    if (isListening) {
        recognitionRef.current?.stop();
        setIsListening(false);
        return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
        alert("Your browser does not support voice input.");
        return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = (event: any) => {
        console.error("Speech recognition error", event.error);
        setIsListening(false);
    };
    
    recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInput(prev => (prev + ' ' + transcript).trim());
    };
    
    recognitionRef.current = recognition;
    recognition.start();
  };

  const clearHistory = () => {
      if (window.confirm("Are you sure you want to clear your chat history?")) {
          setMessages([]);
          localStorage.removeItem('mindhaven_chat_history');
          hasInitialized.current = false;
           setMessages([{ 
             id: 'init_' + Date.now(), 
             role: 'model', 
             text: `Hello ${user?.name}. Fresh start. How are you feeling?`,
             timestamp: new Date().toISOString(),
             read: true
           }]);
      }
  };

  const formatTime = (isoString?: string) => {
    if (!isoString) return '';
    return new Date(isoString).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMsg: ChatMessage = { 
      id: Date.now().toString(), 
      role: 'user', 
      text: input,
      timestamp: new Date().toISOString(),
      read: false
    };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    // Simulate Read Receipt delay
    setTimeout(() => {
        setMessages(prev => prev.map(m => m.id === userMsg.id ? { ...m, read: true } : m));
    }, 1500);

    let fullResponse = "";

    try {
      const history = messages
        .filter(m => m.text.trim().length > 0)
        .map(m => ({
          role: m.role,
          parts: [{ text: m.text }]
        }));

      const stream = await generateTherapyResponse(history, userMsg.text);
      
      const botMsgId = (Date.now() + 1).toString();
      const botMsg: ChatMessage = {
        id: botMsgId,
        role: 'model',
        text: '',
        timestamp: new Date().toISOString(),
        read: true
      };
      setMessages(prev => [...prev, botMsg]);

      for await (const chunk of stream) {
        const chunkText = chunk.text || '';
        fullResponse += chunkText;
        setMessages(prev => prev.map(m => 
          m.id === botMsgId ? { ...m, text: m.text + chunkText } : m
        ));
      }

      if (isSpeechEnabled) {
          playTextToSpeech(fullResponse);
      }

    } catch (error) {
      console.error("Therapy Error:", error);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: "I'm having trouble connecting to my thoughts right now. Please try again in a moment.", timestamp: new Date().toISOString(), read: true }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleMediaGenerate = async (type: 'image' | 'video' | 'audio') => {
    if (!input.trim()) {
        alert(`Please type a description for the ${type} first.`);
        return;
    }
    
    const prompt = input;
    setInput('');
    setIsMediaLoading(true);
    
    const userMsg: ChatMessage = { 
      id: Date.now().toString(), 
      role: 'user', 
      text: `Generate ${type}: ${prompt}`,
      timestamp: new Date().toISOString(),
      read: true
    };
    setMessages(prev => [...prev, userMsg]);

    try {
        let url: string | null = null;
        if (type === 'image') {
            url = await generateImage(prompt);
        } else if (type === 'video') {
            url = await generateVideo(prompt);
        } else if (type === 'audio') {
            const script = await generateAudioScript('Music', selectedVoice.name, prompt);
            const audioBase64 = await generateSpeechFromText(script, selectedVoice.geminiVoiceName);
            if (audioBase64) {
                url = `data:audio/mp3;base64,${audioBase64}`;
            }
        }

        if (url) {
            const botMsg: ChatMessage = { 
                id: Date.now().toString(), 
                role: 'model', 
                text: `Here is the ${type} you asked for.`,
                mediaUrl: url,
                mediaType: type,
                timestamp: new Date().toISOString(),
                read: true
            };
            setMessages(prev => [...prev, botMsg]);
            triggerEvent('game'); // Reward
            
            if (isSpeechEnabled && type !== 'audio') playTextToSpeech(botMsg.text);
        } else {
            setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: `I tried to create that ${type}, but something went wrong. Perhaps try a different description?`, timestamp: new Date().toISOString(), read: true }]);
        }
    } catch (e) {
        console.error(e);
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: "I encountered an error generating the media.", timestamp: new Date().toISOString(), read: true }]);
    } finally {
        setIsMediaLoading(false);
    }
  };

  const getBubbleStyle = (role: 'user' | 'model') => {
    const borderRadius = `${chatPrefs.borderRadius}px`;
    
    if (role === 'user') {
        return {
            backgroundColor: chatPrefs.userBubbleColor,
            color: chatPrefs.userTextColor,
            borderRadius: `${borderRadius} ${borderRadius} 2px ${borderRadius}`
        };
    } else {
        return {
            backgroundColor: chatPrefs.modelBubbleColor,
            color: chatPrefs.modelTextColor,
            borderRadius: `${borderRadius} ${borderRadius} ${borderRadius} 2px`,
            border: `1px solid ${theme === AppTheme.MIDNIGHT ? '#334155' : '#e2e8f0'}`
        };
    }
  };

  const filteredMessages = searchQuery 
      ? messages.filter(m => m.text.toLowerCase().includes(searchQuery.toLowerCase()))
      : messages;

  const highlightText = (text: string, highlight: string) => {
      if (!highlight.trim()) {
          return text;
      }
      const regex = new RegExp(`(${highlight})`, "gi");
      const parts = text.split(regex);
      return parts.map((part, i) => 
          regex.test(part) ? <span key={i} className="bg-yellow-300 text-black font-bold px-0.5 rounded">{part}</span> : part
      );
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] rounded-3xl overflow-hidden border border-white/20 shadow-2xl backdrop-blur-lg bg-white/10 transition-all relative">
      
      {isSettingsOpen && (
          <div className="absolute inset-0 z-50 bg-black/20 backdrop-blur-sm flex items-center justify-center animate-in fade-in">
              <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-white/20 relative flex flex-col max-h-[90vh]">
                  <div className="flex items-center justify-between p-6 border-b border-slate-100">
                    <h3 className="text-xl font-bold flex items-center gap-2 text-slate-800">
                        <Settings className="text-purple-500" size={20} /> Settings
                    </h3>
                    <button onClick={() => setIsSettingsOpen(false)} className="p-1 rounded-full hover:bg-slate-100 text-slate-500">
                        <X size={20} />
                    </button>
                  </div>
                  
                  {/* Settings Tabs */}
                  <div className="flex border-b border-slate-100 px-6">
                    <button 
                        onClick={() => setSettingsTab('appearance')} 
                        className={`py-3 px-4 text-sm font-bold border-b-2 transition-colors ${settingsTab === 'appearance' ? 'border-purple-500 text-purple-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                    >
                        Appearance
                    </button>
                    <button 
                        onClick={() => setSettingsTab('voice')} 
                        className={`py-3 px-4 text-sm font-bold border-b-2 transition-colors ${settingsTab === 'voice' ? 'border-purple-500 text-purple-600' : 'border-transparent text-slate-400 hover:text-slate-600'}`}
                    >
                        Voice Persona
                    </button>
                  </div>

                  <div className="p-6 overflow-y-auto scrollbar-hide">
                    {settingsTab === 'appearance' ? (
                        <div className="space-y-4 animate-in slide-in-from-right-2">
                            
                            {/* Live Preview */}
                            <div className="bg-slate-50 p-4 rounded-xl mb-4 border border-slate-100">
                                <p className="text-[10px] uppercase text-slate-400 font-bold mb-3 text-center tracking-widest">Live Preview</p>
                                <div className="flex flex-col gap-3">
                                    <div className="flex justify-end">
                                        <div style={{ backgroundColor: chatPrefs.userBubbleColor, color: chatPrefs.userTextColor, borderRadius: `${chatPrefs.borderRadius}px ${chatPrefs.borderRadius}px 2px ${chatPrefs.borderRadius}px` }} className="px-3 py-2 text-xs max-w-[85%] shadow-sm transition-all duration-200">
                                            This is how your messages will look.
                                        </div>
                                    </div>
                                    <div className="flex justify-start">
                                        <div style={{ backgroundColor: chatPrefs.modelBubbleColor, color: chatPrefs.modelTextColor, borderRadius: `${chatPrefs.borderRadius}px ${chatPrefs.borderRadius}px ${chatPrefs.borderRadius}px 2px` }} className="px-3 py-2 text-xs max-w-[85%] shadow-sm border border-slate-200 transition-all duration-200">
                                            And this is how I will appear to you.
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold uppercase text-slate-500 mb-2 block">User Bubble Color</label>
                                <div className="flex items-center gap-2">
                                    <input type="color" value={chatPrefs.userBubbleColor} onChange={(e) => updateChatPrefs({ userBubbleColor: e.target.value })} className="w-8 h-8 rounded cursor-pointer border-none" />
                                    <input type="text" value={chatPrefs.userBubbleColor} onChange={(e) => updateChatPrefs({ userBubbleColor: e.target.value })} className="text-xs p-2 bg-slate-50 border rounded flex-1 font-mono text-slate-600" />
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold uppercase text-slate-500 mb-2 block">User Text Color</label>
                                <div className="flex items-center gap-2">
                                    <input type="color" value={chatPrefs.userTextColor} onChange={(e) => updateChatPrefs({ userTextColor: e.target.value })} className="w-8 h-8 rounded cursor-pointer border-none" />
                                    <input type="text" value={chatPrefs.userTextColor} onChange={(e) => updateChatPrefs({ userTextColor: e.target.value })} className="text-xs p-2 bg-slate-50 border rounded flex-1 font-mono text-slate-600" />
                                </div>
                            </div>
                            
                            <div className="h-px bg-slate-100 my-2"></div>

                            <div>
                                <label className="text-xs font-bold uppercase text-slate-500 mb-2 block">Mind Haven Bubble</label>
                                <div className="flex items-center gap-2">
                                    <input type="color" value={chatPrefs.modelBubbleColor} onChange={(e) => updateChatPrefs({ modelBubbleColor: e.target.value })} className="w-8 h-8 rounded cursor-pointer border-none" />
                                    <input type="text" value={chatPrefs.modelBubbleColor} onChange={(e) => updateChatPrefs({ modelBubbleColor: e.target.value })} className="text-xs p-2 bg-slate-50 border rounded flex-1 font-mono text-slate-600" />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold uppercase text-slate-500 mb-2 block">Mind Haven Text Color</label>
                                <div className="flex items-center gap-2">
                                    <input type="color" value={chatPrefs.modelTextColor} onChange={(e) => updateChatPrefs({ modelTextColor: e.target.value })} className="w-8 h-8 rounded cursor-pointer border-none" />
                                    <input type="text" value={chatPrefs.modelTextColor} onChange={(e) => updateChatPrefs({ modelTextColor: e.target.value })} className="text-xs p-2 bg-slate-50 border rounded flex-1 font-mono text-slate-600" />
                                </div>
                            </div>
                            
                            <div>
                                <div className="flex justify-between mb-2">
                                    <label className="text-xs font-bold uppercase text-slate-500">Bubble Roundness</label>
                                    <span className="text-xs font-bold text-indigo-500 bg-indigo-50 px-1.5 rounded">{chatPrefs.borderRadius}px</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="4" 
                                    max="24" 
                                    step="2" 
                                    value={chatPrefs.borderRadius} 
                                    onChange={(e) => updateChatPrefs({ borderRadius: parseInt(e.target.value) })}
                                    className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-500" 
                                />
                            </div>
                            
                            <div className="pt-2 border-t border-slate-100">
                                <button 
                                    onClick={() => updateChatPrefs(DEFAULT_CHAT_PREFS)}
                                    className="w-full py-2 flex items-center justify-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
                                >
                                    <RotateCcw size={14} /> Reset to Defaults
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-3 animate-in slide-in-from-right-2">
                            <p className="text-xs text-slate-500 mb-3">Choose a voice profile for your companion. Tap the avatar to preview.</p>
                            {VOICES.map(voice => (
                                <div 
                                   key={voice.id} 
                                   onClick={() => handleVoiceSelect(voice)}
                                   className={`w-full p-3 rounded-xl border flex items-center justify-between transition-all group cursor-pointer relative overflow-hidden ${selectedVoice.id === voice.id ? 'bg-purple-50 border-purple-200 ring-1 ring-purple-200 shadow-md' : 'border-slate-100 hover:bg-slate-50 hover:shadow-sm'}`}
                                >
                                   {selectedVoice.id === voice.id && <div className="absolute left-0 top-0 bottom-0 w-1 bg-purple-500"></div>}
                                   <div className="flex items-center gap-3 overflow-hidden flex-1">
                                      <div 
                                        className={`relative w-12 h-12 shrink-0 rounded-full flex items-center justify-center text-white font-bold bg-gradient-to-br ${voice.gender === 'Female' ? 'from-pink-400 to-rose-500' : 'from-blue-400 to-cyan-500'} shadow-sm hover:scale-105 transition-transform`}
                                        onClick={(e) => handleVoicePreview(e, voice)}
                                        title="Click to Preview Voice"
                                      >
                                         {/* Overlay Play Icon on Hover or Playing */}
                                         <div className={`absolute inset-0 bg-black/30 rounded-full flex items-center justify-center transition-opacity cursor-pointer ${previewVoiceId === voice.id ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                                            {isPreviewLoading && previewVoiceId === voice.id ? (
                                                <Loader2 size={18} className="animate-spin text-white" />
                                            ) : previewVoiceId === voice.id ? (
                                                <Square size={18} className="text-white fill-white" />
                                            ) : (
                                                <Play size={18} className="text-white fill-white ml-0.5" />
                                            )}
                                         </div>
                                         {/* Initial when not hovering */}
                                         <span className={`text-lg transition-opacity ${previewVoiceId === voice.id ? 'opacity-0' : 'group-hover:opacity-0'}`}>{voice.name[0]}</span>
                                      </div>
                                      
                                      <div className="flex-1 overflow-hidden">
                                         <div className="flex items-center justify-between pr-2">
                                             <div className="flex items-center gap-2">
                                                <span className={`font-bold text-sm ${selectedVoice.id === voice.id ? 'text-purple-700' : 'text-slate-800'}`}>{voice.name}</span>
                                                <span className="text-[10px] font-bold bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded uppercase">{voice.gender}</span>
                                             </div>
                                         </div>
                                         <div className="text-xs text-slate-500 truncate">{voice.description}</div>
                                         <div className="flex items-center gap-2 mt-1">
                                            <span className="text-[10px] text-slate-400 uppercase tracking-wide bg-slate-50 px-1.5 rounded border border-slate-100">{voice.accent} Accent</span>
                                            {previewVoiceId === voice.id && (
                                                <div className="flex items-center gap-1 bg-purple-100 px-2 py-0.5 rounded-full">
                                                    <div className="w-0.5 bg-purple-500 h-2 animate-pulse"></div>
                                                    <div className="w-0.5 bg-purple-500 h-3 animate-pulse delay-75"></div>
                                                    <div className="w-0.5 bg-purple-500 h-2 animate-pulse delay-150"></div>
                                                    <span className="text-[9px] font-bold text-purple-600">Playing</span>
                                                </div>
                                            )}
                                         </div>
                                      </div>
                                   </div>
                                   {selectedVoice.id === voice.id && (
                                       <div className="bg-purple-500 text-white rounded-full p-1.5 shadow-sm animate-in zoom-in duration-300">
                                           <Check size={14} />
                                       </div>
                                   )}
                                </div>
                            ))}
                        </div>
                    )}
                  </div>
              </div>
          </div>
      )}

      {/* Header */}
      <div className="p-4 border-b border-white/10 flex items-center justify-between bg-white/5">
        <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-teal-400 to-emerald-600 flex items-center justify-center text-white shadow-lg relative">
            <Sparkles size={18} />
            {isPlaying && (
                <span className="absolute -bottom-1 -right-1 flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                </span>
            )}
            </div>
            <div>
            <h2 className="font-serif font-bold leading-none mb-1">Mind Haven</h2>
            <p className="text-xs opacity-70 flex items-center gap-1">
                <span className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-green-400 animate-pulse' : 'bg-slate-400'}`}></span>
                {isPlaying ? 'Speaking...' : 'Truthful Friend'}
            </p>
            </div>
        </div>

        <div className="flex items-center gap-1">
             {isSearchActive ? (
                 <div className="flex items-center bg-white/10 rounded-lg px-2 py-1 animate-in slide-in-from-right fade-in">
                    <input 
                        autoFocus
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Find in chat..."
                        className="bg-transparent text-sm text-white outline-none w-32"
                    />
                    <button onClick={() => {setIsSearchActive(false); setSearchQuery('');}} className="ml-1 text-white/60 hover:text-white"><X size={14}/></button>
                 </div>
             ) : (
                 <button onClick={() => setIsSearchActive(true)} className="p-2 rounded-full hover:bg-white/10 text-slate-500 hover:text-white transition-colors" title="Search Chat">
                    <Search size={18} />
                 </button>
             )}

             <button onClick={() => { setIsSettingsOpen(true); setSettingsTab('appearance'); }} className="p-2 rounded-full hover:bg-white/10 text-slate-500 hover:text-white transition-colors" title="Appearance">
                <Settings size={18} />
             </button>

             <button 
                onClick={clearHistory}
                className="p-2 rounded-full hover:bg-white/10 text-slate-500 hover:text-red-400 transition-colors"
                title="Clear History"
             >
                <Trash2 size={18} />
             </button>
             <div className="h-6 w-px bg-white/10 mx-1"></div>
             
             {/* Voice Button */}
             <button 
                onClick={() => { setSettingsTab('voice'); setIsSettingsOpen(true); }}
                className="flex items-center gap-2 px-2 py-1 rounded-lg hover:bg-white/10 transition-colors group"
                title="Change Voice Persona"
             >
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white bg-gradient-to-br ${selectedVoice.gender === 'Female' ? 'from-pink-400 to-rose-500' : 'from-blue-400 to-cyan-500'} shadow-sm`}>
                    {selectedVoice.name[0]}
                </div>
                <span className="text-xs font-medium opacity-80 group-hover:opacity-100 max-w-[80px] truncate hidden sm:block">{selectedVoice.name}</span>
             </button>

             <button 
               onClick={() => setIsSpeechEnabled(!isSpeechEnabled)}
               className={`p-2 rounded-full transition-all ${isSpeechEnabled ? 'bg-green-500/20 text-green-600' : 'hover:bg-white/10 opacity-60'}`}
               title={isSpeechEnabled ? "Mute Voice" : "Enable Voice"}
             >
               {isSpeechEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
             </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-6 scrollbar-hide bg-black/5">
        {filteredMessages.length === 0 && searchQuery && (
            <div className="text-center opacity-50 mt-10">No messages found matching "{searchQuery}"</div>
        )}

        {filteredMessages.map((msg, idx) => (
          <div key={msg.id} className={`group w-full flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} animate-in slide-in-from-bottom-2 mb-2`}>
            
            {/* Message Row with Hover Timestamp */}
            <div className={`relative max-w-[85%] lg:max-w-[70%] flex items-end gap-2 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                
                {/* Hover Timestamp Side Label */}
                <span className={`
                    absolute top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none select-none
                    ${msg.role === 'user' ? 'right-full mr-3' : 'left-full ml-3'}
                `}>
                    {new Date(msg.timestamp || Date.now()).toLocaleTimeString([], { weekday: 'short', hour: 'numeric', minute: '2-digit' })}
                </span>

                <div 
                    className={`p-4 shadow-sm transition-all hover:shadow-md relative z-10 group-hover:scale-[1.01] duration-200`}
                    style={getBubbleStyle(msg.role)}
                >
                  <p className="leading-relaxed whitespace-pre-wrap text-sm lg:text-base">
                      {highlightText(msg.text, searchQuery)}
                  </p>
                </div>
            </div>
            
            {/* Render Media */}
            {msg.mediaUrl && (
                <div className={`mt-2 max-w-sm rounded-xl overflow-hidden border-2 border-white/20 shadow-lg relative z-10 ${msg.role === 'user' ? 'mr-1' : 'ml-1'}`}>
                    {msg.mediaType === 'image' && <img src={msg.mediaUrl} alt="Generated" className="w-full h-auto" />}
                    {msg.mediaType === 'video' && <video src={msg.mediaUrl} controls className="w-full h-auto" />}
                    {msg.mediaType === 'audio' && (
                        <div className="bg-white/10 backdrop-blur-md p-3 flex flex-col items-center gap-2 min-w-[200px]">
                            <div className="text-xs opacity-70 flex items-center gap-1 w-full"><AudioLines size={12}/> Generated Audio</div>
                            <audio src={msg.mediaUrl} controls className="w-full h-8" />
                        </div>
                    )}
                </div>
            )}
            
            {/* Persistent Small Timestamp & Status */}
            <div className={`flex items-center gap-1 mt-1 px-1 select-none ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <span className="text-[10px] opacity-40 font-medium" title={new Date(msg.timestamp || '').toLocaleString()}>
                    {msg.role === 'model' && 'Mind Haven • '}
                    {formatTime(msg.timestamp)}
                </span>
                {msg.role === 'user' && (
                     <div className="flex items-center" title={msg.read ? "Read" : "Sent"}>
                        <CheckCheck size={14} className={msg.read ? "text-cyan-500 opacity-100" : "text-slate-400 opacity-50"} />
                     </div>
                )}
            </div>
          </div>
        ))}
        
        {(isLoading || isMediaLoading) && (
          <div className="flex justify-start animate-in fade-in slide-in-from-bottom-2">
             <div className={`p-4 flex items-center gap-2`} style={getBubbleStyle('model')}>
               {isMediaLoading ? (
                   <>
                     <Loader2 className="animate-spin" size={16} />
                     <span className="text-xs opacity-70">Creating media...</span>
                   </>
               ) : (
                   <>
                     <div className="w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                     <div className="w-2 h-2 bg-current rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                     <div className="w-2 h-2 bg-current rounded-full animate-bounce"></div>
                   </>
               )}
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-white/5 border-t border-white/10 backdrop-blur-md">
        <form onSubmit={handleSubmit} className="relative flex items-end gap-2">
          <div className={`flex-1 rounded-2xl border transition-all flex flex-col ${
              (theme === AppTheme.MIDNIGHT || theme === AppTheme.FOREST) 
                ? 'bg-slate-800/50 border-slate-700 focus-within:border-indigo-500' 
                : 'bg-white/80 border-white/50 focus-within:border-slate-400 shadow-inner'
            } ${isListening ? 'ring-2 ring-red-400 border-red-400 bg-red-50/50' : ''}`}>
              
              {isListening && (
                 <div className="absolute top-0 left-0 right-0 bottom-0 bg-red-500/5 rounded-2xl pointer-events-none flex items-center justify-center z-10">
                     <div className="flex gap-1 items-center px-3 py-1 bg-white/90 rounded-full shadow-sm">
                        <span className="w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
                        <span className="text-xs font-bold text-red-500">Listening...</span>
                     </div>
                 </div>
              )}

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={isListening ? "Speak now..." : "Talk to your friend..."}
                className="w-full p-4 bg-transparent outline-none relative z-20"
              />
              <div className="flex justify-between items-center px-2 pb-2 relative z-20">
                 <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => handleMediaGenerate('image')}
                      disabled={!input.trim() || isLoading || isMediaLoading}
                      className="p-2 text-slate-500 hover:text-rose-500 hover:bg-slate-200/50 rounded-lg transition-all disabled:opacity-30"
                      title="Generate Image"
                    >
                      <ImageIcon size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMediaGenerate('video')}
                      disabled={!input.trim() || isLoading || isMediaLoading}
                      className="p-2 text-slate-500 hover:text-rose-500 hover:bg-slate-200/50 rounded-lg transition-all disabled:opacity-30"
                      title="Generate Video"
                    >
                      <VideoIcon size={18} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleMediaGenerate('audio')}
                      disabled={!input.trim() || isLoading || isMediaLoading}
                      className="p-2 text-slate-500 hover:text-rose-500 hover:bg-slate-200/50 rounded-lg transition-all disabled:opacity-30"
                      title="Generate Sound/Music"
                    >
                      <Music size={18} />
                    </button>
                    <div className="h-6 w-px bg-slate-200 mx-1"></div>
                    <button
                      type="button"
                      onClick={toggleListening}
                      className={`p-2 rounded-lg transition-all ${isListening ? 'text-red-500 bg-red-100 animate-pulse ring-1 ring-red-200' : 'text-slate-500 hover:text-rose-500 hover:bg-slate-200/50'}`}
                      title={isListening ? "Stop Listening" : "Voice Input"}
                    >
                      {isListening ? <MicOff size={18} /> : <Mic size={18} />}
                    </button>
                 </div>
              </div>
          </div>

          <button 
            type="submit" 
            disabled={!input.trim() || isLoading || isMediaLoading}
            className="p-4 mb-1 rounded-full bg-slate-800 text-white hover:bg-slate-700 disabled:opacity-50 transition-all shadow-lg hover:scale-105 active:scale-95"
          >
            <Send size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Therapist;
