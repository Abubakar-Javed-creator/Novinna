import React from 'react';
import { 
  ArrowLeft, 
  Clock, 
  MapPin, 
  Award, 
  CheckCircle, 
  ChevronRight, 
  Search,
  Sparkles
} from 'lucide-react';
import { MYSTERIES } from '../data/mysteriesData';
import { playSound } from '../../../../utils/soundEffects';

export const MysteryLibrary = ({
  records,
  onSelectMystery,
  onBack,
}) => {
  return (
    <div className="fade-in">
      {/* Top Header */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <button
            onClick={() => { playSound('click'); onBack(); }}
            className="btn btn-sm btn-midnight-secondary mb-2"
          >
            <ArrowLeft size={16} /> Back to Menu
          </button>
          <h2 className="h3 fw-bold text-white mb-1">Mystery Vault Archives</h2>
          <p className="text-secondary small mb-0" style={{ color: '#9EB5D6' }}>
            Choose an unsealed memory file to begin investigation. Each case is independently solvable.
          </p>
        </div>

        <div className="echoes-badge cyan">
          <Sparkles size={14} /> 5 Available Files
        </div>
      </div>

      {/* Grid of Mysteries */}
      <div className="row g-4">
        {MYSTERIES.map((m) => {
          const record = records.find((r) => r.mysteryId === m.id);
          const isCompleted = Boolean(record);

          return (
            <div key={m.id} className="col-12 col-md-6 col-lg-4">
              <div 
                className="echoes-card p-4 h-100 d-flex flex-column justify-content-between position-relative"
                style={{
                  border: isCompleted ? '1px solid rgba(0, 230, 118, 0.4)' : '1px solid var(--echoes-card-border)',
                }}
              >
                <div>
                  {/* Case Number & Status */}
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="echoes-badge">CASE #{m.number}</span>
                    {isCompleted ? (
                      <span className="badge bg-success bg-opacity-25 text-success d-inline-flex align-items-center gap-1 small">
                        <CheckCircle size={12} /> Solved ({record.grade})
                      </span>
                    ) : (
                      <span className="badge bg-primary bg-opacity-10 text-primary small">
                        Unsolved
                      </span>
                    )}
                  </div>

                  {/* Title & Tagline */}
                  <h3 className="h5 fw-bold text-white mb-1">{m.title}</h3>
                  <p className="small text-secondary mb-3" style={{ color: '#00E5FF' }}>
                    {m.tagline}
                  </p>

                  <p className="small text-secondary mb-3 line-clamp-3" style={{ color: '#9EB5D6', lineHeight: 1.5 }}>
                    {m.subtitle}
                  </p>

                  {/* Metadata Chips */}
                  <div className="d-flex flex-wrap gap-2 mb-3">
                    <span className="small text-muted d-inline-flex align-items-center gap-1" style={{ fontSize: '0.78rem' }}>
                      <MapPin size={13} /> {m.location}
                    </span>
                    <span className="small text-muted d-inline-flex align-items-center gap-1" style={{ fontSize: '0.78rem' }}>
                      <Clock size={13} /> {m.estimatedTime}
                    </span>
                  </div>

                  {record && (
                    <div className="p-2 rounded-3 mb-3" style={{ backgroundColor: 'rgba(0, 229, 255, 0.08)', border: '1px solid rgba(0, 229, 255, 0.2)' }}>
                      <div className="d-flex justify-content-between align-items-center small">
                        <span style={{ color: '#A9D1FF' }}>Best Score:</span>
                        <strong className="text-white">{record.finalScore} pts</strong>
                      </div>
                      <div className="d-flex justify-content-between align-items-center small">
                        <span style={{ color: '#A9D1FF' }}>Trust Level:</span>
                        <strong style={{ color: '#00E5FF' }}>{record.trustPercent}%</strong>
                      </div>
                    </div>
                  )}
                </div>

                {/* Open Investigation Button */}
                <button
                  onClick={() => {
                    playSound('click');
                    onSelectMystery(m);
                  }}
                  className="btn-midnight-primary w-100 py-2 d-flex align-items-center justify-content-center gap-2 mt-2"
                >
                  <Search size={16} />
                  <span>{isCompleted ? 'Re-examine Case' : 'Begin Case'}</span>
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
