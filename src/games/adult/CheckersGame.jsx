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
import { Users, RotateCcw, Crown } from 'lucide-react';

// Checkers Board 8x8: 'r' = Red, 'R' = Red King, 'w' = White, 'W' = White King
const INITIAL_CHECKERS_BOARD = [
  [null, 'w', null, 'w', null, 'w', null, 'w'],
  ['w', null, 'w', null, 'w', null, 'w', null],
  [null, 'w', null, 'w', null, 'w', null, 'w'],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  ['r', null, 'r', null, 'r', null, 'r', null],
  [null, 'r', null, 'r', null, 'r', null, 'r'],
  ['r', null, 'r', null, 'r', null, 'r', null],
];

export const CheckersGame = ({ initialRoomCode }) => {
  const { activeProfile } = usePlayer();
  const [board, setBoard] = useState(INITIAL_CHECKERS_BOARD.map((r) => [...r]));
  const [turn, setTurn] = useState('red'); // 'red' (bottom/host) | 'white' (top/guest)
  const [selectedPiece, setSelectedPiece] = useState(null); // [r, c]
  const [validMoves, setValidMoves] = useState([]); // [{ to: [r,c], jumpOver: [r,c] | null }]
  const [winner, setWinner] = useState(null);

  // Online Room State
  const [roomCode, setRoomCode] = useState(initialRoomCode || null);
  const [roomData, setRoomData] = useState(null);
  const [myRole, setMyRole] = useState('local'); // 'host' | 'guest' | 'local'
  const [inputCode, setInputCode] = useState('');

  useEffect(() => {
    if (!roomCode) return;
    const unsub = subscribeToRoom(roomCode, (data) => {
      if (!data) return;
      setRoomData(data);
      if (data.gameState) {
        setBoard(data.gameState.board || INITIAL_CHECKERS_BOARD);
        setTurn(data.gameState.turn || 'red');
        setWinner(data.gameState.winner || null);
      }
    });
    return () => unsub && unsub();
  }, [roomCode]);

  const isInside = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;

  const getMoves = (r, c, currentBoard) => {
    const piece = currentBoard[r][c];
    if (!piece) return [];
    const isRed = piece.toLowerCase() === 'r';
    const isKing = piece === 'R' || piece === 'W';
    const moves = [];

    // Direction of forward movement
    const dirs = [];
    if (isRed || isKing) dirs.push([-1, -1], [-1, 1]); // Up
    if (!isRed || isKing) dirs.push([1, -1], [1, 1]);  // Down

    dirs.forEach(([dr, dc]) => {
      const nr = r + dr;
      const nc = c + dc;
      if (isInside(nr, nc)) {
        if (!currentBoard[nr][nc]) {
          // Normal step
          moves.push({ to: [nr, nc], jumpOver: null });
        } else {
          // Potential jump
          const target = currentBoard[nr][nc];
          const isEnemy = isRed ? target.toLowerCase() === 'w' : target.toLowerCase() === 'r';
          const jr = nr + dr;
          const jc = nc + dc;
          if (isEnemy && isInside(jr, jc) && !currentBoard[jr][jc]) {
            moves.push({ to: [jr, jc], jumpOver: [nr, nc] });
          }
        }
      }
    });

    return moves;
  };

  const handleSquareClick = async (r, c) => {
    if (winner) return;
    if (myRole === 'host' && turn !== 'red') return;
    if (myRole === 'guest' && turn !== 'white') return;
    if (roomCode && roomData && (!roomData.guest || !roomData.guest.connected)) return;

    if (selectedPiece) {
      const [sr, sc] = selectedPiece;
      const matchingMove = validMoves.find((m) => m.to[0] === r && m.to[1] === c);

      if (matchingMove) {
        // Execute move
        const piece = board[sr][sc];
        const nextBoard = board.map((row) => [...row]);
        nextBoard[r][c] = piece;
        nextBoard[sr][sc] = null;

        if (matchingMove.jumpOver) {
          const [jr, jc] = matchingMove.jumpOver;
          nextBoard[jr][jc] = null;
          playSound('pop');
        } else {
          playSound('move');
        }

        // King promotion
        if (piece === 'r' && r === 0) nextBoard[r][c] = 'R';
        if (piece === 'w' && r === 7) nextBoard[r][c] = 'W';

        // Check winner
        const remainingRed = nextBoard.flat().some((p) => p && p.toLowerCase() === 'r');
        const remainingWhite = nextBoard.flat().some((p) => p && p.toLowerCase() === 'w');
        let newWinner = null;
        if (!remainingRed) newWinner = 'white';
        if (!remainingWhite) newWinner = 'red';

        if (newWinner) playSound('victory');

        const nextTurn = turn === 'red' ? 'white' : 'red';
        setSelectedPiece(null);
        setValidMoves([]);

        if (roomCode) {
          await updateGameState(roomCode, {
            board: nextBoard,
            turn: nextTurn,
            winner: newWinner,
          }, newWinner ? 'finished' : 'playing');
        } else {
          setBoard(nextBoard);
          setTurn(nextTurn);
          setWinner(newWinner);
        }
        return;
      }
    }

    // Select piece
    const piece = board[r][c];
    if (piece) {
      const isRedPiece = piece.toLowerCase() === 'r';
      if ((turn === 'red' && isRedPiece) || (turn === 'white' && !isRedPiece)) {
        setSelectedPiece([r, c]);
        setValidMoves(getMoves(r, c, board));
        playSound('click');
        return;
      }
    }

    setSelectedPiece(null);
    setValidMoves([]);
  };

  const handleCreateRoom = async () => {
    const newRoom = await createRoom('checkers', activeProfile, {
      board: INITIAL_CHECKERS_BOARD,
      turn: 'red',
      winner: null,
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
    const fresh = INITIAL_CHECKERS_BOARD.map((r) => [...r]);
    if (roomCode) {
      await requestRematch(roomCode, myRole, {
        board: fresh,
        turn: 'red',
        winner: null,
      });
    } else {
      setBoard(fresh);
      setTurn('red');
      setWinner(null);
    }
    playSound('click');
  };

  const isMyTurn = myRole === 'local' 
    ? true 
    : (myRole === 'host' && turn === 'red') || (myRole === 'guest' && turn === 'white');

  return (
    <GameShell
      title="Checkers Online"
      subtitle={roomCode ? `Match Code: ${roomCode}` : 'Classic Diagonal Strategy'}
      theme="midnight"
      turnInfo={
        winner
          ? `${winner.toUpperCase()} Wins! 🏆`
          : isMyTurn
          ? `Your Move (${turn.toUpperCase()})`
          : 'Waiting for Opponent...'
      }
      onRestart={handleRematch}
    >
      <div className="d-flex flex-column align-items-center gap-3 w-100" style={{ maxWidth: '520px' }}>
        {/* Matchmaking bar */}
        {!roomCode ? (
          <div className="w-100 p-3 midnight-card rounded-4 border border-primary border-opacity-25 d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2">
            <button onClick={handleCreateRoom} className="btn-midnight-primary py-2 px-3">
              <Users size={16} /> Host Checkers Match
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
            <span className="small text-white">Room: <strong>{roomCode}</strong> ({myRole === 'host' ? 'Red' : 'White'})</span>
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

        {/* 8x8 Board */}
        <div
          className="p-2 midnight-card"
          style={{
            backgroundColor: '#050E20',
            border: '2px solid rgba(57,139,255,0.4)',
            borderRadius: '16px',
            boxShadow: '0 15px 40px rgba(0,0,0,0.8)',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(8, 48px)',
              gridTemplateRows: 'repeat(8, 48px)',
              borderRadius: '8px',
              overflow: 'hidden',
            }}
          >
            {board.map((row, r) =>
              row.map((piece, c) => {
                const isDark = (r + c) % 2 === 1;
                const isSelected = selectedPiece && selectedPiece[0] === r && selectedPiece[1] === c;
                const isValidTarget = validMoves.some((m) => m.to[0] === r && m.to[1] === c);

                return (
                  <button
                    key={`${r}-${c}`}
                    onClick={() => handleSquareClick(r, c)}
                    disabled={!isDark}
                    className="border-0 d-flex align-items-center justify-content-center position-relative cursor-pointer unselectable"
                    style={{
                      backgroundColor: isSelected
                        ? '#398BFF'
                        : isDark
                        ? '#0D2042'
                        : '#16315B',
                      transition: 'background-color 0.15s ease',
                    }}
                  >
                    {piece && (
                      <div
                        className="rounded-circle d-flex align-items-center justify-content-center shadow"
                        style={{
                          width: '38px',
                          height: '38px',
                          backgroundColor: piece.toLowerCase() === 'r' ? '#FF3366' : '#FFFFFF',
                          border: piece.toLowerCase() === 'r' ? '2px solid #FF8099' : '2px solid #D0D0D0',
                          color: piece.toLowerCase() === 'r' ? '#FFFFFF' : '#07152F',
                          boxShadow: '0 3px 6px rgba(0,0,0,0.4)',
                        }}
                      >
                        {(piece === 'R' || piece === 'W') && <Crown size={18} />}
                      </div>
                    )}

                    {isValidTarget && (
                      <div
                        className="rounded-circle position-absolute"
                        style={{
                          width: '14px',
                          height: '14px',
                          backgroundColor: '#00E5FF',
                          pointerEvents: 'none',
                        }}
                      />
                    )}
                  </button>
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
