import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Sparkles, Puzzle, GraduationCap, Gamepad, ArrowLeft, Heart, Star } from 'lucide-react';
import { usePlayer } from '../../hooks/usePlayer';
import { PlayerAvatar } from '../common/PlayerAvatar';
import { ProfileSelectorModal } from '../profiles/ProfileSelectorModal';

export const KidsNavbar = () => {
  const { activeProfile } = usePlayer();
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  return (
    <>
      <nav className="kids-navbar py-2 px-3 px-md-4 mb-4">
        <div className="container-fluid d-flex align-items-center justify-content-between">
          {/* Brand */}
          <div className="d-flex align-items-center gap-3">
            <Link to="/" className="btn-kids-secondary py-1 px-3 d-none d-md-inline-flex" title="Back to Portal">
              <ArrowLeft size={18} />
              <span>Portal</span>
            </Link>

            <Link to="/kids" className="kids-brand">
              <div 
                className="d-flex align-items-center justify-content-center rounded-circle p-2" 
                style={{ background: '#F7C5D9', border: '2px solid #FFF' }}
              >
                <Sparkles size={24} color="#A45D7D" />
              </div>
              <span className="d-none d-sm-inline">The Little Playground</span>
            </Link>
          </div>

          {/* Nav Pills */}
          <div className="d-none d-lg-flex align-items-center gap-2">
            <NavLink
              to="/kids"
              end
              className={({ isActive }) => `kids-nav-pill ${isActive ? 'active' : ''}`}
            >
              <Gamepad size={18} />
              <span>All Games</span>
            </NavLink>
            <NavLink
              to="/kids/puzzle"
              className={({ isActive }) => `kids-nav-pill ${isActive ? 'active' : ''}`}
            >
              <Puzzle size={18} />
              <span>Puzzles</span>
            </NavLink>
            <NavLink
              to="/kids/learning"
              className={({ isActive }) => `kids-nav-pill ${isActive ? 'active' : ''}`}
            >
              <GraduationCap size={18} />
              <span>Learning</span>
            </NavLink>
          </div>

          {/* Child Identity / Profile */}
          <div className="d-flex align-items-center gap-2">
            <div 
              className="d-none d-sm-flex align-items-center gap-1 px-3 py-1 rounded-pill" 
              style={{ backgroundColor: '#FFF1C5', color: '#B38B00', fontWeight: 'bold', fontSize: '0.9rem' }}
            >
              <Star size={16} fill="#FFD700" color="#B38B00" />
              <span>{activeProfile?.stats?.stars || 45} Stars</span>
            </div>

            <button
              onClick={() => setProfileModalOpen(true)}
              className="btn-kids-secondary py-1 px-2 px-md-3 d-flex align-items-center gap-2"
              title="Change Player"
            >
              <PlayerAvatar
                avatar={activeProfile?.avatar || 'Heart'}
                color={activeProfile?.color || '#F7C5D9'}
                size={32}
              />
              <span className="d-none d-md-inline">
                {activeProfile?.nickname || 'Player'}
              </span>
            </button>
          </div>
        </div>
      </nav>

      <ProfileSelectorModal
        isOpen={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        theme="kids"
      />
    </>
  );
};
