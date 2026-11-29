import React from 'react';
import { Play, RotateCcw, Home } from 'lucide-react';
import { neonAudio } from '../engine/audio';

export const PauseModal = ({
  onResume,
  onRestart,
  onHome,
}) => {
  return (
    <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3" style={{ background: 'rgba(5, 11, 20, 0.82)', backdropFilter: 'blur(8px)', zIndex: 20 }}>
      <div 
        className="p-4 p-md-5 text-center rounded-4 echoes-card fade-in"
        style={{
          maxWidth: '380px',
          width: '100%',
          border: '1.5px solid rgba(0, 229, 255, 0.35)',
          background: 'rgba(7, 21, 47, 0.95)',
        }}
      >
        <span className="badge rounded-pill bg-primary bg-opacity-25 text-info px-3 py-1 mb-2 small fw-bold">
          GAME PAUSED
        </span>
        <h2 className="h4 fw-bold text-white mb-4">NEURAL HOLD</h2>

        <div className="d-flex flex-column gap-2 mb-3">
          <button
            onClick={() => {
              neonAudio.playClick();
              onResume();
            }}
            className="btn-neon-primary py-3 fw-bold w-100"
          >
            <Play size={18} fill="#050B14" /> Resume Run
          </button>

          <button
            onClick={() => {
              neonAudio.playClick();
              onRestart();
            }}
            className="btn btn-midnight-secondary py-2 fw-semibold w-100"
          >
            <RotateCcw size={16} /> Restart
          </button>

          <button
            onClick={() => {
              neonAudio.playClick();
              onHome();
            }}
            className="btn btn-midnight-secondary py-2 fw-semibold w-100"
          >
            <Home size={16} /> Main Menu
          </button>
        </div>
      </div>
    </div>
  );
};
