import React, { useState, useEffect } from 'react';
import { GameShell } from '../../components/games/GameShell';
import { playSound } from '../../utils/soundEffects';
import { Sparkles, Edit3, Trash2 } from 'lucide-react';

// Generates balanced Sudoku puzzle boards
const INITIAL_BOARDS = {
  easy: {
    puzzle: [
      [5, 3, 0, 0, 7, 0, 0, 0, 0],
      [6, 0, 0, 1, 9, 5, 0, 0, 0],
      [0, 9, 8, 0, 0, 0, 0, 6, 0],
      [8, 0, 0, 0, 6, 0, 0, 0, 3],
      [4, 0, 0, 8, 0, 3, 0, 0, 1],
      [7, 0, 0, 0, 2, 0, 0, 0, 6],
      [0, 6, 0, 0, 0, 0, 2, 8, 0],
      [0, 0, 0, 4, 1, 9, 0, 0, 5],
      [0, 0, 0, 0, 8, 0, 0, 7, 9],
    ],
    solution: [
      [5, 3, 4, 6, 7, 8, 9, 1, 2],
      [6, 7, 2, 1, 9, 5, 3, 4, 8],
      [1, 9, 8, 3, 4, 2, 5, 6, 7],
      [8, 5, 9, 7, 6, 1, 4, 2, 3],
      [4, 2, 6, 8, 5, 3, 7, 9, 1],
      [7, 1, 3, 9, 2, 4, 8, 5, 6],
      [9, 6, 1, 5, 3, 7, 2, 8, 4],
      [2, 8, 7, 4, 1, 9, 6, 3, 5],
      [3, 4, 5, 2, 8, 6, 1, 7, 9],
    ],
  },
  medium: {
    puzzle: [
      [0, 0, 0, 6, 0, 0, 4, 0, 0],
      [7, 0, 0, 0, 0, 3, 6, 0, 0],
      [0, 0, 0, 0, 9, 1, 0, 8, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 5, 0, 1, 8, 0, 0, 0, 3],
      [0, 0, 0, 3, 0, 6, 0, 4, 5],
      [0, 4, 0, 2, 0, 0, 0, 6, 0],
      [9, 0, 3, 0, 0, 0, 0, 0, 0],
      [0, 2, 0, 0, 0, 0, 1, 0, 0],
    ],
    solution: [
      [5, 8, 1, 6, 7, 2, 4, 3, 9],
      [7, 9, 2, 8, 4, 3, 6, 5, 1],
      [3, 6, 4, 5, 9, 1, 7, 8, 2],
      [4, 3, 8, 9, 5, 7, 2, 1, 6],
      [2, 5, 6, 1, 8, 4, 9, 7, 3],
      [1, 7, 9, 3, 2, 6, 8, 4, 5],
      [8, 4, 5, 2, 1, 9, 3, 6, 7],
      [9, 1, 3, 7, 6, 8, 5, 2, 4],
      [6, 2, 7, 4, 3, 5, 1, 9, 8],
    ],
  },
};

export const SudokuGame = () => {
  const [difficulty, setDifficulty] = useState('easy');
  const [board, setBoard] = useState(() => 
    INITIAL_BOARDS.easy.puzzle.map((row) => [...row])
  );
  const [selectedCell, setSelectedCell] = useState([0, 0]);
  const [seconds, setSeconds] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const [notesMode, setNotesMode] = useState(false);

  useEffect(() => {
    let interval = null;
    if (!isWon) {
      interval = setInterval(() => setSeconds((s) => s + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [isWon]);

  const startNewGame = (diff) => {
    const selected = INITIAL_BOARDS[diff] || INITIAL_BOARDS.easy;
    setDifficulty(diff);
    setBoard(selected.puzzle.map((row) => [...row]));
    setSelectedCell([0, 0]);
    setSeconds(0);
    setIsWon(false);
    playSound('click');
  };

  const handleCellClick = (r, c) => {
    setSelectedCell([r, c]);
    playSound('click');
  };

  const handleNumberInput = (num) => {
    if (!selectedCell || isWon) return;
    const [r, c] = selectedCell;
    const original = INITIAL_BOARDS[difficulty].puzzle[r][c];
    if (original !== 0) return; // Cannot edit original puzzle clue

    const newBoard = board.map((row) => [...row]);
    newBoard[r][c] = num;
    setBoard(newBoard);
    playSound('move');

    // Check completion
    const solution = INITIAL_BOARDS[difficulty].solution;
    const allFilled = newBoard.every((row, ri) =>
      row.every((val, ci) => val === solution[ri][ci])
    );
    if (allFilled) {
      setIsWon(true);
      playSound('victory');
    }
  };

  const handleErase = () => {
    if (!selectedCell || isWon) return;
    const [r, c] = selectedCell;
    if (INITIAL_BOARDS[difficulty].puzzle[r][c] !== 0) return;

    const newBoard = board.map((row) => [...row]);
    newBoard[r][c] = 0;
    setBoard(newBoard);
    playSound('pop');
  };

  const formatTimer = (s) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <GameShell
      title="Sudoku Zen"
      subtitle="Contemplative Numerical Puzzle"
      theme="midnight"
      timer={formatTimer(seconds)}
      onRestart={() => startNewGame(difficulty)}
      actions={
        <div className="btn-group btn-group-sm">
          <button
            onClick={() => startNewGame('easy')}
            className={`btn ${difficulty === 'easy' ? 'btn-primary' : 'btn-outline-primary'}`}
          >
            Easy
          </button>
          <button
            onClick={() => startNewGame('medium')}
            className={`btn ${difficulty === 'medium' ? 'btn-primary' : 'btn-outline-primary'}`}
          >
            Medium
          </button>
        </div>
      }
    >
      <div className="d-flex flex-column align-items-center gap-4">
        {isWon && (
          <div className="alert alert-success d-flex align-items-center gap-2 py-2 px-4 rounded-pill shadow-lg animate-bounce">
            <Sparkles size={20} />
            <span className="fw-bold">Congratulations! Puzzle Solved in {formatTimer(seconds)}!</span>
          </div>
        )}

        {/* 9x9 Board */}
        <div 
          className="p-3 midnight-card"
          style={{
            backgroundColor: 'rgba(13, 32, 66, 0.95)',
            border: '2px solid rgba(57, 139, 255, 0.5)',
            borderRadius: '18px',
            boxShadow: '0 15px 35px rgba(0,0,0,0.6)',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(9, 44px)',
              gridTemplateRows: 'repeat(9, 44px)',
              gap: '2px',
              backgroundColor: 'rgba(57, 139, 255, 0.25)',
              padding: '2px',
              borderRadius: '8px',
            }}
          >
            {board.map((row, r) =>
              row.map((val, c) => {
                const isSelected = selectedCell[0] === r && selectedCell[1] === c;
                const isClue = INITIAL_BOARDS[difficulty].puzzle[r][c] !== 0;
                const isSameSubgrid =
                  Math.floor(selectedCell[0] / 3) === Math.floor(r / 3) &&
                  Math.floor(selectedCell[1] / 3) === Math.floor(c / 3);
                const isSameRowCol = selectedCell[0] === r || selectedCell[1] === c;

                return (
                  <button
                    key={`${r}-${c}`}
                    onClick={() => handleCellClick(r, c)}
                    className="d-flex align-items-center justify-content-center fw-bold border-0 cursor-pointer unselectable"
                    style={{
                      backgroundColor: isSelected
                        ? '#398BFF'
                        : isSameRowCol || isSameSubgrid
                        ? 'rgba(57, 139, 255, 0.15)'
                        : 'rgba(7, 21, 47, 0.9)',
                      color: isSelected
                        ? '#FFFFFF'
                        : isClue
                        ? '#FFFFFF'
                        : '#A9D1FF',
                      fontSize: '1.25rem',
                      borderRight: (c + 1) % 3 === 0 && c !== 8 ? '2px solid #398BFF' : 'none',
                      borderBottom: (r + 1) % 3 === 0 && r !== 8 ? '2px solid #398BFF' : 'none',
                      transition: 'background-color 0.1s ease',
                    }}
                  >
                    {val !== 0 ? val : ''}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Number Keypad */}
        <div className="d-flex flex-wrap justify-content-center gap-2" style={{ maxWidth: '420px' }}>
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              onClick={() => handleNumberInput(num)}
              className="btn btn-midnight-secondary fs-5 fw-bold px-3 py-2"
              style={{ minWidth: '42px', minHeight: '44px', borderRadius: '12px' }}
            >
              {num}
            </button>
          ))}
          <button
            onClick={handleErase}
            className="btn btn-outline-danger d-flex align-items-center gap-1 px-3 py-2 rounded-3"
            title="Erase cell"
          >
            <Trash2 size={16} /> Erase
          </button>
        </div>
      </div>
    </GameShell>
  );
};
