import React from 'react';
import { 
  History, 
  X, 
  Calendar, 
  Award, 
  Clock, 
  CheckCircle, 
  RotateCcw,
  BookOpen
} from 'lucide-react';
import { MYSTERIES } from '../data/mysteriesData';
import { playSound } from '../../../../utils/soundEffects';

export const RecordsModal = ({
  records,
  onReplayMystery,
  onClose,
}) => {
  const formatDate = (isoStr) => {
    if (!isoStr) return 'Recent';
    try {
      const d = new Date(isoStr);
      return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch {
      return isoStr;
    }
  };

  return (
    <div className="echoes-modal-overlay fade-in" onClick={onClose}>
      <div className="echoes-modal-dialog p-4 p-md-5" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="d-flex justify-content-between align-items-center mb-4 pb-3 border-bottom border-secondary border-opacity-25">
          <div className="d-flex align-items-center gap-2">
            <History size={24} style={{ color: '#00E5FF' }} />
            <div>
              <h3 className="h5 fw-bold text-white mb-0">Investigation Archive Records</h3>
              <span className="small text-secondary" style={{ color: '#9EB5D6' }}>
                {records.length} Completed Case Logs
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

        {/* Records List */}
        {records.length === 0 ? (
          <div className="text-center py-5">
            <BookOpen size={48} className="text-secondary opacity-50 mb-3" />
            <h4 className="h6 text-white fw-bold mb-1">No Completed Records Yet</h4>
            <p className="small text-secondary mb-0" style={{ color: '#9EB5D6' }}>
              Select a case from the Mystery Library and render your first case deduction to archive records.
            </p>
          </div>
        ) : (
          <div className="d-flex flex-column gap-3 mb-4">
            {records.map((rec) => {
              const mysteryInfo = MYSTERIES.find(m => m.id === rec.mysteryId);
              const title = mysteryInfo?.title || rec.mysteryTitle || 'Unknown Case';

              return (
                <div 
                  key={rec.mysteryId}
                  className="echoes-card p-3 d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3"
                  style={{ border: '1px solid rgba(57, 139, 255, 0.3)' }}
                >
                  <div>
                    <div className="d-flex align-items-center gap-2 mb-1">
                      <strong className="text-white small">{title}</strong>
                      <span className="badge bg-warning bg-opacity-25 text-warning small">
                        Grade {rec.grade}
                      </span>
                      <span className="badge bg-secondary bg-opacity-25 text-muted small">
                        {rec.difficulty}
                      </span>
                    </div>

                    <div className="d-flex flex-wrap gap-3 small text-secondary" style={{ fontSize: '0.78rem' }}>
                      <span className="d-inline-flex align-items-center gap-1">
                        <Calendar size={13} /> {formatDate(rec.date)}
                      </span>
                      <span>•</span>
                      <span>Score: <strong className="text-white">{rec.finalScore} pts</strong></span>
                      <span>•</span>
                      <span>Trust: <strong style={{ color: '#00E5FF' }}>{rec.trustPercent}%</strong></span>
                    </div>
                  </div>

                  {/* Replay action */}
                  <button
                    onClick={() => {
                      playSound('click');
                      onClose();
                      onReplayMystery(rec.mysteryId);
                    }}
                    className="btn btn-sm btn-midnight-secondary d-flex align-items-center gap-1 py-1 px-3"
                  >
                    <RotateCcw size={14} /> Replay
                  </button>
                </div>
              );
            })}
          </div>
        )}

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
