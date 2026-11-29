import React, { useState } from 'react';
import { GameShell } from '../../components/games/GameShell';
import { playSound } from '../../utils/soundEffects';
import { Sparkles, Star } from 'lucide-react';

const ALPHABET_ITEMS = [
  { letter: 'A', word: 'Apple', emoji: '🍎', color: '#FF4E78' },
  { letter: 'B', word: 'Bear', emoji: '🐻', color: '#B36B00' },
  { letter: 'C', word: 'Cat', emoji: '🐱', color: '#FF9900' },
  { letter: 'D', word: 'Dolphin', emoji: '🐬', color: '#00B4D8' },
  { letter: 'E', word: 'Elephant', emoji: '🐘', color: '#7209B7' },
  { letter: 'F', word: 'Frog', emoji: '🐸', color: '#38B000' },
  { letter: 'G', word: 'Giraffe', emoji: '🦒', color: '#F77F00' },
  { letter: 'H', word: 'Heart', emoji: '💖', color: '#E01E37' },
  { letter: 'I', word: 'Ice Cream', emoji: '🍦', color: '#FF70A6' },
  { letter: 'J', word: 'Jellyfish', emoji: '🪼', color: '#4361EE' },
  { letter: 'K', word: 'Koala', emoji: '🐨', color: '#4A5568' },
  { letter: 'L', word: 'Lion', emoji: '🦁', color: '#F48C06' },
];

export const AlphabetAdventureGame = () => {
  const [selectedItem, setSelectedItem] = useState(ALPHABET_ITEMS[0]);
  const [stars, setStars] = useState(0);

  const handleSelect = (item) => {
    setSelectedItem(item);
    playSound('pop');
    setStars((s) => s + 1);
  };

  return (
    <GameShell
      title="Alphabet Adventure"
      subtitle="Discover Letters and Friendly Animals"
      theme="kids"
      score={`⭐ ${stars} Stars`}
    >
      <div className="d-flex flex-column align-items-center gap-4 w-100" style={{ maxWidth: '540px' }}>
        {/* Big Spotlight Display Card */}
        {selectedItem && (
          <div
            className="kids-card p-4 text-center w-100"
            style={{
              backgroundColor: '#FFFFFF',
              border: `4px solid ${selectedItem.color}`,
              boxShadow: 'var(--kids-shadow-hover)',
            }}
          >
            <div className="display-1 fw-bold mb-2" style={{ color: selectedItem.color, lineHeight: 1 }}>
              {selectedItem.letter}
            </div>
            <div style={{ fontSize: '4.5rem', lineHeight: 1.1 }}>
              {selectedItem.emoji}
            </div>
            <h3 className="fw-bold mt-2" style={{ color: '#4A293E' }}>
              {selectedItem.letter} is for {selectedItem.word}!
            </h3>
          </div>
        )}

        {/* Letters Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '12px',
            width: '100%',
          }}
        >
          {ALPHABET_ITEMS.map((item) => {
            const isSelected = selectedItem?.letter === item.letter;

            return (
              <button
                key={item.letter}
                onClick={() => handleSelect(item)}
                className="btn kids-card p-2 d-flex flex-column align-items-center justify-content-center cursor-pointer border-0"
                style={{
                  height: '75px',
                  backgroundColor: isSelected ? item.color : '#FFFFFF',
                  color: isSelected ? '#FFFFFF' : '#4A293E',
                  boxShadow: isSelected ? `0 0 15px ${item.color}` : 'var(--kids-shadow)',
                  transform: isSelected ? 'scale(1.08)' : 'scale(1)',
                  transition: 'all 0.15s ease',
                }}
              >
                <span className="fs-3 fw-bold lh-1">{item.letter}</span>
                <span className="small lh-1 mt-1">{item.emoji}</span>
              </button>
            );
          })}
        </div>
      </div>
    </GameShell>
  );
};
