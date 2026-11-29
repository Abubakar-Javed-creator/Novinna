import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Moon, Sparkles, Shield, Lock, Gamepad2, Users, ArrowRight, Heart, Star } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { usePlayer } from '../../hooks/usePlayer';
import { PlayerAvatar } from '../../components/common/PlayerAvatar';
import { PinModal } from '../../components/common/PinModal';
import { ProfileSelectorModal } from '../../components/profiles/ProfileSelectorModal';

export const LandingPage = () => {
  const { householdName, isAdultUnlocked } = useAuth();
  const { activeProfile } = usePlayer();
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const navigate = useNavigate();

  const handleEnterAdult = () => {
    if (isAdultUnlocked) {
      navigate('/adult');
    } else {
      setPinModalOpen(true);
    }
  };

  const handlePinSuccess = () => {
    setPinModalOpen(false);
    navigate('/adult');
  };

  const handleEnterKids = () => {
    navigate('/kids');
  };

  return (
    <div
      className="min-vh-100 d-flex flex-column justify-content-between p-3 p-md-5"
      style={{
        background: 'radial-gradient(circle at 50% 10%, #0D2042 0%, #07152F 70%, #050E20 100%)',
        color: '#FFFFFF',
      }}
    >
      {/* Top Bar: Household Identity & Profile Pill */}
      <header className="container d-flex justify-content-between align-items-center py-3">
        <div className="d-flex align-items-center gap-2">
          <div
            className="p-2 rounded-3 d-flex align-items-center justify-content-center"
            style={{ background: 'linear-gradient(135deg, #398BFF, #16315B)', border: '1px solid rgba(57,139,255,0.4)' }}
          >
            <Gamepad2 size={24} color="#FFF" />
          </div>
          <div>
            <h4 className="fw-bold mb-0 text-white lh-1">Novinna</h4>
            <span style={{ fontSize: '0.75rem', color: '#9EB5D6', letterSpacing: '0.5px' }}>
              {householdName}
            </span>
          </div>
        </div>

        <button
          onClick={() => setProfileModalOpen(true)}
          className="btn d-flex align-items-center gap-2 px-3 py-2 rounded-pill"
          style={{
            backgroundColor: 'rgba(22, 49, 91, 0.6)',
            border: '1px solid rgba(57, 139, 255, 0.3)',
            color: '#FFFFFF',
          }}
        >
          <PlayerAvatar
            avatar={activeProfile?.avatar}
            color={activeProfile?.color || '#398BFF'}
            size={28}
          />
          <div className="text-start d-none d-sm-block">
            <span className="small d-block fw-semibold lh-1">{activeProfile?.nickname}</span>
            <span style={{ fontSize: '0.68rem', color: '#9EB5D6' }}>Switch Profile</span>
          </div>
        </button>
      </header>

      {/* Main Experience Gateways */}
      <div className="container py-4">
        <div className="text-center mb-5">
          <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-3" style={{ background: 'rgba(57, 139, 255, 0.12)', border: '1px solid rgba(57, 139, 255, 0.3)' }}>
            <Shield size={14} color="#398BFF" />
            <span style={{ fontSize: '0.8rem', color: '#A9D1FF', fontWeight: 600 }}>Private Household Portal</span>
          </div>
          <h1 className="display-5 fw-bold mb-2">Welcome to Our Gaming World</h1>
          <p className="lead mx-auto" style={{ maxWidth: '620px', color: '#9EB5D6', fontSize: '1.05rem' }}>
            Choose an experience to begin playing. No public matchmaking, no strangers, no ads — just our family games.
          </p>
        </div>

        <div className="row g-4 justify-content-center align-items-stretch">
          {/* Card 1: The Midnight Lounge */}
          <div className="col-12 col-lg-6">
            <div
              onClick={handleEnterAdult}
              className="h-100 p-4 p-md-5 rounded-4 cursor-pointer position-relative d-flex flex-column justify-content-between transition-smooth"
              style={{
                background: 'linear-gradient(145deg, rgba(13, 32, 66, 0.95) 0%, rgba(7, 21, 47, 0.95) 100%)',
                border: '1px solid rgba(57, 139, 255, 0.3)',
                boxShadow: '0 20px 40px -15px rgba(0, 0, 0, 0.7), 0 0 30px rgba(57, 139, 255, 0.1)',
                overflow: 'hidden',
              }}
            >
              {/* Subtle Ambient Background glow */}
              <div
                className="position-absolute top-0 end-0 rounded-circle"
                style={{
                  width: '260px',
                  height: '260px',
                  background: 'radial-gradient(circle, rgba(57, 139, 255, 0.2) 0%, transparent 70%)',
                  transform: 'translate(30%, -30%)',
                  pointerEvents: 'none',
                }}
              />

              <div>
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <div
                    className="p-3 rounded-4 d-inline-flex"
                    style={{ background: 'rgba(57, 139, 255, 0.15)', border: '1px solid rgba(57, 139, 255, 0.3)' }}
                  >
                    <Moon size={32} color="#398BFF" />
                  </div>
                  <span
                    className="badge d-flex align-items-center gap-1 py-2 px-3"
                    style={{
                      background: 'rgba(57, 139, 255, 0.15)',
                      color: '#A9D1FF',
                      border: '1px solid rgba(57, 139, 255, 0.4)',
                      borderRadius: '30px',
                    }}
                  >
                    <Lock size={12} /> Adult Gate PIN
                  </span>
                </div>

                <h2 className="fw-bold mb-2 text-white">The Midnight Lounge</h2>
                <p style={{ color: '#9EB5D6', fontSize: '0.98rem', lineHeight: '1.6' }} className="mb-4">
                  A sophisticated, dark-themed gaming space designed for two adults. Play online cross-device multiplayer games like Tic Tac Toe, Chess, and Ludo across locations, or enjoy relaxing single-player puzzle classics.
                </p>

                <div className="d-flex flex-wrap gap-2 mb-4">
                  <span className="midnight-badge-multi"><Users size={12} /> Real-Time Multiplayer</span>
                  <span className="midnight-badge-single"><Gamepad2 size={12} /> Classic Solitaires &amp; Sudoku</span>
                </div>
              </div>

              <div>
                <button className="btn-midnight-primary w-100 py-3 fs-6">
                  <span>Enter The Midnight Lounge</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>

          {/* Card 2: The Little Playground */}
          <div className="col-12 col-lg-6">
            <div
              onClick={handleEnterKids}
              className="h-100 p-4 p-md-5 rounded-4 cursor-pointer position-relative d-flex flex-column justify-content-between transition-smooth"
              style={{
                background: 'linear-gradient(145deg, #FFF2F7 0%, #FFE5F0 100%)',
                border: '3px solid #FFFFFF',
                boxShadow: '0 20px 40px -15px rgba(217, 139, 175, 0.35)',
                color: '#4A293E',
                overflow: 'hidden',
              }}
            >
              {/* Subtle Pink Ambient Glow */}
              <div
                className="position-absolute top-0 end-0 rounded-circle"
                style={{
                  width: '260px',
                  height: '260px',
                  background: 'radial-gradient(circle, rgba(247, 197, 217, 0.6) 0%, transparent 70%)',
                  transform: 'translate(30%, -30%)',
                  pointerEvents: 'none',
                }}
              />

              <div>
                <div className="d-flex justify-content-between align-items-center mb-4">
                  <div
                    className="p-3 rounded-circle d-inline-flex"
                    style={{ background: '#FFFFFF', boxShadow: '0 4px 15px rgba(217, 139, 175, 0.2)' }}
                  >
                    <Sparkles size={32} color="#D98BAF" />
                  </div>
                  <span
                    className="badge d-flex align-items-center gap-1 py-2 px-3"
                    style={{
                      background: '#FFFFFF',
                      color: '#A45D7D',
                      borderRadius: '30px',
                      boxShadow: '0 2px 8px rgba(217, 139, 175, 0.15)',
                    }}
                  >
                    <Star size={13} fill="#FFD700" color="#B38B00" /> Kids 3–7+ Safe
                  </span>
                </div>

                <h2 className="fw-bold mb-2" style={{ color: '#4A293E', fontFamily: 'var(--font-kids)' }}>
                  The Little Playground
                </h2>
                <p style={{ color: '#7F586F', fontSize: '0.98rem', lineHeight: '1.6', fontFamily: 'var(--font-kids)' }} className="mb-4">
                  A cheerful, cozy pastel playground designed for 2–4 children. Play cute animal matching games, shape sorters, coloring books, and gentle arcade puzzles. 100% child-safe with no chat or external links.
                </p>

                <div className="d-flex flex-wrap gap-2 mb-4">
                  <span className="kids-badge"><Heart size={12} fill="#D98BAF" /> Educational Puzzles</span>
                  <span className="kids-badge"><Star size={12} fill="#D98BAF" /> Touch &amp; Tablet Friendly</span>
                </div>
              </div>

              <div>
                <button className="btn-kids-primary w-100 py-3 fs-6">
                  <span>Enter The Little Playground</span>
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div />

      {/* Modals */}
      <PinModal
        isOpen={pinModalOpen}
        onClose={() => setPinModalOpen(false)}
        onSuccess={handlePinSuccess}
      />

      <ProfileSelectorModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        theme="midnight"
      />
    </div>
  );
};
