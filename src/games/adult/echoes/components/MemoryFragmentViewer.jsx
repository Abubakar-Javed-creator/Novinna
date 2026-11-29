import React, { useState } from 'react';
import { 
  Sparkles, 
  Lock, 
  CheckCircle, 
  Play, 
  Clock, 
  Film,
  Zap,
  Eye,
  Key,
  BookOpen,
  Snowflake,
  Gem,
  AlertTriangle,
  User,
  Cpu,
  Terminal,
  Footprints,
  FileText,
  Wind
} from 'lucide-react';
import { playSound } from '../../../../utils/soundEffects';

const FRAGMENT_ICONS = {
  Clock: Clock,
  Wind: Wind,
  BookOpen: BookOpen,
  Snowflake: Snowflake,
  Key: Key,
  Gem: Gem,
  AlertTriangle: AlertTriangle,
  User: User,
  Cpu: Cpu,
  Eye: Eye,
  Zap: Zap,
  Terminal: Terminal,
  Footprints: Footprints,
  FileText: FileText,
};

export const MemoryFragmentViewer = ({
  fragmentsList,
  unlockedFragmentIds,
}) => {
  const [isPlayingReconstruction, setIsPlayingReconstruction] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

  const unlockedCount = fragmentsList.filter(f => unlockedFragmentIds.includes(f.id)).length;
  const isComplete = unlockedCount === fragmentsList.length;

  const handlePlayReconstruction = () => {
    playSound('victory');
    setIsPlayingReconstruction(true);
    setActiveStep(0);
  };

  const handleNextStep = () => {
    if (activeStep < fragmentsList.length - 1) {
      playSound('flip');
      setActiveStep(prev => prev + 1);
    } else {
      playSound('pop');
      setIsPlayingReconstruction(false);
    }
  };

  return (
    <div className="fade-in">
      <div className="echoes-card p-4 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
          <div>
            <div className="d-flex align-items-center gap-2 mb-1">
              <span className="echoes-badge cyan">
                <Sparkles size={14} /> Signature Neural Feature
              </span>
              <span className="small text-secondary" style={{ color: '#9EB5D6' }}>
                Memory Fragments Synthesizer
              </span>
            </div>
            <h3 className="h5 fw-bold text-white mb-0">Reconstructed Memory Fragments</h3>
          </div>

          <div className="d-flex align-items-center gap-2">
            <span className="small text-secondary">Unlocked:</span>
            <span className="badge bg-primary bg-opacity-25 text-info fs-6 px-3 py-1">
              {unlockedCount} / {fragmentsList.length}
            </span>
          </div>
        </div>

        <p className="small text-secondary mb-4" style={{ color: '#9EB5D6' }}>
          As you link clues and uncover contradictions, fragments of the true suppressed memory are synthesized. Assemble all fragments to reconstruct the chronological event playback.
        </p>

        {/* Fragment Orbs Row */}
        <div className="row g-3 mb-4">
          {fragmentsList.map((frag, idx) => {
            const isUnlocked = unlockedFragmentIds.includes(frag.id);
            const IconComponent = FRAGMENT_ICONS[frag.visualIcon] || Sparkles;

            return (
              <div key={frag.id} className="col-12 col-md-4">
                <div 
                  className={`p-3 rounded-4 h-100 transition-fast ${
                    isUnlocked ? 'echoes-card' : ''
                  }`}
                  style={{
                    backgroundColor: isUnlocked ? 'rgba(0, 229, 255, 0.08)' : 'rgba(7, 21, 47, 0.5)',
                    border: isUnlocked ? '1.5px solid #00E5FF' : '1px dashed rgba(255, 255, 255, 0.15)',
                    opacity: isUnlocked ? 1 : 0.6,
                  }}
                >
                  <div className="d-flex align-items-center gap-3 mb-2">
                    <div className={`memory-fragment-orb ${isUnlocked ? '' : 'locked'}`}>
                      {isUnlocked ? (
                        <IconComponent size={24} style={{ color: '#00E5FF' }} />
                      ) : (
                        <Lock size={20} className="text-secondary" />
                      )}
                    </div>

                    <div>
                      <span className="badge bg-secondary bg-opacity-25 text-muted small" style={{ fontSize: '0.68rem' }}>
                        FRAGMENT #{idx + 1} • {frag.timeTag}
                      </span>
                      <h4 className="small fw-bold text-white mb-0 mt-1">{frag.title}</h4>
                    </div>
                  </div>

                  <p className="small text-secondary mb-0" style={{ color: isUnlocked ? '#E0E7F0' : '#627D9E', fontSize: '0.82rem', lineHeight: 1.5 }}>
                    {isUnlocked ? frag.text : 'Encrypted memory fragment. Establish clue correlations or expose contradictions to unlock.'}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Playback Sequence Trigger */}
        <div className="p-3 rounded-3 d-flex flex-column flex-sm-row justify-content-between align-items-center gap-3" style={{ background: 'rgba(57, 139, 255, 0.12)', border: '1px solid rgba(57, 139, 255, 0.3)' }}>
          <div className="d-flex align-items-center gap-2">
            <Film size={20} className="text-primary" />
            <div>
              <strong className="text-white small d-block">
                {isComplete ? 'All Memory Fragments Assembled!' : `${fragmentsList.length - unlockedCount} Fragments Remaining`}
              </strong>
              <span className="text-secondary" style={{ fontSize: '0.78rem' }}>
                {isComplete ? 'Launch cinematic chronological sequence playback.' : 'Continue examining clues on the Investigation Board to gather fragments.'}
              </span>
            </div>
          </div>

          <button
            onClick={handlePlayReconstruction}
            disabled={!isComplete}
            className="btn-midnight-primary py-2 px-4 flex-shrink-0"
            style={{ fontSize: '0.88rem' }}
          >
            <Play size={15} className="me-1" /> Reconstruct Memory Playback
          </button>
        </div>
      </div>

      {/* Cinematic Playback Modal */}
      {isPlayingReconstruction && (
        <div className="echoes-modal-overlay fade-in" onClick={() => setIsPlayingReconstruction(false)}>
          <div className="echoes-modal-dialog p-4 p-md-5" onClick={(e) => e.stopPropagation()}>
            <div className="text-center mb-4">
              <span className="echoes-badge cyan mb-2">NEURAL RECONSTRUCTION SEQUENCE</span>
              <h3 className="h4 fw-bold text-white mb-1">
                {fragmentsList[activeStep].title}
              </h3>
              <span className="text-primary small" style={{ color: '#00E5FF' }}>
                Event Timestamp: {fragmentsList[activeStep].timeTag}
              </span>
            </div>

            {/* Visualizer Frame */}
            <div 
              className="p-4 p-md-5 rounded-4 text-center mb-4 position-relative"
              style={{
                background: 'radial-gradient(circle at 50% 50%, rgba(0, 229, 255, 0.15) 0%, rgba(7, 21, 47, 0.95) 80%)',
                border: '2px solid #00E5FF',
                boxShadow: '0 0 30px rgba(0, 229, 255, 0.3)',
              }}
            >
              <div className="mb-3 d-inline-block p-4 rounded-circle" style={{ background: 'rgba(0, 229, 255, 0.12)' }}>
                {React.createElement(FRAGMENT_ICONS[fragmentsList[activeStep].visualIcon] || Sparkles, {
                  size: 54,
                  style: { color: '#00E5FF' }
                })}
              </div>
              <p className="lead text-white mb-0" style={{ fontSize: '1.15rem', lineHeight: 1.6 }}>
                "{fragmentsList[activeStep].text}"
              </p>
            </div>

            {/* Navigation Dots & Step Button */}
            <div className="d-flex justify-content-between align-items-center">
              <div className="d-flex gap-2">
                {fragmentsList.map((_, i) => (
                  <div
                    key={i}
                    style={{
                      width: i === activeStep ? '24px' : '8px',
                      height: '8px',
                      borderRadius: '4px',
                      backgroundColor: i === activeStep ? '#00E5FF' : 'rgba(255, 255, 255, 0.25)',
                      transition: 'all 0.3s',
                    }}
                  />
                ))}
              </div>

              <button
                onClick={handleNextStep}
                className="btn-midnight-primary py-2 px-4"
              >
                {activeStep < fragmentsList.length - 1 ? 'Next Memory Moment ➔' : 'Complete Playback ✓'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
