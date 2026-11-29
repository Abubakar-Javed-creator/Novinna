import React from 'react';
import { 
  Sparkles, 
  Search, 
  BookOpen, 
  Settings as SettingsIcon, 
  HelpCircle, 
  ChevronRight, 
  ShieldCheck, 
  Brain,
  History,
  Award
} from 'lucide-react';
import { playSound } from '../../../../utils/soundEffects';

export const EchoesIntro = ({
  onStartNew,
  onResumeActive,
  hasActiveCase,
  onOpenLibrary,
  onOpenRecords,
  onOpenAchievements,
  onOpenSettings,
  onOpenHowToPlay,
}) => {
  return (
    <div className="echoes-vault-bg p-4 p-md-5 text-center text-md-start">
      <div className="row align-items-center g-5">
        <div className="col-12 col-lg-7">
          {/* Eyebrow badge */}
          <div className="d-inline-flex align-items-center gap-2 mb-3">
            <span className="echoes-badge cyan">
              <Sparkles size={14} /> Neural Memory Vault
            </span>
            <span className="small text-secondary" style={{ color: '#9EB5D6' }}>
              Single-Player Investigation System
            </span>
          </div>

          {/* Main Title */}
          <h1 className="display-4 fw-bold text-white mb-2" style={{ letterSpacing: '-0.5px' }}>
            ECHOES
          </h1>
          <h2 className="h4 fw-semibold text-primary mb-3" style={{ color: '#00E5FF' }}>
            The Memory Heist
          </h2>

          <p className="lead text-secondary mb-4" style={{ color: '#B3CEEE', maxWidth: '580px', fontSize: '1.05rem', lineHeight: 1.6 }}>
            Every memory hides a secret. Every secret brings you closer to the truth. Enter the digital archives of forgotten crimes, reconstruct timelines, identify contradictions, and recover shattered memory fragments.
          </p>

          {/* Action Button Row */}
          <div className="d-flex flex-wrap gap-3 mb-4 justify-content-center justify-content-md-start">
            {hasActiveCase && (
              <button
                onClick={() => {
                  playSound('success');
                  onResumeActive();
                }}
                className="btn-midnight-primary py-3 px-4 fw-bold shadow-lg"
                style={{
                  background: 'linear-gradient(135deg, #00E5FF 0%, #0088CC 100%)',
                  color: '#07152F',
                  border: 'none',
                  fontSize: '1rem'
                }}
              >
                <Search size={18} className="me-2" /> Continue Investigation
              </button>
            )}

            <button
              onClick={() => {
                playSound('click');
                onStartNew();
              }}
              className="btn-midnight-primary py-3 px-4 fw-bold shadow-lg"
              style={{ fontSize: '1rem' }}
            >
              <Search size={18} className="me-2" /> Start Investigation
            </button>

            <button
              onClick={() => {
                playSound('click');
                onOpenLibrary();
              }}
              className="btn-midnight-secondary py-3 px-4 fw-semibold"
            >
              <BookOpen size={18} className="me-2" /> Mystery Library
            </button>
          </div>

          {/* Secondary Quick Links */}
          <div className="d-flex flex-wrap gap-3 justify-content-center justify-content-md-start pt-3 border-top border-secondary border-opacity-25">
            <button
              onClick={() => { playSound('click'); onOpenRecords(); }}
              className="btn btn-sm text-secondary d-flex align-items-center gap-1 hover-white p-0"
              style={{ color: '#9EB5D6' }}
            >
              <History size={15} /> Records
            </button>
            <span className="text-secondary opacity-50">•</span>
            <button
              onClick={() => { playSound('click'); onOpenAchievements(); }}
              className="btn btn-sm text-secondary d-flex align-items-center gap-1 hover-white p-0"
              style={{ color: '#9EB5D6' }}
            >
              <Award size={15} /> Achievements
            </button>
            <span className="text-secondary opacity-50">•</span>
            <button
              onClick={() => { playSound('click'); onOpenHowToPlay(); }}
              className="btn btn-sm text-secondary d-flex align-items-center gap-1 hover-white p-0"
              style={{ color: '#9EB5D6' }}
            >
              <HelpCircle size={15} /> How to Play
            </button>
            <span className="text-secondary opacity-50">•</span>
            <button
              onClick={() => { playSound('click'); onOpenSettings(); }}
              className="btn btn-sm text-secondary d-flex align-items-center gap-1 hover-white p-0"
              style={{ color: '#9EB5D6' }}
            >
              <SettingsIcon size={15} /> Settings
            </button>
          </div>
        </div>

        {/* Visual Hologram Display */}
        <div className="col-12 col-lg-5">
          <div 
            className="echoes-card p-4 position-relative text-center overflow-hidden"
            style={{
              background: 'radial-gradient(circle at 50% 50%, rgba(13, 32, 66, 0.95) 0%, rgba(7, 21, 47, 0.98) 100%)',
              border: '2px solid rgba(0, 229, 255, 0.35)',
              boxShadow: '0 0 35px rgba(0, 229, 255, 0.25)',
              borderRadius: '24px'
            }}
          >
            <div className="mb-3 d-inline-block p-3 rounded-circle" style={{ background: 'rgba(0, 229, 255, 0.12)' }}>
              <Brain size={56} style={{ color: '#00E5FF' }} />
            </div>

            <h3 className="h5 fw-bold text-white mb-2">Vault Archive Status</h3>
            <p className="small text-secondary mb-4" style={{ color: '#9EB5D6' }}>
              5 Classified Cold Cases currently unsealed for neural reconstruction.
            </p>

            <div className="d-flex justify-content-around text-center border-top border-secondary border-opacity-25 pt-3">
              <div>
                <div className="fs-4 fw-bold text-white">5</div>
                <div className="small text-secondary" style={{ fontSize: '0.75rem' }}>MYSTERIES</div>
              </div>
              <div className="vr bg-secondary opacity-25"></div>
              <div>
                <div className="fs-4 fw-bold" style={{ color: '#00E5FF' }}>3</div>
                <div className="small text-secondary" style={{ fontSize: '0.75rem' }}>DIFFICULTIES</div>
              </div>
              <div className="vr bg-secondary opacity-25"></div>
              <div>
                <div className="fs-4 fw-bold" style={{ color: '#FFD166' }}>15</div>
                <div className="small text-secondary" style={{ fontSize: '0.75rem' }}>FRAGMENTS</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
