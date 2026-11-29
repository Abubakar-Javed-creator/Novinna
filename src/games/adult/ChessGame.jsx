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
import { Users, RotateCcw } from 'lucide-react';

// Standard starting board (Uppercase = White, Lowercase = Black)
// r: Rook, n: Knight, b: Bishop, q: Queen, k: King, p: Pawn
const INITIAL_CHESS_BOARD = [
  ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
  ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
  ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'],
];

const PIECE_SYMBOLS = {
  K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙',
  k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟',
};

export const ChessGame = ({ initialRoomCode }) => {
  const { activeProfile } = usePlayer();
  const [board, setBoard] = useState(INITIAL_CHESS_BOARD.map((r) => [...r]));
  const [turn, setTurn] = useState('white'); // 'white' (uppercase) | 'black' (lowercase)
  const [selectedSquare, setSelectedSquare] = useState(null); // [r, c]
  const [validMoves, setValidMoves] = useState([]); // [[r, c], ...]
  const [capturedWhite, setCapturedWhite] = useState([]);
  const [capturedBlack, setCapturedBlack] = useState([]);
  const [winner, setWinner] = useState(null);

  // Online Room State
  const [roomCode, setRoomCode] = useState(initialRoomCode || null);
  const [roomData, setRoomData] = useState(null);
  const [myRole, setMyRole] = useState('local'); // 'host' (white) | 'guest' (black) | 'local'
  const [inputCode, setInputCode] = useState('');

  useEffect(() => {
    if (!roomCode) return;
    const unsub = subscribeToRoom(roomCode, (data) => {
      if (!data) return;
      setRoomData(data);
      if (data.gameState) {
        setBoard(data.gameState.board || INITIAL_CHESS_BOARD);
        setTurn(data.gameState.turn || 'white');
        setWinner(data.gameState.winner || null);
        setCapturedWhite(data.gameState.capturedWhite || []);
        setCapturedBlack(data.gameState.capturedBlack || []);
      }
    });
    return () => unsub && unsub();
  }, [roomCode]);

  const isWhitePiece = (p) => p && p === p.toUpperCase();
  const isBlackPiece = (p) => p && p === p.toLowerCase();

  // Basic Chess Legal Moves generator
  const getLegalMoves = (r, c, currentBoard) => {
    const piece = currentBoard[r][c];
    if (!piece) return [];
    const isWhite = isWhitePiece(piece);
    const moves = [];

    const isInside = (nr, nc) => nr >= 0 && nr < 8 && nc >= 0 && nc < 8;
    const addMove = (nr, nc) => {
      if (!isInside(nr, nc)) return false;
      const target = currentBoard[nr][nc];
      if (!target) {
        moves.push([nr, nc]);
        return true;
      }
      if ((isWhite && isBlackPiece(target)) || (!isWhite && isWhitePiece(target))) {
        moves.push([nr, nc]);
      }
      return false; // stopped by piece
    };

    const type = piece.toLowerCase();

    if (type === 'p') {
      const dir = isWhite ? -1 : 1;
      const startRow = isWhite ? 6 : 1;
      // 1 step forward
      if (isInside(r + dir, c) && !currentBoard[r + dir][c]) {
        moves.push([r + dir, c]);
        // 2 steps forward
        if (r === startRow && !currentBoard[r + 2 * dir][c]) {
          moves.push([r + 2 * dir, c]);
        }
      }
      // Diagonal captures
      [-1, 1].forEach((dc) => {
        const nr = r + dir;
        const nc = c + dc;
        if (isInside(nr, nc) && currentBoard[nr][nc]) {
          const target = currentBoard[nr][nc];
          if ((isWhite && isBlackPiece(target)) || (!isWhite && isWhitePiece(target))) {
            moves.push([nr, nc]);
          }
        }
      });
    } else if (type === 'n') {
      const jumps = [
        [-2, -1], [-2, 1], [-1, -2], [-1, 2],
        [1, -2], [1, 2], [2, -1], [2, 1],
      ];
      jumps.forEach(([dr, dc]) => addMove(r + dr, c + dc));
    } else if (type === 'b' || type === 'r' || type === 'q') {
      const dirs = [];
      if (type === 'r' || type === 'q') dirs.push([0, 1], [0, -1], [1, 0], [-1, 0]);
      if (type === 'b' || type === 'q') dirs.push([1, 1], [1, -1], [-1, 1], [-1, -1]);
      dirs.forEach(([dr, dc]) => {
        let step = 1;
        while (true) {
          const ok = addMove(r + dr * step, c + dc * step);
          if (!ok) break;
          step++;
        }
      });
    } else if (type === 'k') {
      const kingDirs = [
        [0, 1], [0, -1], [1, 0], [-1, 0],
        [1, 1], [1, -1], [-1, 1], [-1, -1],
      ];
      kingDirs.forEach(([dr, dc]) => addMove(r + dr, c + dc));
    }

    return moves;
  };

  const handleSquareClick = async (r, c) => {
    if (winner) return;

    // Online turn authorization check
    if (myRole === 'host' && turn !== 'white') return;
    if (myRole === 'guest' && turn !== 'black') return;
    if (roomCode && roomData && (!roomData.guest || !roomData.guest.connected)) return;

    const clickedPiece = board[r][c];

    // If square already selected and we clicked a valid move destination
    if (selectedSquare) {
      const [sr, sc] = selectedSquare;
      const isDestination = validMoves.some(([vr, vc]) => vr === r && vc === c);

      if (isDestination) {
        // Execute Move
        const movingPiece = board[sr][sc];
        const capturedPiece = board[r][c];
        const nextBoard = board.map((row) => [...row]);
        nextBoard[r][c] = movingPiece;
        nextBoard[sr][sc] = null;

        // Handle Pawn promotion to Queen at back rank
        if (movingPiece === 'P' && r === 0) nextBoard[r][c] = 'Q';
        if (movingPiece === 'p' && r === 7) nextBoard[r][c] = 'q';

        let newCapWhite = [...capturedWhite];
        let newCapBlack = [...capturedBlack];
        let newWinner = null;

        if (capturedPiece) {
          playSound('pop');
          if (isWhitePiece(capturedPiece)) newCapWhite.push(capturedPiece);
          else newCapBlack.push(capturedPiece);

          // Check King capture for simple decisive victory
          if (capturedPiece.toLowerCase() === 'k') {
            newWinner = turn;
            playSound('victory');
          }
        } else {
          playSound('move');
        }

        const nextTurn = turn === 'white' ? 'black' : 'white';
        setSelectedSquare(null);
        setValidMoves([]);

        if (roomCode) {
          await updateGameState(roomCode, {
            board: nextBoard,
            turn: nextTurn,
            winner: newWinner,
            capturedWhite: newCapWhite,
            capturedBlack: newCapBlack,
          }, newWinner ? 'finished' : 'playing');
        } else {
          setBoard(nextBoard);
          setTurn(nextTurn);
          setWinner(newWinner);
          setCapturedWhite(newCapWhite);
          setCapturedBlack(newCapBlack);
        }
        return;
      }
    }

    // Otherwise select piece if matching current turn
    if (clickedPiece) {
      const isCurrentPlayerPiece =
        (turn === 'white' && isWhitePiece(clickedPiece)) ||
        (turn === 'black' && isBlackPiece(clickedPiece));

      if (isCurrentPlayerPiece) {
        setSelectedSquare([r, c]);
        setValidMoves(getLegalMoves(r, c, board));
        playSound('click');
        return;
      }
    }

    // Clicked empty or invalid square
    setSelectedSquare(null);
    setValidMoves([]);
  };

  const handleCreateRoom = async () => {
    const newRoom = await createRoom('chess', activeProfile, {
      board: INITIAL_CHESS_BOARD,
      turn: 'white',
      winner: null,
      capturedWhite: [],
      capturedBlack: [],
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
    const fresh = INITIAL_CHESS_BOARD.map((r) => [...r]);
    if (roomCode) {
      await requestRematch(roomCode, myRole, {
        board: fresh,
        turn: 'white',
        winner: null,
        capturedWhite: [],
        capturedBlack: [],
      });
    } else {
      setBoard(fresh);
      setTurn('white');
      setWinner(null);
      setCapturedWhite([]);
      setCapturedBlack([]);
    }
    playSound('click');
  };

  const isMyTurn = myRole === 'local' 
    ? true 
    : (myRole === 'host' && turn === 'white') || (myRole === 'guest' && turn === 'black');

  return (
    <GameShell
      title="Chess Online"
      subtitle={roomCode ? `Match Code: ${roomCode}` : 'Classic 2-Player Strategy'}
      theme="midnight"
      turnInfo={
        winner
          ? `${winner.toUpperCase()} Wins by Checkmate! 🏆`
          : isMyTurn
          ? `Your Move (${turn.toUpperCase()})`
          : 'Waiting for Opponent...'
      }
      onRestart={handleRematch}
    >
      <div className="d-flex flex-column align-items-center gap-3 w-100" style={{ maxWidth: '520px' }}>
        {/* Matchmaking Bar */}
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
            <span className="small text-white">Room: <strong>{roomCode}</strong> (You play {myRole === 'host' ? 'White' : 'Black'})</span>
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
                const isLight = (r + c) % 2 === 0;
                const isSelected = selectedSquare && selectedSquare[0] === r && selectedSquare[1] === c;
                const isValidTarget = validMoves.some(([vr, vc]) => vr === r && vc === c);

                return (
                  <button
                    key={`${r}-${c}`}
                    onClick={() => handleSquareClick(r, c)}
                    className="border-0 d-flex align-items-center justify-content-center position-relative cursor-pointer unselectable"
                    style={{
                      backgroundColor: isSelected
                        ? '#398BFF'
                        : isLight
                        ? '#16315B'
                        : '#07152F',
                      fontSize: '2rem',
                      color: isWhitePiece(piece) ? '#FFFFFF' : '#A9D1FF',
                      lineHeight: 1,
                      textShadow: isWhitePiece(piece) ? '0 0 6px rgba(255,255,255,0.5)' : 'none',
                    }}
                  >
                    {piece && PIECE_SYMBOLS[piece]}

                    {/* Move indicator dot or ring */}
                    {isValidTarget && (
                      <div
                        className="rounded-circle position-absolute"
                        style={{
                          width: piece ? '40px' : '14px',
                          height: piece ? '40px' : '14px',
                          border: piece ? '3px solid #00E5FF' : 'none',
                          backgroundColor: piece ? 'transparent' : 'rgba(0, 229, 255, 0.65)',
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

        {/* Captured pieces summary */}
        <div className="d-flex justify-content-between w-100 px-3 text-secondary small">
          <div>Captured White: {capturedWhite.map((p) => PIECE_SYMBOLS[p]).join(' ')}</div>
          <div>Captured Black: {capturedBlack.map((p) => PIECE_SYMBOLS[p]).join(' ')}</div>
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
