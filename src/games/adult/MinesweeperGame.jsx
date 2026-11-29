import React, { useState, useEffect } from 'react';
import { GameShell } from '../../components/games/GameShell';
import { playSound } from '../../utils/soundEffects';
import { Flag, Bomb, Sparkles, Smile, Frown } from 'lucide-react';

const PRESETS = {
  beginner: { rows: 8, cols: 8, mines: 10 },
  intermediate: { rows: 10, cols: 10, mines: 18 },
};

export const MinesweeperGame = () => {
  const [level, setLevel] = useState('beginner');
  const { rows, cols, mines: totalMines } = PRESETS[level];
  const [grid, setGrid] = useState([]);
  const [flagMode, setFlagMode] = useState(false);
  const [gameStatus, setGameStatus] = useState('ready'); // 'ready' | 'playing' | 'won' | 'lost'
  const [seconds, setSeconds] = useState(0);
  const [firstClickDone, setFirstClickDone] = useState(false);

  // Initialize empty board
  const initBoard = () => {
    const newGrid = [];
    for (let r = 0; r < rows; r++) {
      const row = [];
      for (let c = 0; c < cols; c++) {
        row.push({
          r,
          c,
          isMine: false,
          isRevealed: false,
          isFlagged: false,
          neighborMines: 0,
        });
      }
      newGrid.push(row);
    }
    setGrid(newGrid);
    setGameStatus('ready');
    setSeconds(0);
    setFirstClickDone(false);
  };

  useEffect(() => {
    initBoard();
  }, [level]);

  useEffect(() => {
    let interval = null;
    if (gameStatus === 'playing') {
      interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [gameStatus]);

  // Place mines avoiding first clicked coordinate
  const placeMines = (startR, startC, currentGrid) => {
    let placed = 0;
    while (placed < totalMines) {
      const r = Math.floor(Math.random() * rows);
      const c = Math.floor(Math.random() * cols);
      if ((r === startR && c === startC) || currentGrid[r][c].isMine) continue;
      currentGrid[r][c].isMine = true;
      placed++;
    }

    // Calculate neighbors
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!currentGrid[r][c].isMine) {
          let count = 0;
          for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
              const nr = r + dr;
              const nc = c + dc;
              if (nr >= 0 && nr < rows && nc >= 0 && nc < cols && currentGrid[nr][nc].isMine) {
                count++;
              }
            }
          }
          currentGrid[r][c].neighborMines = count;
        }
      }
    }
  };

  // Cascade reveal for empty cells
  const revealCell = (r, c, currentGrid) => {
    if (r < 0 || r >= rows || c < 0 || c >= cols) return;
    const cell = currentGrid[r][c];
    if (cell.isRevealed || cell.isFlagged) return;

    cell.isRevealed = true;

    if (cell.neighborMines === 0 && !cell.isMine) {
      for (let dr = -1; dr <= 1; dr++) {
        for (let dc = -1; dc <= 1; dc++) {
          revealCell(r + dr, c + dc, currentGrid);
        }
      }
    }
  };

  const handleCellClick = (r, c) => {
    if (gameStatus === 'won' || gameStatus === 'lost') return;

    const newGrid = grid.map((row) => row.map((cell) => ({ ...cell })));

    if (flagMode) {
      // Toggle flag
      const target = newGrid[r][c];
      if (!target.isRevealed) {
        target.isFlagged = !target.isFlagged;
        setGrid(newGrid);
        playSound('pop');
      }
      return;
    }

    if (newGrid[r][c].isFlagged) return;

    if (!firstClickDone) {
      placeMines(r, c, newGrid);
      setFirstClickDone(true);
      setGameStatus('playing');
    }

    if (newGrid[r][c].isMine) {
      // Game Over: reveal all mines
      newGrid.forEach((row) =>
        row.forEach((cell) => {
          if (cell.isMine) cell.isRevealed = true;
        })
      );
      setGrid(newGrid);
      setGameStatus('lost');
      playSound('error');
      return;
    }

    revealCell(r, c, newGrid);
    playSound('click');

    // Check win condition: all non-mine cells revealed
    const won = newGrid.every((row) =>
      row.every((cell) => (cell.isMine ? !cell.isRevealed : cell.isRevealed))
    );

    if (won) {
      setGameStatus('won');
      playSound('victory');
    }

    setGrid(newGrid);
  };

  const handleContextMenu = (e, r, c) => {
    e.preventDefault();
    if (gameStatus === 'won' || gameStatus === 'lost') return;
    const newGrid = grid.map((row) => row.map((cell) => ({ ...cell })));
    const target = newGrid[r][c];
    if (!target.isRevealed) {
      target.isFlagged = !target.isFlagged;
      setGrid(newGrid);
      playSound('pop');
    }
  };

  const flagsPlaced = grid.reduce(
    (acc, row) => acc + row.filter((c) => c.isFlagged).length,
    0
  );

  return (
    <GameShell
      title="Minesweeper"
      subtitle="Strategic Mine Detection"
      theme="midnight"
      timer={`${seconds}s`}
      onRestart={initBoard}
      actions={
        <div className="d-flex align-items-center gap-2">
          <div className="btn-group btn-group-sm">
            <button
              onClick={() => setLevel('beginner')}
              className={`btn ${level === 'beginner' ? 'btn-primary' : 'btn-outline-primary'}`}
            >
              8x8
            </button>
            <button
              onClick={() => setLevel('intermediate')}
              className={`btn ${level === 'intermediate' ? 'btn-primary' : 'btn-outline-primary'}`}
            >
              10x10
            </button>
          </div>

          <button
            onClick={() => setFlagMode(!flagMode)}
            className={`btn btn-sm d-flex align-items-center gap-1 ${
              flagMode ? 'btn-danger' : 'btn-midnight-secondary'
            }`}
            title="Toggle Flagging Mode for Touch/Mobile"
          >
            <Flag size={14} />
            <span className="d-none d-sm-inline">Flag Mode</span>
          </button>
        </div>
      }
    >
      <div className="d-flex flex-column align-items-center gap-3">
        {/* Status header */}
        <div className="d-flex align-items-center gap-4 px-4 py-2 rounded-pill midnight-card border border-primary border-opacity-25">
          <div className="d-flex align-items-center gap-1 text-danger fw-bold">
            <Bomb size={18} />
            <span>Mines: {Math.max(0, totalMines - flagsPlaced)}</span>
          </div>

          <div>
            {gameStatus === 'won' && <span className="text-success fw-bold">Cleared! 🏆</span>}
            {gameStatus === 'lost' && <span className="text-danger fw-bold">Boom! 💥</span>}
            {gameStatus === 'playing' && <span className="text-info fw-bold">Active</span>}
            {gameStatus === 'ready' && <span className="text-secondary">Click any cell</span>}
          </div>
        </div>

        {/* Board */}
        <div
          className="p-3 midnight-card"
          style={{
            backgroundColor: 'rgba(13, 32, 66, 0.95)',
            border: '2px solid rgba(57, 139, 255, 0.4)',
            borderRadius: '16px',
            overflowX: 'auto',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${cols}, 38px)`,
              gridTemplateRows: `repeat(${rows}, 38px)`,
              gap: '4px',
            }}
          >
            {grid.map((row, r) =>
              row.map((cell, c) => {
                let content = null;
                let bg = 'rgba(22, 49, 91, 0.8)';
                let color = '#FFF';

                if (cell.isRevealed) {
                  if (cell.isMine) {
                    bg = '#FF3366';
                    content = <Bomb size={18} color="#FFF" />;
                  } else {
                    bg = 'rgba(7, 21, 47, 0.9)';
                    if (cell.neighborMines > 0) {
                      content = cell.neighborMines;
                      const colors = [
                        '',
                        '#398BFF',
                        '#00E5FF',
                        '#FFD700',
                        '#FF9100',
                        '#FF3366',
                        '#D500F9',
                        '#FFFFFF',
                        '#A0A0A0',
                      ];
                      color = colors[cell.neighborMines] || '#FFF';
                    }
                  }
                } else if (cell.isFlagged) {
                  content = <Flag size={16} color="#FF3366" fill="#FF3366" />;
                }

                return (
                  <button
                    key={`${r}-${c}`}
                    onClick={() => handleCellClick(r, c)}
                    onContextMenu={(e) => handleContextMenu(e, r, c)}
                    className="border-0 rounded-2 d-flex align-items-center justify-content-center fw-bold fs-6 unselectable cursor-pointer"
                    style={{
                      backgroundColor: bg,
                      color: color,
                      boxShadow: cell.isRevealed ? 'inset 0 2px 4px rgba(0,0,0,0.5)' : '0 2px 6px rgba(0,0,0,0.3)',
                      transition: 'background-color 0.15s ease',
                    }}
                  >
                    {content}
                  </button>
                );
              })
            )}
          </div>
        </div>
      </div>
    </GameShell>
  );
};
