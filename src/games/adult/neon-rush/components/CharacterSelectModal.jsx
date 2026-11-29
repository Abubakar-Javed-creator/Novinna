import React from 'react';
import { Users, X, Check, Lock, Sparkles } from 'lucide-react';
import { CHARACTERS } from '../data/neonRushData';
import { neonAudio } from '../engine/audio';

export const CharacterSelectModal = ({
  selectedCharacterId,
  unlockedCharacterIds,
  onSelectCharacter,
  onClose,
}) => {
  return (
    <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3" style={{ background: 'rgba(5, 11, 20, 0.88)', backdropFilter: 'blur(8px)', zIndex: 30 }} onClick={onClose}>
      <div 
        className="p-4 p-md-5 echoes-card rounded-4 fade-in"
        style={{
          maxWidth: '680px',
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
            <Users size={24} style={{ color: '#00E5FF' }} />
            <div>
              <h3 className="h5 fw-bold text-white mb-0">Select Cyber Runner</h3>
              <span className="small text-secondary" style={{ color: '#9EB5D6' }}>
                4 Specialized Cybernetic Running Units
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

        {/* Characters Grid */}
        <div className="row g-3 mb-4">
          {CHARACTERS.map((char) => {
            const isUnlocked = unlockedCharacterIds.includes(char.id);
            const isSelected = selectedCharacterId === char.id;

            return (
              <div key={char.id} className="col-12 col-sm-6">
                <div
                  onClick={() => {
                    if (isUnlocked) {
                      neonAudio.playClick();
                      onSelectCharacter(char.id);
                    }
                  }}
                  className="p-3 rounded-4 h-100 d-flex flex-column justify-content-between transition-fast cursor-pointer"
                  style={{
                    backgroundColor: isSelected 
                      ? 'rgba(0, 229, 255, 0.15)' 
                      : isUnlocked 
                      ? 'rgba(13, 32, 66, 0.7)' 
                      : 'rgba(7, 21, 47, 0.5)',
                    border: isSelected 
                      ? `2px solid ${char.color}` 
                      : isUnlocked 
                      ? '1px solid rgba(57, 139, 255, 0.25)' 
                      : '1px dashed rgba(255, 255, 255, 0.15)',
                    opacity: isUnlocked ? 1 : 0.65,
                    boxShadow: isSelected ? `0 0 20px ${char.color}55` : 'none',
                  }}
                >
                  <div>
                    {/* Top Status */}
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <div className="d-flex align-items-center gap-2">
                        {/* Avatar Color Swatch */}
                        <div 
                          className="rounded-circle d-flex align-items-center justify-content-center"
                          style={{
                            width: '32px',
                            height: '32px',
                            backgroundColor: char.color,
                            border: `2px solid ${char.accent}`,
                            boxShadow: `0 0 10px ${char.color}`,
                          }}
                        >
                          <span style={{ fontSize: '0.75rem', fontWeight: 900, color: '#07152F' }}>⚡</span>
                        </div>
                        <strong className="text-white small">{char.name}</strong>
                      </div>

                      {isSelected ? (
                        <span className="badge bg-info text-dark small fw-bold">ACTIVE</span>
                      ) : !isUnlocked ? (
                        <span className="badge bg-secondary bg-opacity-25 text-muted small d-inline-flex align-items-center gap-1">
                          <Lock size={11} /> Locked
                        </span>
                      ) : null}
                    </div>

                    <div className="small text-secondary mb-2" style={{ color: char.color, fontSize: '0.76rem' }}>
                      {char.title}
                    </div>

                    <p className="small text-secondary mb-3" style={{ fontSize: '0.78rem', lineHeight: 1.4, color: '#B3CEEE' }}>
                      {char.description}
                    </p>
                  </div>

                  {/* Unlock condition hint */}
                  {!isUnlocked ? (
                    <div className="small text-muted fst-italic pt-2 border-top border-secondary border-opacity-25" style={{ fontSize: '0.72rem' }}>
                      {char.unlockCondition}
                    </div>
                  ) : (
                    <button
                      onClick={() => onSelectCharacter(char.id)}
                      className={`btn btn-sm w-100 ${isSelected ? 'btn-midnight-primary' : 'btn-midnight-secondary'}`}
                      style={{ fontSize: '0.8rem' }}
                    >
                      {isSelected ? 'Selected' : 'Equip Runner'}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="d-flex justify-content-end pt-3 border-top border-secondary border-opacity-25">
          <button onClick={onClose} className="btn btn-sm btn-midnight-primary px-4">
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
