import React, { useState } from 'react';
import { Users, X, Check, Lock, Sparkles } from 'lucide-react';
import { usePlayer } from '../../hooks/usePlayer';
import { useAuth } from '../../hooks/useAuth';
import { PlayerAvatar } from '../common/PlayerAvatar';
import { PinModal } from '../common/PinModal';

export const ProfileSelectorModal = ({ isOpen, onClose, theme = 'midnight' }) => {
  const { profiles, activeProfile, selectProfile } = usePlayer();
  const { isAdultUnlocked } = useAuth();
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pendingProfileId, setPendingProfileId] = useState(null);

  if (!isOpen) return null;

  const handleSelect = (profile) => {
    if (profile.role === 'adult' && !isAdultUnlocked) {
      setPendingProfileId(profile.id);
      setPinModalOpen(true);
      return;
    }
    selectProfile(profile.id);
    onClose();
  };

  const handlePinSuccess = () => {
    if (pendingProfileId) {
      selectProfile(pendingProfileId);
      setPendingProfileId(null);
    }
    setPinModalOpen(false);
    onClose();
  };

  const isMidnight = theme === 'midnight';

  return (
    <>
      <div
        className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
        style={{
          backgroundColor: isMidnight ? 'rgba(7, 21, 47, 0.85)' : 'rgba(74, 41, 62, 0.6)',
          backdropFilter: 'blur(8px)',
          zIndex: 1900,
        }}
      >
        <div
          className={`p-4 position-relative ${isMidnight ? 'midnight-card' : 'kids-card'}`}
          style={{
            width: '90%',
            maxWidth: '500px',
            backgroundColor: isMidnight ? '#0D2042' : '#FFFFFF',
            border: isMidnight ? '1px solid rgba(57, 139, 255, 0.3)' : '3px solid #F7C5D9',
            borderRadius: isMidnight ? '20px' : '28px',
            color: isMidnight ? '#FFFFFF' : '#4A293E',
          }}
        >
          <div className="d-flex justify-content-between align-items-center mb-3">
            <div className="d-flex align-items-center gap-2">
              <Users size={22} color={isMidnight ? '#398BFF' : '#D98BAF'} />
              <h5 className="fw-bold mb-0">Switch Household Profile</h5>
            </div>
            <button
              onClick={onClose}
              className="btn btn-sm btn-link text-decoration-none"
              style={{ color: isMidnight ? '#9EB5D6' : '#7F586F' }}
            >
              <X size={20} />
            </button>
          </div>

          <p className="small mb-3" style={{ color: isMidnight ? '#9EB5D6' : '#7F586F' }}>
            Choose your player identity. Stats, favorites, and room handles will be attributed to this profile.
          </p>

          <div className="d-flex flex-column gap-2 mb-3">
            {profiles.map((profile) => {
              const isSelected = activeProfile?.id === profile.id;
              const isAdult = profile.role === 'adult';
              const requiresPin = isAdult && !isAdultUnlocked;

              return (
                <div
                  key={profile.id}
                  onClick={() => handleSelect(profile)}
                  className={`p-3 d-flex align-items-center justify-content-between rounded-3 cursor-pointer transition-fast ${
                    isSelected
                      ? isMidnight
                        ? 'border border-primary bg-primary bg-opacity-25'
                        : 'border-2 border-danger-subtle bg-pink-soft'
                      : isMidnight
                      ? 'border border-secondary border-opacity-25 bg-dark bg-opacity-25'
                      : 'border border-light-subtle bg-light'
                  }`}
                  style={{
                    backgroundColor: isSelected
                      ? isMidnight
                        ? 'rgba(57, 139, 255, 0.18)'
                        : '#FFF2F7'
                      : isMidnight
                      ? 'rgba(22, 49, 91, 0.4)'
                      : '#FFFFFF',
                    border: isSelected
                      ? isMidnight
                        ? '1px solid #398BFF'
                        : '2px solid #D98BAF'
                      : isMidnight
                      ? '1px solid rgba(255, 255, 255, 0.08)'
                      : '1px solid rgba(247, 197, 217, 0.5)',
                    borderRadius: isMidnight ? '12px' : '18px',
                    transition: 'all 0.2s ease',
                  }}
                >
                  <div className="d-flex align-items-center gap-3">
                    <PlayerAvatar
                      avatar={profile.avatar}
                      color={profile.color}
                      size={44}
                    />
                    <div>
                      <div className="d-flex align-items-center gap-2">
                        <span className="fw-bold">{profile.nickname}</span>
                        {isAdult ? (
                          <span
                            className="badge"
                            style={{
                              backgroundColor: 'rgba(57, 139, 255, 0.2)',
                              color: '#398BFF',
                              fontSize: '0.7rem',
                            }}
                          >
                            Adult
                          </span>
                        ) : (
                          <span
                            className="badge"
                            style={{
                              backgroundColor: '#E8D9FF',
                              color: '#8F69DE',
                              fontSize: '0.7rem',
                            }}
                          >
                            Child
                          </span>
                        )}
                      </div>
                      <small
                        className="text-muted d-block"
                        style={{
                          fontSize: '0.78rem',
                          color: isMidnight ? '#9EB5D6' : '#7F586F',
                        }}
                      >
                        {profile.stats?.gamesPlayed
                          ? `${profile.stats.gamesPlayed} games played (${profile.stats.wins} wins)`
                          : `${profile.stats?.stars || 0} ⭐ stars collected`}
                      </small>
                    </div>
                  </div>

                  <div className="d-flex align-items-center gap-2">
                    {requiresPin && <Lock size={16} color="#627D9E" />}
                    {isSelected && (
                      <Check
                        size={20}
                        color={isMidnight ? '#398BFF' : '#D98BAF'}
                        strokeWidth={2.8}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div
            className="text-center pt-2 small border-top"
            style={{
              borderColor: isMidnight ? 'rgba(255,255,255,0.1)' : '#F7C5D9',
              color: isMidnight ? '#627D9E' : '#A68097',
              fontSize: '0.78rem',
            }}
          >
            Household Member Selection • Shared Device Protection Active
          </div>
        </div>
      </div>

      <PinModal
        isOpen={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        onSuccess={handlePinSuccess}
      />
    </>
  );
};
