
import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { AppTheme, TextPreferences, FontFamily } from '../types';

interface ThemeContextType {
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
  textPreferences: TextPreferences;
  setTextPreferences: (prefs: TextPreferences) => void;
  getThemeStyles: () => string;
  getGlassStyles: () => string;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [theme, setTheme] = useState<AppTheme>(AppTheme.SUNRISE);
  const [textPreferences, setTextPreferences] = useState<TextPreferences>({
    fontFamily: 'Nunito',
    baseFontSize: 16,
    opacity: 1.0
  });

  // Apply text settings globally
  useEffect(() => {
    const root = document.documentElement;
    
    // Set Font Family via class toggle on body
    document.body.classList.remove('font-sans', 'font-serif', 'font-mono', 'font-fantasy');
    
    if (textPreferences.fontFamily === 'Playfair Display') {
        document.body.style.fontFamily = "'Playfair Display', serif";
    } else if (textPreferences.fontFamily === 'Cinzel') {
        document.body.style.fontFamily = "'Cinzel', serif";
    } else if (textPreferences.fontFamily === 'Inter') {
        document.body.style.fontFamily = "'Inter', sans-serif";
    } else {
        document.body.style.fontFamily = "'Nunito', sans-serif";
    }

    // Set Base Font Size (Tailwind uses rem, so modifying root font-size scales everything)
    root.style.fontSize = `${textPreferences.baseFontSize}px`;
    
    // Set Opacity CSS Var
    root.style.setProperty('--text-opacity', textPreferences.opacity.toString());
    
  }, [textPreferences]);

  const getThemeStyles = () => {
    switch (theme) {
      case AppTheme.FOREST: // Now "Ethereal Forest" (Fantasy)
        return 'bg-[conic-gradient(at_top_left,_var(--tw-gradient-stops))] from-emerald-900 via-teal-900 to-slate-900 text-emerald-50';
      case AppTheme.MIDNIGHT: // Now "Neon Tokyo" (Anime/Cyberpunk)
        return 'bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900 via-purple-900 to-black text-indigo-50';
      case AppTheme.SUNRISE: // Now "Cotton Candy" (Cartoon/Youthful)
      default:
        return 'bg-gradient-to-br from-pink-100 via-purple-100 to-cyan-100 text-slate-800';
    }
  };

  const getGlassStyles = () => {
    switch (theme) {
      case AppTheme.MIDNIGHT:
        return 'bg-black/40 backdrop-blur-xl border border-white/10 shadow-[0_0_15px_rgba(139,92,246,0.3)]';
      case AppTheme.FOREST:
        return 'bg-emerald-950/40 backdrop-blur-xl border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.2)]';
      default:
        return 'bg-white/60 backdrop-blur-xl border border-white/60 shadow-xl';
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme, textPreferences, setTextPreferences, getThemeStyles, getGlassStyles }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
