import React from 'react';
import { 
  Trophy, 
  Award, 
  CheckCircle2, 
  XCircle, 
  ArrowRight, 
  RotateCcw, 
  BookOpen, 
  ShieldCheck, 
  Clock, 
  Lightbulb, 
  Sparkles
} from 'lucide-react';
import { playSound } from '../../../../utils/soundEffects';

export const CaseRevealModal = ({
  mystery,
  performance,
  deductionResult,
  secondsElapsed,
  hintsUsedCount,
  onReplay,
  onBackToLibrary,
}) => {
  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins}m ${rem < 10 ? '0' : ''}${rem}s`;
  };

  const { finalScore, trustPercent, grade, breakdown } = performance;

  return (
    <div className="echoes-modal-overlay fade-in">
      <div className="echoes-modal-dialog p-4 p-md-5" style={{ maxWidth: '780px' }}>
        
        {/* Banner Header */}
        <div className="text-center mb-4 pb-3 border-bottom border-secondary border-opacity-25">
          <div className="d-inline-flex p-3 rounded-circle mb-2" style={{ background: 'rgba(0, 229, 255, 0.12)' }}>
            <Trophy size={48} style={{ color: '#00E5FF' }} />
          </div>
          <span className="echoes-badge cyan d-block mx-auto mb-1" style={{ width: 'fit-content' }}>
            CASE INVESTIGATION RESOLVED
          </span>
          <h2 className="h3 fw-bold text-white mb-1">{mystery.title}</h2>
          <p className="small text-secondary mb-0" style={{ color: '#00E5FF' }}>
            {mystery.subtitle}
          </p>
        </div>

        {/* Performance Scorecard */}
        <div className="row g-3 mb-4">
          {/* Final Score */}
          <div className="col-12 col-sm-4">
            <div className="p-3 rounded-4 text-center h-100 echoes-card" style={{ border: '1.5px solid #00E5FF' }}>
              <span className="small text-secondary" style={{ fontSize: '0.72rem' }}>FINAL SCORE</span>
              <div className="display-6 fw-bold text-white my-1">{finalScore}</div>
              <span className="badge bg-primary bg-opacity-25 text-info small">Points</span>
            </div>
          </div>

          {/* Trust In Memory */}
          <div className="col-12 col-sm-4">
            <div className="p-3 rounded-4 text-center h-100 echoes-card" style={{ border: '1.5px solid #00E676' }}>
              <span className="small text-secondary" style={{ fontSize: '0.72rem' }}>TRUST IN MEMORY</span>
              <div className="display-6 fw-bold my-1" style={{ color: '#00E676' }}>{trustPercent}%</div>
              <span className="badge bg-success bg-opacity-25 text-success small">Accuracy Rating</span>
            </div>
          </div>

          {/* Grade */}
          <div className="col-12 col-sm-4">
            <div className="p-3 rounded-4 text-center h-100 echoes-card" style={{ border: '1.5px solid #FFD166' }}>
              <span className="small text-secondary" style={{ fontSize: '0.72rem' }}>INVESTIGATION RANK</span>
              <div className="display-6 fw-bold text-warning my-1">GRADE {grade}</div>
              <span className="badge bg-warning bg-opacity-25 text-warning small">
                {grade === 'S' ? 'Master Detective' : grade === 'A' ? 'Senior Agent' : 'Field Operative'}
              </span>
            </div>
          </div>
        </div>

        {/* Detailed Stats Row */}
        <div className="p-3 rounded-3 mb-4 d-flex flex-wrap justify-content-around text-center" style={{ backgroundColor: 'rgba(7, 21, 47, 0.7)', border: '1px solid rgba(57, 139, 255, 0.2)' }}>
          <div>
            <span className="small text-muted d-block" style={{ fontSize: '0.72rem' }}>TIME ELAPSED</span>
            <strong className="text-white small">{formatTime(secondsElapsed)}</strong>
          </div>
          <div className="vr bg-secondary opacity-25"></div>
          <div>
            <span className="small text-muted d-block" style={{ fontSize: '0.72rem' }}>HINTS USED</span>
            <strong className="text-white small">{hintsUsedCount}</strong>
          </div>
          <div className="vr bg-secondary opacity-25"></div>
          <div>
            <span className="small text-muted d-block" style={{ fontSize: '0.72rem' }}>QUESTIONS CORRECT</span>
            <strong className="text-white small">{deductionResult.correctCount} / {deductionResult.totalCount}</strong>
          </div>
        </div>

        {/* Full Case Solution Narrative */}
        <div className="p-4 rounded-4 mb-4" style={{ backgroundColor: 'rgba(13, 32, 66, 0.9)', borderLeft: '4px solid #00E5FF' }}>
          <h3 className="h6 fw-bold text-uppercase text-white mb-2 d-flex align-items-center gap-2">
            <ShieldCheck size={18} style={{ color: '#00E5FF' }} /> The Full True Solution
          </h3>
          <p className="small text-secondary mb-3" style={{ color: '#D4E6FA', lineHeight: 1.7, fontSize: '0.92rem' }}>
            {mystery.solution.fullExplanation}
          </p>

          <div className="row g-2 pt-2 border-top border-secondary border-opacity-25 small text-secondary">
            <div className="col-12 col-md-4">
              <strong className="text-white">Culprit:</strong> {mystery.solution.culprit}
            </div>
            <div className="col-12 col-md-4">
              <strong className="text-white">Method:</strong> {mystery.solution.method}
            </div>
            <div className="col-12 col-md-4">
              <strong className="text-white">Motive:</strong> {mystery.solution.motive}
            </div>
          </div>
        </div>

        {/* Questions Breakdown */}
        <h4 className="small fw-bold text-uppercase text-secondary mb-3" style={{ color: '#9EB5D6' }}>
          Your Deductions Evaluation
        </h4>
        <div className="d-flex flex-column gap-2 mb-4">
          {mystery.deductionQuestions.map((q) => {
            const ev = deductionResult.evaluation[q.id];
            if (!ev) return null;

            return (
              <div 
                key={q.id}
                className="p-3 rounded-3"
                style={{
                  backgroundColor: ev.isCorrect ? 'rgba(0, 230, 118, 0.08)' : 'rgba(255, 51, 102, 0.08)',
                  borderLeft: ev.isCorrect ? '3px solid #00E676' : '3px solid #FF3366',
                }}
              >
                <div className="d-flex align-items-center justify-content-between mb-1">
                  <span className="small fw-semibold text-white">{q.question}</span>
                  {ev.isCorrect ? (
                    <span className="badge bg-success bg-opacity-25 text-success small d-inline-flex align-items-center gap-1">
                      <CheckCircle2 size={12} /> Correct
                    </span>
                  ) : (
                    <span className="badge bg-danger bg-opacity-25 text-danger small d-inline-flex align-items-center gap-1">
                      <XCircle size={12} /> Inaccurate
                    </span>
                  )}
                </div>
                <div className="small text-secondary" style={{ fontSize: '0.8rem', color: '#B3CEEE' }}>
                  <strong>Fact:</strong> {ev.explanation}
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal Actions */}
        <div className="d-flex flex-wrap justify-content-between gap-3 pt-3 border-top border-secondary border-opacity-25">
          <button
            onClick={() => { playSound('click'); onReplay(); }}
            className="btn btn-midnight-secondary py-2 px-3 d-flex align-items-center gap-2"
          >
            <RotateCcw size={16} /> Replay Case
          </button>

          <button
            onClick={() => { playSound('click'); onBackToLibrary(); }}
            className="btn-midnight-primary py-2 px-4 d-flex align-items-center gap-2 fw-bold"
          >
            <BookOpen size={16} /> Back to Mystery Library
          </button>
        </div>
      </div>
    </div>
  );
};
