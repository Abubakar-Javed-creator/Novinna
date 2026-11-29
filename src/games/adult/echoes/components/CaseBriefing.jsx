import React from 'react';
import { 
  ArrowLeft, 
  Search, 
  MapPin, 
  Calendar, 
  Clock, 
  CheckSquare, 
  ShieldAlert, 
  Sliders
} from 'lucide-react';
import { playSound } from '../../../../utils/soundEffects';

export const CaseBriefing = ({
  mystery,
  difficulty,
  onDifficultyChange,
  onStartInvestigation,
  onBack,
}) => {
  return (
    <div className="echoes-vault-bg p-4 p-md-5 fade-in">
      {/* Back button */}
      <button
        onClick={() => { playSound('click'); onBack(); }}
        className="btn btn-sm btn-midnight-secondary mb-4"
      >
        <ArrowLeft size={16} /> Back to Library
      </button>

      <div className="row g-4">
        {/* Left Column: Briefing & Incident */}
        <div className="col-12 col-lg-8">
          <div className="d-flex align-items-center gap-2 mb-2">
            <span className="echoes-badge cyan">CLASSIFIED DOSSIER #{mystery.number}</span>
            <span className="small text-secondary" style={{ color: '#9EB5D6' }}>
              Incident Ref: {mystery.id.toUpperCase()}
            </span>
          </div>

          <h1 className="h2 fw-bold text-white mb-2">{mystery.title}</h1>
          <p className="lead text-primary mb-4" style={{ color: '#00E5FF', fontSize: '1.1rem' }}>
            {mystery.subtitle}
          </p>

          {/* Metadata Grid */}
          <div className="d-flex flex-wrap gap-4 mb-4 p-3 echoes-card">
            <div className="d-flex align-items-center gap-2">
              <MapPin size={16} className="text-primary" />
              <div>
                <div className="small text-muted" style={{ fontSize: '0.72rem' }}>LOCATION</div>
                <div className="small fw-semibold text-white">{mystery.location}</div>
              </div>
            </div>

            <div className="d-flex align-items-center gap-2">
              <Calendar size={16} className="text-primary" />
              <div>
                <div className="small text-muted" style={{ fontSize: '0.72rem' }}>INCIDENT TIMESTAMP</div>
                <div className="small fw-semibold text-white">{mystery.incidentDate}</div>
              </div>
            </div>

            <div className="d-flex align-items-center gap-2">
              <Clock size={16} className="text-primary" />
              <div>
                <div className="small text-muted" style={{ fontSize: '0.72rem' }}>ESTIMATED TIME</div>
                <div className="small fw-semibold text-white">{mystery.estimatedTime}</div>
              </div>
            </div>
          </div>

          {/* Incident Background */}
          <h2 className="h6 fw-bold text-white text-uppercase mb-2" style={{ letterSpacing: '0.5px' }}>
            Incident Narrative
          </h2>
          <div 
            className="p-3 rounded-3 mb-4 text-secondary"
            style={{ 
              backgroundColor: 'rgba(7, 21, 47, 0.6)', 
              borderLeft: '3px solid #00E5FF',
              color: '#B8D3F2',
              lineHeight: 1.7
            }}
          >
            {mystery.briefing}
          </div>

          {/* Investigation Objectives */}
          <h2 className="h6 fw-bold text-white text-uppercase mb-2" style={{ letterSpacing: '0.5px' }}>
            Field Objectives
          </h2>
          <div className="d-flex flex-column gap-2 mb-4">
            {mystery.objectives.map((obj, i) => (
              <div key={i} className="d-flex align-items-start gap-2 small text-secondary" style={{ color: '#A9C4E2' }}>
                <CheckSquare size={16} className="text-primary flex-shrink-0 mt-1" />
                <span>{obj}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Settings & Launch */}
        <div className="col-12 col-lg-4">
          <div className="echoes-card p-4 h-100 d-flex flex-column justify-content-between">
            <div>
              <div className="d-flex align-items-center gap-2 mb-3">
                <Sliders size={18} className="text-primary" />
                <h3 className="h6 fw-bold text-white mb-0">Investigation Difficulty</h3>
              </div>

              {/* Difficulty selector buttons */}
              <div className="d-flex flex-column gap-2 mb-4">
                {[
                  { id: 'Easy', desc: 'Direct clues, highlighted contradictions, 3 detailed hints.' },
                  { id: 'Medium', desc: 'Standard evidence layout, subtle connections, misleading details.' },
                  { id: 'Hard', desc: 'Complex cross-references, strict timeline, minimal guidance.' },
                ].map((tier) => (
                  <button
                    key={tier.id}
                    onClick={() => {
                      playSound('click');
                      onDifficultyChange(tier.id);
                    }}
                    className={`btn text-start p-3 rounded-3 transition-fast ${
                      difficulty === tier.id ? 'echoes-card selected' : 'echoes-card'
                    }`}
                    style={{
                      border: difficulty === tier.id ? '1.5px solid #00E5FF' : '1px solid rgba(57, 139, 255, 0.2)',
                    }}
                  >
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <strong className={difficulty === tier.id ? 'text-primary' : 'text-white'}>
                        {tier.id}
                      </strong>
                      {difficulty === tier.id && <span className="echoes-badge cyan" style={{ fontSize: '0.65rem' }}>Active</span>}
                    </div>
                    <div className="small text-secondary" style={{ fontSize: '0.78rem', lineHeight: 1.4 }}>
                      {tier.desc}
                    </div>
                  </button>
                ))}
              </div>

              {/* Summary notice */}
              <div className="p-3 rounded-3 mb-4" style={{ background: 'rgba(57, 139, 255, 0.08)', border: '1px solid rgba(57, 139, 255, 0.2)' }}>
                <div className="small text-secondary" style={{ color: '#9EB5D6', fontSize: '0.8rem' }}>
                  💡 <strong>Neural Memory Vault Protocol:</strong> Inspect clues to discover connections and unlock 3 memory fragments before rendering the final deduction.
                </div>
              </div>
            </div>

            {/* Start Button */}
            <button
              onClick={() => {
                playSound('success');
                onStartInvestigation();
              }}
              className="btn-midnight-primary py-3 w-100 fw-bold shadow-lg"
              style={{
                background: 'linear-gradient(135deg, #00E5FF 0%, #0077B6 100%)',
                color: '#07152F',
                border: 'none',
                fontSize: '1.05rem',
              }}
            >
              <Search size={18} className="me-2" /> Begin Investigation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
