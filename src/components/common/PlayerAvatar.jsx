import React from 'react';
import { Crown, Sparkles, Gamepad2, Heart, Smile, Star, User } from 'lucide-react';

const AVATAR_MAP = {
  Crown: Crown,
  Sparkles: Sparkles,
  Gamepad2: Gamepad2,
  Heart: Heart,
  Smile: Smile,
  Star: Star,
  User: User,
};

export const PlayerAvatar = ({ 
  avatar = 'User', 
  color = '#398BFF', 
  size = 40, 
  border = '2px solid rgba(255, 255, 255, 0.4)',
  className = '' 
}) => {
  const IconComponent = AVATAR_MAP[avatar] || User;
  const iconSize = Math.round(size * 0.55);

  return (
    <div
      className={`d-inline-flex align-items-center justify-content-center rounded-circle unselectable ${className}`}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        backgroundColor: color,
        border: border,
        boxShadow: '0 4px 10px rgba(0, 0, 0, 0.2)',
        color: '#FFFFFF',
        flexShrink: 0,
      }}
    >
      <IconComponent size={iconSize} strokeWidth={2.4} />
    </div>
  );
};
