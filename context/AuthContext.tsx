
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, UserStats, BADGES, Badge } from '../types';
import { useTheme } from './ThemeContext';

interface AuthContextType {
  user: User | null;
  login: (email: string) => void;
  register: (email: string, name: string, avatarId: string) => void;
  googleLogin: () => Promise<void>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
  triggerEvent: (type: 'login' | 'journal' | 'game' | 'audio') => void;
  isAuthenticated: boolean;
  unlockedBadgeQueue: Badge[];
  clearBadgeQueue: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [unlockedBadgeQueue, setUnlockedBadgeQueue] = useState<Badge[]>([]);
  const { setTextPreferences } = useTheme();

  useEffect(() => {
    const storedUser = localStorage.getItem('tm_user');
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      setUser(parsedUser);
      
      // Load text preferences if saved
      if (parsedUser.textPreferences) {
        setTextPreferences(parsedUser.textPreferences);
      }
    }
    setIsLoading(false);
  }, []);

  const saveUser = (u: User) => {
    setUser(u);
    localStorage.setItem('tm_user', JSON.stringify(u));
    
    // Update "DB"
    const storedDB = localStorage.getItem('tm_users_db');
    if (storedDB) {
      const users = JSON.parse(storedDB);
      const idx = users.findIndex((dbU: User) => dbU.id === u.id);
      if (idx !== -1) {
        users[idx] = u;
        localStorage.setItem('tm_users_db', JSON.stringify(users));
      }
    }
  };

  const checkAchievements = (currentUser: User) => {
    let newBadges: string[] = [];
    let badgesToAdd: Badge[] = [];

    BADGES.forEach(badge => {
      if (!currentUser.badges.includes(badge.id)) {
        if (badge.condition(currentUser.stats)) {
          newBadges.push(badge.id);
          badgesToAdd.push(badge);
        }
      }
    });

    if (newBadges.length > 0) {
      const updatedUser = {
        ...currentUser,
        badges: [...currentUser.badges, ...newBadges]
      };
      saveUser(updatedUser);
      setUnlockedBadgeQueue(prev => [...prev, ...badgesToAdd]);
    }
  };

  const clearBadgeQueue = () => {
    setUnlockedBadgeQueue(prev => prev.slice(1));
  };

  const triggerEvent = (type: 'login' | 'journal' | 'game' | 'audio') => {
    if (!user) return;

    const today = new Date().toDateString();
    const lastLogin = user.stats.lastLoginDate ? new Date(user.stats.lastLoginDate).toDateString() : '';
    
    let newStats = { ...user.stats };

    if (type === 'login') {
      if (today !== lastLogin) {
        // Check if consecutive day
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        if (yesterday.toDateString() === lastLogin) {
           newStats.loginStreak += 1;
        } else {
           newStats.loginStreak = 1;
        }
        newStats.lastLoginDate = new Date().toISOString();
      }
    } else if (type === 'journal') {
      newStats.journalEntries += 1;
    } else if (type === 'game') {
      newStats.gamesPlayed += 1;
    } else if (type === 'audio') {
      newStats.audioGenerated += 1;
    }

    const updatedUser = { ...user, stats: newStats };
    saveUser(updatedUser);
    checkAchievements(updatedUser);
  };

  const login = (email: string) => {
    const storedDB = localStorage.getItem('tm_users_db');
    if (storedDB) {
      const users = JSON.parse(storedDB);
      const found = users.find((u: User) => u.email === email);
      if (found) {
        const migratedUser = {
             ...found,
             stats: found.stats || { loginStreak: 0, lastLoginDate: '', journalEntries: 0, gamesPlayed: 0, audioGenerated: 0, totalMoodScore: 0 },
             badges: found.badges || []
        };
        saveUser(migratedUser);
        if (migratedUser.textPreferences) {
             setTextPreferences(migratedUser.textPreferences);
        }
      } else {
        alert("User not found. Please register.");
      }
    } else {
      alert("No users found. Please register.");
    }
  };

  const register = (email: string, name: string, avatarId: string) => {
    const newUser: User = {
      id: Date.now().toString(),
      email,
      name,
      avatarId,
      notificationsEnabled: false,
      stats: { loginStreak: 1, lastLoginDate: new Date().toISOString(), journalEntries: 0, gamesPlayed: 0, audioGenerated: 0, totalMoodScore: 0 },
      badges: ['novice'] // Grant first badge immediately
    };

    const storedDB = localStorage.getItem('tm_users_db');
    const users = storedDB ? JSON.parse(storedDB) : [];
    users.push(newUser);
    localStorage.setItem('tm_users_db', JSON.stringify(users));

    saveUser(newUser);
    setUnlockedBadgeQueue([BADGES.find(b => b.id === 'novice')!]);
  };

  const googleLogin = async () => {
    // Simulate Google OAuth Delay
    return new Promise<void>((resolve) => {
        setTimeout(() => {
            const googleEmail = 'user@gmail.com';
            const googleName = 'Google User';
            
            const storedDB = localStorage.getItem('tm_users_db');
            const users = storedDB ? JSON.parse(storedDB) : [];
            const existing = users.find((u: User) => u.email === googleEmail);
            
            if (existing) {
                const migrated = { 
                    ...existing, 
                    stats: existing.stats || { loginStreak: 1, lastLoginDate: new Date().toISOString(), journalEntries: 0, gamesPlayed: 0, audioGenerated: 0, totalMoodScore: 0 }, 
                    badges: existing.badges || [] 
                };
                saveUser(migrated);
                if (migrated.textPreferences) setTextPreferences(migrated.textPreferences);
            } else {
                const googleUserTemplate: User = {
                    id: `google_${Date.now()}`,
                    email: googleEmail,
                    name: googleName,
                    avatarId: 'visionary', // Default for Google users
                    notificationsEnabled: false,
                    // Simulate a Google Profile Picture if possible, otherwise use default
                    customAvatarUrl: 'https://lh3.googleusercontent.com/a/default-user=s96-c', 
                    stats: { loginStreak: 1, lastLoginDate: new Date().toISOString(), journalEntries: 0, gamesPlayed: 0, audioGenerated: 0, totalMoodScore: 0 },
                    badges: ['novice']
                };
                
                users.push(googleUserTemplate);
                localStorage.setItem('tm_users_db', JSON.stringify(users));
                saveUser(googleUserTemplate);
                setUnlockedBadgeQueue([BADGES.find(b => b.id === 'novice')!]);
            }
            resolve();
        }, 1500);
    });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('tm_user');
  };

  const updateUser = (updates: Partial<User>) => {
    if (!user) return;
    const updatedUser = { ...user, ...updates };
    saveUser(updatedUser);
  };

  if (isLoading) return null;

  return (
    <AuthContext.Provider value={{ user, login, register, googleLogin, logout, updateUser, triggerEvent, isAuthenticated: !!user, unlockedBadgeQueue, clearBadgeQueue }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
