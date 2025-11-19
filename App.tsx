
import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import Therapist from './components/Therapist';
import MoodTracker from './components/MoodTracker';
import WellnessReport from './components/WellnessReport';
import CrisisHotline from './components/CrisisHotline';
import MindHaven from './components/MindHaven';
import TherapeuticGames from './components/TherapeuticGames';
import Auth from './components/Auth';
import Profile from './components/Profile';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  if (!user) {
    return <Auth />;
  }
  return <Layout>{children}</Layout>;
};

const App: React.FC = () => {
  return (
    <ThemeProvider>
      <AuthProvider>
        <HashRouter>
          <Routes>
            <Route path="/" element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            } />
            <Route path="/therapist" element={
              <ProtectedRoute>
                <Therapist />
              </ProtectedRoute>
            } />
            <Route path="/tracker" element={
              <ProtectedRoute>
                <MoodTracker />
              </ProtectedRoute>
            } />
            <Route path="/games" element={
              <ProtectedRoute>
                <TherapeuticGames />
              </ProtectedRoute>
            } />
            <Route path="/report" element={
              <ProtectedRoute>
                <WellnessReport />
              </ProtectedRoute>
            } />
            <Route path="/mindhaven" element={
              <ProtectedRoute>
                <MindHaven />
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } />
            <Route path="/crisis" element={
              <ProtectedRoute>
                <CrisisHotline />
              </ProtectedRoute>
            } />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </HashRouter>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;