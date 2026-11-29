import React from 'react';
import { 
  Play, 
  Target, 
  Users, 
  Settings as SettingsIcon, 
  HelpCircle, 
  Trophy, 
  Flame, 
  Zap, 
  Layers
} from 'lucide-react';
import { neonAudio } from '../engine/audio';

export const MainMenu = ({
  highScore,
  bestDistance,
  totalCrystals,
  selectedCharacter,
  selectedEnvironment,
  completedMissionsCount,
  totalMissionsCount,
  onStartGame,
  onOpenMissions,
  onOpenCharacters,
  onOpenHowToPlay,
  onOpenSettings,
}) => {
  return (
    <div 
      className="p-4 p-md-5 text-center d-flex flex-column align-items-center justify-content-center"
      style={{
        background: 'radial-gradient(circle at 50% 25%, rgba(13, 32, 66, 0.95) 0%, rgba(5, 11, 20, 0.98) 100%)',
        border: '1.5px solid rgba(0, 229, 255, 0.35)',
        borderRadius: '24px',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.8), 0 0 40px rgba(0, 229, 255, 0.15)',
        minHeight: '480px',
      }}
    >
      {/* Eyebrow badge */}
      <div className="d-inline-flex align-items-center gap-2 mb-3">
        <span className="badge rounded-pill px-3 py-1 bg-primary bg-opacity-25 text-info border border-info border-opacity-25 small fw-bold">
          ⚡ 2D CYBERPUNK ENDLESS RUNNER
        </span>
      </div>

      {/* Title */}
      <h1 className="display-4 neon-glow-title mb-1">
        NEON RUSH
      </h1>
      <div className="neon-glow-subtitle mb-4">
        THE LAST LIGHT
      </div>

      {/* Record Stats Bar */}
      <div className="d-flex flex-wrap justify-content-center gap-4 mb-4 p-3 rounded-4" style={{ background: 'rgba(7, 21, 47, 0.8)', border: '1px solid rgba(57, 139, 255, 0.3)' }}>
        <div className="d-flex align-items-center gap-2">
          <Trophy size={18} className="text-warning" />
          <div className="text-start">
            <span className="small text-muted d-block" style={{ fontSize: '0.72rem' }}>HIGH SCORE</span>
            <strong className="text-white fs-6">{highScore.toLocaleString()} pts</strong>
          </div>
        </div>

        <div className="vr bg-secondary opacity-25 d-none d-sm-block"></div>

        <div className="d-flex align-items-center gap-2">
          <Flame size={18} style={{ color: '#00E5FF' }} />
          <div className="text-start">
            <span className="small text-muted d-block" style={{ fontSize: '0.72rem' }}>BEST DISTANCE</span>
            <strong className="text-white fs-6">{bestDistance.toLocaleString()} m</strong>
          </div>
        </div>

        <div className="vr bg-secondary opacity-25 d-none d-sm-block"></div>

        <div className="d-flex align-items-center gap-2">
          <Zap size={18} style={{ color: '#FF007F' }} />
          <div className="text-start">
            <span className="small text-muted d-block" style={{ fontSize: '0.72rem' }}>RARE CRYSTALS</span>
            <strong className="text-white fs-6">{totalCrystals}</strong>
          </div>
        </div>
      </div>

      {/* Main Play Button */}
      <button
        onClick={() => {
          neonAudio.playClick();
          onStartGame();
        }}
        className="btn-neon-primary py-3 px-5 fs-5 mb-4 shadow-lg"
      >
        <Play size={22} fill="#050B14" /> Launch Run
      </button>

      {/* Sub-menu Navigation Buttons */}
      <div className="d-flex flex-wrap justify-content-center gap-2 mb-4">
        <button
          onClick={() => { neonAudio.playClick(); onOpenMissions(); }}
          className="btn-neon-secondary py-2 px-3 small"
        >
          <Target size={16} /> Missions ({completedMissionsCount}/{totalMissionsCount})
        </button>

        <button
          onClick={() => { neonAudio.playClick(); onOpenCharacters(); }}
          className="btn-neon-secondary py-2 px-3 small"
        >
          <Users size={16} /> Runner: <strong className="text-white ms-1">{selectedCharacter.name}</strong>
        </button>

        <button
          onClick={() => { neonAudio.playClick(); onOpenHowToPlay(); }}
          className="btn-neon-secondary py-2 px-3 small"
        >
          <HelpCircle size={16} /> Controls
        </button>

        <button
          onClick={() => { neonAudio.playClick(); onOpenSettings(); }}
          className="btn-neon-secondary py-2 px-3 small"
        >
          <SettingsIcon size={16} /> Settings
        </button>
      </div>

      <div className="small text-secondary" style={{ color: '#627D9E', fontSize: '0.78rem' }}>
        Controls: <strong>W / ↑ / Space</strong> to Jump • <strong>S / ↓</strong> to Slide • <strong>A / D / ← / →</strong> to Switch Lanes
      </div>
    </div>
  );
};
