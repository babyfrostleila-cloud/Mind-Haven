
import React, { useState, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { AppTheme } from '../types';
import { Wind, Cloud, Play, Pause, Flame, Star, Anchor, ArrowRight, Check, X, Sparkles, Brain, ArrowLeft, Compass, RefreshCw } from 'lucide-react';

// --- TYPES & DATA ---

type GameMode = 'menu' | 'breathing' | 'defusal' | 'cbt' | 'values';

const DISTORTIONS = [
  { id: 'fortune', name: "The Oracle's Curse", desc: "Predicting a negative future without evidence (Fortune Telling)." },
  { id: 'filter', name: "The Dark Lens", desc: "Seeing only the negative details while ignoring the positive (Filtering)." },
  { id: 'binary', name: "The Split World", desc: "Viewing things as either perfect or terrible, with no middle ground (All-or-Nothing)." },
  { id: 'emotion', name: "The Heavy Heart", desc: "Believing that because you feel something, it must be a fact (Emotional Reasoning)." },
  { id: 'mindread', name: "The Telepath", desc: "Assuming you know what others are thinking about you without proof (Mind Reading)." }
];

const CORE_VALUES = [
  "Creativity", "Family", "Freedom", "Growth", "Honesty", "Health", "Knowledge", "Peace", "Power", "Love", "Adventure", "Community"
];

// --- MAIN COMPONENT ---

const TherapeuticGames: React.FC = () => {
  const { theme } = useTheme();
  const [mode, setMode] = useState<GameMode>('menu');

  const goBack = () => setMode('menu');

  return (
    <div className="space-y-6 animate-in fade-in duration-500 h-full flex flex-col">
      
      {/* Header (Hidden inside games for immersion) */}
      {mode === 'menu' && (
        <header className="text-center lg:text-left mb-4">
          <h2 className="text-4xl font-fantasy font-bold mb-2 bg-clip-text text-transparent bg-gradient-to-r from-slate-800 to-slate-500">
            Mind Quests
          </h2>
          <p className="opacity-70 text-lg">Scientific tools disguised as magical journeys.</p>
        </header>
      )}

      {/* Game Area */}
      <div className="flex-1 relative min-h-[600px]">
        {mode === 'menu' ? (
          <GameMenu onSelect={setMode} />
        ) : (
          <div className="h-full rounded-[2.5rem] overflow-hidden relative shadow-2xl border border-white/20 animate-in zoom-in-95 duration-500 bg-slate-900">
             <button 
               onClick={goBack}
               className="absolute top-6 left-6 z-50 p-3 rounded-full bg-white/10 backdrop-blur-md hover:bg-white/20 text-white transition-all hover:scale-110 border border-white/10 group shadow-lg"
             >
               <ArrowLeft size={24} className="group-hover:-translate-x-1 transition-transform" />
             </button>
             
             {mode === 'breathing' && <BreathingExercise />}
             {mode === 'defusal' && <DefusalExercise />}
             {mode === 'cbt' && <CBTAlchemist />}
             {mode === 'values' && <ValuesConstellation />}
          </div>
        )}
      </div>
    </div>
  );
};

// --- MENU COMPONENT ---

const GameMenu: React.FC<{ onSelect: (m: GameMode) => void }> = ({ onSelect }) => {
  const { getGlassStyles } = useTheme();
  
  const quests = [
    { 
      id: 'cbt', 
      title: "The Alchemist", 
      subtitle: "Transmute Negative Thoughts", 
      icon: Flame, 
      color: "from-orange-400 to-red-600", 
      shadow: "shadow-orange-500/20",
      desc: "A CBT-based journey to identify specific cognitive distortions and transmute them into balanced, golden truths." 
    },
    { 
      id: 'values', 
      title: "Star Compass", 
      subtitle: "Connect with Core Values", 
      icon: Compass, 
      color: "from-indigo-400 to-purple-600", 
      shadow: "shadow-indigo-500/20",
      desc: "An Acceptance & Commitment Therapy (ACT) exercise to visualize your guiding stars and re-align your life's direction." 
    },
    { 
      id: 'breathing', 
      title: "Resonance", 
      subtitle: "Nervous System Reset", 
      icon: Wind, 
      color: "from-teal-400 to-emerald-600", 
      shadow: "shadow-emerald-500/20",
      desc: "Master the 4-7-8 breathing technique to instantly activate your parasympathetic nervous system and find calm." 
    },
    { 
      id: 'defusal', 
      title: "Cloud Dissolver", 
      subtitle: "Detach from Worries", 
      icon: Cloud, 
      color: "from-sky-400 to-blue-600", 
      shadow: "shadow-sky-500/20",
      desc: "Practice cognitive defusal by placing heavy thoughts onto passing clouds and watching them drift away harmlessly." 
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-2">
      {quests.map((q, idx) => (
        <button
          key={q.id}
          onClick={() => onSelect(q.id as GameMode)}
          className={`group relative p-8 rounded-[2.5rem] text-left transition-all duration-500 hover:scale-[1.02] hover:-translate-y-1 overflow-hidden border border-white/40 shadow-lg hover:shadow-2xl ${getGlassStyles()}`}
          style={{ animationDelay: `${idx * 100}ms` }}
        >
          {/* Dynamic ambient background */}
          <div className={`absolute top-0 right-0 w-64 h-64 bg-gradient-to-br ${q.color} opacity-[0.08] rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 group-hover:opacity-20 transition-opacity duration-500`}></div>
          
          <div className="relative z-10 flex flex-col h-full">
            {/* Header with Icon */}
            <div className="flex items-start justify-between mb-6">
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${q.color} flex items-center justify-center text-white shadow-lg group-hover:scale-110 group-hover:rotate-6 transition-transform duration-500`}>
                <q.icon size={32} />
              </div>
              <div className={`px-3 py-1 rounded-full bg-white/40 backdrop-blur-md text-[10px] font-black uppercase tracking-widest border border-white/20 text-slate-600 shadow-sm`}>
                Interactive
              </div>
            </div>

            <h3 className="text-3xl font-bold mb-1 text-slate-800 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-slate-800 group-hover:to-slate-600 transition-colors">{q.title}</h3>
            <p className="text-sm font-bold opacity-60 uppercase tracking-wider mb-4 text-slate-500">{q.subtitle}</p>
            <p className="text-base opacity-70 leading-relaxed mb-8 line-clamp-3 text-slate-700">{q.desc}</p>
            
            {/* Action Button (Reveal on Hover) */}
            <div className="mt-auto transition-all duration-500 ease-out opacity-0 translate-y-4 group-hover:opacity-100 group-hover:translate-y-0">
              <div className={`w-full py-4 rounded-xl bg-gradient-to-r ${q.color} text-white font-bold flex items-center justify-center gap-2 shadow-lg transform transition-transform hover:scale-[1.02]`}>
                 Begin Quest <ArrowRight size={20} />
              </div>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
};

// --- GAME 1: CBT ALCHEMIST ---

const CBTAlchemist: React.FC = () => {
  const { triggerEvent } = useAuth();
  const [step, setStep] = useState(0);
  const [thought, setThought] = useState('');
  const [distortion, setDistortion] = useState<string | null>(null);
  const [evidence, setEvidence] = useState('');
  const [balanced, setBalanced] = useState('');
  const [isTransmuting, setIsTransmuting] = useState(false);

  const handleTransmute = () => {
    setIsTransmuting(true);
    setTimeout(() => {
      setIsTransmuting(false);
      setStep(4);
      triggerEvent('game');
    }, 3000);
  };

  return (
    <div className="absolute inset-0 bg-slate-900 text-white flex items-center justify-center p-8">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
         <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-orange-600/20 blur-[100px] animate-pulse-slow"></div>
         <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-red-600/20 blur-[100px] animate-float"></div>
      </div>

      <div className="relative z-10 w-full max-w-2xl">
        {step === 0 && (
          <div className="text-center animate-in zoom-in duration-500">
            <div className="w-20 h-20 mx-auto bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center shadow-[0_0_40px_rgba(249,115,22,0.5)] mb-6">
              <Flame size={40} className="text-white animate-pulse" />
            </div>
            <h2 className="text-4xl font-fantasy font-bold mb-4">The Alchemist's Forge</h2>
            <p className="text-lg text-orange-100/80 mb-8 leading-relaxed">
              Identify the "Lead" (negative thought) weighing down your mind.<br/>
              We shall burn away the impurities and reveal the "Gold" (truth).
            </p>
            <div className="relative group">
                <input 
                  value={thought}
                  onChange={e => setThought(e.target.value)}
                  placeholder="What thought is troubling you?"
                  className="w-full bg-white/10 border border-white/20 rounded-2xl p-6 text-xl text-center outline-none focus:border-orange-500 focus:bg-white/15 transition-all placeholder-white/30 mb-8"
                />
            </div>
            {thought && (
              <button onClick={() => setStep(1)} className="px-10 py-4 bg-gradient-to-r from-orange-500 to-red-600 rounded-full font-bold text-lg shadow-[0_0_20px_rgba(234,88,12,0.4)] hover:scale-105 hover:shadow-[0_0_30px_rgba(234,88,12,0.6)] transition-all animate-in slide-in-from-bottom-4">
                Place in the Crucible
              </button>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="animate-in slide-in-from-right duration-500">
             <h3 className="text-3xl font-fantasy font-bold mb-2 text-center">Identify the Illusion</h3>
             <p className="text-center text-white/60 mb-8">How is your mind distorting reality?</p>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                {DISTORTIONS.map(d => (
                  <button 
                    key={d.id}
                    onClick={() => setDistortion(d.name)}
                    className={`p-4 rounded-xl border text-left transition-all ${distortion === d.name ? 'bg-orange-500 border-orange-400 text-white shadow-lg scale-105' : 'bg-white/5 border-white/10 hover:bg-white/10 hover:border-white/30'}`}
                  >
                    <div className="font-bold mb-1 flex items-center gap-2">
                        {distortion === d.name && <Check size={16} />} {d.name}
                    </div>
                    <div className="text-xs opacity-70 leading-snug">{d.desc}</div>
                  </button>
                ))}
             </div>
             <div className="flex justify-end">
                <button onClick={() => setStep(2)} disabled={!distortion} className="px-8 py-3 bg-white text-orange-900 rounded-full font-bold disabled:opacity-50 hover:bg-orange-50 transition-colors shadow-lg">
                  Reveal Truth
                </button>
             </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-in slide-in-from-right duration-500 text-center">
             <h3 className="text-3xl font-fantasy font-bold mb-4">Challenge the Lead</h3>
             <div className="bg-white/5 p-4 rounded-2xl mb-6 inline-block">
                 <p className="text-white/70 text-sm uppercase tracking-widest mb-1">Current Thought</p>
                 <p className="text-orange-300 italic text-xl font-serif">"{thought}"</p>
             </div>
             <p className="text-white/80 mb-4 text-lg">What is the evidence that this thought is <span className="font-bold text-red-400">NOT</span> 100% true?</p>
             <textarea
               value={evidence}
               onChange={e => setEvidence(e.target.value)}
               className="w-full h-32 bg-black/30 border border-white/20 rounded-2xl p-4 text-lg outline-none focus:border-orange-500 transition-colors mb-8 resize-none"
               placeholder="e.g., I have succeeded in the past, one mistake doesn't define me..."
             />
             <button onClick={() => setStep(3)} disabled={!evidence} className="px-8 py-4 bg-orange-600 hover:bg-orange-500 rounded-full font-bold shadow-lg transition-all">
               Prepare Transmutation
             </button>
          </div>
        )}

        {step === 3 && (
          <div className="animate-in slide-in-from-right duration-500 text-center">
             <h3 className="text-3xl font-fantasy font-bold mb-4 text-yellow-200">Create the Gold</h3>
             <p className="text-white/70 mb-6">Based on the evidence, what is a more <span className="text-white font-bold">truthful, balanced</span> thought?</p>
             <textarea
               value={balanced}
               onChange={e => setBalanced(e.target.value)}
               className="w-full h-40 bg-gradient-to-br from-yellow-900/20 to-orange-900/20 border border-yellow-500/30 rounded-2xl p-6 text-xl outline-none focus:border-yellow-400 mb-8 text-yellow-50 font-serif italic shadow-inner placeholder-yellow-500/30"
               placeholder="Write your new truth here..."
             />
             <button onClick={handleTransmute} disabled={!balanced} className="px-10 py-4 bg-gradient-to-r from-yellow-500 to-orange-600 rounded-full font-bold text-lg shadow-[0_0_30px_rgba(234,179,8,0.4)] hover:scale-105 transition-transform flex items-center gap-2 mx-auto text-white">
               <Sparkles size={20} /> Transmute
             </button>
          </div>
        )}

        {step === 4 && (
          <div className="text-center animate-in zoom-in duration-700">
             <div className="w-28 h-28 mx-auto bg-gradient-to-br from-yellow-300 to-yellow-500 rounded-full flex items-center justify-center shadow-[0_0_60px_rgba(234,179,8,0.6)] mb-8 relative">
                <Sparkles size={48} className="text-yellow-900 absolute top-2 right-4 animate-ping" />
                <Check size={56} className="text-yellow-900 relative z-10" />
             </div>
             <h2 className="text-5xl font-fantasy font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-yellow-100 to-orange-200 mb-6">Transmutation Complete</h2>
             <div className="bg-white/10 p-8 rounded-3xl backdrop-blur-md border border-yellow-500/30 shadow-2xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                    <div className="opacity-50 border-b md:border-b-0 md:border-r border-white/10 pb-4 md:pb-0 md:pr-4">
                        <p className="text-xs text-white uppercase tracking-widest mb-2">The Lead (Old)</p>
                        <p className="text-white line-through decoration-red-500 decoration-2">{thought}</p>
                    </div>
                    <div>
                        <p className="text-xs text-yellow-400 uppercase tracking-widest mb-2 font-bold">The Gold (New)</p>
                        <p className="text-2xl font-serif text-white leading-relaxed">"{balanced}"</p>
                    </div>
                </div>
             </div>
             <button onClick={() => {setStep(0); setThought(''); setBalanced(''); setEvidence(''); setDistortion(null);}} className="mt-12 flex items-center gap-2 mx-auto text-white/60 hover:text-white transition-colors px-6 py-2 rounded-full hover:bg-white/5">
               <RefreshCw size={16} /> Perform Another Alchemy
             </button>
          </div>
        )}

        {isTransmuting && (
          <div className="absolute inset-0 bg-orange-950/95 z-50 flex items-center justify-center flex-col backdrop-blur-sm animate-in fade-in duration-500">
             <div className="w-40 h-40 relative">
                <div className="absolute inset-0 border-4 border-orange-500 rounded-full animate-spin-3d blur-sm"></div>
                <div className="absolute inset-0 border-4 border-orange-500 rounded-full animate-spin-3d"></div>
                <div className="absolute inset-0 border-4 border-yellow-400 rounded-full animate-spin-3d-fast scale-75"></div>
                <div className="absolute inset-0 border-t-4 border-white rounded-full animate-spin scale-50"></div>
                <Flame size={48} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white animate-pulse" />
             </div>
             <p className="mt-8 font-fantasy text-2xl animate-pulse text-yellow-100 tracking-widest">Reshaping Neural Pathways...</p>
          </div>
        )}
      </div>
    </div>
  );
};

// --- GAME 2: VALUES CONSTELLATION ---

const ValuesConstellation: React.FC = () => {
  const { triggerEvent } = useAuth();
  const [selectedValues, setSelectedValues] = useState<string[]>([]);
  const [stage, setStage] = useState<'select' | 'visualize'>('select');

  const toggleValue = (v: string) => {
    if (selectedValues.includes(v)) {
      setSelectedValues(prev => prev.filter(i => i !== v));
    } else {
      if (selectedValues.length < 5) setSelectedValues(prev => [...prev, v]);
    }
  };
  
  const handleFormConstellation = () => {
      setStage('visualize');
      triggerEvent('game');
  };

  return (
    <div className="absolute inset-0 bg-indigo-950 overflow-hidden flex flex-col">
      {/* Star Background */}
      <div className="absolute inset-0">
        {[...Array(30)].map((_, i) => (
          <div key={i} className="absolute bg-white rounded-full animate-pulse" 
               style={{
                 top: `${Math.random() * 100}%`, 
                 left: `${Math.random() * 100}%`, 
                 width: Math.random() * 3 + 'px', 
                 height: Math.random() * 3 + 'px',
                 animationDuration: `${Math.random() * 3 + 2}s`,
                 opacity: Math.random() * 0.7 + 0.3
               }} 
          />
        ))}
      </div>

      <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-8">
         {stage === 'select' ? (
           <div className="max-w-4xl w-full text-center animate-in fade-in duration-700">
             <h2 className="text-4xl font-serif text-white font-bold mb-2">Illuminate Your Sky</h2>
             <p className="text-indigo-200 mb-8 text-lg">Select up to 5 core values that act as your guiding stars.</p>
             
             <div className="flex flex-wrap justify-center gap-4 mb-12 max-w-3xl mx-auto">
               {CORE_VALUES.map(v => (
                 <button
                   key={v}
                   onClick={() => toggleValue(v)}
                   className={`px-6 py-3 rounded-full border-2 transition-all duration-300 font-medium text-sm md:text-base ${
                     selectedValues.includes(v) 
                       ? 'bg-white text-indigo-900 border-white shadow-[0_0_20px_rgba(255,255,255,0.5)] scale-110' 
                       : 'bg-white/5 text-indigo-200 border-white/10 hover:bg-white/10 hover:border-white/30'
                   }`}
                 >
                   {v}
                 </button>
               ))}
             </div>

             <button 
               onClick={handleFormConstellation}
               disabled={selectedValues.length === 0}
               className="px-10 py-4 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-400 hover:to-purple-400 text-white rounded-full font-bold shadow-lg disabled:opacity-30 transition-all flex items-center gap-2 mx-auto hover:scale-105"
             >
               Form Constellation <ArrowRight size={18} />
             </button>
           </div>
         ) : (
           <div className="w-full h-full relative animate-in zoom-in duration-1000">
              <div className="absolute top-8 left-1/2 -translate-x-1/2 text-center z-20">
                 <h3 className="text-white font-fantasy text-2xl tracking-[0.5em] shadow-black drop-shadow-lg">YOUR NORTH STARS</h3>
                 <button onClick={() => setStage('select')} className="text-xs text-indigo-300 hover:text-white mt-4 uppercase tracking-widest border border-indigo-500/30 px-4 py-1 rounded-full hover:bg-indigo-500/20 transition-colors">Redefine</button>
              </div>

              {/* Constellation Logic */}
              <div className="absolute inset-0 flex items-center justify-center">
                 <div className="relative w-[80%] h-[80%] max-w-2xl max-h-2xl">
                    {selectedValues.map((v, i) => {
                      const angle = (i / selectedValues.length) * 2 * Math.PI - (Math.PI / 2);
                      const x = 50 + 35 * Math.cos(angle);
                      const y = 50 + 35 * Math.sin(angle);
                      
                      return (
                        <div key={v} 
                             className="absolute transform -translate-x-1/2 -translate-y-1/2 group"
                             style={{ left: `${x}%`, top: `${y}%` }}
                        >
                           <div className="relative">
                              <div className="w-4 h-4 bg-white rounded-full shadow-[0_0_30px_rgba(255,255,255,0.8)] animate-pulse"></div>
                              <div className="absolute inset-0 border border-white/30 rounded-full w-20 h-20 -top-8 -left-8 animate-spin-slow opacity-20"></div>
                              <svg className="absolute top-2 left-2 w-96 h-96 pointer-events-none overflow-visible opacity-20">
                                 <line x1="0" y1="0" x2={50 - x * 2} y2={50 - y * 2} stroke="white" strokeWidth="2" strokeDasharray="4 4" />
                              </svg>
                           </div>
                           <div className="absolute top-10 left-1/2 -translate-x-1/2 text-white font-bold tracking-widest text-xs uppercase whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity bg-indigo-900/80 px-3 py-1 rounded border border-indigo-500/30 backdrop-blur-sm">
                             Value
                           </div>
                           <div className="absolute -top-10 left-1/2 -translate-x-1/2 text-white font-serif text-xl font-bold whitespace-nowrap drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">
                             {v}
                           </div>
                        </div>
                      );
                    })}
                    
                    {/* Center Hub */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-indigo-500/10 rounded-full blur-[60px]"></div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-white/20 font-fantasy text-7xl select-none">
                       YOU
                    </div>
                 </div>
              </div>
           </div>
         )}
      </div>
    </div>
  );
};

// --- GAME 3: RESONANCE BREATHING ---

const BreathingExercise: React.FC = () => {
  const [isActive, setIsActive] = useState(false);
  const [text, setText] = useState('Ready?');
  const [scale, setScale] = useState(1);
  const { triggerEvent } = useAuth();

  useEffect(() => {
    if (!isActive) {
      setScale(1);
      setText('Press Start');
      return;
    }

    const cycle = async () => {
       let cycles = 0;
       while (isActive) {
          setText('Inhale (4s)');
          setScale(1.5);
          await new Promise(r => setTimeout(r, 4000));
          
          setText('Hold (7s)');
          await new Promise(r => setTimeout(r, 7000));

          setText('Exhale (8s)');
          setScale(1);
          await new Promise(r => setTimeout(r, 8000));
          
          cycles++;
          if (cycles === 3) triggerEvent('game');
       }
    };
    cycle();
  }, [isActive, triggerEvent]);

  return (
    <div className="absolute inset-0 bg-emerald-950 flex flex-col items-center justify-center overflow-hidden">
      {/* Background Ripples */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
         <div className={`w-[600px] h-[600px] border border-emerald-500/20 rounded-full transition-all duration-[8000ms] ${isActive ? 'scale-100 opacity-0' : 'scale-0 opacity-100'}`}></div>
         <div className={`absolute w-[800px] h-[800px] border border-emerald-500/10 rounded-full transition-all duration-[8000ms] delay-1000 ${isActive ? 'scale-100 opacity-0' : 'scale-0 opacity-100'}`}></div>
      </div>

      <div className="relative z-10">
         <div 
           className="w-72 h-72 rounded-full bg-gradient-to-br from-emerald-400 to-teal-300 blur-md flex items-center justify-center shadow-[0_0_80px_rgba(52,211,153,0.3)] transition-all duration-[4000ms] ease-in-out"
           style={{ transform: `scale(${scale})` }}
         >
            <div className="w-64 h-64 bg-white/95 backdrop-blur-xl rounded-full flex items-center justify-center shadow-inner">
               <span className="text-emerald-900 text-3xl font-bold font-serif animate-pulse">{text}</span>
            </div>
         </div>
      </div>

      <div className="mt-20 relative z-20">
         <button 
            onClick={() => setIsActive(!isActive)}
            className="px-12 py-5 bg-white text-emerald-900 rounded-full font-bold text-xl shadow-2xl hover:scale-105 transition-transform flex items-center gap-3"
         >
            {isActive ? <Pause fill="currentColor" /> : <Play fill="currentColor" />} {isActive ? 'Pause' : 'Begin'}
         </button>
      </div>
      
      <p className="absolute bottom-12 text-emerald-200/60 text-sm font-medium uppercase tracking-widest">Scientific 4-7-8 Rhythm</p>
    </div>
  );
};

// --- GAME 4: DEFUSAL ---

const DefusalExercise: React.FC = () => {
  const [worry, setWorry] = useState('');
  const [clouds, setClouds] = useState<{id: number, text: string, x: number, speed: number}[]>([]);
  const { triggerEvent } = useAuth();

  const addCloud = (e: React.FormEvent) => {
    e.preventDefault();
    if (!worry.trim()) return;
    setClouds([...clouds, {
      id: Date.now(),
      text: worry,
      x: Math.random() * 80 + 10,
      speed: Math.random() * 10 + 15
    }]);
    setWorry('');
    if (clouds.length >= 2) triggerEvent('game');
  };

  const removeCloud = (id: number) => {
    setClouds(prev => prev.filter(c => c.id !== id));
  };

  return (
    <div className="absolute inset-0 bg-gradient-to-b from-sky-300 to-sky-100 overflow-hidden">
      <div className="absolute top-0 left-0 w-full p-8 flex justify-center z-20">
        <form onSubmit={addCloud} className="flex gap-2 w-full max-w-md relative">
           <input 
             value={worry}
             onChange={e => setWorry(e.target.value)}
             placeholder="Type a worry here..."
             className="flex-1 p-5 rounded-2xl border-none shadow-xl outline-none bg-white/90 backdrop-blur-md text-sky-900 placeholder-sky-900/40 font-medium"
           />
           <button type="submit" className="p-4 bg-sky-600 text-white rounded-2xl shadow-lg hover:bg-sky-700 transition-colors">
             <Wind size={24} />
           </button>
        </form>
      </div>

      {/* Clouds Container */}
      <div className="absolute inset-0 pt-32 pb-12 px-4 pointer-events-none">
         {clouds.map(c => (
           <div 
             key={c.id}
             onClick={() => removeCloud(c.id)}
             className="absolute cursor-pointer hover:scale-110 transition-transform group pointer-events-auto"
             style={{ 
               left: `${c.x}%`, 
               bottom: '-150px',
               animation: `floatUp ${c.speed}s linear forwards`
             }}
           >
              <Cloud size={140} className="text-white drop-shadow-2xl opacity-95" fill="white" />
              <div className="absolute inset-0 flex items-center justify-center p-8 text-center">
                 <span className="text-sky-900 font-bold text-sm line-clamp-3 select-none">{c.text}</span>
              </div>
              <div className="absolute -top-4 -right-4 bg-sky-500 text-white text-[10px] px-3 py-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-md font-bold">
                 Poof!
              </div>
           </div>
         ))}
      </div>
      
      <div className="absolute bottom-8 w-full text-center text-sky-800/40 font-bold text-sm uppercase tracking-widest pointer-events-none">
         Watch your thoughts drift away...
      </div>

      <style>{`
        @keyframes floatUp {
          0% { transform: translateY(0) scale(0.8); opacity: 0; }
          10% { opacity: 1; transform: translateY(-50px) scale(1); }
          90% { opacity: 1; }
          100% { transform: translateY(-900px) scale(1.2); opacity: 0; }
        }
      `}</style>
    </div>
  );
};

export default TherapeuticGames;
