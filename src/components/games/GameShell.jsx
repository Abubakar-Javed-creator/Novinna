import React, { useState } from 'react';
import { ArrowLeft, RotateCcw, Volume2, VolumeX, Maximize2, Minimize2, Trophy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const GameShell = ({
  title,
  subtitle,
  theme = 'midnight',
  onRestart,
  score,
  highScore,
  timer,
  turnInfo,
  actions,
  children,
}) => {
  const navigate = useNavigate();
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const isMidnight = theme === 'midnight';

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
        setIsFullscreen(false);
      }
    }
  };

  const handleExit = () => {
    if (isMidnight) {
      navigate('/adult');
    } else {
      navigate('/kids');
    }
  };

  return (
    <div className="w-100 py-3 fade-in">
      {/* Top Controls Bar */}
      <div 
        className={`p-3 mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3 ${
          isMidnight ? 'midnight-card' : 'kids-card'
        }`}
        style={{
          borderRadius: isMidnight ? '16px' : '24px',
        }}
      >
        <div className="d-flex align-items-center gap-3">
          <button
            onClick={handleExit}
            className={isMidnight ? 'btn-midnight-secondary py-1 px-3' : 'btn-kids-secondary py-1 px-3'}
            title="Exit Game"
          >
            <ArrowLeft size={18} />
            <span className="d-none d-sm-inline">Exit</span>
          </button>

          <div>
            <h4 className="fw-bold mb-0 lh-1" style={{ color: isMidnight ? '#FFF' : '#4A293E' }}>
              {title}
            </h4>
            {subtitle && (
              <span className="small text-muted" style={{ color: isMidnight ? '#9EB5D6' : '#7F586F' }}>
                {subtitle}
              </span>
            )}
          </div>
        </div>

        {/* Center / Game Status Indicators */}
        <div className="d-flex align-items-center gap-3">
          {timer !== undefined && (
            <div 
              className="px-3 py-1 rounded-pill fw-bold"
              style={{
                backgroundColor: isMidnight ? 'rgba(57,139,255,0.15)' : '#FFF1C5',
                color: isMidnight ? '#398BFF' : '#B38B00',
                border: isMidnight ? '1px solid rgba(57,139,255,0.3)' : '1px solid #FFE28A',
                fontSize: '0.9rem',
              }}
            >
              ⏱️ {timer}
            </div>
          )}

          {score !== undefined && (
            <div 
              className="px-3 py-1 rounded-pill fw-bold"
              style={{
                backgroundColor: isMidnight ? 'rgba(57,139,255,0.15)' : '#E8D9FF',
                color: isMidnight ? '#A9D1FF' : '#8F69DE',
                fontSize: '0.9rem',
              }}
            >
              Score: {score}
            </div>
          )}

          {highScore !== undefined && (
            <div 
              className="d-none d-md-flex align-items-center gap-1 px-3 py-1 rounded-pill fw-semibold text-warning"
              style={{
                backgroundColor: isMidnight ? 'rgba(255,193,7,0.12)' : '#FFF9E6',
                border: '1px solid rgba(255,193,7,0.25)',
                fontSize: '0.85rem',
              }}
            >
              <Trophy size={14} /> Best: {highScore}
            </div>
          )}

          {turnInfo && (
            <div 
              className="px-3 py-1 rounded-pill fw-bold"
              style={{
                backgroundColor: isMidnight ? 'rgba(57,139,255,0.2)' : '#F7C5D9',
                color: isMidnight ? '#FFFFFF' : '#A45D7D',
                border: isMidnight ? '1px solid #398BFF' : '2px solid #FFF',
                fontSize: '0.88rem',
              }}
            >
              {turnInfo}
            </div>
          )}
        </div>

        {/* Action Controls */}
        <div className="d-flex align-items-center gap-2">
          {actions}

          {onRestart && (
            <button
              onClick={onRestart}
              className={isMidnight ? 'btn-midnight-secondary p-2' : 'btn-kids-secondary p-2'}
              title="Restart Game"
            >
              <RotateCcw size={18} />
            </button>
          )}

          <button
            onClick={() => setMuted(!muted)}
            className={isMidnight ? 'btn-midnight-secondary p-2' : 'btn-kids-secondary p-2'}
            title={muted ? 'Unmute Sound' : 'Mute Sound'}
          >
            {muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>

          <button
            onClick={toggleFullscreen}
            className={`d-none d-md-inline-flex ${isMidnight ? 'btn-midnight-secondary p-2' : 'btn-kids-secondary p-2'}`}
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>
        </div>
      </div>

      {/* Main Game Surface */}
      <div className="d-flex justify-content-center">
        {children}
      </div>
    </div>
  );
};
