
import React, { useState, useEffect } from 'react';
import { MoodLog } from '../types';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { AppTheme } from '../types';
import { Save, Smile, Meh, Frown, Sun, Moon, Sparkles } from 'lucide-react';
import { generateImage } from '../services/gemini';

const MoodTracker: React.FC = () => {
  const { theme } = useTheme();
  const { triggerEvent } = useAuth();
  const [rating, setRating] = useState<number>(3);
  const [note, setNote] = useState('');
  const [sleep, setSleep] = useState(7);
  const [activity, setActivity] = useState(30);
  const [logs, setLogs] = useState<MoodLog[]>([]);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isVisualizing, setIsVisualizing] = useState(false);

  useEffect(() => {
    const savedLogs = localStorage.getItem('ivy_mood_logs');
    if (savedLogs) {
      setLogs(JSON.parse(savedLogs));
    }
  }, []);

  const handleSave = () => {
    const newLog: MoodLog = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      rating,
      note,
      sleepHours: sleep,
      activityMinutes: activity
    };

    const updatedLogs = [newLog, ...logs];
    setLogs(updatedLogs);
    localStorage.setItem('ivy_mood_logs', JSON.stringify(updatedLogs));
    
    // Trigger gamification event
    triggerEvent('journal');

    setNote('');
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const handleVisualize = async () => {
    if (!note) {
        alert("Please write a journal entry first to visualize it.");
        return;
    }
    setIsVisualizing(true);
    const url = await generateImage(`Abstract artistic representation of this mood: ${note}. Style: Ethereal, watercolor.`);
    if (url) {
        // In a real app, we'd save this URL to the log. For now, we just show it or open it.
        window.open(url, '_blank');
        triggerEvent('journal'); // Bonus for visualization
    }
    setIsVisualizing(false);
  };

  const getRatingIcon = (val: number) => {
    if (val >= 4) return <Smile className="text-green-500" size={40} />;
    if (val === 3) return <Meh className="text-yellow-500" size={40} />;
    return <Frown className="text-red-500" size={40} />;
  };

  const containerClass = theme === AppTheme.MIDNIGHT 
    ? "bg-slate-800/50 border-slate-700" 
    : "bg-white/60 border-white/40";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Form Column */}
      <div className={`lg:col-span-2 p-8 rounded-3xl border backdrop-blur-md shadow-lg ${containerClass}`}>
        <h2 className="text-2xl font-serif font-bold mb-6">How are you feeling today?</h2>
        
        {/* Rating Slider */}
        <div className="mb-8 flex flex-col items-center">
           <div className="mb-4 transform scale-125 transition-all duration-300">
             {getRatingIcon(rating)}
           </div>
           <input 
             type="range" 
             min="1" 
             max="5" 
             step="1" 
             value={rating}
             onChange={(e) => setRating(Number(e.target.value))}
             className="w-full max-w-md h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-rose-500"
           />
           <div className="flex justify-between w-full max-w-md mt-2 text-xs opacity-60 font-medium">
             <span>Struggling</span>
             <span>Okay</span>
             <span>Thriving</span>
           </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Sleep Input */}
          <div className={`p-4 rounded-xl border ${theme === AppTheme.MIDNIGHT ? 'bg-slate-900/50 border-slate-700' : 'bg-white/50 border-white/40'}`}>
            <label className="flex items-center gap-2 text-sm font-semibold mb-3 opacity-80">
              <Moon size={16} /> Sleep (Hours)
            </label>
            <input 
              type="number" 
              value={sleep} 
              onChange={(e) => setSleep(Number(e.target.value))}
              className="w-full bg-transparent text-3xl font-bold outline-none"
            />
          </div>

          {/* Activity Input */}
          <div className={`p-4 rounded-xl border ${theme === AppTheme.MIDNIGHT ? 'bg-slate-900/50 border-slate-700' : 'bg-white/50 border-white/40'}`}>
            <label className="flex items-center gap-2 text-sm font-semibold mb-3 opacity-80">
              <Sun size={16} /> Activity (Minutes)
            </label>
            <input 
              type="number" 
              value={activity} 
              onChange={(e) => setActivity(Number(e.target.value))}
              className="w-full bg-transparent text-3xl font-bold outline-none"
            />
          </div>
        </div>

        {/* Journal Textarea */}
        <div className="mb-6 relative">
           <div className="flex justify-between mb-2">
               <label className="block text-sm font-semibold opacity-80">Journal Entry (Optional)</label>
               <button 
                  onClick={handleVisualize} 
                  disabled={isVisualizing || !note}
                  className="text-xs flex items-center gap-1 text-indigo-500 hover:text-indigo-600 font-bold disabled:opacity-50"
               >
                  <Sparkles size={12} /> Visualize
               </button>
           </div>
           <textarea 
             value={note}
             onChange={(e) => setNote(e.target.value)}
             placeholder="Write about your day, thoughts, or feelings..."
             className={`w-full p-4 rounded-xl h-32 resize-none outline-none ${
               theme === AppTheme.MIDNIGHT 
                 ? 'bg-slate-900/50 border border-slate-700 focus:border-indigo-500' 
                 : 'bg-white/50 border border-white/40 focus:border-rose-400'
             }`}
           />
        </div>

        <button 
          onClick={handleSave}
          className="w-full py-4 rounded-xl bg-gradient-to-r from-rose-400 to-orange-400 text-white font-bold shadow-lg hover:opacity-90 transition-all flex items-center justify-center gap-2"
        >
          <Save size={20} /> Save Entry
        </button>
        
        {showSuccess && (
           <div className="mt-4 p-3 bg-green-100 text-green-800 rounded-lg text-center text-sm font-medium animate-bounce">
             Entry saved successfully!
           </div>
        )}
      </div>

      {/* Recent History Column */}
      <div className="space-y-4">
        <h3 className="text-xl font-serif font-bold px-2">Recent Logs</h3>
        {logs.length === 0 ? (
          <p className="opacity-50 italic px-2">No logs yet. Start today!</p>
        ) : (
          logs.slice(0, 5).map(log => (
            <div key={log.id} className={`p-4 rounded-2xl border backdrop-blur-sm ${containerClass}`}>
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs opacity-60 font-mono">{new Date(log.date).toLocaleDateString()}</span>
                <div className="transform scale-75 origin-top-right">{getRatingIcon(log.rating)}</div>
              </div>
              <p className="text-sm line-clamp-2 opacity-80">{log.note || "No journal entry."}</p>
              <div className="mt-3 flex gap-3 text-xs opacity-60 font-medium">
                <span>🌙 {log.sleepHours}h</span>
                <span>🏃 {log.activityMinutes}m</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default MoodTracker;
