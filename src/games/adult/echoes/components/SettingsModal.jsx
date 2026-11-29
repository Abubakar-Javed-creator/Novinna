import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  X, 
  Volume2, 
  VolumeX, 
  Eye, 
  Sliders, 
  Check 
} from 'lucide-react';
import { playSound } from '../../../../utils/soundEffects';

export const SettingsModal = ({
  settings,
  onSaveSettings,
  onClose,
}) => {
  const [localSettings, setLocalSettings] = useState({ ...settings });

  const handleChange = (key, val) => {
    playSound('click');
    setLocalSettings(prev => ({ ...prev, [key]: val }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    playSound('success');
    onSaveSettings(localSettings);
    onClose();
  };

  return (
    <div className="echoes-modal-overlay fade-in" onClick={onClose}>
      <div className="echoes-modal-dialog p-4 p-md-5" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom border-secondary border-opacity-25">
          <div className="d-flex align-items-center gap-2">
            <SettingsIcon size={24} style={{ color: '#00E5FF' }} />
            <div>
              <h3 className="h5 fw-bold text-white mb-0">Investigation Settings</h3>
              <span className="small text-secondary" style={{ color: '#9EB5D6' }}>
                Neural Vault & Interface Preferences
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

        {/* Settings Form */}
        <form onSubmit={handleSave}>
          <div className="d-flex flex-column gap-4 mb-4">
            
            {/* Audio Toggle */}
            <div className="d-flex justify-content-between align-items-center echoes-card p-3">
              <div>
                <strong className="text-white small d-block mb-1">Synthesizer Sound Effects</strong>
                <span className="text-secondary small" style={{ fontSize: '0.78rem' }}>
                  Web Audio API cues for clue examination, links, and reveals.
                </span>
              </div>
              <div className="form-check form-switch m-0">
                <input
                  type="checkbox"
                  role="switch"
                  checked={localSettings.soundEnabled}
                  onChange={(e) => handleChange('soundEnabled', e.target.checked)}
                  className="form-check-input"
                  style={{ cursor: 'pointer' }}
                />
              </div>
            </div>

            {/* Reduced Motion */}
            <div className="d-flex justify-content-between align-items-center echoes-card p-3">
              <div>
                <strong className="text-white small d-block mb-1">Reduced Motion</strong>
                <span className="text-secondary small" style={{ fontSize: '0.78rem' }}>
                  Minimize ambient glowing orbs and pulse animations.
                </span>
              </div>
              <div className="form-check form-switch m-0">
                <input
                  type="checkbox"
                  role="switch"
                  checked={localSettings.reducedMotion}
                  onChange={(e) => handleChange('reducedMotion', e.target.checked)}
                  className="form-check-input"
                  style={{ cursor: 'pointer' }}
                />
              </div>
            </div>

            {/* Default Difficulty Preference */}
            <div className="echoes-card p-3">
              <strong className="text-white small d-block mb-2">Default Investigation Difficulty</strong>
              <div className="d-flex gap-2">
                {['Easy', 'Medium', 'Hard'].map((diff) => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => handleChange('preferredDifficulty', diff)}
                    className={`btn btn-sm rounded-pill px-3 py-1 fw-semibold ${
                      localSettings.preferredDifficulty === diff ? 'btn-midnight-primary' : 'btn-midnight-secondary'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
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
              <Check size={14} className="me-1" /> Save Preferences
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
