import React, { useState } from 'react';
import { 
  Link as LinkIcon, 
  Sparkles, 
  CheckCircle, 
  AlertCircle, 
  Pin, 
  Plus, 
  HelpCircle,
  FileText
} from 'lucide-react';
import { playSound } from '../../../../utils/soundEffects';

export const EvidenceBoard = ({
  evidenceList,
  connectionsList,
  discoveredConnectionIds,
  onMakeConnection,
  userNotes,
}) => {
  const [selectedClueA, setSelectedClueA] = useState(null);
  const [selectedClueB, setSelectedClueB] = useState(null);
  const [connectionMessage, setConnectionMessage] = useState(null);

  const handleSelectClue = (clueId) => {
    playSound('click');
    setConnectionMessage(null);

    if (!selectedClueA) {
      setSelectedClueA(clueId);
    } else if (selectedClueA === clueId) {
      // Deselect
      setSelectedClueA(null);
    } else if (!selectedClueB) {
      setSelectedClueB(clueId);
    } else if (selectedClueB === clueId) {
      // Deselect second
      setSelectedClueB(null);
    } else {
      // Replace second with new click
      setSelectedClueB(clueId);
    }
  };

  const handleConnectClues = () => {
    if (!selectedClueA || !selectedClueB) return;

    // Check if pair matches any predefined connection (bidirectional)
    const match = connectionsList.find(
      (c) =>
        (c.clueA === selectedClueA && c.clueB === selectedClueB) ||
        (c.clueA === selectedClueB && c.clueB === selectedClueA)
    );

    if (match) {
      if (discoveredConnectionIds.includes(match.id)) {
        setConnectionMessage({
          type: 'info',
          text: 'You have already established this connection.',
        });
      } else {
        playSound('success');
        onMakeConnection(match);
        setConnectionMessage({
          type: 'success',
          text: `Connection confirmed! ${match.deductionText}`,
        });
      }
    } else {
      playSound('error');
      setConnectionMessage({
        type: 'error',
        text: 'These two clues do not yield a direct logical deduction. Re-examine the details.',
      });
    }

    setSelectedClueA(null);
    setSelectedClueB(null);
  };

  const progressPercent = Math.round(
    (discoveredConnectionIds.length / (connectionsList.length || 1)) * 100
  );

  return (
    <div className="fade-in">
      {/* Board Instructions & Progress */}
      <div className="echoes-card p-3 p-md-4 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-2">
          <div>
            <h3 className="h5 fw-bold text-white mb-1">Detective Correlation Board</h3>
            <p className="small text-secondary mb-0" style={{ color: '#9EB5D6' }}>
              Select any two clues to hypothesize a connection and unlock hidden memory fragments.
            </p>
          </div>

          <div className="text-end">
            <span className="small text-secondary me-2">Deductions Found:</span>
            <strong className="text-white fs-6">
              {discoveredConnectionIds.length} / {connectionsList.length}
            </strong>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="progress" style={{ height: '6px', backgroundColor: 'rgba(57, 139, 255, 0.15)' }}>
          <div
            className="progress-bar"
            style={{
              width: `${progressPercent}%`,
              background: 'linear-gradient(90deg, #398BFF 0%, #00E5FF 100%)',
              transition: 'width 0.4s ease',
            }}
          />
        </div>
      </div>

      {/* Clue Connection Staging Strip */}
      <div 
        className="p-3 rounded-4 mb-4 d-flex flex-column flex-sm-row justify-content-between align-items-center gap-3"
        style={{
          background: 'rgba(13, 32, 66, 0.9)',
          border: '1.5px dashed rgba(0, 229, 255, 0.4)',
        }}
      >
        <div className="d-flex align-items-center gap-3 flex-grow-1 w-100 justify-content-center justify-content-sm-start">
          {/* Slot A */}
          <div 
            className="p-2 px-3 rounded-3 text-center flex-grow-1"
            style={{
              background: selectedClueA ? 'rgba(0, 229, 255, 0.15)' : 'rgba(7, 21, 47, 0.7)',
              border: selectedClueA ? '1px solid #00E5FF' : '1px solid rgba(255, 255, 255, 0.1)',
              minHeight: '44px',
              maxWidth: '240px',
            }}
          >
            <span className="small fw-semibold text-truncate d-block" style={{ color: selectedClueA ? '#00E5FF' : '#627D9E' }}>
              {selectedClueA ? evidenceList.find(e => e.id === selectedClueA)?.title : 'Select Clue #1'}
            </span>
          </div>

          <LinkIcon size={18} style={{ color: selectedClueA && selectedClueB ? '#00E5FF' : '#627D9E' }} />

          {/* Slot B */}
          <div 
            className="p-2 px-3 rounded-3 text-center flex-grow-1"
            style={{
              background: selectedClueB ? 'rgba(0, 229, 255, 0.15)' : 'rgba(7, 21, 47, 0.7)',
              border: selectedClueB ? '1px solid #00E5FF' : '1px solid rgba(255, 255, 255, 0.1)',
              minHeight: '44px',
              maxWidth: '240px',
            }}
          >
            <span className="small fw-semibold text-truncate d-block" style={{ color: selectedClueB ? '#00E5FF' : '#627D9E' }}>
              {selectedClueB ? evidenceList.find(e => e.id === selectedClueB)?.title : 'Select Clue #2'}
            </span>
          </div>
        </div>

        {/* Link Button */}
        <button
          onClick={handleConnectClues}
          disabled={!selectedClueA || !selectedClueB}
          className="btn-midnight-primary py-2 px-4 flex-shrink-0"
          style={{ fontSize: '0.88rem' }}
        >
          <LinkIcon size={15} /> Link & Deduce
        </button>
      </div>

      {/* Connection Feedback Message */}
      {connectionMessage && (
        <div 
          className={`alert py-2 px-3 mb-4 small d-flex align-items-center gap-2 ${
            connectionMessage.type === 'success' 
              ? 'alert-success bg-success bg-opacity-10 border-success border-opacity-25 text-success' 
              : connectionMessage.type === 'error'
              ? 'alert-danger bg-danger bg-opacity-10 border-danger border-opacity-25 text-danger'
              : 'alert-info bg-info bg-opacity-10 border-info border-opacity-25 text-info'
          }`}
        >
          {connectionMessage.type === 'success' ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          <span>{connectionMessage.text}</span>
        </div>
      )}

      {/* Clues Selection Pins Grid */}
      <h4 className="small fw-bold text-uppercase text-secondary mb-3" style={{ color: '#9EB5D6' }}>
        Pinned Evidence Pins (Click two to compare)
      </h4>
      <div className="row g-3 mb-4">
        {evidenceList.map((clue) => {
          const isA = selectedClueA === clue.id;
          const isB = selectedClueB === clue.id;
          const isSelected = isA || isB;
          const hasNote = Boolean(userNotes[clue.id]);

          return (
            <div key={clue.id} className="col-12 col-md-6 col-lg-4">
              <div
                onClick={() => handleSelectClue(clue.id)}
                className={`echoes-card p-3 h-100 clue-pin ${isSelected ? 'selected' : ''}`}
                style={{
                  border: isSelected ? '2px solid #00E5FF' : '1px solid rgba(57, 139, 255, 0.25)',
                  background: isSelected ? 'rgba(0, 229, 255, 0.12)' : 'rgba(13, 32, 66, 0.75)',
                }}
              >
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <span className="echoes-badge" style={{ fontSize: '0.68rem', padding: '2px 8px' }}>
                    {clue.category.toUpperCase()}
                  </span>
                  {isSelected && (
                    <span className="badge bg-info text-dark fw-bold small">
                      {isA ? 'SLOT #1' : 'SLOT #2'}
                    </span>
                  )}
                </div>

                <div className="fw-semibold text-white small mb-1">{clue.title}</div>
                <div className="text-secondary small line-clamp-2 mb-2" style={{ fontSize: '0.78rem', color: '#9EB5D6' }}>
                  {clue.shortDesc}
                </div>

                {hasNote && (
                  <div className="small text-muted fst-italic" style={{ fontSize: '0.72rem' }}>
                    Note: "{userNotes[clue.id]}"
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Established Deductions List */}
      {discoveredConnectionIds.length > 0 && (
        <div className="echoes-card p-4">
          <h4 className="h6 fw-bold text-white d-flex align-items-center gap-2 mb-3">
            <Sparkles size={16} className="text-primary" /> Established Case Deductions
          </h4>
          <div className="d-flex flex-column gap-2">
            {discoveredConnectionIds.map((cId) => {
              const c = connectionsList.find(item => item.id === cId);
              if (!c) return null;
              return (
                <div 
                  key={c.id} 
                  className="p-3 rounded-3 d-flex align-items-start gap-3"
                  style={{ backgroundColor: 'rgba(0, 229, 255, 0.08)', borderLeft: '3px solid #00E5FF' }}
                >
                  <CheckCircle size={18} className="text-success flex-shrink-0 mt-1" />
                  <div>
                    <span className="text-white small fw-semibold d-block mb-1">
                      {c.deductionText}
                    </span>
                    <span className="badge bg-secondary bg-opacity-25 text-muted small">
                      Memory Fragment Unlocked ✨
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
