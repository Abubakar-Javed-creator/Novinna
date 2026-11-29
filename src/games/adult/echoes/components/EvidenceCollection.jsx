import React, { useState } from 'react';
import { 
  FileText, 
  Image as ImageIcon, 
  Users, 
  Box, 
  Clock, 
  AlertCircle, 
  Pin, 
  Search, 
  ZoomIn, 
  Eye, 
  X, 
  Check, 
  Edit3
} from 'lucide-react';
import { playSound } from '../../../../utils/soundEffects';

const CATEGORY_ICONS = {
  photo: ImageIcon,
  document: FileText,
  witness: Users,
  object: Box,
  timeline: Clock,
  detail: AlertCircle,
};

const CATEGORY_LABELS = {
  all: 'All Evidence',
  photo: 'Photographs',
  document: 'Documents',
  witness: 'Witnesses',
  object: 'Physical Objects',
  timeline: 'Timeline Logs',
  detail: 'Suspicious Details',
};

export const EvidenceCollection = ({
  evidenceList,
  examinedIds,
  pinnedIds,
  userNotes,
  onExamineEvidence,
  onTogglePin,
  onSaveNote,
}) => {
  const [filter, setFilter] = useState('all');
  const [inspectingItem, setInspectingItem] = useState(null);
  const [activeNoteText, setActiveNoteText] = useState('');
  const [isEditingNote, setIsEditingNote] = useState(false);

  const filteredEvidence = evidenceList.filter((item) => {
    if (filter === 'all') return true;
    return item.category === filter;
  });

  const handleOpenDetail = (item) => {
    playSound('flip');
    setInspectingItem(item);
    setActiveNoteText(userNotes[item.id] || '');
    setIsEditingNote(false);
    onExamineEvidence(item.id);
  };

  const handleSaveNoteSubmit = (e) => {
    e.preventDefault();
    if (!inspectingItem) return;
    onSaveNote(inspectingItem.id, activeNoteText);
    setIsEditingNote(false);
    playSound('pop');
  };

  return (
    <div>
      {/* Category Filter Pills */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        {Object.keys(CATEGORY_LABELS).map((cat) => {
          const count = cat === 'all' 
            ? evidenceList.length 
            : evidenceList.filter(e => e.category === cat).length;
          if (count === 0 && cat !== 'all') return null;

          return (
            <button
              key={cat}
              onClick={() => { playSound('click'); setFilter(cat); }}
              className={`btn btn-sm rounded-pill px-3 py-1 fw-semibold border-0 transition-fast ${
                filter === cat ? 'btn-midnight-primary' : 'btn-midnight-secondary'
              }`}
              style={{ fontSize: '0.82rem' }}
            >
              {CATEGORY_LABELS[cat]} ({count})
            </button>
          );
        })}
      </div>

      {/* Evidence Cards Grid */}
      <div className="row g-3">
        {filteredEvidence.map((item) => {
          const Icon = CATEGORY_ICONS[item.category] || FileText;
          const isExamined = examinedIds.includes(item.id);
          const isPinned = pinnedIds.includes(item.id);
          const hasNote = Boolean(userNotes[item.id]);

          return (
            <div key={item.id} className="col-12 col-md-6 col-lg-4">
              <div
                onClick={() => handleOpenDetail(item)}
                className={`echoes-card p-3 h-100 d-flex flex-column justify-content-between cursor-pointer ${
                  isPinned ? 'selected' : ''
                }`}
                style={{
                  border: isPinned 
                    ? '1.5px solid #00E5FF' 
                    : isExamined 
                    ? '1px solid rgba(57, 139, 255, 0.4)' 
                    : '1px solid rgba(255, 255, 255, 0.1)',
                  position: 'relative',
                }}
              >
                <div>
                  {/* Top Bar in Card */}
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="echoes-badge" style={{ fontSize: '0.68rem', padding: '2px 8px' }}>
                      <Icon size={12} className="me-1" />
                      {item.category.toUpperCase()}
                    </span>

                    <div className="d-flex align-items-center gap-1">
                      {isPinned && (
                        <span className="badge rounded-pill bg-info bg-opacity-25 text-info" title="Pinned Evidence">
                          <Pin size={11} />
                        </span>
                      )}
                      {!isExamined && (
                        <span className="badge rounded-pill bg-warning bg-opacity-25 text-warning" style={{ fontSize: '0.65rem' }}>
                          NEW
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Title & Short Description */}
                  <h3 className="h6 fw-bold text-white mb-2">{item.title}</h3>
                  <p className="small text-secondary mb-3" style={{ color: '#9EB5D6', fontSize: '0.82rem', lineHeight: 1.5 }}>
                    {item.shortDesc}
                  </p>

                  {/* Tags */}
                  <div className="d-flex flex-wrap gap-1 mb-2">
                    {item.tags.map((t, idx) => (
                      <span key={idx} className="badge bg-secondary bg-opacity-10 text-muted" style={{ fontSize: '0.7rem' }}>
                        #{t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Card Action Hint */}
                <div className="d-flex justify-content-between align-items-center pt-2 border-top border-secondary border-opacity-25 small">
                  <span style={{ color: '#00E5FF', fontSize: '0.76rem' }}>
                    <Eye size={13} className="me-1" />
                    {isExamined ? 'Inspect Again' : 'Examine Clue'}
                  </span>
                  {hasNote && (
                    <span className="text-secondary" style={{ fontSize: '0.74rem' }}>
                      <Edit3 size={11} className="me-1" /> Notes added
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Evidence Detail Modal Drawer */}
      {inspectingItem && (
        <div className="echoes-modal-overlay fade-in" onClick={() => setInspectingItem(null)}>
          <div 
            className="echoes-modal-dialog p-4 p-md-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="d-flex justify-content-between align-items-start mb-3">
              <div>
                <span className="echoes-badge cyan mb-2">
                  {inspectingItem.category.toUpperCase()} DOSSIER
                </span>
                <h3 className="h4 fw-bold text-white mb-1">{inspectingItem.title}</h3>
              </div>
              <button
                onClick={() => { playSound('pop'); setInspectingItem(null); }}
                className="btn btn-sm btn-midnight-secondary p-2 rounded-circle"
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            {/* Evidence Full Description */}
            <div className="p-3 rounded-3 mb-4" style={{ backgroundColor: 'rgba(7, 21, 47, 0.75)', border: '1px solid rgba(57, 139, 255, 0.25)' }}>
              <h4 className="small fw-bold text-uppercase text-secondary mb-2" style={{ color: '#9EB5D6' }}>
                Primary Observation
              </h4>
              <p className="text-white small mb-0" style={{ lineHeight: 1.6, fontSize: '0.92rem' }}>
                {inspectingItem.fullDesc}
              </p>
            </div>

            {/* Forensic Detail Inspection */}
            <div className="p-3 rounded-3 mb-4" style={{ backgroundColor: 'rgba(0, 229, 255, 0.08)', border: '1px solid rgba(0, 229, 255, 0.3)' }}>
              <div className="d-flex align-items-center gap-2 mb-2">
                <ZoomIn size={16} style={{ color: '#00E5FF' }} />
                <h4 className="small fw-bold text-uppercase mb-0" style={{ color: '#00E5FF' }}>
                  Forensic Magnification & Detail Analysis
                </h4>
              </div>
              <p className="small mb-0" style={{ color: '#BDE3FF', lineHeight: 1.6 }}>
                {inspectingItem.inspectDetails}
              </p>
            </div>

            {/* Notes Section */}
            <div className="mb-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h4 className="small fw-bold text-uppercase text-secondary mb-0" style={{ color: '#9EB5D6' }}>
                  Investigator Notes
                </h4>
                {!isEditingNote && (
                  <button
                    onClick={() => setIsEditingNote(true)}
                    className="btn btn-sm text-primary py-0 px-2"
                    style={{ fontSize: '0.8rem' }}
                  >
                    <Edit3 size={12} className="me-1" />
                    {userNotes[inspectingItem.id] ? 'Edit Notes' : 'Add Notes'}
                  </button>
                )}
              </div>

              {isEditingNote ? (
                <form onSubmit={handleSaveNoteSubmit}>
                  <textarea
                    rows={3}
                    value={activeNoteText}
                    onChange={(e) => setActiveNoteText(e.target.value)}
                    placeholder="Type private observations or suspected links here..."
                    className="form-control mb-2"
                    style={{
                      backgroundColor: 'rgba(7, 21, 47, 0.9)',
                      borderColor: 'rgba(57, 139, 255, 0.4)',
                      color: '#FFFFFF',
                      fontSize: '0.85rem'
                    }}
                  />
                  <div className="d-flex justify-content-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsEditingNote(false)}
                      className="btn btn-sm btn-midnight-secondary"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="btn btn-sm btn-midnight-primary"
                    >
                      <Check size={14} className="me-1" /> Save Note
                    </button>
                  </div>
                </form>
              ) : (
                <div 
                  className="p-2 rounded-2 small text-secondary"
                  style={{ backgroundColor: 'rgba(7, 21, 47, 0.4)', fontStyle: userNotes[inspectingItem.id] ? 'normal' : 'italic' }}
                >
                  {userNotes[inspectingItem.id] || 'No notes written yet. Click above to add notes.'}
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="d-flex justify-content-between align-items-center pt-3 border-top border-secondary border-opacity-25">
              <button
                onClick={() => {
                  playSound('pop');
                  onTogglePin(inspectingItem.id);
                }}
                className={`btn btn-sm d-flex align-items-center gap-2 ${
                  pinnedIds.includes(inspectingItem.id) ? 'btn-midnight-primary' : 'btn-midnight-secondary'
                }`}
              >
                <Pin size={14} />
                <span>{pinnedIds.includes(inspectingItem.id) ? 'Unpin Evidence' : 'Pin to Board'}</span>
              </button>

              <button
                onClick={() => setInspectingItem(null)}
                className="btn btn-sm btn-midnight-secondary px-4"
              >
                Back to Evidence List
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
