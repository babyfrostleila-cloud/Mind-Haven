import React, { useEffect, useState } from 'react';
import { MoodLog } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { useTheme } from '../context/ThemeContext';
import { AppTheme } from '../types';
import { analyzeMoodEntries } from '../services/gemini';
import { Loader2 } from 'lucide-react';

const WellnessReport: React.FC = () => {
  const { theme } = useTheme();
  const [data, setData] = useState<MoodLog[]>([]);
  const [analysis, setAnalysis] = useState<string>('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    const savedLogs = localStorage.getItem('ivy_mood_logs');
    if (savedLogs) {
      const parsed = JSON.parse(savedLogs);
      // Sort by date ascending for charts
      const sorted = parsed.sort((a: MoodLog, b: MoodLog) => new Date(a.date).getTime() - new Date(b.date).getTime());
      setData(sorted);
    }
  }, []);

  const handleGenerateAnalysis = async () => {
    if (data.length < 3) {
        setAnalysis("Please log at least 3 mood entries to generate an AI analysis.");
        return;
    }
    setIsAnalyzing(true);
    const summary = await analyzeMoodEntries(data.slice(-7)); // Last 7 entries
    setAnalysis(summary);
    setIsAnalyzing(false);
  };

  // Format date for chart
  const chartData = data.map(d => ({
    ...d,
    formattedDate: new Date(d.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
  }));

  const cardClass = theme === AppTheme.MIDNIGHT 
    ? "bg-slate-800/50 border-slate-700" 
    : "bg-white/60 border-white/40";
  
  const gridColor = theme === AppTheme.MIDNIGHT ? "#334155" : "#e5e5e5";
  const textColor = theme === AppTheme.MIDNIGHT ? "#94a3b8" : "#78716c";

  return (
    <div className="space-y-8">
       <header className="flex justify-between items-center">
         <h2 className="text-3xl font-serif font-bold">Weekly Wellness Report</h2>
         <button 
           onClick={handleGenerateAnalysis}
           disabled={isAnalyzing}
           className="px-6 py-2 rounded-full bg-ivy-purple text-white font-medium shadow-md hover:bg-indigo-600 transition-colors flex items-center gap-2"
         >
           {isAnalyzing ? <Loader2 className="animate-spin" size={18} /> : "Generate AI Insights"}
         </button>
       </header>

       {/* AI Analysis Section */}
       {analysis && (
         <div className={`p-6 rounded-3xl border border-ivy-purple/30 bg-gradient-to-r from-indigo-50 to-purple-50 text-indigo-900 shadow-sm animate-in fade-in slide-in-from-top-4`}>
           <h3 className="font-serif font-bold text-xl mb-3 text-ivy-purple">Ivy's Insights</h3>
           <div className="prose prose-indigo text-sm lg:text-base leading-relaxed whitespace-pre-wrap">
             {analysis}
           </div>
         </div>
       )}

       <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Mood Trend Chart */}
          <div className={`p-6 rounded-3xl border backdrop-blur-sm shadow-sm h-80 ${cardClass}`}>
            <h3 className="font-bold mb-4 opacity-80">Mood Trend (Last 7 Days)</h3>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData.slice(-7)}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                <XAxis dataKey="formattedDate" stroke={textColor} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={textColor} domain={[0, 6]} ticks={[1,2,3,4,5]} fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="rating" 
                  stroke="#F7B267" 
                  strokeWidth={3} 
                  dot={{ fill: '#F7B267', r: 4 }} 
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Sleep vs Activity Chart */}
          <div className={`p-6 rounded-3xl border backdrop-blur-sm shadow-sm h-80 ${cardClass}`}>
            <h3 className="font-bold mb-4 opacity-80">Sleep & Activity Correlation</h3>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.slice(-7)}>
                 <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                 <XAxis dataKey="formattedDate" stroke={textColor} fontSize={12} tickLine={false} axisLine={false} />
                 <YAxis yAxisId="left" stroke={textColor} orientation="left" domain={[0, 12]} fontSize={12} tickLine={false} axisLine={false} />
                 <YAxis yAxisId="right" stroke={textColor} orientation="right" fontSize={12} tickLine={false} axisLine={false} />
                 <Tooltip 
                   contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                 />
                 <Bar yAxisId="left" dataKey="sleepHours" fill="#9AD0EC" radius={[4, 4, 0, 0]} name="Sleep (h)" />
                 <Bar yAxisId="right" dataKey="activityMinutes" fill="#A7C957" radius={[4, 4, 0, 0]} name="Activity (m)" />
              </BarChart>
            </ResponsiveContainer>
          </div>
       </div>
    </div>
  );
};

export default WellnessReport;