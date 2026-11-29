import React from 'react';
import { 
  HelpCircle, 
  X, 
  Search, 
  Link as LinkIcon, 
  Clock, 
  AlertTriangle, 
  Sparkles, 
  ShieldCheck 
} from 'lucide-react';
import { playSound } from '../../../../utils/soundEffects';

export const HowToPlayModal = ({ onClose }) => {
  const steps = [
    {
      icon: Search,
      title: '1. Examine Evidence',
      desc: 'Browse photographs, logs, witness testimonies, and physical objects. Click to inspect fine forensic details and take private investigation notes.',
    },
    {
      icon: LinkIcon,
      title: '2. Connect Clues on the Board',
      desc: 'Open the Investigation Board. Select any two related clues to formulate a deduction. Valid connections uncover hidden facts and unlock Memory Fragments.',
    },
    {
      icon: Clock,
      title: '3. Reconstruct the Timeline',
      desc: 'In cases with fragmented events, reorder the timestamps chronologically using the up/down arrows or drag-and-drop to establish the physical sequence.',
    },
    {
      icon: AlertTriangle,
      title: '4. Spot Contradictions',
      desc: 'Compare conflicting records. When two statements or physical clues cannot both be true, challenge the discrepancy in the Contradiction Matrix.',
    },
    {
      icon: Sparkles,
      title: '5. Assemble Memory Fragments',
      desc: 'Each confirmed deduction synthesizes a piece of the suppressed memory. Unlock all three fragments in a case to trigger the full cinematic memory playback.',
    },
    {
      icon: ShieldCheck,
      title: '6. Render Final Deductions & Trust',
      desc: 'Submit answers to the core investigative questions. Your Trust in Your Memory rating and final grade (S, A, B, C) reflect accuracy, speed, and independent deduction.',
    },
  ];

  return (
    <div className="echoes-modal-overlay fade-in" onClick={onClose}>
      <div className="echoes-modal-dialog p-4 p-md-5" style={{ maxWidth: '700px' }} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom border-secondary border-opacity-25">
          <div className="d-flex align-items-center gap-2">
            <HelpCircle size={24} style={{ color: '#00E5FF' }} />
            <div>
              <h3 className="h5 fw-bold text-white mb-0">How to Play ECHOES</h3>
              <span className="small text-secondary" style={{ color: '#9EB5D6' }}>
                Investigative Protocol & Field Manual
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

        {/* Steps List */}
        <div className="d-flex flex-column gap-3 mb-4">
          {steps.map((st, i) => {
            const Icon = st.icon;
            return (
              <div 
                key={i}
                className="echoes-card p-3 d-flex align-items-start gap-3"
                style={{ backgroundColor: 'rgba(7, 21, 47, 0.65)' }}
              >
                <div 
                  className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{
                    width: '38px',
                    height: '38px',
                    backgroundColor: 'rgba(0, 229, 255, 0.15)',
                    color: '#00E5FF',
                  }}
                >
                  <Icon size={18} />
                </div>
                <div>
                  <h4 className="small fw-bold text-white mb-1">{st.title}</h4>
                  <p className="small text-secondary mb-0" style={{ fontSize: '0.82rem', lineHeight: 1.5, color: '#B3CEEE' }}>
                    {st.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer */}
        <div className="d-flex justify-content-end pt-3 border-top border-secondary border-opacity-25">
          <button onClick={onClose} className="btn btn-sm btn-midnight-primary px-4">
            Understood
          </button>
        </div>
      </div>
    </div>
  );
};
