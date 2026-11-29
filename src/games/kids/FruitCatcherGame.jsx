import React, { useState, useEffect, useRef } from 'react';
import { GameShell } from '../../components/games/GameShell';
import { playSound } from '../../utils/soundEffects';
import { ArrowLeft, ArrowRight, Star } from 'lucide-react';

const FRUITS = ['🍎', '🍌', '🍓', '🍊', '🍇'];

export const FruitCatcherGame = () => {
  const [basketX, setBasketX] = useState(50); // percentage 10% to 90%
  const [fallingFruits, setFallingFruits] = useState([]);
  const [score, setScore] = useState(0);
  const basketXRef = useRef(basketX);

  useEffect(() => {
    basketXRef.current = basketX;
  }, [basketX]);

  // Spawn falling fruit
  useEffect(() => {
    const spawnTimer = setInterval(() => {
      setFallingFruits((prev) => {
        if (prev.length >= 6) return prev;
        const newFruit = {
          id: Math.random().toString(36).substring(2, 9),
          x: Math.floor(Math.random() * 80) + 10,
          y: 0,
          emoji: FRUITS[Math.floor(Math.random() * FRUITS.length)],
        };
        return [...prev, newFruit];
      });
    }, 1100);

    return () => clearInterval(spawnTimer);
  }, []);

  // Move fruits down
  useEffect(() => {
    const fallTimer = setInterval(() => {
      setFallingFruits((prev) => {
        const next = [];
        prev.forEach((fruit) => {
          const nextY = fruit.y + 4;
          // Check catch collision near bottom (y > 80%)
          if (nextY >= 80 && nextY <= 92) {
            const distance = Math.abs(fruit.x - basketXRef.current);
            if (distance < 14) {
              // Caught!
              playSound('pop');
              setScore((s) => s + 1);
              return; // remove caught fruit
            }
          }
          if (nextY < 95) {
            next.push({ ...fruit, y: nextY });
          }
        });
        return next;
      });
    }, 80);

    return () => clearInterval(fallTimer);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKey = (e) => {
      if (['ArrowLeft', 'KeyA'].includes(e.code)) {
        setBasketX((x) => Math.max(10, x - 8));
      } else if (['ArrowRight', 'KeyD'].includes(e.code)) {
        setBasketX((x) => Math.min(90, x + 8));
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const handleReset = () => {
    setFallingFruits([]);
    setScore(0);
    setBasketX(50);
    playSound('click');
  };

  return (
    <GameShell
      title="Fruit Catcher"
      subtitle="Catch Delicious Ripe Fruit in Your Basket!"
      theme="kids"
      score={`Caught: ${score} 🍎`}
      onRestart={handleReset}
    >
      <div className="d-flex flex-column align-items-center w-100" style={{ maxWidth: '480px' }}>
        {/* Playfield Area */}
        <div
          className="kids-card position-relative overflow-hidden w-100 mb-3"
          style={{
            height: '380px',
            backgroundColor: '#FFF2F7',
            border: '3px solid #FFF',
            boxShadow: 'var(--kids-shadow)',
          }}
        >
          {/* Falling fruits */}
          {fallingFruits.map((fruit) => (
            <div
              key={fruit.id}
              className="position-absolute unselectable"
              style={{
                left: `${fruit.x}%`,
                top: `${fruit.y}%`,
                fontSize: '2.4rem',
                transform: 'translate(-50%, -50%)',
                transition: 'top 0.08s linear',
              }}
            >
              {fruit.emoji}
            </div>
          ))}

          {/* Player Basket */}
          <div
            className="position-absolute d-flex align-items-center justify-content-center unselectable"
            style={{
              left: `${basketX}%`,
              bottom: '12px',
              width: '74px',
              height: '42px',
              backgroundColor: '#D98BAF',
              borderRadius: '0 0 24px 24px',
              border: '3px solid #FFFFFF',
              boxShadow: '0 4px 12px rgba(217, 139, 175, 0.4)',
              transform: 'translateX(-50%)',
              transition: 'left 0.1s ease-out',
            }}
          >
            <span style={{ fontSize: '1.4rem' }}>🧺</span>
          </div>
        </div>

        {/* Large Touch Controls for Mobile/Tablet */}
        <div className="d-flex gap-4">
          <button
            onClick={() => setBasketX((x) => Math.max(10, x - 12))}
            className="btn-kids-primary py-3 px-4 rounded-pill fs-5"
            aria-label="Move Basket Left"
          >
            <ArrowLeft size={24} />
            <span>Left</span>
          </button>
          <button
            onClick={() => setBasketX((x) => Math.min(90, x + 12))}
            className="btn-kids-primary py-3 px-4 rounded-pill fs-5"
            aria-label="Move Basket Right"
          >
            <span>Right</span>
            <ArrowRight size={24} />
          </button>
        </div>
      </div>
    </GameShell>
  );
};
