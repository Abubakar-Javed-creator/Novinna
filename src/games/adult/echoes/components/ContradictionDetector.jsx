import React, { useState } from 'react';
import { 
  AlertTriangle, 
  CheckCircle, 
  XCircle, 
  Search, 
  FileQuestion,
  HelpCircle
} from 'lucide-react';
import { playSound } from '../../../../utils/soundEffects';

export const ContradictionDetector = ({
  evidenceList,
  contradictionsList,
  discoveredContradictionIds,
  onDiscoverContradiction,
}) => {
  const [selectedClueA, setSelectedClueA] = useState(null);
  const [selectedClueB, setSelectedClueB] = useState(null);
  const [userReasoning, setUserReasoning] = useState('');
  const [resultMessage, setResultMessage] = useState(null);

  const handleSelectA = (e) => {
    setSelectedClueA(e.target.value);
    setResultMessage(null);
  };

  const handleSelectB = (e) => {
    setSelectedClueB(e.target.value);
    setResultMessage(null);
  };

  const handleSubmitContradiction = (e) => {
    e.preventDefault();
    if (!selectedClueA || !selectedClueB) return;

    if (selectedClueA === selectedClueB) {
      setResultMessage({
        type: 'error',
        text: 'Please select two different pieces of evidence to compare for contradictions.',
      });
      return;
    }

    // Check if matching pair
    const match = contradictionsList.find(
      (c) =>
        (c.evidenceA === selectedClueA && c.evidenceB === selectedClueB) ||
        (c.evidenceA === selectedClueB && c.evidenceB === selectedClueA)
    );

    if (match) {
      if (discoveredContradictionIds.includes(match.id)) {
        setResultMessage({
          type: 'info',
          text: 'You have already identified and logged this contradiction.',
        });
      } else {
        playSound('success');
        onDiscoverContradiction(match);
        setResultMessage({
          type: 'success',
          text: `Contradiction Exposed! ${match.explanation}`,
        });
      }
    } else {
      playSound('error');
      setResultMessage({
        type: 'error',
        text: 'No logical contradiction exists between these two records. The statements or facts can coexist.',
      });
    }
  };

  return (
    <div className="fade-in">
      <div className="echoes-card p-4 mb-4">
        <div className="d-flex align-items-center gap-2 mb-2">
          <AlertTriangle size={20} className="text-warning" />
          <h3 className="h5 fw-bold text-white mb-0">Contradiction Detection Matrix</h3>
        </div>
        <p className="small text-secondary mb-4" style={{ color: '#9EB5D6' }}>
          Compare two pieces of evidence that cannot both be physically or logically true. Expose the false statement or fabricated alibi.
        </p>

        {/* Form selection */}
        <form onSubmit={handleSubmitContradiction}>
          <div className="row g-3 mb-3">
            {/* Clue A Select */}
            <div className="col-12 col-md-6">
              <label className="small fw-semibold text-secondary mb-1">Evidence Item #1:</label>
              <select
                value={selectedClueA || ''}
                onChange={handleSelectA}
                className="form-select form-select-sm"
                style={{
                  backgroundColor: 'rgba(7, 21, 47, 0.9)',
                  borderColor: 'rgba(57, 139, 255, 0.4)',
                  color: '#FFFFFF',
                }}
              >
                <option value="">-- Choose first piece of evidence --</option>
                {evidenceList.map((e) => (
                  <option key={e.id} value={e.id}>
                    [{e.category.toUpperCase()}] {e.title}
                  </option>
                ))}
              </select>
            </div>

            {/* Clue B Select */}
            <div className="col-12 col-md-6">
              <label className="small fw-semibold text-secondary mb-1">Conflicting Evidence Item #2:</label>
              <select
                value={selectedClueB || ''}
                onChange={handleSelectB}
                className="form-select form-select-sm"
                style={{
                  backgroundColor: 'rgba(7, 21, 47, 0.9)',
                  borderColor: 'rgba(57, 139, 255, 0.4)',
                  color: '#FFFFFF',
                }}
              >
                <option value="">-- Choose conflicting evidence --</option>
                {evidenceList.map((e) => (
                  <option key={e.id} value={e.id}>
                    [{e.category.toUpperCase()}] {e.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Submit button */}
          <div className="d-flex justify-content-end mb-3">
            <button
              type="submit"
              disabled={!selectedClueA || !selectedClueB}
              className="btn-midnight-primary py-2 px-4"
              style={{ fontSize: '0.9rem' }}
            >
              <Search size={15} /> Analyze & Challenge Contradiction
            </button>
          </div>
        </form>

        {/* Feedback Alert */}
        {resultMessage && (
          <div
            className={`alert py-3 px-3 mb-4 small d-flex align-items-start gap-2 ${
              resultMessage.type === 'success'
                ? 'alert-success bg-success bg-opacity-10 border-success border-opacity-25 text-success'
                : resultMessage.type === 'error'
                ? 'alert-danger bg-danger bg-opacity-10 border-danger border-opacity-25 text-danger'
                : 'alert-info bg-info bg-opacity-10 border-info border-opacity-25 text-info'
            }`}
          >
            {resultMessage.type === 'success' ? (
              <CheckCircle size={18} className="flex-shrink-0 mt-1" />
            ) : (
              <XCircle size={18} className="flex-shrink-0 mt-1" />
            )}
            <div className="flex-grow-1">
              <strong>{resultMessage.type === 'success' ? 'VALID CONTRADICTION!' : 'ANALYSIS REJECTED'}</strong>
              <div className="mt-1" style={{ lineHeight: 1.5 }}>{resultMessage.text}</div>
            </div>
          </div>
        )}

        {/* Discovered Contradictions Archive */}
        {discoveredContradictionIds.length > 0 && (
          <div className="pt-3 border-top border-secondary border-opacity-25">
            <h4 className="small fw-bold text-uppercase text-secondary mb-3" style={{ color: '#9EB5D6' }}>
              Confirmed Discrepancies Log ({discoveredContradictionIds.length})
            </h4>
            <div className="d-flex flex-column gap-2">
              {discoveredContradictionIds.map((cId) => {
                const c = contradictionsList.find(item => item.id === cId);
                if (!c) return null;
                return (
                  <div
                    key={c.id}
                    className="p-3 rounded-3"
                    style={{
                      backgroundColor: 'rgba(255, 209, 102, 0.08)',
                      borderLeft: '3px solid #FFD166',
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <strong className="text-warning small">{c.label}</strong>
                      <span className="badge bg-warning bg-opacity-25 text-warning small">Proven Conflict</span>
                    </div>
                    <div className="small text-secondary" style={{ color: '#E0E7F0', lineHeight: 1.5 }}>
                      {c.explanation}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
