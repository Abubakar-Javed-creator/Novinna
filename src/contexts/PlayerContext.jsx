import React, { createContext, useContext, useState } from 'react';

const PlayerContext = createContext(null);

// Initial mock household player identities (clearly marked as prototype data)
const INITIAL_PROFILES = [
  {
    id: 'profile-1',
    nickname: 'Abubakar',
    role: 'adult',
    avatar: 'Crown',
    color: '#398BFF',
    favorites: ['tic-tac-toe', 'sudoku', 'chess'],
    stats: { gamesPlayed: 24, wins: 18 }
  },
  {
    id: 'profile-2',
    nickname: 'Sarah',
    role: 'adult',
    avatar: 'Sparkles',
    color: '#A9D1FF',
    favorites: ['chess', 'connect-four'],
    stats: { gamesPlayed: 20, wins: 14 }
  },
  {
    id: 'profile-3',
    nickname: 'Leo (Age 7)',
    role: 'child',
    avatar: 'Gamepad2',
    color: '#E8D9FF',
    favorites: ['animal-matching', 'fruit-catcher'],
    stats: { stars: 45 }
  },
  {
    id: 'profile-4',
    nickname: 'Maya (Age 4)',
    role: 'child',
    avatar: 'Heart',
    color: '#F7C5D9',
    favorites: ['bubble-pop', 'shape-sorter'],
    stats: { stars: 30 }
  }
];

export const PlayerProvider = ({ children }) => {
  const [profiles, setProfiles] = useState(INITIAL_PROFILES);
  const [activeProfile, setActiveProfile] = useState(INITIAL_PROFILES[0]);

  const selectProfile = (profileId) => {
    const found = profiles.find((p) => p.id === profileId);
    if (found) {
      setActiveProfile(found);
    }
  };

  const toggleFavorite = (gameId) => {
    if (!activeProfile) return;
    const isFav = activeProfile.favorites.includes(gameId);
    const updatedFavorites = isFav
      ? activeProfile.favorites.filter((id) => id !== gameId)
      : [...activeProfile.favorites, gameId];

    const updatedProfile = { ...activeProfile, favorites: updatedFavorites };
    setActiveProfile(updatedProfile);
    setProfiles((prev) =>
      prev.map((p) => (p.id === activeProfile.id ? updatedProfile : p))
    );
  };

  return (
    <PlayerContext.Provider
      value={{
        profiles,
        activeProfile,
        selectProfile,
        toggleFavorite,
      }}
    >
      {children}
    </PlayerContext.Provider>
  );
};

export const usePlayer = () => {
  const context = useContext(PlayerContext);
  if (!context) {
    throw new Error('usePlayer must be used within a PlayerProvider');
  }
  return context;
};
