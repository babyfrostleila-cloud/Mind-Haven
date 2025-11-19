
import React, { useState, useEffect, useRef } from 'react';
import { VOICES, VoiceProfile } from '../types';
import { generateAudioScript, generateSpeechFromText } from '../services/gemini';
import { useAuth } from '../context/AuthContext';
import { Play, Pause, Wand2, Sparkles, Download, Loader2, Mic2, Disc, FastForward, Wind, Music, Mic, ChevronDown, X } from 'lucide-react';

// Simple Synthesizer for "Music Generation"
class HavenSynth {
  ctx: AudioContext | null = null;
  oscillators: any[] = [];
  gainNode: GainNode | null = null;

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.gainNode = this.ctx.createGain();
      this.gainNode.connect(this.ctx.destination);
      this.gainNode.gain.value = 0.1; 
    }
  }

  playAtmosphere(type: 'ambient' | 'lofi' | 'meditation') {
    this.stop();
    this.init();
    if (!this.ctx || !this.gainNode) return;

    const now = this.ctx.currentTime;

    if (type === 'ambient') {
      [220, 329.63, 392.00].forEach((freq, i) => { 
        const osc = this.ctx!.createOscillator();
        osc.type = 'sine';
        osc.frequency.value = freq;
        const oscGain = this.ctx!.createGain();
        oscGain.gain.setValueAtTime(0, now);
        oscGain.gain.linearRampToValueAtTime(0.05, now + 2);
        
        const lfo = this.ctx!.createOscillator();
        lfo.frequency.value = 0.1 + (i * 0.05);
        lfo.connect(oscGain.gain);
        lfo.start();

        osc.connect(oscGain);
        oscGain.connect(this.gainNode!);
        osc.start();
        this.oscillators.push(osc, lfo);
      });
    } else if (type === 'meditation') {
      const osc1 = this.ctx.createOscillator();
      osc1.frequency.value = 100;
      const osc2 = this.ctx.createOscillator();
      osc2.frequency.value = 104; 
      
      [osc1, osc2].forEach(osc => {
         osc.connect(this.gainNode!);
         osc.start();
         this.oscillators.push(osc);
      });
    } else if (type === 'lofi') {
      const notes = [261.63, 329.63, 392.00, 493.88]; 
      notes.forEach((freq, i) => {
         const osc = this.ctx!.createOscillator();
         osc.type = 'triangle';
         osc.frequency.value = freq;
         const g = this.ctx!.createGain();
         g.gain.value = 0.03;
         
         osc.connect(g);
         g.connect(this.gainNode!);
         osc.start();
         this.oscillators.push(osc);
      });
    }
  }

  stop() {
    this.oscillators.forEach(osc => {
      try { osc.stop(); } catch (e) {}
      try { osc.disconnect(); } catch (e) {}
    });
    this.oscillators = [];
  }
}

const synth = new HavenSynth();

const ASMR_TRIGGERS = ["Whispering", "Soft Spoken", "Tapping", "Crinkling", "Rain", "Page Turning", "Keyboard Typing", "Binaural"];
const MUSIC_MOODS = ["Deep Focus", "Melancholic", "Euphoric", "Ethereal", "Dark Ambient", "Dreamy"];

const MindHaven: React.FC = () => {
  const { triggerEvent } = useAuth();
  const [selectedVoice, setSelectedVoice] = useState<VoiceProfile>(VOICES[0]);
  const [mode, setMode] = useState<'ASMR' | 'Music' | 'Speech'>('ASMR');
  const [musicType, setMusicType] = useState<'ambient' | 'lofi' | 'meditation'>('ambient');
  const [prompt, setPrompt] = useState('');
  const [generatedScript, setGeneratedScript] = useState('');
  const [audioSrc, setAudioSrc] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isVoiceMenuOpen, setIsVoiceMenuOpen] = useState(false);
  
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playbackRate, setPlaybackRate] = useState(1.0);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Visualization Refs
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const facesRef = useRef<HTMLDivElement[]>([]);

  const playFx = (type: 'click' | 'success') => {
     const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
     if (!AudioContext) return;
     const ctx = new AudioContext();
     const osc = ctx.createOscillator();
     const g = ctx.createGain();
     osc.connect(g);
     g.connect(ctx.destination);
     
     if (type === 'click') {
        osc.frequency.setValueAtTime(800, ctx.currentTime);
        g.gain.setValueAtTime(0.05, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
        osc.start();
        osc.stop(ctx.currentTime + 0.1);
     } else {
        osc.frequency.setValueAtTime(440, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.5);
        g.gain.setValueAtTime(0.05, ctx.currentTime);
        g.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
        osc.start();
        osc.stop(ctx.currentTime + 1);
     }
  };

  const handleGenerate = async () => {
    if (!prompt) return;
    playFx('click');
    setIsLoading(true);
    setAudioSrc(null);
    setGeneratedScript('');
    setIsPlaying(false);
    synth.stop();

    const finalPrompt = mode === 'Music' ? `${prompt} (Style: ${musicType})` : prompt;
    const script = await generateAudioScript(mode, selectedVoice.name, finalPrompt);
    setGeneratedScript(script);

    const audioBase64 = await generateSpeechFromText(script, selectedVoice.geminiVoiceName);
    if (audioBase64) {
        const binaryString = window.atob(audioBase64);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
            bytes[i] = binaryString.charCodeAt(i);
        }
        const blob = new Blob([bytes.buffer], { type: 'audio/mp3' });
        const url = URL.createObjectURL(blob);
        setAudioSrc(url);
        playFx('success');
        triggerEvent('audio');
    }
    setIsLoading(false);
  };

  const setupAudioContext = () => {
    if (!audioRef.current) return;

    if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        analyserRef.current = audioContextRef.current.createAnalyser();
        analyserRef.current.fftSize = 256;
        analyserRef.current.smoothingTimeConstant = 0.8;
    }

    if (audioContextRef.current.state === 'suspended') {
        audioContextRef.current.resume();
    }

    if (!sourceRef.current) {
        try {
            sourceRef.current = audioContextRef.current.createMediaElementSource(audioRef.current);
            sourceRef.current.connect(analyserRef.current!);
            analyserRef.current!.connect(audioContextRef.current.destination);
        } catch (e) {
            console.error("Error connecting audio source:", e);
        }
    }
  };

  const updateVisualizer = () => {
    if (!analyserRef.current || !isPlaying) return;

    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);

    // Calculate average bass intensity (lower frequencies)
    const bassRange = dataArray.slice(0, 15);
    const bassAvg = bassRange.reduce((a, b) => a + b, 0) / bassRange.length;
    
    // Direct DOM manipulation for performance
    if (coreRef.current) {
        const scale = 1 + (bassAvg / 255) * 0.8;
        const rotation = Date.now() * 0.05;
        coreRef.current.style.transform = `rotateX(20deg) rotateY(${rotation}deg) scale(${scale})`;
        
        const hue = 180 + (bassAvg / 255) * 140; // Cyan to Magenta
        const color = `hsl(${hue}, 100%, 50%)`;
        
        // Update faces
        facesRef.current.forEach(face => {
            if (face) {
                face.style.borderColor = color;
                face.style.boxShadow = `0 0 ${(bassAvg / 255) * 60}px ${color}`;
                face.style.backgroundColor = `hsla(${hue}, 100%, 50%, 0.1)`;
            }
        });
        
        // Update glow
        if (glowRef.current) {
            glowRef.current.style.backgroundColor = color;
            glowRef.current.style.opacity = `${0.3 + (bassAvg / 510)}`;
        }
    }

    rafRef.current = requestAnimationFrame(updateVisualizer);
  };

  useEffect(() => {
    if (isPlaying) {
        setupAudioContext();
        updateVisualizer();
    } else {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        if (coreRef.current) {
            coreRef.current.style.transform = `rotateX(20deg) rotateY(0deg) scale(1)`;
        }
    }
    return () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying]);

  const togglePlay = () => {
    if (!audioRef.current) return;
    playFx('click');
    
    if (isPlaying) {
      audioRef.current.pause();
      synth.stop();
    } else {
      audioRef.current.play();
      if (mode === 'Music') {
         synth.playAtmosphere(musicType);
      }
    }
    setIsPlaying(!isPlaying);
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (audioRef.current) {
      const time = Number(e.target.value);
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const formatTime = (time: number) => {
    const min = Math.floor(time / 60);
    const sec = Math.floor(time % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
  };
  
  const appendToPrompt = (text: string) => {
    setPrompt(prev => prev ? `${prev}, ${text}` : text);
  };

  useEffect(() => {
    if (audioRef.current) {
        audioRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  useEffect(() => {
    return () => synth.stop();
  }, []);

  return (
    <div className="relative w-full min-h-[85vh] rounded-[3rem] bg-black text-white font-fantasy preserve-3d perspective-1000 border border-white/10 shadow-2xl flex flex-col overflow-visible">
      
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-[#0a0a1a] to-indigo-950 z-0 rounded-[3rem] overflow-hidden"></div>
      <div className="absolute inset-0 z-0 opacity-20 bg-[length:50px_50px] bg-center rounded-[3rem] overflow-hidden"></div>

      <div className="relative z-10 p-6 lg:p-10 flex flex-col flex-grow">
        
        <header className="flex flex-col md:flex-row justify-between items-end mb-8 border-b border-white/10 pb-6">
           <div>
             <h1 className="text-4xl lg:text-6xl font-black tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-purple-200 to-cyan-200">
               SOUND REALM
             </h1>
             <p className="text-cyan-300/70 tracking-[0.3em] uppercase text-xs font-bold mt-2 flex items-center gap-2">
                <Sparkles size={12} /> Bio-Digital Audio Engine
             </p>
           </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 flex-grow">
            
            {/* Left: Control Deck */}
            <div className="lg:col-span-4 flex flex-col gap-6">
                <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-6 shadow-lg relative group">
                   <div className="absolute -top-3 -left-3 bg-cyan-500 text-black text-[10px] font-bold px-2 py-1 rounded uppercase shadow-lg">Mode Select</div>
                   <div className="flex gap-2 mb-6">
                      {['ASMR', 'Music', 'Speech'].map((m) => (
                        <button
                          key={m}
                          onClick={() => setMode(m as any)}
                          className={`flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex flex-col items-center gap-2 ${mode === m ? 'bg-white text-black shadow-lg transform scale-105' : 'bg-black/40 text-white/50 hover:bg-white/10'}`}
                        >
                           {m === 'ASMR' && <Wind size={16} />}
                           {m === 'Music' && <Music size={16} />}
                           {m === 'Speech' && <Mic size={16} />}
                           <span className="relative z-10">{m}</span>
                        </button>
                      ))}
                   </div>
                   
                   {mode === 'Music' && (
                     <div className="space-y-4 animate-in slide-in-from-top-2 fade-in">
                        <div className="text-[10px] uppercase tracking-widest opacity-50">Base Atmosphere</div>
                        <div className="grid grid-cols-3 gap-2">
                            {['ambient', 'lofi', 'meditation'].map(t => (
                            <button key={t} onClick={() => setMusicType(t as any)} className={`py-2 rounded-lg text-[9px] font-bold uppercase border transition-colors ${musicType === t ? 'border-cyan-400 text-cyan-300 bg-cyan-500/10' : 'border-white/10 text-white/30 hover:border-white/30'}`}>
                                {t}
                            </button>
                            ))}
                        </div>
                        <div className="text-[10px] uppercase tracking-widest opacity-50">Mood Presets</div>
                        <div className="flex flex-wrap gap-2">
                            {MUSIC_MOODS.map(mood => (
                                <button key={mood} onClick={() => appendToPrompt(mood)} className="px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-md text-[10px] text-purple-200 transition-colors">
                                    {mood}
                                </button>
                            ))}
                        </div>
                     </div>
                   )}

                   {mode === 'ASMR' && (
                     <div className="animate-in slide-in-from-top-2 fade-in">
                        <div className="text-[10px] uppercase tracking-widest opacity-50 mb-2">Triggers</div>
                        <div className="flex flex-wrap gap-2">
                            {ASMR_TRIGGERS.map(trigger => (
                                <button key={trigger} onClick={() => appendToPrompt(trigger)} className="px-3 py-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-md text-[10px] text-emerald-200 transition-colors">
                                    + {trigger}
                                </button>
                            ))}
                        </div>
                     </div>
                   )}
                </div>

                <div className="bg-white/5 border border-white/10 backdrop-blur-xl rounded-3xl p-6 flex flex-col shadow-lg relative">
                    
                    <div className="mb-4 relative z-30">
                       <label className="text-[10px] uppercase text-white/40 font-bold mb-2 block">Voice Persona</label>
                       <button 
                          onClick={() => setIsVoiceMenuOpen(!isVoiceMenuOpen)}
                          className="w-full flex items-center gap-3 p-3 rounded-2xl bg-black/30 border border-white/10 hover:bg-white/5 transition-colors relative"
                       >
                          <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${selectedVoice.gender === 'Female' ? 'from-pink-500 to-rose-500' : 'from-cyan-500 to-blue-500'} flex items-center justify-center shadow-lg text-white`}>
                             {selectedVoice.name[0]}
                          </div>
                          <div className="text-left flex-1 overflow-hidden">
                             <div className="font-bold text-sm">{selectedVoice.name}</div>
                             <div className="text-[10px] opacity-60 truncate">{selectedVoice.description}</div>
                          </div>
                          <ChevronDown size={14} className={`transition-transform ${isVoiceMenuOpen ? 'rotate-180' : ''}`} />
                       </button>
                       
                       {isVoiceMenuOpen && (
                          <div className="absolute top-full mt-2 left-0 w-full bg-slate-900 border border-white/20 rounded-2xl p-2 max-h-64 overflow-y-auto scrollbar-hide shadow-2xl z-50">
                             {VOICES.map(v => (
                                <button key={v.id} onClick={() => {setSelectedVoice(v); setIsVoiceMenuOpen(false); playFx('click');}} className="w-full text-left p-3 hover:bg-white/10 rounded-xl text-xs flex justify-between items-center border-b border-white/5 last:border-0 transition-colors">
                                   <div>
                                       <div className="font-bold text-white">{v.name}</div>
                                       <div className="text-[10px] opacity-50">{v.description}</div>
                                   </div>
                                   <span className="opacity-40 text-[9px] uppercase bg-white/10 px-2 py-0.5 rounded">{v.accent}</span>
                                </button>
                             ))}
                          </div>
                       )}
                    </div>

                    <textarea 
                       value={prompt}
                       onChange={(e) => setPrompt(e.target.value)}
                       placeholder={`Describe the ${mode} experience you desire...`}
                       className="min-h-[120px] bg-black/30 rounded-2xl p-4 text-sm font-sans text-white/90 placeholder-white/20 border border-white/5 focus:border-purple-500/50 outline-none resize-none mb-6 transition-all"
                    />
                    
                    <button 
                      onClick={handleGenerate}
                      disabled={isLoading || !prompt}
                      className="w-full py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-500 hover:to-cyan-500 text-white font-black uppercase tracking-widest shadow-lg hover:shadow-purple-500/20 hover:scale-[1.02] transition-all disabled:opacity-50 flex items-center justify-center gap-3 group relative overflow-hidden"
                    >
                       <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
                       {isLoading ? <Loader2 className="animate-spin" /> : <><span className="relative z-10 group-hover:tracking-[0.2em] transition-all">Initialize</span><Wand2 size={18} className="relative z-10" /></>}
                    </button>
                </div>
            </div>

            {/* Right: The Flux Core (Visualizer) */}
            <div className="lg:col-span-8 relative min-h-[500px] lg:h-auto flex flex-col">
                <div className={`relative w-full flex-1 bg-black/20 backdrop-blur-xl rounded-[2.5rem] border border-white/10 flex flex-col items-center justify-center overflow-hidden transition-all duration-1000 ${isLoading ? 'shadow-[inset_0_0_50px_rgba(168,85,247,0.3)]' : ''}`}>
                    
                    <div className="relative preserve-3d p-12">
                        <div 
                            ref={coreRef}
                            className={`w-40 h-40 relative preserve-3d ${isLoading ? 'animate-spin-3d-fast' : ''}`}
                            style={{ transform: `rotateX(20deg) rotateY(20deg)` }}
                        >
                            {[...Array(6)].map((_, i) => (
                                <div 
                                    key={i}
                                    ref={(el) => { facesRef.current[i] = el!; }}
                                    className="absolute w-full h-full border-2 backdrop-blur-sm transition-colors duration-100" 
                                    style={{ 
                                        transform: [
                                            'translateZ(80px)', 
                                            'rotateY(180deg) translateZ(80px)', 
                                            'rotateY(90deg) translateZ(80px)', 
                                            'rotateY(-90deg) translateZ(80px)', 
                                            'rotateX(90deg) translateZ(80px)', 
                                            'rotateX(-90deg) translateZ(80px)'
                                        ][i],
                                        borderColor: '#06b6d4',
                                        boxShadow: `0 0 10px #06b6d4`
                                    }}></div>
                            ))}
                            
                            <div 
                                ref={glowRef}
                                className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-20 h-20 rounded-full blur-[40px]"
                                style={{ backgroundColor: '#06b6d4', opacity: 0.5 }}
                            ></div>
                        </div>
                    </div>
                    
                    {generatedScript && !isLoading && (
                        <div className="absolute inset-0 flex flex-col justify-between p-6 z-20 bg-black/80 backdrop-blur-xl animate-in fade-in duration-700 overflow-y-auto">
                            <div className="absolute top-4 right-4">
                                <button onClick={() => {setGeneratedScript(''); setAudioSrc(null);}} className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white"><X size={20} /></button>
                            </div>

                            <div className="flex-1 overflow-y-auto scrollbar-hide text-center flex flex-col items-center justify-center px-4 py-8">
                                <div className="text-xs text-cyan-400 font-mono mb-4 tracking-[0.5em] uppercase">Generated Output</div>
                                <p className="font-serif text-lg lg:text-2xl leading-relaxed text-white italic drop-shadow-md max-w-3xl mx-auto">
                                    "{generatedScript}"
                                </p>
                            </div>
                            
                            {audioSrc && (
                                <div className="w-full max-w-2xl mx-auto bg-black/60 backdrop-blur-2xl border border-white/20 rounded-3xl p-4 shadow-2xl relative z-30">
                                    <div className="flex items-center gap-4 flex-wrap sm:flex-nowrap">
                                        <button onClick={togglePlay} className="w-12 h-12 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform shadow-lg shadow-white/20 flex-shrink-0">
                                            {isPlaying ? <Pause fill="black" size={20} /> : <Play fill="black" className="ml-1" size={20} />}
                                        </button>
                                        
                                        <div className="flex-1 min-w-[120px]">
                                            <input 
                                                type="range" 
                                                min="0" 
                                                max={duration} 
                                                value={currentTime}
                                                onChange={handleSeek}
                                                className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-cyan-400 hover:h-2 transition-all"
                                            />
                                            <div className="flex justify-between text-[10px] font-mono text-white/50 mt-1">
                                                <span>{formatTime(currentTime)}</span>
                                                <span>{formatTime(duration)}</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <div className="flex flex-col items-center gap-1 group relative">
                                                <button className="p-2 rounded-full hover:bg-white/10 text-white/70"><FastForward size={18} /></button>
                                                <span className="text-[9px] font-bold text-cyan-400">{playbackRate}x</span>
                                                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-black/90 border border-white/20 p-2 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none group-hover:pointer-events-auto flex flex-col items-center gap-2 z-50">
                                                    <input 
                                                        type="range" min="0.5" max="2.0" step="0.25" value={playbackRate}
                                                        onChange={(e) => setPlaybackRate(parseFloat(e.target.value))}
                                                        className="h-24 w-1 appearance-none bg-white/20 rounded outline-none cursor-pointer"
                                                        style={{ writingMode: 'vertical-lr', direction: 'rtl' }}
                                                    />
                                                </div>
                                            </div>

                                            <a href={audioSrc} download className="p-3 rounded-full border border-white/20 text-white/50 hover:text-white hover:bg-white/10 transition-colors" title="Download Audio">
                                                <Download size={18} />
                                            </a>
                                        </div>
                                    </div>
                                    
                                    <audio 
                                        ref={audioRef} 
                                        src={audioSrc} 
                                        onTimeUpdate={handleTimeUpdate} 
                                        onLoadedMetadata={handleLoadedMetadata}
                                        onEnded={() => { setIsPlaying(false); synth.stop(); }} 
                                        crossOrigin="anonymous"
                                    />
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default MindHaven;
