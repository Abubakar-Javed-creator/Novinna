import React, { useState } from 'react';
import { 
  HelpCircle, 
  CheckCircle2, 
  AlertCircle, 
  Lightbulb, 
  Send, 
  ArrowRight,
  ShieldAlert,
  Sparkles
} from 'lucide-react';
import { playSound } from '../../../../utils/soundEffects';

export const FinalDeduction = ({
  deductionQuestions,
  hintsData,
  hintsUsed,
  onUseHint,
  onSubmitDeductions,
}) => {
  // Store selected option index for each question { [qId]: selectedIdx }
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [activeHintLevel, setActiveHintLevel] = useState(0); // 0 = none, 1 = direction, 2 = evidence, 3 = reasoning
  const [submissionErrors, setSubmissionErrors] = useState(null);

  const handleSelectOption = (qId, optionIdx) => {
    playSound('click');
    setSelectedAnswers(prev => ({
      ...prev,
      [qId]: optionIdx,
    }));
    setSubmissionErrors(null);
  };

  const handleRevealNextHint = () => {
    if (activeHintLevel < 3) {
      playSound('pop');
      const nextLevel = activeHintLevel + 1;
      setActiveHintLevel(nextLevel);
      onUseHint(nextLevel);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Check if all questions have an answer
    const unanswered = deductionQuestions.filter(q => selectedAnswers[q.id] === undefined);
    if (unanswered.length > 0) {
      setSubmissionErrors('Please provide deductions for all questions before submitting your case theory.');
      playSound('error');
      return;
    }

    // Evaluate answers
    let correctCount = 0;
    const evaluation = {};

    deductionQuestions.forEach(q => {
      const isCorrect = selectedAnswers[q.id] === q.correctIndex;
      if (isCorrect) correctCount++;
      evaluation[q.id] = {
        selected: selectedAnswers[q.id],
        isCorrect,
        correctIndex: q.correctIndex,
        explanation: q.explanation,
      };
    });

    const isAllCorrect = correctCount === deductionQuestions.length;

    if (isAllCorrect) {
      playSound('victory');
    } else {
      playSound('move');
    }

    onSubmitDeductions({
      evaluation,
      correctCount,
      totalCount: deductionQuestions.length,
      isAllCorrect,
    });
  };

  return (
    <div className="fade-in">
      {/* Header and Hint Drawer */}
      <div className="echoes-card p-4 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-3">
          <div>
            <h3 className="h5 fw-bold text-white mb-1 d-flex align-items-center gap-2">
              <ShieldAlert size={18} style={{ color: '#00E5FF' }} /> Final Case Deduction & Hypothesis
            </h3>
            <p className="small text-secondary mb-0" style={{ color: '#9EB5D6' }}>
              Synthesize your findings. Answer the core investigative questions to render the final verdict.
            </p>
          </div>

          {/* Hint Trigger */}
          <div className="d-flex align-items-center gap-2">
            <button
              onClick={handleRevealNextHint}
              disabled={activeHintLevel >= 3}
              className="btn btn-sm btn-midnight-secondary d-flex align-items-center gap-1"
              title="Request a tier-based investigation hint"
            >
              <Lightbulb size={15} className="text-warning" />
              <span>
                {activeHintLevel === 0 ? 'Request Hint' : `Hint Tier ${activeHintLevel}/3`}
              </span>
            </button>
          </div>
        </div>

        {/* Display Revealed Hints */}
        {activeHintLevel > 0 && (
          <div className="p-3 rounded-3 mb-3" style={{ backgroundColor: 'rgba(255, 209, 102, 0.08)', border: '1px solid rgba(255, 209, 102, 0.25)' }}>
            <div className="small fw-bold text-warning mb-1 d-flex align-items-center gap-1">
              <Lightbulb size={14} /> Vault Intelligence Assistant (Tier {activeHintLevel}/3):
            </div>
            {activeHintLevel >= 1 && (
              <div className="small text-white mb-1">
                <strong>Direction:</strong> {hintsData.tier1}
              </div>
            )}
            {activeHintLevel >= 2 && (
              <div className="small text-white mb-1">
                <strong>Key Evidence:</strong> {hintsData.tier2}
              </div>
            )}
            {activeHintLevel >= 3 && (
              <div className="small text-white">
                <strong>Logical Deduction:</strong> {hintsData.tier3}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Validation alert */}
      {submissionErrors && (
        <div className="alert alert-danger py-2 px-3 mb-4 small d-flex align-items-center gap-2">
          <AlertCircle size={16} />
          <span>{submissionErrors}</span>
        </div>
      )}

      {/* Questions Form */}
      <form onSubmit={handleSubmit}>
        <div className="d-flex flex-column gap-4 mb-4">
          {deductionQuestions.map((q, qIndex) => {
            const currentSelection = selectedAnswers[q.id];

            return (
              <div key={q.id} className="echoes-card p-4">
                <div className="d-flex align-items-center gap-2 mb-3">
                  <span 
                    className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
                    style={{
                      width: '28px',
                      height: '28px',
                      backgroundColor: 'rgba(0, 229, 255, 0.15)',
                      color: '#00E5FF',
                      fontSize: '0.82rem',
                    }}
                  >
                    #{qIndex + 1}
                  </span>
                  <h4 className="h6 fw-bold text-white mb-0">{q.question}</h4>
                </div>

                {/* Options List */}
                <div className="d-flex flex-column gap-2">
                  {q.options.map((option, optIdx) => {
                    const isSelected = currentSelection === optIdx;

                    return (
                      <div
                        key={optIdx}
                        onClick={() => handleSelectOption(q.id, optIdx)}
                        className={`p-3 rounded-3 cursor-pointer transition-fast d-flex align-items-center gap-3 ${
                          isSelected ? 'echoes-card selected' : 'echoes-card'
                        }`}
                        style={{
                          backgroundColor: isSelected ? 'rgba(0, 229, 255, 0.15)' : 'rgba(7, 21, 47, 0.6)',
                          border: isSelected ? '1.5px solid #00E5FF' : '1px solid rgba(57, 139, 255, 0.2)',
                        }}
                      >
                        {/* Radio Check Circle */}
                        <div
                          className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                          style={{
                            width: '20px',
                            height: '20px',
                            border: isSelected ? '2px solid #00E5FF' : '2px solid rgba(255, 255, 255, 0.3)',
                            backgroundColor: isSelected ? '#00E5FF' : 'transparent',
                          }}
                        >
                          {isSelected && <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: '#07152F' }} />}
                        </div>

                        <span className="small text-white fw-normal" style={{ fontSize: '0.9rem', lineHeight: 1.4 }}>
                          {option}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Submit Deductions Action */}
        <div className="d-flex justify-content-end mb-4">
          <button
            type="submit"
            className="btn-midnight-primary py-3 px-5 fw-bold shadow-lg"
            style={{
              background: 'linear-gradient(135deg, #00E5FF 0%, #0088CC 100%)',
              color: '#07152F',
              border: 'none',
              fontSize: '1rem',
            }}
          >
            <Send size={18} className="me-2" /> Submit Case Verdict & Render Solution
          </button>
        </div>
      </form>
    </div>
  );
};
