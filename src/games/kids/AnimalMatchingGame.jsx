import React, { useState, useEffect } from 'react';
import { GameShell } from '../../components/games/GameShell';
import { playSound } from '../../utils/soundEffects';
import { Sparkles, Star } from 'lucide-react';

const ANIMAL_PAIRS = [
  { id: 'dog', emoji: '🐶', name: 'Puppy' },
  { id: 'cat', emoji: '🐱', name: 'Kitten' },
  { id: 'panda', emoji: '🐼', name: 'Panda' },
  { id: 'bunny', emoji: '🐰', name: 'Bunny' },
  { id: 'lion', emoji: '🦁', name: 'Lion' },
  { id: 'bear', emoji: '🐻', name: 'Bear' },
];

export const AnimalMatchingGame = () => {
  const [cards, setCards] = useState([]);
  const [flipped, setFlipped] = useState([]); // indices
  const [matched, setMatched] = useState([]); // matched card ids
  const [stars, setStars] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const [difficulty, setDifficulty] = useState('toddler'); // 'toddler' (6 cards) | 'explorer' (12 cards)

  const setupBoard = (diff = difficulty) => {
    const pairCount = diff === 'toddler' ? 3 : 6;
    const selectedAnimals = ANIMAL_PAIRS.slice(0, pairCount);
    const deck = [];

    selectedAnimals.forEach((animal, idx) => {
      deck.push({ ...animal, uniqueId: `${animal.id}-1` });
      deck.push({ ...animal, uniqueId: `${animal.id}-2` });
    });

    // Shuffle
    for (let i = deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [deck[i], deck[j]] = [deck[j], deck[i]];
    }

    setCards(deck);
    setFlipped([]);
    setMatched([]);
    setIsWon(false);
    playSound('pop');
  };

  useEffect(() => {
    setupBoard(difficulty);
  }, [difficulty]);

  const handleCardClick = (index) => {
    if (flipped.length === 2 || flipped.includes(index) || matched.includes(cards[index].id)) {
      return;
    }

    playSound('flip');
    const newFlipped = [...flipped, index];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      const [firstIdx, secondIdx] = newFlipped;
      const firstCard = cards[firstIdx];
      const secondCard = cards[secondIdx];

      if (firstCard.id === secondCard.id) {
        // Matched!
        playSound('success');
        const nextMatched = [...matched, firstCard.id];
        setMatched(nextMatched);
        setFlipped([]);
        setStars((s) => s + 1);

        if (nextMatched.length === cards.length / 2) {
          setIsWon(true);
          playSound('victory');
        }
      } else {
        // Not matched, flip back after brief pause
        setTimeout(() => {
          setFlipped([]);
        }, 850);
      }
    }
  };

  return (
    <GameShell
      title="Animal Matching"
      subtitle="Flip & Find Friendly Friends"
      theme="kids"
      score={`⭐ ${stars} Stars`}
      onRestart={() => setupBoard(difficulty)}
      actions={
        <div className="btn-group p-1 rounded-pill" style={{ backgroundColor: '#FFF', border: '2px solid #F7C5D9' }}>
          <button
            onClick={() => setDifficulty('toddler')}
            className={`btn btn-sm rounded-pill px-3 fw-bold ${
              difficulty === 'toddler' ? 'btn-kids-primary' : 'btn-link text-decoration-none'
            }`}
            style={{ color: difficulty === 'toddler' ? '#FFF' : '#A45D7D' }}
          >
            3 Pairs (Ages 3+)
          </button>
          <button
            onClick={() => setDifficulty('explorer')}
            className={`btn btn-sm rounded-pill px-3 fw-bold ${
              difficulty === 'explorer' ? 'btn-kids-primary' : 'btn-link text-decoration-none'
            }`}
            style={{ color: difficulty === 'explorer' ? '#FFF' : '#A45D7D' }}
          >
            6 Pairs (Ages 5+)
          </button>
        </div>
      }
    >
      <div className="d-flex flex-column align-items-center gap-4 w-100" style={{ maxWidth: '540px' }}>
        {isWon && (
          <div className="alert alert-warning py-3 px-4 rounded-4 shadow d-flex align-items-center gap-3">
            <Sparkles size={28} color="#D98BAF" />
            <div>
              <h5 className="fw-bold mb-0 text-dark">Hooray! Great Job! 🎈</h5>
              <p className="small mb-0 text-muted">You found all the matching animal friends!</p>
            </div>
          </div>
        )}

        {/* Card Grid */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: difficulty === 'toddler' ? 'repeat(3, 1fr)' : 'repeat(4, 1fr)',
            gap: '14px',
            width: '100%',
          }}
        >
          {cards.map((card, idx) => {
            const isFlipped = flipped.includes(idx) || matched.includes(card.id);
            const isMatched = matched.includes(card.id);

            return (
              <div
                key={card.uniqueId || idx}
                onClick={() => handleCardClick(idx)}
                className="kids-card p-2 d-flex flex-column align-items-center justify-content-center cursor-pointer unselectable"
                style={{
                  height: '110px',
                  backgroundColor: isFlipped ? '#FFFFFF' : '#F7C5D9',
                  border: isMatched ? '3px solid #8F69DE' : '3px solid #FFF',
                  transform: isFlipped ? 'scale(1.02)' : 'scale(1)',
                  transition: 'all 0.25s ease',
                  boxShadow: 'var(--kids-shadow)',
                }}
              >
                {isFlipped ? (
                  <div className="text-center">
                    <span style={{ fontSize: '3rem', lineHeight: '1.1', display: 'block' }}>
                      {card.emoji}
                    </span>
                    <span className="small fw-bold" style={{ color: '#4A293E', fontSize: '0.8rem' }}>
                      {card.name}
                    </span>
                  </div>
                ) : (
                  <div className="text-center">
                    <Star size={34} color="#FFF" fill="#FFF" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </GameShell>
  );
};
