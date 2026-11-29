import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  X, 
  Volume2, 
  VolumeX, 
  Smartphone, 
  RotateCcw, 
  AlertTriangle, 
  Check 
} from 'lucide-react';
import { neonAudio } from '../engine/audio';

export const SettingsModal = ({
  settings,
  onSaveSettings,
  onResetProgress,
  onClose,
}) => {
  const [localSettings, setLocalSettings] = useState({ ...settings });
  const [confirmReset, setConfirmReset] = useState(false);

  const handleToggle = (key) => {
    neonAudio.playClick();
    setLocalSettings(prev => {
      const updated = { ...prev, [key]: !prev[key] };
      neonAudio.setSettings(updated);
      return updated;
    });
  };

  const handleSave = (e) => {
    e.preventDefault();
    neonAudio.playClick();
    onSaveSettings(localSettings);
    onClose();
  };

  return (
    <div className="position-absolute top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3" style={{ background: 'rgba(5, 11, 20, 0.88)', backdropFilter: 'blur(8px)', zIndex: 30 }} onClick={onClose}>
      <div 
        className="p-4 p-md-5 echoes-card rounded-4 fade-in"
        style={{
          maxWidth: '520px',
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
            <SettingsIcon size={24} style={{ color: '#00E5FF' }} />
            <div>
              <h3 className="h5 fw-bold text-white mb-0">Audio & Control Settings</h3>
              <span className="small text-secondary" style={{ color: '#9EB5D6' }}>
                Neon Rush Preferences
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

        {/* Options */}
        <form onSubmit={handleSave}>
          <div className="d-flex flex-column gap-3 mb-4">
            
            {/* Sound FX Toggle */}
            <div className="d-flex justify-content-between align-items-center p-3 rounded-3" style={{ background: 'rgba(13, 32, 66, 0.7)', border: '1px solid rgba(57, 139, 255, 0.2)' }}>
              <div>
                <strong className="text-white small d-block mb-1">Sound Effects (SFX)</strong>
                <span className="text-secondary small" style={{ fontSize: '0.76rem' }}>
                  Web Audio synthesizers for jump, slide, collisions, and rewards.
                </span>
              </div>
              <div className="form-check form-switch m-0">
                <input
                  type="checkbox"
                  role="switch"
                  checked={localSettings.soundEnabled}
                  onChange={() => handleToggle('soundEnabled')}
                  className="form-check-input"
                  style={{ cursor: 'pointer' }}
                />
              </div>
            </div>

            {/* Music Toggle */}
            <div className="d-flex justify-content-between align-items-center p-3 rounded-3" style={{ background: 'rgba(13, 32, 66, 0.7)', border: '1px solid rgba(57, 139, 255, 0.2)' }}>
              <div>
                <strong className="text-white small d-block mb-1">Synthwave Background Music</strong>
                <span className="text-secondary small" style={{ fontSize: '0.76rem' }}>
                  Rhythmic procedural cyber-bassline and synth arpeggio.
                </span>
              </div>
              <div className="form-check form-switch m-0">
                <input
                  type="checkbox"
                  role="switch"
                  checked={localSettings.musicEnabled}
                  onChange={() => handleToggle('musicEnabled')}
                  className="form-check-input"
                  style={{ cursor: 'pointer' }}
                />
              </div>
            </div>

            {/* Mobile Controls Toggle */}
            <div className="d-flex justify-content-between align-items-center p-3 rounded-3" style={{ background: 'rgba(13, 32, 66, 0.7)', border: '1px solid rgba(57, 139, 255, 0.2)' }}>
              <div>
                <strong className="text-white small d-block mb-1">On-Screen Touch Buttons</strong>
                <span className="text-secondary small" style={{ fontSize: '0.76rem' }}>
                  Display virtual directional buttons for mobile and touchscreens.
                </span>
              </div>
              <div className="form-check form-switch m-0">
                <input
                  type="checkbox"
                  role="switch"
                  checked={localSettings.onScreenControls}
                  onChange={() => handleToggle('onScreenControls')}
                  className="form-check-input"
                  style={{ cursor: 'pointer' }}
                />
              </div>
            </div>

            {/* Reset Progress Section */}
            <div className="p-3 rounded-3" style={{ background: 'rgba(255, 51, 102, 0.08)', border: '1px dashed rgba(255, 51, 102, 0.4)' }}>
              <div className="d-flex justify-content-between align-items-center">
                <div>
                  <strong className="text-danger small d-block mb-1">Clear Saved Records</strong>
                  <span className="text-secondary small" style={{ fontSize: '0.76rem' }}>
                    Reset high scores, total distance, and unlocked runners.
                  </span>
                </div>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="btn btn-sm btn-outline-danger py-1 px-3 small"
                  >
                    Reset
                  </button>
                ) : (
                  <div className="d-flex gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="btn btn-sm btn-midnight-secondary py-1 px-2 small"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onResetProgress();
                        setConfirmReset(false);
                      }}
                      className="btn btn-sm btn-danger py-1 px-3 small fw-bold"
                    >
                      Confirm
                    </button>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Footer Actions */}
          <div className="d-flex justify-content-end gap-2 pt-3 border-top border-secondary border-opacity-25">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-sm btn-midnight-secondary px-3"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-sm btn-midnight-primary px-4 fw-bold"
            >
              <Check size={14} className="me-1" /> Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
