import React, { useState, useEffect } from 'react';
import { GameShell } from '../../components/games/GameShell';
import { playSound } from '../../utils/soundEffects';
import { usePlayer } from '../../hooks/usePlayer';
import { 
  createRoom, 
  joinRoom, 
  subscribeToRoom, 
  updateGameState, 
  requestRematch, 
  leaveRoom 
} from '../../services/firebase/multiplayerService';
import { PlayerAvatar } from '../../components/common/PlayerAvatar';
import { Users, Copy, Check, RotateCcw } from 'lucide-react';

const ROWS = 6;
const COLS = 7;

export const ConnectFourGame = ({ initialRoomCode }) => {
  const { activeProfile } = usePlayer();
  const [board, setBoard] = useState(Array(ROWS).fill(null).map(() => Array(COLS).fill(null)));
  const [currentTurn, setCurrentTurn] = useState('red'); // 'red' (host) | 'yellow' (guest)
  const [winner, setWinner] = useState(null);
  const [winningCells, setWinningCells] = useState([]);

  // Multiplayer Room State
  const [roomCode, setRoomCode] = useState(initialRoomCode || null);
  const [roomData, setRoomData] = useState(null);
  const [myRole, setMyRole] = useState('local'); // 'host' | 'guest' | 'local'
  const [inputCode, setInputCode] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    if (!roomCode) return;
    const unsub = subscribeToRoom(roomCode, (data) => {
      if (!data) return;
      setRoomData(data);
      if (data.gameState) {
        setBoard(data.gameState.board || Array(ROWS).fill(null).map(() => Array(COLS).fill(null)));
        setCurrentTurn(data.gameState.currentTurn || 'red');
        setWinner(data.gameState.winner || null);
        setWinningCells(data.gameState.winningCells || []);
      }
    });
    return () => unsub && unsub();
  }, [roomCode]);

  // Check 4-in-a-row in any direction
  const checkConnect4 = (grid) => {
    // Horizontal
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS - 3; c++) {
        const val = grid[r][c];
        if (val && val === grid[r][c+1] && val === grid[r][c+2] && val === grid[r][c+3]) {
          return { winner: val, cells: [[r,c], [r,c+1], [r,c+2], [r,c+3]] };
        }
      }
    }
    // Vertical
    for (let r = 0; r < ROWS - 3; r++) {
      for (let c = 0; c < COLS; c++) {
        const val = grid[r][c];
        if (val && val === grid[r+1][c] && val === grid[r+2][c] && val === grid[r+3][c]) {
          return { winner: val, cells: [[r,c], [r+1,c], [r+2,c], [r+3,c]] };
        }
      }
    }
    // Diagonal down-right
    for (let r = 0; r < ROWS - 3; r++) {
      for (let c = 0; c < COLS - 3; c++) {
        const val = grid[r][c];
        if (val && val === grid[r+1][c+1] && val === grid[r+2][c+2] && val === grid[r+3][c+3]) {
          return { winner: val, cells: [[r,c], [r+1,c+1], [r+2,c+2], [r+3,c+3]] };
        }
      }
    }
    // Diagonal up-right
    for (let r = 3; r < ROWS; r++) {
      for (let c = 0; c < COLS - 3; c++) {
        const val = grid[r][c];
        if (val && val === grid[r-1][c+1] && val === grid[r-2][c+2] && val === grid[r-3][c+3]) {
          return { winner: val, cells: [[r,c], [r-1,c+1], [r-2,c+2], [r-3,c+3]] };
        }
      }
    }
    return { winner: null, cells: [] };
  };

  const dropDisc = async (colIdx) => {
    if (winner) return;
    if (myRole === 'host' && currentTurn !== 'red') return;
    if (myRole === 'guest' && currentTurn !== 'yellow') return;
    if (roomCode && roomData && (!roomData.guest || !roomData.guest.connected)) return;

    // Find lowest available row in column
    let targetRow = -1;
    for (let r = ROWS - 1; r >= 0; r--) {
      if (!board[r][colIdx]) {
        targetRow = r;
        break;
      }
    }
    if (targetRow === -1) return; // Column full

    const color = myRole === 'guest' ? 'yellow' : (myRole === 'host' ? 'red' : currentTurn);
    const newBoard = board.map((row) => [...row]);
    newBoard[targetRow][colIdx] = color;

    const result = checkConnect4(newBoard);
    const nextTurn = color === 'red' ? 'yellow' : 'red';

    playSound('move');
    if (result.winner) {
      playSound('victory');
    }

    if (roomCode) {
      await updateGameState(roomCode, {
        board: newBoard,
        currentTurn: nextTurn,
        winner: result.winner,
        winningCells: result.cells,
      }, result.winner ? 'finished' : 'playing');
    } else {
      setBoard(newBoard);
      setCurrentTurn(nextTurn);
      setWinner(result.winner);
      setWinningCells(result.cells);
    }
  };

  const handleCreateRoom = async () => {
    const newRoom = await createRoom('connect-four', activeProfile, {
      board: Array(ROWS).fill(null).map(() => Array(COLS).fill(null)),
      currentTurn: 'red',
      winner: null,
      winningCells: [],
    });
    setRoomCode(newRoom.roomCode);
    setMyRole('host');
    setRoomData(newRoom);
    playSound('success');
  };

  const handleJoinRoom = async (e) => {
    e.preventDefault();
    if (!inputCode.trim()) return;
    const joined = await joinRoom(inputCode, activeProfile);
    setRoomCode(joined.roomCode);
    setMyRole(joined.host.profileId === activeProfile.id ? 'host' : 'guest');
    setRoomData(joined);
    playSound('success');
  };

  const handleRematch = async () => {
    const empty = Array(ROWS).fill(null).map(() => Array(COLS).fill(null));
    if (roomCode) {
      await requestRematch(roomCode, myRole, {
        board: empty,
        currentTurn: 'red',
        winner: null,
        winningCells: [],
      });
    } else {
      setBoard(empty);
      setCurrentTurn('red');
      setWinner(null);
      setWinningCells([]);
    }
    playSound('click');
  };

  const isMyTurn = myRole === 'local' 
    ? true 
    : (myRole === 'host' && currentTurn === 'red') || (myRole === 'guest' && currentTurn === 'yellow');

  return (
    <GameShell
      title="Connect Four Online"
      subtitle={roomCode ? `Match Code: ${roomCode}` : 'Strategic 4-in-a-Row'}
      theme="midnight"
      turnInfo={
        winner
          ? `${winner.toUpperCase()} Wins! 🏆`
          : isMyTurn
          ? `Your Turn (${myRole === 'guest' ? 'Yellow' : 'Red'})`
          : 'Waiting for Opponent...'
      }
      onRestart={handleRematch}
    >
      <div className="d-flex flex-column align-items-center gap-4 w-100" style={{ maxWidth: '520px' }}>
        {/* Matchmaking bar */}
        {!roomCode ? (
          <div className="w-100 p-3 midnight-card rounded-4 border border-primary border-opacity-25 d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2">
            <button onClick={handleCreateRoom} className="btn-midnight-primary py-2 px-3">
              <Users size={16} /> Host Online Match
            </button>
            <form onSubmit={handleJoinRoom} className="d-flex gap-2">
              <input
                type="text"
                placeholder="6-char code"
                maxLength={6}
                value={inputCode}
                onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                className="form-control form-control-sm text-center fw-bold text-uppercase"
                style={{ backgroundColor: 'rgba(7, 21, 47, 0.8)', color: '#FFF' }}
              />
              <button type="submit" className="btn btn-sm btn-midnight-secondary px-3">
                Join
              </button>
            </form>
          </div>
        ) : (
          <div className="w-100 p-2 midnight-card rounded-3 d-flex justify-content-between align-items-center">
            <span className="small text-white">Room: <strong>{roomCode}</strong></span>
            <button
              onClick={() => {
                leaveRoom(roomCode, myRole);
                setRoomCode(null);
                setMyRole('local');
              }}
              className="btn btn-sm btn-outline-danger py-0 px-2"
            >
              Exit Room
            </button>
          </div>
        )}

        {/* Column Drop Buttons */}
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${COLS}, 54px)`, gap: '8px' }}>
          {Array(COLS).fill(0).map((_, c) => (
            <button
              key={c}
              onClick={() => dropDisc(c)}
              disabled={Boolean(winner || (!isMyTurn && roomCode))}
              className="btn btn-sm btn-midnight-secondary py-1 rounded-pill"
            >
              ▼
            </button>
          ))}
        </div>

        {/* 7x6 Board */}
        <div
          className="p-3 midnight-card"
          style={{
            backgroundColor: '#0D2042',
            border: '3px solid #398BFF',
            borderRadius: '24px',
            boxShadow: '0 15px 40px rgba(0,0,0,0.8), 0 0 25px rgba(57,139,255,0.2)',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${COLS}, 54px)`,
              gridTemplateRows: `repeat(${ROWS}, 54px)`,
              gap: '8px',
              backgroundColor: '#07152F',
              padding: '8px',
              borderRadius: '16px',
            }}
          >
            {board.map((row, r) =>
              row.map((val, c) => {
                const isWinning = winningCells.some(([wr, wc]) => wr === r && wc === c);
                let discColor = 'rgba(22, 49, 91, 0.6)';
                if (val === 'red') discColor = '#FF3366';
                if (val === 'yellow') discColor = '#FFD700';

                return (
                  <div
                    key={`${r}-${c}`}
                    onClick={() => dropDisc(c)}
                    className="rounded-circle cursor-pointer d-flex align-items-center justify-content-center"
                    style={{
                      backgroundColor: discColor,
                      boxShadow: isWinning
                        ? '0 0 15px #FFFFFF, inset 0 0 8px #FFF'
                        : val
                        ? 'inset 0 3px 6px rgba(0,0,0,0.4)'
                        : 'inset 0 3px 6px rgba(0,0,0,0.8)',
                      transition: 'all 0.2s ease',
                      border: isWinning ? '2px solid #FFF' : '1px solid rgba(255,255,255,0.1)',
                    }}
                  />
                );
              })
            )}
          </div>
        </div>

        {winner && (
          <button onClick={handleRematch} className="btn-midnight-primary py-2 px-4">
            <RotateCcw size={18} /> Rematch
          </button>
        )}
      </div>
    </GameShell>
  );
};
