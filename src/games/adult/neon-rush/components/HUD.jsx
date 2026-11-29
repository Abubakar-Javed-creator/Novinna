import React from 'react';
import { 
  Pause, 
  Trophy, 
  Flame, 
  Zap, 
  Shield, 
  Magnet, 
  ArrowUp, 
  ArrowDown, 
  ArrowLeft, 
  ArrowRight 
} from 'lucide-react';
import { POWERUP_TYPES } from '../data/neonRushData';
import { neonAudio } from '../engine/audio';

export const HUD = ({
  score,
  bestScore,
  distance,
  speed,
  orbs,
  crystals,
  powerupTimers,
  onPause,
  showOnScreenControls,
  onTriggerControl,
}) => {
  return (
    <div className="position-absolute top-0 start-0 w-100 h-100 pointer-events-none p-3 d-flex flex-column justify-content-between">
      {/* Top HUD Row */}
      <div className="d-flex justify-content-between align-items-start pointer-events-auto">
        {/* Left Stats: Score & Multiplier */}
        <div className="d-flex flex-column gap-1">
          <div className="hud-pill">
            <span style={{ color: '#00E5FF' }}>SCORE</span>
            <strong className="text-white fs-5">{score.toLocaleString()}</strong>
          </div>

          <div className="hud-pill" style={{ fontSize: '0.74rem' }}>
            <Trophy size={13} className="text-warning" />
            <span className="text-secondary">BEST:</span>
            <span className="text-white">{Math.max(score, bestScore).toLocaleString()}</span>
          </div>
        </div>

        {/* Center: Active Power-Up Timers */}
        <div className="d-flex flex-column align-items-center gap-1">
          {Object.keys(powerupTimers || {}).map((pKey) => {
            const timeLeft = powerupTimers[pKey];
            if (timeLeft <= 0) return null;
            const pData = POWERUP_TYPES[pKey.toUpperCase()];
            if (!pData) return null;

            return (
              <div
                key={pKey}
                className="hud-pill"
                style={{
                  border: `1.5px solid ${pData.color}`,
                  color: pData.color,
                  backgroundColor: 'rgba(7, 21, 47, 0.9)',
                }}
              >
                <span>{pData.name}</span>
                <strong className="text-white ms-1">{timeLeft.toFixed(1)}s</strong>
              </div>
            );
          })}
        </div>

        {/* Right Stats: Distance, Crystals & Pause */}
        <div className="d-flex align-items-center gap-2">
          <div className="d-flex flex-column gap-1 align-items-end">
            <div className="hud-pill">
              <Flame size={14} style={{ color: '#FF3366' }} />
              <strong className="text-white">{distance} m</strong>
            </div>

            <div className="d-flex gap-1">
              <div className="hud-pill" style={{ fontSize: '0.74rem' }}>
                <span style={{ color: '#00E5FF' }}>⚡ {orbs}</span>
              </div>
              <div className="hud-pill" style={{ fontSize: '0.74rem' }}>
                <span style={{ color: '#FF007F' }}>💎 {crystals}</span>
              </div>
            </div>
          </div>

          {/* Pause Button */}
          <button
            onClick={() => {
              neonAudio.playClick();
              onPause();
            }}
            className="btn btn-sm btn-midnight-secondary rounded-circle d-flex align-items-center justify-content-center p-2"
            style={{ width: '38px', height: '38px' }}
            title="Pause Game (Esc)"
          >
            <Pause size={18} />
          </button>
        </div>
      </div>

      {/* Bottom Row: Optional On-Screen Mobile Touch Controls */}
      {showOnScreenControls && (
        <div className="d-flex justify-content-between align-items-end w-100 pointer-events-auto pb-2 px-1">
          {/* Left / Right D-Pad */}
          <div className="d-flex gap-2">
            <button
              onClick={() => onTriggerControl('left')}
              className="touch-control-btn"
              title="Move Left"
            >
              <ArrowLeft size={24} />
            </button>
            <button
              onClick={() => onTriggerControl('right')}
              className="touch-control-btn"
              title="Move Right"
            >
              <ArrowRight size={24} />
            </button>
          </div>

          {/* Jump / Slide D-Pad */}
          <div className="d-flex gap-2">
            <button
              onClick={() => onTriggerControl('slide')}
              className="touch-control-btn"
              style={{ borderColor: '#FF007F', color: '#FF007F' }}
              title="Slide Down"
            >
              <ArrowDown size={24} />
            </button>
            <button
              onClick={() => onTriggerControl('jump')}
              className="touch-control-btn"
              style={{ borderColor: '#FFD166', color: '#FFD166' }}
              title="Jump Up"
            >
              <ArrowUp size={24} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
