import React from 'react';
import { Users, Copy, Check, Link2, AlertTriangle, Loader2, LogOut } from 'lucide-react';
import { PlayerAvatar } from '../common/PlayerAvatar';

export const MultiplayerRoomBar = ({
  roomCode,
  roomData,
  myRole,
  inputCode,
  setInputCode,
  isConnecting,
  onlineError,
  copiedCode,
  copiedLink,
  onCreateRoom,
  onJoinRoom,
  onExitRoom,
  onCopyCode,
  onCopyInviteLink,
  hostLabel = 'Host',
  guestLabel = 'Guest',
  hostButtonText = 'Host Online Room',
  compact = false,
}) => {
  if (!roomCode) {
    return (
      <div className="w-100 p-3 midnight-card rounded-4 border border-primary border-opacity-25">
        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-stretch align-items-sm-center gap-2">
          <button
            onClick={() => onCreateRoom()}
            disabled={isConnecting}
            className="btn-midnight-primary py-2 px-3"
          >
            {isConnecting ? <Loader2 size={16} className="spin-icon" /> : <Users size={16} />}
            <span>{isConnecting ? 'Connecting...' : hostButtonText}</span>
          </button>

          <form onSubmit={onJoinRoom} className="d-flex gap-2">
            <input
              type="text"
              placeholder="Enter 6-char code"
              maxLength={6}
              value={inputCode}
              onChange={(e) => setInputCode(e.target.value.toUpperCase())}
              className="form-control form-control-sm text-center fw-bold text-uppercase"
              style={{
                backgroundColor: 'rgba(7, 21, 47, 0.85)',
                borderColor: 'rgba(57, 139, 255, 0.35)',
                color: '#FFFFFF',
                letterSpacing: '2px',
                minWidth: '140px',
              }}
            />
            <button
              type="submit"
              disabled={isConnecting || !inputCode.trim()}
              className="btn btn-sm btn-midnight-secondary px-3"
            >
              {isConnecting ? 'Joining...' : 'Join'}
            </button>
          </form>
        </div>

        {onlineError && (
          <div className="text-danger small mt-2 d-flex align-items-center gap-1">
            <AlertTriangle size={14} />
            <span>{onlineError}</span>
          </div>
        )}
      </div>
    );
  }

  const isGuestConnected = Boolean(roomData?.guest && roomData.guest.connected !== false);
  const waitingRematch = Boolean(roomData?.rematchRequests?.[myRole]);

  return (
    <div className="w-100 p-3 midnight-card border border-primary border-opacity-30 rounded-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <div className="d-flex flex-wrap align-items-center gap-2">
          <span className="midnight-badge-multi">Room Key:</span>
          <span
            className="fs-5 fw-bold text-white"
            style={{ letterSpacing: '3px', fontFamily: 'monospace' }}
          >
            {roomCode}
          </span>
          <button
            onClick={onCopyCode}
            className="btn btn-sm btn-midnight-secondary py-1 px-2"
            title="Copy Room Code"
          >
            {copiedCode ? <Check size={14} color="#00E5FF" /> : <Copy size={14} />}
            <span className="ms-1 small d-none d-sm-inline">{copiedCode ? 'Copied' : 'Code'}</span>
          </button>
          <button
            onClick={onCopyInviteLink}
            className="btn btn-sm btn-midnight-secondary py-1 px-2"
            title="Copy Direct Invite Link"
          >
            {copiedLink ? <Check size={14} color="#00E5FF" /> : <Link2 size={14} />}
            <span className="ms-1 small d-none d-sm-inline">{copiedLink ? 'Link Copied' : 'Invite Link'}</span>
          </button>
        </div>

        <button
          onClick={onExitRoom}
          className="btn btn-sm btn-outline-danger py-1 px-2 d-inline-flex align-items-center gap-1"
        >
          <LogOut size={13} />
          <span>Exit Room</span>
        </button>
      </div>

      {/* Players Status Row */}
      {!compact && (
        <div className="d-flex flex-wrap justify-content-around align-items-center gap-2 pt-2 border-top border-secondary border-opacity-25">
          {/* Host */}
          <div className="d-flex align-items-center gap-2">
            <PlayerAvatar
              avatar={roomData?.host?.avatar || 'Crown'}
              color={roomData?.host?.color || '#398BFF'}
              size={34}
            />
            <div>
              <span className="small fw-bold text-white d-block">
                {roomData?.host?.nickname || 'Host'} ({hostLabel})
              </span>
              <span className="badge bg-primary" style={{ fontSize: '0.65rem' }}>
                {myRole === 'host' ? 'You' : 'Host'}
              </span>
            </div>
          </div>

          <span className="fw-bold text-secondary small">VS</span>

          {/* Guest */}
          <div className="d-flex align-items-center gap-2">
            {isGuestConnected ? (
              <>
                <PlayerAvatar
                  avatar={roomData.guest.avatar || 'Sparkles'}
                  color={roomData.guest.color || '#F7C5D9'}
                  size={34}
                />
                <div>
                  <span className="small fw-bold text-white d-block">
                    {roomData.guest.nickname} ({guestLabel})
                  </span>
                  <span className="badge bg-info text-dark" style={{ fontSize: '0.65rem' }}>
                    {myRole === 'guest' ? 'You' : 'Connected'}
                  </span>
                </div>
              </>
            ) : (
              <div
                className="text-center py-1 px-3 rounded-pill"
                style={{
                  backgroundColor: 'rgba(255,193,7,0.14)',
                  border: '1px dashed rgba(255,193,7,0.7)',
                }}
              >
                <span className="small text-warning">
                  Waiting for Player 2 to enter <strong>{roomCode}</strong>...
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {waitingRematch && (
        <div className="text-info small text-center mt-2">
          Rematch requested — waiting for opponent to accept...
        </div>
      )}

      {onlineError && (
        <div className="text-danger small mt-2 d-flex align-items-center gap-1">
          <AlertTriangle size={14} />
          <span>{onlineError}</span>
        </div>
      )}
    </div>
  );
};
