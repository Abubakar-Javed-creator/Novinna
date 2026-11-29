import React from 'react';
import { 
  Award, 
  X, 
  CheckCircle, 
  Lock, 
  Search, 
  Eye, 
  Clock, 
  Zap, 
  Link, 
  AlertTriangle, 
  Sparkles, 
  ShieldCheck, 
  Crown 
} from 'lucide-react';
import { ACHIEVEMENTS } from '../data/achievementsData';
import { playSound } from '../../../../utils/soundEffects';

const ICON_MAP = {
  Search,
  Eye,
  Clock,
  Zap,
  Link,
  AlertTriangle,
  Sparkles,
  ShieldCheck,
  Award,
  Crown,
};

export const AchievementsModal = ({
  unlockedIds,
  onClose,
}) => {
  return (
    <div className="echoes-modal-overlay fade-in" onClick={onClose}>
      <div className="echoes-modal-dialog p-4 p-md-5" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom border-secondary border-opacity-25">
          <div className="d-flex align-items-center gap-2">
            <Award size={24} style={{ color: '#00E5FF' }} />
            <div>
              <h3 className="h5 fw-bold text-white mb-0">Detective Achievements</h3>
              <span className="small text-secondary" style={{ color: '#9EB5D6' }}>
                {unlockedIds.length} of {ACHIEVEMENTS.length} Trophies Unlocked
              </span>
            </div>
          </div>
          <button
            onClick={() => { playSound('pop'); onClose(); }}
            className="btn btn-sm btn-midnight-secondary p-2 rounded-circle"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {/* Achievements Grid */}
        <div className="row g-3 mb-4">
          {ACHIEVEMENTS.map((ach) => {
            const isUnlocked = unlockedIds.includes(ach.id);
            const IconComp = ICON_MAP[ach.icon] || Award;

            return (
              <div key={ach.id} className="col-12 col-sm-6">
                <div 
                  className="p-3 rounded-4 h-100 d-flex align-items-start gap-3 transition-fast"
                  style={{
                    backgroundColor: isUnlocked ? 'rgba(0, 229, 255, 0.08)' : 'rgba(7, 21, 47, 0.5)',
                    border: isUnlocked ? '1.5px solid #00E5FF' : '1px dashed rgba(255, 255, 255, 0.15)',
                    opacity: isUnlocked ? 1 : 0.6,
                  }}
                >
                  <div 
                    className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{
                      width: '42px',
                      height: '42px',
                      backgroundColor: isUnlocked ? 'rgba(0, 229, 255, 0.2)' : 'rgba(255, 255, 255, 0.05)',
                      color: isUnlocked ? '#00E5FF' : '#627D9E',
                    }}
                  >
                    {isUnlocked ? <IconComp size={20} /> : <Lock size={18} />}
                  </div>

                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <strong className={`small ${isUnlocked ? 'text-white' : 'text-secondary'}`}>
                        {ach.title}
                      </strong>
                      {isUnlocked && (
                        <span className="badge bg-success bg-opacity-25 text-success small" style={{ fontSize: '0.65rem' }}>
                          ✓ Unlocked
                        </span>
                      )}
                    </div>
                    <p className="small text-secondary mb-0" style={{ fontSize: '0.78rem', lineHeight: 1.4 }}>
                      {ach.description}
                    </p>
                  </div>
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
