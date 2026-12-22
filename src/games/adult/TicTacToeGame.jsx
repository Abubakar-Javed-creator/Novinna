import React, { useState, useCallback } from 'react';
import { GameShell } from '../../components/games/GameShell';
import { playSound } from '../../utils/soundEffects';
import { usePlayer } from '../../hooks/usePlayer';
import { useMultiplayerRoom } from '../../hooks/useMultiplayerRoom';
import { MultiplayerRoomBar } from '../../components/games/MultiplayerRoomBar';
import { updateGameState, requestRematch } from '../../services/firebase/multiplayerService';
import { RotateCcw } from 'lucide-react';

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

  const handleRoomUpdate = useCallback((data) => {
    if (data?.gameState) {
      setBoard(data.gameState.board || Array(9).fill(null));
      setCurrentTurn(data.gameState.currentTurn || 'X');
      setWinner(data.gameState.winner || null);
      setWinningLine(data.gameState.winningLine || null);
      setIsDraw(Boolean(data.gameState.isDraw));
    }
  }, []);

  const handleExitedReset = useCallback(() => {
    setBoard(Array(9).fill(null));
    setCurrentTurn('X');
    setWinner(null);
    setWinningLine(null);
    setIsDraw(false);
  }, []);

  const {
    roomCode,
    roomData,
    myRole,
    inputCode,
    setInputCode,
    isConnecting,
    onlineError,
    copiedCode,
    copiedLink,
    isGuestReady,
    handleCreateOnlineRoom,
    handleJoinOnlineRoom,
    handleExitRoom,
    handleCopyCode,
    handleCopyInviteLink,
  } = useMultiplayerRoom({
    gameId: 'tic-tac-toe',
    initialRoomCode,
    activeProfile,
    onRoomUpdate: handleRoomUpdate,
    onExitedRoom: handleExitedReset,
  });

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
    if (roomCode && !isGuestReady) return;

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
          : roomCode && !isGuestReady
          ? 'Waiting for Player 2...'
          : isMyTurn
          ? `Your Turn (${myRole === 'guest' ? 'O' : 'X'})`
          : 'Waiting for Opponent...'
      }
      onRestart={handleRematch}
    >
      <div className="d-flex flex-column align-items-center gap-4 w-100" style={{ maxWidth: '480px' }}>
        <MultiplayerRoomBar
          roomCode={roomCode}
          roomData={roomData}
          myRole={myRole}
          inputCode={inputCode}
          setInputCode={setInputCode}
          isConnecting={isConnecting}
          onlineError={onlineError}
          copiedCode={copiedCode}
          copiedLink={copiedLink}
          onCreateRoom={() =>
            handleCreateOnlineRoom({
              board: Array(9).fill(null),
              currentTurn: 'X',
              winner: null,
              winningLine: null,
              isDraw: false,
            })
          }
          onJoinRoom={handleJoinOnlineRoom}
          onExitRoom={handleExitRoom}
          onCopyCode={handleCopyCode}
          onCopyInviteLink={handleCopyInviteLink}
          hostLabel="X"
          guestLabel="O"
          hostButtonText="Host Online Room"
        />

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
