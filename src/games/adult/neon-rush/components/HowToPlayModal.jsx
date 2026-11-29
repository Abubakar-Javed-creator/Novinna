import React from 'react';
import { 
  HelpCircle, 
  X, 
  ArrowUp, 
  ArrowDown, 
  ArrowLeft, 
  ArrowRight, 
  Shield, 
  Magnet, 
  Zap, 
  Sparkles 
} from 'lucide-react';
import { neonAudio } from '../engine/audio';

export const HowToPlayModal = ({ onClose }) => {
  return (
    <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3" style={{ background: 'rgba(5, 11, 20, 0.88)', backdropFilter: 'blur(8px)', zIndex: 30 }} onClick={onClose}>
      <div 
        className="p-4 p-md-5 echoes-card rounded-4 fade-in"
        style={{
          maxWidth: '650px',
          width: '100%',
          maxHeight: '90vh',
          overflowY: 'auto',
          border: '1.5px solid rgba(0, 229, 255, 0.35)',
          background: '#07152F',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom border-secondary border-opacity-25">
          <div className="d-flex align-items-center gap-2">
            <HelpCircle size={24} style={{ color: '#00E5FF' }} />
            <div>
              <h3 className="h5 fw-bold text-white mb-0">How to Play Neon Rush</h3>
              <span className="small text-secondary" style={{ color: '#9EB5D6' }}>
                Cyberpunk Runner Field Operations Guide
              </span>
            </div>
          </div>
          <button
            onClick={() => { neonAudio.playClick(); onClose(); }}
            className="btn btn-sm btn-midnight-secondary p-2 rounded-circle"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Controls Section */}
        <div className="mb-4">
          <h4 className="small fw-bold text-uppercase text-secondary mb-3" style={{ color: '#00E5FF' }}>
            Runner Controls
          </h4>
          <div className="row g-2">
            <div className="col-12 col-sm-6">
              <div className="p-3 rounded-3" style={{ background: 'rgba(13, 32, 66, 0.7)', border: '1px solid rgba(57, 139, 255, 0.25)' }}>
                <div className="d-flex align-items-center gap-2 mb-1">
                  <span className="badge bg-primary text-white">UP / W / SPACE</span>
                  <span className="small text-white fw-bold">Jump</span>
                </div>
                <p className="small text-secondary mb-0" style={{ fontSize: '0.78rem' }}>
                  Leap over road barriers, hurdles, and ground laser grids.
                </p>
              </div>
            </div>

            <div className="col-12 col-sm-6">
              <div className="p-3 rounded-3" style={{ background: 'rgba(13, 32, 66, 0.7)', border: '1px solid rgba(57, 139, 255, 0.25)' }}>
                <div className="d-flex align-items-center gap-2 mb-1">
                  <span className="badge bg-danger text-white">DOWN / S</span>
                  <span className="small text-white fw-bold">Slide</span>
                </div>
                <p className="small text-secondary mb-0" style={{ fontSize: '0.78rem' }}>
                  Duck low beneath overhead hanging pipes and elevated laser beams.
                </p>
              </div>
            </div>

            <div className="col-12 col-sm-6">
              <div className="p-3 rounded-3" style={{ background: 'rgba(13, 32, 66, 0.7)', border: '1px solid rgba(57, 139, 255, 0.25)' }}>
                <div className="d-flex align-items-center gap-2 mb-1">
                  <span className="badge bg-secondary text-white">LEFT / A & RIGHT / D</span>
                  <span className="small text-white fw-bold">Lane Switch</span>
                </div>
                <p className="small text-secondary mb-0" style={{ fontSize: '0.78rem' }}>
                  Shift between Left, Center, and Right lanes to dodge gates and grab orbs.
                </p>
              </div>
            </div>

            <div className="col-12 col-sm-6">
              <div className="p-3 rounded-3" style={{ background: 'rgba(13, 32, 66, 0.7)', border: '1px solid rgba(57, 139, 255, 0.25)' }}>
                <div className="d-flex align-items-center gap-2 mb-1">
                  <span className="badge bg-warning text-dark">TOUCH / SWIPES</span>
                  <span className="small text-white fw-bold">Mobile Support</span>
                </div>
                <p className="small text-secondary mb-0" style={{ fontSize: '0.78rem' }}>
                  Swipe in any direction on mobile or enable on-screen virtual buttons in Settings.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Power-ups Section */}
        <div className="mb-4">
          <h4 className="small fw-bold text-uppercase text-secondary mb-3" style={{ color: '#00E5FF' }}>
            Cybernetic Power-Ups
          </h4>
          <div className="row g-2">
            <div className="col-12 col-sm-6">
              <div className="p-2 px-3 rounded-3 d-flex align-items-center gap-2" style={{ background: 'rgba(0, 229, 255, 0.08)', border: '1px solid rgba(0, 229, 255, 0.3)' }}>
                <Shield size={18} style={{ color: '#00E5FF' }} />
                <div>
                  <strong className="text-white small d-block">Energy Shield</strong>
                  <span className="text-secondary small" style={{ fontSize: '0.72rem' }}>Absorbs 1 collision safely.</span>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6">
              <div className="p-2 px-3 rounded-3 d-flex align-items-center gap-2" style={{ background: 'rgba(255, 51, 102, 0.08)', border: '1px solid rgba(255, 51, 102, 0.3)' }}>
                <Magnet size={18} style={{ color: '#FF3366' }} />
                <div>
                  <strong className="text-white small d-block">Flux Magnet</strong>
                  <span className="text-secondary small" style={{ fontSize: '0.72rem' }}>Attracts nearby orbs & crystals.</span>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6">
              <div className="p-2 px-3 rounded-3 d-flex align-items-center gap-2" style={{ background: 'rgba(255, 209, 102, 0.08)', border: '1px solid rgba(255, 209, 102, 0.3)' }}>
                <Zap size={18} style={{ color: '#FFD166' }} />
                <div>
                  <strong className="text-white small d-block">Overdrive Boost</strong>
                  <span className="text-secondary small" style={{ fontSize: '0.72rem' }}>Smashes obstacles at hyper-velocity.</span>
                </div>
              </div>
            </div>

            <div className="col-12 col-sm-6">
              <div className="p-2 px-3 rounded-3 d-flex align-items-center gap-2" style={{ background: 'rgba(124, 77, 255, 0.08)', border: '1px solid rgba(124, 77, 255, 0.3)' }}>
                <Sparkles size={18} style={{ color: '#7C4DFF' }} />
                <div>
                  <strong className="text-white small d-block">2X Score Multiplier</strong>
                  <span className="text-secondary small" style={{ fontSize: '0.72rem' }}>Doubles all collected points.</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="d-flex justify-content-end pt-3 border-top border-secondary border-opacity-25">
          <button onClick={onClose} className="btn btn-sm btn-midnight-primary px-4">
            Got it, Let's Run!
          </button>
        </div>
      </div>
    </div>
  );
};
