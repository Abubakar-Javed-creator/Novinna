import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { PlayerProvider } from './contexts/PlayerContext';
import { MainLayout } from './layouts/MainLayout';
import { AdultLayout } from './layouts/AdultLayout';
import { KidsLayout } from './layouts/KidsLayout';
import { LandingPage } from './pages/home/LandingPage';
import { HouseholdLogin } from './pages/auth/HouseholdLogin';
import { AdultDashboard } from './pages/adult/AdultDashboard';
import { AdultGameScreen } from './pages/adult/AdultGameScreen';
import { KidsDashboard } from './pages/kids/KidsDashboard';
import { KidsGameScreen } from './pages/kids/KidsGameScreen';

function App() {
  return (
    <AuthProvider>
      <PlayerProvider>
        <BrowserRouter>
          <Routes>
            {/* Landing Portal & Household Selection */}
            <Route path="/" element={<MainLayout />}>
              <Route index element={<LandingPage />} />
              <Route path="login" element={<HouseholdLogin />} />
            </Route>

            {/* The Midnight Lounge (Adult Experience with PIN Gate) */}
            <Route path="/adult" element={<AdultLayout />}>
              <Route index element={<AdultDashboard />} />
              <Route path="multiplayer" element={<AdultDashboard />} />
              <Route path="singleplayer" element={<AdultDashboard />} />
              <Route path="game/:gameId" element={<AdultGameScreen />} />
            </Route>

            {/* The Little Playground (Children Experience) */}
            <Route path="/kids" element={<KidsLayout />}>
              <Route index element={<KidsDashboard />} />
              <Route path="puzzle" element={<KidsDashboard />} />
              <Route path="learning" element={<KidsDashboard />} />
              <Route path="arcade" element={<KidsDashboard />} />
              <Route path="game/:gameId" element={<KidsGameScreen />} />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </PlayerProvider>
    </AuthProvider>
  );
}

export default App;
