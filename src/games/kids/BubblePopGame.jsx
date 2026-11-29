import React, { useState, useEffect } from 'react';
import { GameShell } from '../../components/games/GameShell';
import { playSound } from '../../utils/soundEffects';
import { Sparkles, Star } from 'lucide-react';

const BUBBLE_COLORS = ['#FF6699', '#33CCFF', '#FFCC00', '#9966FF', '#66FF99'];

export const BubblePopGame = () => {
  const [bubbles, setBubbles] = useState([]);
  const [poppedCount, setPoppedCount] = useState(0);

  // Spawn bubbles periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setBubbles((prev) => {
        if (prev.length >= 12) return prev;
        const newBubble = {
          id: Math.random().toString(36).substring(2, 9),
          x: Math.floor(Math.random() * 80) + 10, // 10% to 90%
          size: Math.floor(Math.random() * 25) + 55, // 55px to 80px
          color: BUBBLE_COLORS[Math.floor(Math.random() * BUBBLE_COLORS.length)],
          speed: Math.floor(Math.random() * 2) + 3,
        };
        return [...prev, newBubble];
      });
    }, 700);

    return () => clearInterval(interval);
  }, []);

  const handlePop = (id) => {
    playSound('pop');
    setBubbles((prev) => prev.filter((b) => b.id !== id));
    setPoppedCount((c) => {
      const next = c + 1;
      if (next % 10 === 0) playSound('success');
      return next;
    });
  };

  const handleReset = () => {
    setBubbles([]);
    setPoppedCount(0);
    playSound('click');
  };

  return (
    <GameShell
      title="Bubble Pop Party"
      subtitle="Tap Floating Bubbles to Pop!"
      theme="kids"
      score={`Popped: ${poppedCount}`}
      onRestart={handleReset}
    >
      <div className="d-flex flex-column align-items-center w-100" style={{ maxWidth: '480px' }}>
        <div
          className="kids-card position-relative overflow-hidden w-100"
          style={{
            height: '420px',
            backgroundColor: '#FFF2F7',
            border: '3px solid #FFF',
            boxShadow: 'var(--kids-shadow)',
          }}
        >
          {bubbles.map((bubble) => (
            <div
              key={bubble.id}
              onClick={() => handlePop(bubble.id)}
              className="rounded-circle position-absolute cursor-pointer d-flex align-items-center justify-content-center unselectable"
              style={{
                left: `${bubble.x}%`,
                bottom: '15px',
                width: `${bubble.size}px`,
                height: `${bubble.size}px`,
                backgroundColor: bubble.color,
                opacity: 0.85,
                border: '3px solid rgba(255,255,255,0.7)',
                boxShadow: `0 0 15px ${bubble.color}`,
                transform: 'translate(-50%, 0)',
                animation: `floatUp ${bubble.speed}s ease-in forwards`,
              }}
            >
              <div
                className="rounded-circle"
                style={{
                  width: '12px',
                  height: '12px',
                  backgroundColor: '#FFFFFF',
                  position: 'absolute',
                  top: '8px',
                  left: '10px',
                  opacity: 0.75,
                }}
              />
            </div>
          ))}

          <div className="position-absolute bottom-0 start-50 translate-middle-x mb-2 text-center text-muted small" style={{ color: '#A45D7D' }}>
            Tap as many as you can! 🫧
          </div>
        </div>

        <style>{`
          @keyframes floatUp {
            0% { transform: translate(-50%, 0) scale(0.8); opacity: 0.3; }
            10% { opacity: 0.9; }
            90% { opacity: 0.9; }
            100% { transform: translate(-50%, -360px) scale(1.05); opacity: 0; }
          }
        `}</style>
      </div>
    </GameShell>
  );
};
