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
import { Users, Copy, Check, Sparkles, RotateCcw, AlertTriangle } from 'lucide-react';

const WINNING_COMBOS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export const TicTacToeGame = ({ initialRoomCode }) => {
  const { activeProfile } = usePlayer();
  const [board, setBoard] = useState(Array(9).fill(null));
  const [currentTurn, setCurrentTurn] = useState('X'); // 'X' or 'O'
  const [winner, setWinner] = useState(null);
  const [winningLine, setWinningLine] = useState(null);
  const [isDraw, setIsDraw] = useState(false);

  // Online Multiplayer State
  const [roomCode, setRoomCode] = useState(initialRoomCode || null);
  const [roomData, setRoomData] = useState(null);
  const [myRole, setMyRole] = useState('local'); // 'host' | 'guest' | 'local'
  const [inputCode, setInputCode] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [onlineError, setOnlineError] = useState('');

  // Subscribe to room updates if in online room
  useEffect(() => {
    if (!roomCode) return;

    const unsubscribe = subscribeToRoom(roomCode, (data) => {
      if (!data) return;
      setRoomData(data);

      if (data.gameState) {
        setBoard(data.gameState.board || Array(9).fill(null));
        setCurrentTurn(data.gameState.currentTurn || 'X');
        setWinner(data.gameState.winner || null);
        setWinningLine(data.gameState.winningLine || null);
        setIsDraw(data.gameState.isDraw || false);
      }
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [roomCode]);

  const checkWinner = (squares) => {
    for (let combo of WINNING_COMBOS) {
      const [a, b, c] = combo;
      if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
        return { winner: squares[a], line: combo };
      }
    }
    const full = squares.every((cell) => cell !== null);
    return { winner: null, line: null, isDraw: full };
  };

  const handleCellClick = async (index) => {
    if (board[index] || winner || isDraw) return;

    // In online mode, verify it's our turn and player's assigned symbol
    if (myRole === 'host' && currentTurn !== 'X') return;
    if (myRole === 'guest' && currentTurn !== 'O') return;
    if (roomCode && roomData && (!roomData.guest || !roomData.guest.connected)) return;

    const symbol = myRole === 'guest' ? 'O' : (myRole === 'host' ? 'X' : currentTurn);
    const nextBoard = [...board];
    nextBoard[index] = symbol;

    const result = checkWinner(nextBoard);
    const nextTurn = symbol === 'X' ? 'O' : 'X';

    playSound('move');

    if (result.winner) {
      playSound('victory');
    } else if (result.isDraw) {
      playSound('pop');
    }

    if (roomCode) {
      // Sync to Firebase / RTDB
      await updateGameState(roomCode, {
        board: nextBoard,
        currentTurn: nextTurn,
        winner: result.winner,
        winningLine: result.line,
        isDraw: result.isDraw,
      }, result.winner || result.isDraw ? 'finished' : 'playing');
    } else {
      // Local play
      setBoard(nextBoard);
      setCurrentTurn(nextTurn);
      setWinner(result.winner);
      setWinningLine(result.line);
      setIsDraw(result.isDraw);
    }
  };

  const handleCreateOnlineRoom = async () => {
    try {
      setOnlineError('');
      const newRoom = await createRoom('tic-tac-toe', activeProfile, {
        board: Array(9).fill(null),
        currentTurn: 'X',
        winner: null,
        winningLine: null,
        isDraw: false,
      });
      setRoomCode(newRoom.roomCode);
      setMyRole('host');
      setRoomData(newRoom);
      playSound('success');
    } catch (err) {
      setOnlineError(err.message);
    }
  };

  const handleJoinOnlineRoom = async (e) => {
    e.preventDefault();
    if (!inputCode.trim()) return;
    try {
      setOnlineError('');
      const joined = await joinRoom(inputCode, activeProfile);
      setRoomCode(joined.roomCode);
      setMyRole(joined.host.profileId === activeProfile.id ? 'host' : 'guest');
      setRoomData(joined);
      playSound('success');
    } catch (err) {
      setOnlineError(err.message);
    }
  };

  const handleRematch = async () => {
    if (roomCode) {
      const resetState = {
        board: Array(9).fill(null),
        currentTurn: 'X',
        winner: null,
        winningLine: null,
        isDraw: false,
      };
      await requestRematch(roomCode, myRole, resetState);
      playSound('click');
    } else {
      setBoard(Array(9).fill(null));
      setCurrentTurn('X');
      setWinner(null);
      setWinningLine(null);
      setIsDraw(false);
      playSound('click');
    }
  };

  const handleCopyCode = () => {
    if (roomCode) {
      navigator.clipboard.writeText(roomCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
      playSound('pop');
    }
  };

  const isMyTurn = myRole === 'local' 
    ? true 
    : (myRole === 'host' && currentTurn === 'X') || (myRole === 'guest' && currentTurn === 'O');

  return (
    <GameShell
      title="Tic Tac Toe Online"
      subtitle={roomCode ? `Private Match • Code: ${roomCode}` : 'Local & Online Multiplayer'}
      theme="midnight"
      turnInfo={
        winner
          ? `Winner: ${winner} 🎉`
          : isDraw
          ? "It's a Draw! 🤝"
          : isMyTurn
          ? `Your Turn (${myRole === 'guest' ? 'O' : 'X'})`
          : 'Waiting for Opponent...'
      }
      onRestart={handleRematch}
    >
      <div className="d-flex flex-column align-items-center gap-4 w-100" style={{ maxWidth: '480px' }}>
        {/* Room Header & Opponent Info (if online) */}
        {roomCode ? (
          <div className="w-100 p-3 midnight-card border border-primary border-opacity-25 rounded-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <div className="d-flex align-items-center gap-2">
                <span className="midnight-badge-multi">Room Code:</span>
                <span className="fs-5 fw-bold text-white tracking-widest">{roomCode}</span>
                <button
                  onClick={handleCopyCode}
                  className="btn btn-sm btn-midnight-secondary p-1"
                  title="Copy Code"
                >
                  {copiedCode ? <Check size={14} color="#00E5FF" /> : <Copy size={14} />}
                </button>
              </div>

              <button
                onClick={() => {
                  leaveRoom(roomCode, myRole);
                  setRoomCode(null);
                  setMyRole('local');
                  setRoomData(null);
                }}
                className="btn btn-sm btn-outline-secondary py-0 px-2"
              >
                Exit Room
              </button>
            </div>

            {/* Players Status Row */}
            <div className="d-flex justify-content-around align-items-center pt-2 border-top border-secondary border-opacity-25">
              {/* Host */}
              <div className="d-flex align-items-center gap-2">
                <PlayerAvatar
                  avatar={roomData?.host?.avatar || 'Crown'}
                  color={roomData?.host?.color || '#398BFF'}
                  size={36}
                />
                <div>
                  <span className="small fw-bold text-white d-block">{roomData?.host?.nickname || 'Host'} (X)</span>
                  <span className="badge bg-primary" style={{ fontSize: '0.65rem' }}>
                    {myRole === 'host' ? 'You' : 'Opponent'}
                  </span>
                </div>
              </div>

              <span className="fw-bold text-secondary">VS</span>

              {/* Guest */}
              <div className="d-flex align-items-center gap-2">
                {roomData?.guest ? (
                  <>
                    <PlayerAvatar
                      avatar={roomData.guest.avatar || 'Sparkles'}
                      color={roomData.guest.color || '#F7C5D9'}
                      size={36}
                    />
                    <div>
                      <span className="small fw-bold text-white d-block">{roomData.guest.nickname} (O)</span>
                      <span className="badge bg-info text-dark" style={{ fontSize: '0.65rem' }}>
                        {myRole === 'guest' ? 'You' : 'Opponent'}
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-1 px-3 rounded-pill" style={{ backgroundColor: 'rgba(255,193,7,0.15)', border: '1px dashed #FFC107' }}>
                    <span className="small text-warning">Waiting for Player 2...</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Online Matchmaking Action Box */
          <div className="w-100 p-3 midnight-card rounded-4 border border-primary border-opacity-25">
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-center gap-3">
              <button
                onClick={handleCreateOnlineRoom}
                className="btn-midnight-primary py-2 px-3 w-100 w-sm-auto"
              >
                <Users size={16} />
                <span>Host Online Room</span>
              </button>

              <form onSubmit={handleJoinOnlineRoom} className="d-flex gap-2 w-100 w-sm-auto">
                <input
                  type="text"
                  placeholder="Enter 6-char code"
                  maxLength={6}
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                  className="form-control form-control-sm text-center fw-bold text-uppercase"
                  style={{
                    backgroundColor: 'rgba(7, 21, 47, 0.8)',
                    borderColor: 'rgba(57, 139, 255, 0.3)',
                    color: '#FFF',
                  }}
                />
                <button type="submit" className="btn btn-sm btn-midnight-secondary px-3">
                  Join
                </button>
              </form>
            </div>

            {onlineError && (
              <div className="text-danger small mt-2 d-flex align-items-center gap-1">
                <AlertTriangle size={14} />
                <span>{onlineError}</span>
              </div>
            )}
          </div>
        )}

        {/* 3x3 Board */}
        <div
          className="p-3 midnight-card"
          style={{
            backgroundColor: 'rgba(13, 32, 66, 0.95)',
            border: '2px solid rgba(57, 139, 255, 0.4)',
            borderRadius: '24px',
            boxShadow: '0 20px 50px rgba(0,0,0,0.7), 0 0 30px rgba(57,139,255,0.2)',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 100px)',
              gridTemplateRows: 'repeat(3, 100px)',
              gap: '10px',
            }}
          >
            {board.map((cell, idx) => {
              const isWinCell = winningLine && winningLine.includes(idx);

              return (
                <button
                  key={idx}
                  onClick={() => handleCellClick(idx)}
                  disabled={Boolean(cell || winner || isDraw || (!isMyTurn && roomCode))}
                  className="border-0 rounded-4 d-flex align-items-center justify-content-center fw-bold display-4 cursor-pointer unselectable"
                  style={{
                    backgroundColor: isWinCell
                      ? '#398BFF'
                      : cell
                      ? 'rgba(22, 49, 91, 0.9)'
                      : 'rgba(7, 21, 47, 0.9)',
                    color: cell === 'X' ? '#398BFF' : '#00E5FF',
                    border: '1px solid rgba(57, 139, 255, 0.25)',
                    boxShadow: isWinCell ? '0 0 20px #398BFF' : 'none',
                    transition: 'all 0.15s ease',
                  }}
                >
                  {cell}
                </button>
              );
            })}
          </div>
        </div>

        {/* Rematch action when game is done */}
        {(winner || isDraw) && (
          <div className="text-center animate-bounce">
            <button onClick={handleRematch} className="btn-midnight-primary py-2 px-4 fs-6">
              <RotateCcw size={18} />
              <span>Rematch</span>
            </button>
          </div>
        )}
      </div>
    </GameShell>
  );
};
