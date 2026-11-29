import React from 'react';
import { 
  Target, 
  X, 
  CheckCircle2, 
  Zap, 
  Gift, 
  Award 
} from 'lucide-react';
import { MISSIONS } from '../data/neonRushData';
import { neonAudio } from '../engine/audio';

export const MissionsModal = ({
  completedMissionIds,
  claimedMissionIds,
  onClaimReward,
  onClose,
}) => {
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
            <Target size={24} style={{ color: '#00E5FF' }} />
            <div>
              <h3 className="h5 fw-bold text-white mb-0">Mission Challenges</h3>
              <span className="small text-secondary" style={{ color: '#9EB5D6' }}>
                Complete objectives to earn Rare Crystals ({completedMissionIds.length} / {MISSIONS.length} Solved)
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

        {/* Missions List */}
        <div className="d-flex flex-column gap-2 mb-4">
          {MISSIONS.map((m) => {
            const isCompleted = completedMissionIds.includes(m.id);
            const isClaimed = claimedMissionIds.includes(m.id);

            return (
              <div
                key={m.id}
                className="p-3 rounded-3 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3"
                style={{
                  backgroundColor: isCompleted ? 'rgba(0, 229, 255, 0.08)' : 'rgba(13, 32, 66, 0.6)',
                  border: isCompleted ? '1px solid rgba(0, 229, 255, 0.35)' : '1px solid rgba(57, 139, 255, 0.15)',
                }}
              >
                <div>
                  <div className="d-flex align-items-center gap-2 mb-1">
                    <strong className="text-white small">{m.title}</strong>
                    {isCompleted && (
                      <span className="badge bg-success bg-opacity-25 text-success small d-inline-flex align-items-center gap-1" style={{ fontSize: '0.68rem' }}>
                        <CheckCircle2 size={11} /> Complete
                      </span>
                    )}
                  </div>
                  <p className="small text-secondary mb-0" style={{ fontSize: '0.8rem', color: '#B3CEEE' }}>
                    {m.description}
                  </p>
                </div>

                <div className="d-flex align-items-center gap-2 flex-shrink-0">
                  <span className="badge bg-primary bg-opacity-25 text-info small d-inline-flex align-items-center gap-1">
                    <Zap size={12} /> +{m.rewardCrystals} 💎
                  </span>

                  {isCompleted && !isClaimed && (
                    <button
                      onClick={() => {
                        neonAudio.playMissionComplete();
                        onClaimReward(m.id, m.rewardCrystals);
                      }}
                      className="btn btn-sm btn-neon-primary py-1 px-3 small"
                    >
                      <Gift size={13} className="me-1" /> Claim
                    </button>
                  )}

                  {isClaimed && (
                    <span className="small text-muted fst-italic">Claimed</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="d-flex justify-content-end pt-3 border-top border-secondary border-opacity-25">
          <button onClick={onClose} className="btn btn-sm btn-midnight-primary px-4">
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
