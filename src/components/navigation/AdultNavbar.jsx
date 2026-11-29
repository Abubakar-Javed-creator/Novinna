import React, { useState } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { Moon, Gamepad2, Users, Flame, UserCheck, ShieldAlert, Home, ArrowLeft } from 'lucide-react';
import { usePlayer } from '../../hooks/usePlayer';
import { useAuth } from '../../hooks/useAuth';
import { PlayerAvatar } from '../common/PlayerAvatar';
import { ProfileSelectorModal } from '../profiles/ProfileSelectorModal';

export const AdultNavbar = () => {
  const { activeProfile } = usePlayer();
  const { lockAdult } = useAuth();
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const navigate = useNavigate();

  const handleLockAndExit = () => {
    lockAdult();
    navigate('/');
  };

  return (
    <>
      <nav className="midnight-navbar py-2 px-3 px-md-4 mb-4">
        <div className="container-fluid d-flex align-items-center justify-content-between">
          {/* Brand */}
          <div className="d-flex align-items-center gap-3">
            <Link to="/" className="btn btn-sm btn-midnight-secondary d-none d-md-inline-flex py-1 px-2" title="Return to Portal">
              <ArrowLeft size={16} />
              <span>Portal</span>
            </Link>

            <Link to="/adult" className="midnight-brand">
              <div 
                className="d-flex align-items-center justify-content-center rounded-3 p-2" 
                style={{ background: 'linear-gradient(135deg, #398BFF, #16315B)', border: '1px solid rgba(57, 139, 255, 0.4)' }}
              >
                <Moon size={20} color="#FFFFFF" />
              </div>
              <div>
                <span className="fs-5 fw-bold text-white d-block lh-1">The Midnight Lounge</span>
                <span className="text-secondary" style={{ fontSize: '0.68rem', letterSpacing: '1px', textTransform: 'uppercase', color: '#9EB5D6' }}>
                  Private Adult Gaming
                </span>
              </div>
            </Link>
          </div>

          {/* Links */}
          <div className="d-none d-lg-flex align-items-center gap-2">
            <NavLink
              to="/adult"
              end
              className={({ isActive }) => `midnight-nav-link ${isActive ? 'active' : ''}`}
            >
              <Gamepad2 size={16} />
              <span>Dashboard</span>
            </NavLink>
            <NavLink
              to="/adult/multiplayer"
              className={({ isActive }) => `midnight-nav-link ${isActive ? 'active' : ''}`}
            >
              <Users size={16} />
              <span>Multiplayer</span>
            </NavLink>
            <NavLink
              to="/adult/singleplayer"
              className={({ isActive }) => `midnight-nav-link ${isActive ? 'active' : ''}`}
            >
              <Flame size={16} />
              <span>Single Player</span>
            </NavLink>
          </div>

          {/* Actions & Active Profile */}
          <div className="d-flex align-items-center gap-2">
            <button
              onClick={() => setProfileModalOpen(true)}
              className="btn btn-midnight-secondary py-1 px-2 px-md-3 d-flex align-items-center gap-2"
              title="Change Profile"
            >
              <PlayerAvatar
                avatar={activeProfile?.avatar}
                color={activeProfile?.color || '#398BFF'}
                size={28}
              />
              <span className="d-none d-sm-inline fw-semibold small text-white">
                {activeProfile?.nickname || 'Player'}
              </span>
            </button>

            <button
              onClick={handleLockAndExit}
              className="btn btn-sm btn-outline-danger border-0 d-flex align-items-center gap-1 py-1 px-2"
              title="Lock Adult Lounge & Exit"
              style={{ color: '#FF7B7B', backgroundColor: 'rgba(255, 123, 123, 0.1)' }}
            >
              <ShieldAlert size={16} />
              <span className="d-none d-md-inline small">Lock</span>
            </button>
          </div>
        </div>
      </nav>

      <ProfileSelectorModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        theme="midnight"
      />
    </>
  );
};
