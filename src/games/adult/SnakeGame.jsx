import React, { useState, useEffect, useRef } from 'react';
import { GameShell } from '../../components/games/GameShell';
import { playSound } from '../../utils/soundEffects';
import { ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Play, Pause } from 'lucide-react';

const GRID_SIZE = 20;
const INITIAL_SNAKE = [
  { x: 10, y: 10 },
  { x: 10, y: 11 },
  { x: 10, y: 12 },
];
const INITIAL_DIRECTION = { x: 0, y: -1 };

export const SnakeGame = () => {
  const [snake, setSnake] = useState(INITIAL_SNAKE);
  const [direction, setDirection] = useState(INITIAL_DIRECTION);
  const [food, setFood] = useState({ x: 5, y: 5 });
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(() => {
    return parseInt(localStorage.getItem('novinna_snake_high') || '0', 10);
  });
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const directionRef = useRef(direction);

  useEffect(() => {
    directionRef.current = direction;
  }, [direction]);

  const generateFood = (currentSnake) => {
    while (true) {
      const x = Math.floor(Math.random() * GRID_SIZE);
      const y = Math.floor(Math.random() * GRID_SIZE);
      const onSnake = currentSnake.some((seg) => seg.x === x && seg.y === y);
      if (!onSnake) return { x, y };
    }
  };

  const restartGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    directionRef.current = INITIAL_DIRECTION;
    setFood({ x: 5, y: 5 });
    setScore(0);
    setIsGameOver(false);
    setIsPaused(false);
    playSound('click');
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['ArrowUp', 'KeyW'].includes(e.code) && directionRef.current.y === 0) {
        setDirection({ x: 0, y: -1 });
      } else if (['ArrowDown', 'KeyS'].includes(e.code) && directionRef.current.y === 0) {
        setDirection({ x: 0, y: 1 });
      } else if (['ArrowLeft', 'KeyA'].includes(e.code) && directionRef.current.x === 0) {
        setDirection({ x: -1, y: 0 });
      } else if (['ArrowRight', 'KeyD'].includes(e.code) && directionRef.current.x === 0) {
        setDirection({ x: 1, y: 0 });
      } else if (e.code === 'Space') {
        setIsPaused((p) => !p);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Main game tick
  useEffect(() => {
    if (isGameOver || isPaused) return;

    const interval = setInterval(() => {
      setSnake((prevSnake) => {
        const head = prevSnake[0];
        const newHead = {
          x: head.x + directionRef.current.x,
          y: head.y + directionRef.current.y,
        };

        // Check wall collision
        if (
          newHead.x < 0 ||
          newHead.x >= GRID_SIZE ||
          newHead.y < 0 ||
          newHead.y >= GRID_SIZE
        ) {
          setIsGameOver(true);
          playSound('error');
          return prevSnake;
        }

        // Check self collision
        if (prevSnake.some((seg) => seg.x === newHead.x && seg.y === newHead.y)) {
          setIsGameOver(true);
          playSound('error');
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && newHead.y === food.y) {
          playSound('pop');
          setScore((s) => {
            const nextScore = s + 10;
            if (nextScore > highScore) {
              setHighScore(nextScore);
              localStorage.setItem('novinna_snake_high', String(nextScore));
            }
            return nextScore;
          });
          setFood(generateFood(newSnake));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    }, 110);

    return () => clearInterval(interval);
  }, [food, isGameOver, isPaused, highScore]);

  return (
    <GameShell
      title="Neon Snake"
      subtitle="Fluid Retro Arcade"
      theme="midnight"
      score={score}
      highScore={highScore}
      onRestart={restartGame}
      actions={
        <button
          onClick={() => setIsPaused(!isPaused)}
          className="btn-midnight-secondary p-2"
          title={isPaused ? 'Resume' : 'Pause'}
        >
          {isPaused ? <Play size={18} /> : <Pause size={18} />}
        </button>
      }
    >
      <div className="d-flex flex-column align-items-center gap-3">
        {/* Game Canvas Container */}
        <div 
          className="position-relative p-2 midnight-card"
          style={{
            backgroundColor: '#050E20',
            border: '2px solid rgba(57, 139, 255, 0.4)',
            borderRadius: '16px',
            boxShadow: '0 0 30px rgba(57, 139, 255, 0.2)',
          }}
        >
          <div
            style={{
              width: '360px',
              height: '360px',
              maxWidth: '85vw',
              maxHeight: '85vw',
              display: 'grid',
              gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
              gridTemplateRows: `repeat(${GRID_SIZE}, 1fr)`,
              backgroundColor: '#07152F',
              position: 'relative',
              borderRadius: '8px',
              overflow: 'hidden',
            }}
          >
            {/* Food */}
            <div
              style={{
                gridColumnStart: food.x + 1,
                gridRowStart: food.y + 1,
                backgroundColor: '#FF3366',
                borderRadius: '50%',
                boxShadow: '0 0 12px #FF3366',
                transform: 'scale(0.85)',
              }}
            />

            {/* Snake Segments */}
            {snake.map((seg, idx) => (
              <div
                key={idx}
                style={{
                  gridColumnStart: seg.x + 1,
                  gridRowStart: seg.y + 1,
                  backgroundColor: idx === 0 ? '#398BFF' : '#1F6AE0',
                  borderRadius: idx === 0 ? '4px' : '2px',
                  boxShadow: idx === 0 ? '0 0 10px #398BFF' : 'none',
                }}
              />
            ))}

            {/* Game Over Banner Overlay */}
            {isGameOver && (
              <div 
                className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center"
                style={{ backgroundColor: 'rgba(7, 21, 47, 0.85)', backdropFilter: 'blur(4px)' }}
              >
                <h3 className="text-danger fw-bold mb-1">Game Over</h3>
                <p className="text-white small mb-3">Final Score: {score}</p>
                <button onClick={restartGame} className="btn-midnight-primary py-2 px-4">
                  Play Again
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile On-Screen D-Pad Controls */}
        <div className="d-flex flex-column align-items-center gap-1 mt-2">
          <button
            onClick={() => {
              if (directionRef.current.y === 0) setDirection({ x: 0, y: -1 });
            }}
            className="btn btn-midnight-secondary p-3 rounded-circle"
            aria-label="Up"
          >
            <ArrowUp size={22} />
          </button>
          <div className="d-flex gap-4">
            <button
              onClick={() => {
                if (directionRef.current.x === 0) setDirection({ x: -1, y: 0 });
              }}
              className="btn btn-midnight-secondary p-3 rounded-circle"
              aria-label="Left"
            >
              <ArrowLeft size={22} />
            </button>
            <button
              onClick={() => {
                if (directionRef.current.x === 0) setDirection({ x: 1, y: 0 });
              }}
              className="btn btn-midnight-secondary p-3 rounded-circle"
              aria-label="Right"
            >
              <ArrowRight size={22} />
            </button>
          </div>
          <button
            onClick={() => {
              if (directionRef.current.y === 0) setDirection({ x: 0, y: 1 });
            }}
            className="btn btn-midnight-secondary p-3 rounded-circle"
            aria-label="Down"
          >
            <ArrowDown size={22} />
          </button>
        </div>
      </div>
    </GameShell>
  );
};
