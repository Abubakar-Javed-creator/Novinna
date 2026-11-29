import React from 'react';
import { 
  RotateCcw, 
  Home, 
  Trophy, 
  Flame, 
  Zap, 
  Award, 
  Sparkles 
} from 'lucide-react';
import { neonAudio } from '../engine/audio';

export const GameOverModal = ({
  results, // { score, distance, orbs, crystals, isNewHighScore }
  bestScore,
  onRetry,
  onHome,
}) => {
  const { score, distance, orbs, crystals, isNewHighScore } = results;

  return (
    <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3" style={{ background: 'rgba(5, 11, 20, 0.88)', backdropFilter: 'blur(10px)', zIndex: 20 }}>
      <div 
        className="p-4 p-md-5 text-center rounded-4 echoes-card fade-in"
        style={{
          maxWidth: '480px',
          width: '100%',
          border: isNewHighScore ? '2px solid #FFD166' : '1.5px solid rgba(0, 229, 255, 0.4)',
          boxShadow: isNewHighScore ? '0 0 40px rgba(255, 209, 102, 0.4)' : '0 20px 50px rgba(0, 0, 0, 0.8)',
          background: 'radial-gradient(circle at 50% 20%, rgba(13, 32, 66, 0.98) 0%, rgba(7, 21, 47, 0.98) 100%)',
        }}
      >
        {/* Title / New Record Banner */}
        {isNewHighScore ? (
          <div className="mb-3">
            <span className="badge rounded-pill bg-warning text-dark px-3 py-1 fw-bold fs-6 mb-2 d-inline-flex align-items-center gap-1 animate-bounce">
              <Trophy size={16} /> NEW ALL-TIME RECORD!
            </span>
            <h2 className="display-6 fw-bold text-white mb-0">PHENOMENAL RUN!</h2>
          </div>
        ) : (
          <div className="mb-3">
            <span className="badge rounded-pill bg-danger bg-opacity-25 text-danger px-3 py-1 fw-bold small mb-2 d-inline-flex align-items-center gap-1">
              CIRCUIT CRASH
            </span>
            <h2 className="h3 fw-bold text-white mb-0">RUN TERMINATED</h2>
          </div>
        )}

        {/* Score Card */}
        <div className="p-3 rounded-4 mb-3" style={{ background: 'rgba(0, 229, 255, 0.08)', border: '1px solid rgba(0, 229, 255, 0.25)' }}>
          <span className="small text-secondary" style={{ fontSize: '0.75rem' }}>FINAL SCORE</span>
          <div className="display-5 fw-bold text-white my-1">{score.toLocaleString()}</div>
          <span className="small text-secondary" style={{ fontSize: '0.78rem' }}>
            Best Record: <strong className="text-warning">{Math.max(score, bestScore).toLocaleString()}</strong>
          </span>
        </div>

        {/* Breakdown Stats */}
        <div className="d-flex justify-content-around p-3 rounded-3 mb-4" style={{ background: 'rgba(7, 21, 47, 0.7)', border: '1px solid rgba(57, 139, 255, 0.2)' }}>
          <div>
            <span className="small text-muted d-block" style={{ fontSize: '0.72rem' }}>DISTANCE</span>
            <strong className="text-white small d-inline-flex align-items-center gap-1">
              <Flame size={13} style={{ color: '#FF3366' }} /> {distance} m
            </strong>
          </div>
          <div className="vr bg-secondary opacity-25"></div>
          <div>
            <span className="small text-muted d-block" style={{ fontSize: '0.72rem' }}>ENERGY ORBS</span>
            <strong className="text-white small d-inline-flex align-items-center gap-1">
              <Zap size={13} style={{ color: '#00E5FF' }} /> {orbs}
            </strong>
          </div>
          <div className="vr bg-secondary opacity-25"></div>
          <div>
            <span className="small text-muted d-block" style={{ fontSize: '0.72rem' }}>CRYSTALS</span>
            <strong className="text-white small d-inline-flex align-items-center gap-1">
              <Sparkles size={13} style={{ color: '#FF007F' }} /> {crystals}
            </strong>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="d-flex gap-3">
          <button
            onClick={() => {
              neonAudio.playClick();
              onHome();
            }}
            className="btn btn-midnight-secondary py-3 flex-grow-1 fw-bold d-flex align-items-center justify-content-center gap-2"
          >
            <Home size={18} /> Menu
          </button>

          <button
            onClick={() => {
              neonAudio.playClick();
              onRetry();
            }}
            className="btn-neon-primary py-3 flex-grow-1 fw-bold d-flex align-items-center justify-content-center gap-2"
          >
            <RotateCcw size={18} /> Retry Run
          </button>
        </div>
      </div>
    </div>
  );
};
