import React from 'react';
import { Heart, Play, Users, User, Star, Sparkles } from 'lucide-react';
import { usePlayer } from '../../hooks/usePlayer';

export const GameCard = ({
  id,
  title,
  description,
  category,
  mode = 'multiplayer', // 'multiplayer' | 'singleplayer' | 'learning' | 'puzzle'
  ageGroup, // for kids games e.g. "Age 4+" or "Age 6+"
  theme = 'midnight', // 'midnight' | 'kids'
  icon: IconComponent = Sparkles,
  coverImage,
  appIcon,
  onPlay,
}) => {
  const { activeProfile, toggleFavorite } = usePlayer();
  const isFavorite = activeProfile?.favorites?.includes(id);
  const isMidnight = theme === 'midnight';
  const hasVisuals = Boolean(coverImage || appIcon);

  return (
    <div
      className={`h-100 d-flex flex-column position-relative ${
        hasVisuals ? 'p-3 p-sm-4' : 'p-4'
      } ${
        isMidnight ? 'midnight-card' : 'kids-card'
      }`}
    >
      {/* Top Bar: Badges & Favorite */}
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div className="d-flex align-items-center gap-2 flex-wrap">
          {isMidnight ? (
            mode === 'multiplayer' ? (
              <span className="midnight-badge-multi">
                <Users size={13} /> 2 Players Online
              </span>
            ) : (
              <span className="midnight-badge-single">
                <User size={13} /> Single Player
              </span>
            )
          ) : (
            <span className="kids-badge">
              <Star size={13} fill="#D98BAF" /> {ageGroup || 'Kids 4+'}
            </span>
          )}

          <span
            className="small px-2 py-0 rounded-pill"
            style={{
              backgroundColor: isMidnight ? 'rgba(255,255,255,0.06)' : '#E8D9FF',
              color: isMidnight ? '#9EB5D6' : '#8F69DE',
              fontSize: '0.72rem',
              fontWeight: 600,
            }}
          >
            {category}
          </span>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleFavorite(id);
          }}
          className="btn btn-sm btn-link p-1 text-decoration-none"
          style={{
            color: isFavorite
              ? '#FF4E78'
              : isMidnight
              ? '#627D9E'
              : '#A68097',
          }}
          aria-label="Toggle Favorite"
        >
          <Heart size={20} fill={isFavorite ? '#FF4E78' : 'none'} />
        </button>
      </div>

      {/* Play Store-Style Game Cover Photo */}
      {coverImage && (
        <div
          className={`${isMidnight ? 'midnight-card-cover' : 'kids-card-cover'} mb-3`}
          role="button"
          tabIndex={0}
          onClick={() => (onPlay ? onPlay(id) : undefined)}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && onPlay) {
              e.preventDefault();
              onPlay(id);
            }
          }}
          style={{ cursor: onPlay ? 'pointer' : 'default' }}
          aria-label={`Open ${title}`}
        >
          <img
            src={coverImage}
            alt={`${title} game preview`}
            className={isMidnight ? 'midnight-card-cover-img' : 'kids-card-cover-img'}
            loading="lazy"
          />
        </div>
      )}

      {/* Game Icon & Title */}
      <div className="d-flex align-items-center gap-3 mb-2">
        {appIcon ? (
          <div className={isMidnight ? 'midnight-app-icon' : 'kids-app-icon'}>
            <img src={appIcon} alt={`${title} icon`} loading="lazy" />
          </div>
        ) : (
          <div
            className={`d-flex align-items-center justify-content-center p-3 ${
              isMidnight ? 'rounded-3' : 'rounded-circle'
            }`}
            style={{
              backgroundColor: isMidnight ? 'rgba(57, 139, 255, 0.12)' : '#F7C5D9',
              border: isMidnight ? '1px solid rgba(57, 139, 255, 0.3)' : '2px solid #FFFFFF',
              boxShadow: isMidnight ? '0 0 15px rgba(57, 139, 255, 0.15)' : 'none',
            }}
          >
            <IconComponent
              size={28}
              color={isMidnight ? '#398BFF' : '#A45D7D'}
            />
          </div>
        )}
        <div className="min-w-0">
          <h5 className={`fw-bold mb-0 ${isMidnight ? 'text-white' : ''}`} style={{ color: isMidnight ? '#FFF' : '#4A293E' }}>
            {title}
          </h5>
          <span
            className="small d-inline-flex align-items-center gap-1"
            style={{
              color: isMidnight ? '#9EB5D6' : '#7F586F',
              fontSize: '0.8rem',
            }}
          >
            {isMidnight ? 'Private Room Ready' : 'Fun & Easy • Safe Play'}
          </span>
        </div>
      </div>

      {/* Description */}
      <p
        className="small flex-grow-1 mb-4"
        style={{
          color: isMidnight ? '#9EB5D6' : '#7F586F',
          lineHeight: '1.45',
        }}
      >
        {description}
      </p>

      {/* Footer / Play Action */}
      <div className="pt-2 border-top" style={{ borderColor: isMidnight ? 'rgba(255,255,255,0.08)' : '#FFE9F2' }}>
        <button
          onClick={() => (onPlay ? onPlay(id) : alert(`Prototype notice: ${title} will be launched in its dedicated implementation stage.`))}
          className={`w-100 ${
            isMidnight ? 'btn-midnight-primary' : 'btn-kids-primary'
          }`}
        >
          <Play size={16} fill="currentColor" />
          <span>Play Now</span>
        </button>
      </div>
    </div>
  );
};
