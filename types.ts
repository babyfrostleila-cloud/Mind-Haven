
export enum AppTheme {
  SUNRISE = 'sunrise',
  FOREST = 'forest',
  MIDNIGHT = 'midnight',
}

export type FontFamily = 'Nunito' | 'Playfair Display' | 'Inter' | 'Cinzel';

export interface TextPreferences {
  fontFamily: FontFamily;
  baseFontSize: number; // 14, 16 (default), 18, 20
  opacity: number; // 0.7 to 1.0
}

export interface ChatPreferences {
  userBubbleColor: string;
  userTextColor: string;
  modelBubbleColor: string;
  modelTextColor: string;
  borderRadius: number; // px
}

export interface MoodLog {
  id: string;
  date: string;
  rating: number; // 1-5
  note: string;
  sleepHours?: number;
  activityMinutes?: number;
  energyLevel?: number; // 1-10
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp?: string; // New field
  isAudio?: boolean;
  audioData?: string; // Base64
  mediaUrl?: string; // URL for generated image/video
  mediaType?: 'image' | 'video' | 'audio';
  read?: boolean; // Read receipt status
}

export interface VoiceProfile {
  id: string;
  name: string;
  gender: 'Male' | 'Female';
  accent: string;
  description: string;
  geminiVoiceName: string; // Kore, Puck, Charon, Fenrir, Zephyr
}

export const VOICES: VoiceProfile[] = [
  { id: 'isabella', name: 'Isabella', gender: 'Female', accent: 'Latina', description: 'Warm, spicy, energetic', geminiVoiceName: 'Kore' },
  { id: 'mateo', name: 'Mateo', gender: 'Male', accent: 'Latino', description: 'Calm, smooth, deep warmth', geminiVoiceName: 'Fenrir' },
  { id: 'zuri', name: 'Zuri', gender: 'Female', accent: 'Kenyan', description: 'Polite, bright, rhythmic', geminiVoiceName: 'Puck' },
  { id: 'jabari', name: 'Jabari', gender: 'Male', accent: 'Kenyan', description: 'Deep, grounded, royal', geminiVoiceName: 'Charon' },
  { id: 'priya', name: 'Priya', gender: 'Female', accent: 'Indian', description: 'Soft, soothing, lyrical', geminiVoiceName: 'Kore' },
  { id: 'arjun', name: 'Arjun', gender: 'Male', accent: 'Indian', description: 'Confident, gentle baritone', geminiVoiceName: 'Zephyr' },
  { id: 'amelia', name: 'Amelia', gender: 'Female', accent: 'British', description: 'Crisp, elegant, warm', geminiVoiceName: 'Puck' },
  { id: 'oliver', name: 'Oliver', gender: 'Male', accent: 'British', description: 'Smooth, fatherly', geminiVoiceName: 'Fenrir' },
  { id: 'chloe', name: 'Chloe', gender: 'Female', accent: 'American', description: 'Friendly, modern, upbeat', geminiVoiceName: 'Kore' },
  { id: 'jake', name: 'Jake', gender: 'Male', accent: 'American', description: 'Warm, classic counselor', geminiVoiceName: 'Zephyr' },
  { id: 'alessia', name: 'Alessia', gender: 'Female', accent: 'Italian', description: 'Romantic, expressive, musical', geminiVoiceName: 'Kore' },
  { id: 'marco', name: 'Marco', gender: 'Male', accent: 'Italian', description: 'Warm, full-bodied, emotional', geminiVoiceName: 'Fenrir' },
  { id: 'ekaterina', name: 'Ekaterina', gender: 'Female', accent: 'Russian', description: 'Strong, calm, nurturing', geminiVoiceName: 'Puck' },
  { id: 'viktor', name: 'Viktor', gender: 'Male', accent: 'Russian', description: 'Deep, grounded, stoic', geminiVoiceName: 'Charon' },
];

export interface UserAvatar {
  id: string;
  name: string;
  description: string;
  gradient: string;
  iconName: string;
}

export const AVATARS: UserAvatar[] = [
  { id: 'stoic', name: 'The Stoic', description: 'Calm, grounded, resilient.', gradient: 'from-slate-600 to-slate-800', iconName: 'Mountain' },
  { id: 'creative', name: 'The Creative', description: 'Expressive, fluid, open.', gradient: 'from-purple-500 to-pink-500', iconName: 'Palette' },
  { id: 'nurturer', name: 'The Nurturer', description: 'Warm, kind, connected.', gradient: 'from-emerald-400 to-teal-600', iconName: 'Heart' },
  { id: 'visionary', name: 'The Visionary', description: 'Forward-thinking, bold.', gradient: 'from-amber-400 to-orange-600', iconName: 'Eye' },
];

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  condition: (stats: UserStats) => boolean;
}

export interface UserStats {
  loginStreak: number;
  lastLoginDate: string;
  journalEntries: number;
  gamesPlayed: number;
  audioGenerated: number;
  totalMoodScore: number; // Accumulator to check for 'happiness' milestones if desired
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatarId: string;
  customAvatarUrl?: string; // New field for custom avatars
  notificationsEnabled: boolean;
  bio?: string;
  mantra?: string;
  accentColor?: string; // Hex code
  stats: UserStats;
  badges: string[]; // Array of badge IDs
  textPreferences?: TextPreferences; // New field for text settings
  chatPreferences?: ChatPreferences; // New field for chat customization
}

export const BADGES: Badge[] = [
  { 
    id: 'novice', 
    name: 'Novice Traveler', 
    description: 'Took the first step by logging in.', 
    icon: '🌱', 
    rarity: 'common',
    condition: (s) => true 
  },
  { 
    id: 'scribe', 
    name: 'Mindful Scribe', 
    description: 'Logged 3 journal entries.', 
    icon: '✍️', 
    rarity: 'rare',
    condition: (s) => s.journalEntries >= 3
  },
  { 
    id: 'alchemist', 
    name: 'Thought Alchemist', 
    description: 'Completed 3 therapeutic games.', 
    icon: '⚗️', 
    rarity: 'epic',
    condition: (s) => s.gamesPlayed >= 3
  },
  { 
    id: 'maestro', 
    name: 'Sonic Maestro', 
    description: 'Generated 5 soundscapes.', 
    icon: '🎵', 
    rarity: 'rare',
    condition: (s) => s.audioGenerated >= 5
  },
  { 
    id: 'sage', 
    name: 'Week of Wisdom', 
    description: 'Achieved a 7-day login streak.', 
    icon: '🔥', 
    rarity: 'legendary',
    condition: (s) => s.loginStreak >= 7
  }
];
