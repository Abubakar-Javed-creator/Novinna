import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  ArrowUp, 
  ArrowDown, 
  CheckCircle2, 
  RotateCcw, 
  AlertCircle, 
  Sparkles,
  Check
} from 'lucide-react';
import { playSound } from '../../../../utils/soundEffects';

export const TimelineReconstruction = ({
  timelineEvents,
  isTimelineSolved,
  onSolveTimeline,
}) => {
  // Store user's current ordering of event IDs
  const [orderedEvents, setOrderedEvents] = useState([]);
  const [submissionFeedback, setSubmissionFeedback] = useState(null);
  const [draggedIdx, setDraggedIdx] = useState(null);

  // Initialize or reset ordering
  useEffect(() => {
    if (timelineEvents && timelineEvents.length > 0) {
      // If already solved, show in correct order; otherwise start shuffled
      if (isTimelineSolved) {
        const sorted = [...timelineEvents].sort((a, b) => a.correctOrder - b.correctOrder);
        setOrderedEvents(sorted);
      } else {
        // Scramble order
        const scrambled = [...timelineEvents].sort(() => Math.random() - 0.5);
        setOrderedEvents(scrambled);
      }
    }
  }, [timelineEvents, isTimelineSolved]);

  // Accessible move up/down
  const moveEvent = (fromIdx, toIdx) => {
    if (toIdx < 0 || toIdx >= orderedEvents.length) return;
    playSound('click');
    const updated = [...orderedEvents];
    const [moved] = updated.splice(fromIdx, 1);
    updated.splice(toIdx, 0, moved);
    setOrderedEvents(updated);
    setSubmissionFeedback(null);
  };

  // Drag and drop handlers
  const handleDragStart = (idx) => {
    setDraggedIdx(idx);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (targetIdx) => {
    if (draggedIdx === null || draggedIdx === targetIdx) return;
    moveEvent(draggedIdx, targetIdx);
    setDraggedIdx(null);
  };

  // Check and submit timeline
  const handleVerifyTimeline = () => {
    // Check if every item's correctOrder matches its index + 1
    const isCorrect = orderedEvents.every((item, idx) => item.correctOrder === idx + 1);

    if (isCorrect) {
      playSound('victory');
      setSubmissionFeedback({
        type: 'success',
        text: 'Chronological timeline verified! All events are in their true physical sequence.',
      });
      onSolveTimeline(true);
    } else {
      playSound('error');
      // Count how many are in correct position
      const correctCount = orderedEvents.filter((item, idx) => item.correctOrder === idx + 1).length;
      setSubmissionFeedback({
        type: 'error',
        text: `Sequence incorrect. ${correctCount} of ${orderedEvents.length} events are in their correct positions. Check clues and dependencies.`,
      });
      onSolveTimeline(false);
    }
  };

  const handleResetTimeline = () => {
    playSound('pop');
    const scrambled = [...timelineEvents].sort(() => Math.random() - 0.5);
    setOrderedEvents(scrambled);
    setSubmissionFeedback(null);
  };

  return (
    <div className="fade-in">
      <div className="echoes-card p-4 mb-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
          <div>
            <h3 className="h5 fw-bold text-white mb-1 d-flex align-items-center gap-2">
              <Clock size={18} className="text-primary" /> Chronological Timeline Reconstruction
            </h3>
            <p className="small text-secondary mb-0" style={{ color: '#9EB5D6' }}>
              Arrange the fragmented events into their true chronological order. Use the up/down arrows or drag items into position.
            </p>
          </div>

          <div className="d-flex gap-2">
            <button
              onClick={handleResetTimeline}
              disabled={isTimelineSolved}
              className="btn btn-sm btn-midnight-secondary"
            >
              <RotateCcw size={14} className="me-1" /> Shuffle / Reset
            </button>
          </div>
        </div>

        {/* Feedback alert */}
        {submissionFeedback && (
          <div
            className={`alert py-2 px-3 mb-3 small d-flex align-items-center gap-2 ${
              submissionFeedback.type === 'success'
                ? 'alert-success bg-success bg-opacity-10 border-success border-opacity-25 text-success'
                : 'alert-danger bg-danger bg-opacity-10 border-danger border-opacity-25 text-danger'
            }`}
          >
            {submissionFeedback.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{submissionFeedback.text}</span>
          </div>
        )}

        {/* Draggable & Accessible Events List */}
        <div className="d-flex flex-column gap-2 mb-4">
          {orderedEvents.map((event, idx) => {
            const isRightPosition = isTimelineSolved || (submissionFeedback && event.correctOrder === idx + 1);

            return (
              <div
                key={event.id}
                draggable={!isTimelineSolved}
                onDragStart={() => handleDragStart(idx)}
                onDragOver={handleDragOver}
                onDrop={() => handleDrop(idx)}
                className={`timeline-card d-flex align-items-center justify-content-between gap-3 ${
                  isRightPosition ? 'correct' : ''
                }`}
                style={{
                  border: isRightPosition ? '1.5px solid #00E676' : '1px solid rgba(57, 139, 255, 0.25)',
                  cursor: isTimelineSolved ? 'default' : 'grab',
                }}
              >
                {/* Step number & timestamp */}
                <div className="d-flex align-items-center gap-3">
                  <span
                    className="rounded-circle d-flex align-items-center justify-content-center fw-bold"
                    style={{
                      width: '32px',
                      height: '32px',
                      backgroundColor: isRightPosition ? '#00E676' : 'rgba(57, 139, 255, 0.2)',
                      color: isRightPosition ? '#07152F' : '#00E5FF',
                      fontSize: '0.85rem',
                    }}
                  >
                    #{idx + 1}
                  </span>

                  <div>
                    <span className="badge bg-secondary bg-opacity-25 text-primary small me-2">
                      {event.timestamp}
                    </span>
                    <span className="text-white small fw-medium">{event.text}</span>
                  </div>
                </div>

                {/* Accessible Up/Down Buttons */}
                {!isTimelineSolved && (
                  <div className="d-flex align-items-center gap-1 flex-shrink-0">
                    <button
                      onClick={() => moveEvent(idx, idx - 1)}
                      disabled={idx === 0}
                      className="btn btn-sm btn-midnight-secondary py-1 px-2"
                      title="Move Up"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      onClick={() => moveEvent(idx, idx + 1)}
                      disabled={idx === orderedEvents.length - 1}
                      className="btn btn-sm btn-midnight-secondary py-1 px-2"
                      title="Move Down"
                    >
                      <ArrowDown size={14} />
                    </button>
                  </div>
                )}

                {isTimelineSolved && (
                  <span className="text-success small fw-bold d-flex align-items-center gap-1">
                    <Check size={16} /> Verified
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {/* Submit Timeline Button */}
        {!isTimelineSolved && (
          <div className="d-flex justify-content-end">
            <button
              onClick={handleVerifyTimeline}
              className="btn-midnight-primary py-2 px-4 fw-bold"
            >
              <CheckCircle2 size={16} className="me-2" /> Validate Timeline Sequence
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
