import React, { useState, useEffect, useCallback } from 'react';
import { GameShell } from '../../components/games/GameShell';
import { playSound } from '../../utils/soundEffects';
import { usePlayer } from '../../hooks/usePlayer';
import { useMultiplayerRoom } from '../../hooks/useMultiplayerRoom';
import { MultiplayerRoomBar } from '../../components/games/MultiplayerRoomBar';
import { updateGameState, requestRematch } from '../../services/firebase/multiplayerService';
import {
  Users,
  Bot,
  RotateCcw,
  Trophy,
} from 'lucide-react';

/* 
  Dots & Boxes Logic
  Grid size: 4x4 boxes (5x5 dots)
  - Horizontal lines: 5 rows × 4 cols = 20 lines
  - Vertical lines: 4 rows × 5 cols = 20 lines
  - Total lines: 40 lines
  - Total boxes: 16 boxes
*/
const GRID_BOXES = 4; // 4x4 boxes
const DOTS_COUNT = GRID_BOXES + 1; // 5x5 dots

const makeMatrix = (rows, cols, defaultValue = false) => 
  Array.from({ length: rows }, () => Array(cols).fill(defaultValue));

const checkCompletedBoxes = (hLines, vLines, currentBoxes, claimer) => {
  const newBoxes = currentBoxes.map(row => [...row]);
  let newlyClaimed = 0;

  for (let r = 0; r < GRID_BOXES; r++) {
    for (let c = 0; c < GRID_BOXES; c++) {
      if (!newBoxes[r][c]) {
        const top = hLines[r][c];
        const bottom = hLines[r + 1][c];
        const left = vLines[r][c];
        const right = vLines[r][c + 1];

        if (top && bottom && left && right) {
          newBoxes[r][c] = claimer;
          newlyClaimed += 1;
        }
      }
    }
  }

  return { newBoxes, newlyClaimed };
};

export const DotsAndBoxesGame = ({ initialRoomCode }) => {
  const { activeProfile } = usePlayer();

  // Mode: 'bot' | 'local2p' | 'online'
  const [playMode, setPlayMode] = useState(initialRoomCode ? 'online' : 'bot');
  
  // Game Board State
  const [hLines, setHLines] = useState(makeMatrix(DOTS_COUNT, GRID_BOXES, false));
  const [vLines, setVLines] = useState(makeMatrix(GRID_BOXES, DOTS_COUNT, false));
  const [boxes, setBoxes] = useState(makeMatrix(GRID_BOXES, GRID_BOXES, null));
  const [currentTurn, setCurrentTurn] = useState('p1'); // 'p1' | 'p2'
  const [scores, setScores] = useState({ p1: 0, p2: 0 });
  const [winner, setWinner] = useState(null); // 'p1' | 'p2' | 'draw' | null
  const [hoveredLine, setHoveredLine] = useState(null); // { type: 'h'|'v', r, c }

  const handleRoomUpdate = useCallback((data) => {
    if (!data?.gameState) return;
    const gs = data.gameState;
    setPlayMode('online');
    if (gs.hLines) setHLines(gs.hLines);
    if (gs.vLines) setVLines(gs.vLines);
    if (gs.boxes) setBoxes(gs.boxes);
    if (gs.currentTurn) setCurrentTurn(gs.currentTurn);
    if (gs.scores) setScores(gs.scores);
    if (gs.winner !== undefined) setWinner(gs.winner);
  }, []);

  const handleExitedReset = useCallback(() => {
    setPlayMode('bot');
    setHLines(makeMatrix(DOTS_COUNT, GRID_BOXES, false));
    setVLines(makeMatrix(GRID_BOXES, DOTS_COUNT, false));
    setBoxes(makeMatrix(GRID_BOXES, GRID_BOXES, null));
    setScores({ p1: 0, p2: 0 });
    setCurrentTurn('p1');
    setWinner(null);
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
    gameId: 'dots-and-boxes',
    initialRoomCode,
    activeProfile,
    defaultLocalRole: 'host',
    onRoomUpdate: handleRoomUpdate,
    onExitedRoom: handleExitedReset,
  });

  // Execute a line placement
  const applyLineMove = useCallback((type, r, c, activePlayer, currentH, currentV, currentB, currentS) => {
    let nextH = currentH.map(row => [...row]);
    let nextV = currentV.map(row => [...row]);

    if (type === 'h') {
      nextH[r][c] = true;
    } else {
      nextV[r][c] = true;
    }

    const { newBoxes, newlyClaimed } = checkCompletedBoxes(nextH, nextV, currentB, activePlayer);
    const nextScores = {
      ...currentS,
      [activePlayer]: currentS[activePlayer] + newlyClaimed,
    };

    // If player completed a box, they get another turn! Otherwise switch turns.
    const nextTurn = newlyClaimed > 0 ? activePlayer : (activePlayer === 'p1' ? 'p2' : 'p1');

    // Check if game is over (all 16 boxes claimed)
    const totalClaimed = nextScores.p1 + nextScores.p2;
    let nextWinner = null;
    if (totalClaimed >= GRID_BOXES * GRID_BOXES) {
      if (nextScores.p1 > nextScores.p2) nextWinner = 'p1';
      else if (nextScores.p2 > nextScores.p1) nextWinner = 'p2';
      else nextWinner = 'draw';
    }

    if (newlyClaimed > 0) {
      playSound('success');
    } else {
      playSound('move');
    }

    if (nextWinner) {
      playSound('victory');
    }

    return {
      nextH,
      nextV,
      nextBoxes,
      nextScores,
      nextTurn,
      nextWinner,
      newlyClaimed,
    };
  }, []);

  // AI Move calculation
  useEffect(() => {
    if (playMode !== 'bot' || currentTurn !== 'p2' || winner) return;

    const timer = setTimeout(() => {
      // Find all available moves
      const availableMoves = [];

      for (let r = 0; r < DOTS_COUNT; r++) {
        for (let c = 0; c < GRID_BOXES; c++) {
          if (!hLines[r][c]) availableMoves.push({ type: 'h', r, c });
        }
      }
      for (let r = 0; r < GRID_BOXES; r++) {
        for (let c = 0; c < DOTS_COUNT; c++) {
          if (!vLines[r][c]) availableMoves.push({ type: 'v', r, c });
        }
      }

      if (availableMoves.length === 0) return;

      // Smart AI heuristic:
      // 1. Look for any move that immediately completes a box
      let bestMove = null;
      for (let move of availableMoves) {
        const testH = hLines.map(row => [...row]);
        const testV = vLines.map(row => [...row]);
        if (move.type === 'h') testH[move.r][move.c] = true;
        else testV[move.r][move.c] = true;

        const { newlyClaimed } = checkCompletedBoxes(testH, testV, boxes, 'p2');
        if (newlyClaimed > 0) {
          bestMove = move;
          break;
        }
      }

      // 2. If no box can be completed, avoid moves that give opponent a 3rd side
      if (!bestMove) {
        const safeMoves = availableMoves.filter(move => {
          const testH = hLines.map(row => [...row]);
          const testV = vLines.map(row => [...row]);
          if (move.type === 'h') testH[move.r][move.c] = true;
          else testV[move.r][move.c] = true;

          // Check if this move causes any box to have 3 sides
          for (let r = 0; r < GRID_BOXES; r++) {
            for (let c = 0; c < GRID_BOXES; c++) {
              if (!boxes[r][c]) {
                const sides = [
                  testH[r][c],
                  testH[r + 1][c],
                  testV[r][c],
                  testV[r][c + 1]
                ].filter(Boolean).length;
                if (sides === 3) return false;
              }
            }
          }
          return true;
        });

        if (safeMoves.length > 0) {
          bestMove = safeMoves[Math.floor(Math.random() * safeMoves.length)];
        } else {
          // No completely safe move, pick random
          bestMove = availableMoves[Math.floor(Math.random() * availableMoves.length)];
        }
      }

      // Execute AI Move
      const result = applyLineMove(
        bestMove.type, 
        bestMove.r, 
        bestMove.c, 
        'p2', 
        hLines, 
        vLines, 
        boxes, 
        scores
      );

      setHLines(result.nextH);
      setVLines(result.nextV);
      setBoxes(result.nextBoxes);
      setScores(result.nextScores);
      setCurrentTurn(result.nextTurn);
      setWinner(result.nextWinner);

    }, 450);

    return () => clearTimeout(timer);
  }, [playMode, currentTurn, winner, hLines, vLines, boxes, scores, applyLineMove]);

  // Handle User Click on a Line
  const handleLineClick = async (type, r, c) => {
    if (winner) return;
    if (type === 'h' && hLines[r][c]) return;
    if (type === 'v' && vLines[r][c]) return;

    // Check turn permissions in Online Mode
    if (playMode === 'online') {
      if (!isGuestReady) return;
      if (myRole === 'host' && currentTurn !== 'p1') return;
      if (myRole === 'guest' && currentTurn !== 'p2') return;
    } else if (playMode === 'bot') {
      if (currentTurn !== 'p1') return;
    }

    const activePlayer = currentTurn;
    const result = applyLineMove(type, r, c, activePlayer, hLines, vLines, boxes, scores);

    if (playMode === 'online' && roomCode) {
      // Sync to Firebase / RTDB
      await updateGameState(roomCode, {
        hLines: result.nextH,
        vLines: result.nextV,
        boxes: result.nextBoxes,
        scores: result.nextScores,
        currentTurn: result.nextTurn,
        winner: result.nextWinner,
      });
    } else {
      setHLines(result.nextH);
      setVLines(result.nextV);
      setBoxes(result.nextBoxes);
      setScores(result.nextScores);
      setCurrentTurn(result.nextTurn);
      setWinner(result.nextWinner);
    }
  };

  // Reset / Rematch
  const handleRestart = async () => {
    playSound('click');
    const freshH = makeMatrix(DOTS_COUNT, GRID_BOXES, false);
    const freshV = makeMatrix(GRID_BOXES, DOTS_COUNT, false);
    const freshB = makeMatrix(GRID_BOXES, GRID_BOXES, null);
    const freshS = { p1: 0, p2: 0 };

    if (playMode === 'online' && roomCode) {
      await requestRematch(roomCode, myRole, {
        hLines: freshH,
        vLines: freshV,
        boxes: freshB,
        scores: freshS,
        currentTurn: 'p1',
        winner: null,
      });
    } else {
      setHLines(freshH);
      setVLines(freshV);
      setBoxes(freshB);
      setScores(freshS);
      setCurrentTurn('p1');
      setWinner(null);
    }
  };

  const isMyTurn = playMode === 'online'
    ? isGuestReady && ((myRole === 'host' && currentTurn === 'p1') || (myRole === 'guest' && currentTurn === 'p2'))
    : playMode === 'bot'
    ? currentTurn === 'p1'
    : true;

  const p1Name = playMode === 'online'
    ? (roomData?.host?.nickname || 'Host')
    : (activeProfile?.nickname || 'Player 1');

  const opponentName = playMode === 'online'
    ? (roomData?.guest?.nickname || 'Challenger')
    : (playMode === 'bot' ? 'Novinna AI' : 'Player 2');

  // SVG Dimension constants
  const CELL_SIZE = 70; // 70px per box
  const OFFSET = 35; // margin offset
  const BOARD_DIM = OFFSET * 2 + GRID_BOXES * CELL_SIZE; // 350px

  return (
    <GameShell
      title="Dots & Boxes"
      subtitle={roomCode ? `Match Room: ${roomCode} • 4×4 Grid` : 'Playable Right Now • 4×4 Grid'}
      theme="midnight"
      turnInfo={
        winner
          ? (winner === 'draw' ? "It's a Draw! 🤝" : (winner === 'p1' ? `${p1Name} Wins! 🏆` : `${opponentName} Wins! 🏆`))
          : playMode === 'online' && roomCode && !isGuestReady
          ? 'Waiting for Player 2 to join...'
          : isMyTurn
          ? 'Your Turn — Draw a line!'
          : `Waiting for ${playMode === 'online' ? (myRole === 'host' ? opponentName : p1Name) : opponentName}...`
      }
      onRestart={handleRestart}
    >
      <div className="d-flex flex-column align-items-center gap-4 w-100" style={{ maxWidth: '580px' }}>
        
        {/* Mode Selector & Room Controls Bar */}
        <div className="w-100 d-flex flex-column gap-2">
          <div className="w-100 p-3 midnight-card rounded-4 border border-primary border-opacity-25 d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div className="d-flex flex-wrap gap-2">
              <button
                onClick={() => {
                  setPlayMode('bot');
                  if (roomCode) handleExitRoom();
                }}
                className={`btn btn-sm ${playMode === 'bot' ? 'btn-midnight-primary' : 'btn-midnight-secondary'}`}
              >
                <Bot size={15} /> vs AI (Instant)
              </button>
              <button
                onClick={() => {
                  setPlayMode('local2p');
                  if (roomCode) handleExitRoom();
                }}
                className={`btn btn-sm ${playMode === 'local2p' ? 'btn-midnight-primary' : 'btn-midnight-secondary'}`}
              >
                Pass & Play
              </button>
              <button
                onClick={() => setPlayMode('online')}
                className={`btn btn-sm ${playMode === 'online' ? 'btn-midnight-primary' : 'btn-midnight-secondary'}`}
              >
                <Users size={15} /> Online Match
              </button>
            </div>

            <span className="small text-muted d-none d-sm-inline">
              Complete a box for an extra turn!
            </span>
          </div>

          {(playMode === 'online' || roomCode) && (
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
                  hLines: makeMatrix(DOTS_COUNT, GRID_BOXES, false),
                  vLines: makeMatrix(GRID_BOXES, DOTS_COUNT, false),
                  boxes: makeMatrix(GRID_BOXES, GRID_BOXES, null),
                  scores: { p1: 0, p2: 0 },
                  currentTurn: 'p1',
                  winner: null,
                })
              }
              onJoinRoom={handleJoinOnlineRoom}
              onExitRoom={handleExitRoom}
              onCopyCode={handleCopyCode}
              onCopyInviteLink={handleCopyInviteLink}
              hostLabel="P1 ◆"
              guestLabel="P2 ◇"
              hostButtonText="Host Online Room"
            />
          )}
        </div>

        {/* Scoreboard Cards */}
        <div className="w-100 d-flex justify-content-between gap-3">
          {/* Player 1 Card */}
          <div 
            className="midnight-card p-3 flex-grow-1 text-center transition-fast"
            style={{ 
              border: currentTurn === 'p1' && !winner ? '2px solid #398BFF' : '2px solid rgba(57, 139, 255, 0.25)', 
              boxShadow: currentTurn === 'p1' && !winner ? '0 0 20px rgba(57, 139, 255, 0.35)' : 'none',
              background: 'rgba(13, 32, 66, 0.85)' 
            }}
          >
            <div className="small fw-semibold text-primary mb-1">{p1Name}</div>
            <div className="display-6 fw-bold text-white mb-1">{scores.p1}</div>
            <span className="badge rounded-pill bg-primary bg-opacity-25 text-primary small">
              {currentTurn === 'p1' && !winner ? '● Turn' : 'Boxes'}
            </span>
          </div>

          <div className="d-flex flex-column justify-content-center align-items-center">
            <span className="badge bg-secondary bg-opacity-25 text-muted px-2 py-1">16 Boxes</span>
            <span className="small text-secondary mt-1">{scores.p1 + scores.p2}/16</span>
          </div>

          {/* Player 2 / Opponent Card */}
          <div 
            className="midnight-card p-3 flex-grow-1 text-center transition-fast"
            style={{ 
              border: currentTurn === 'p2' && !winner ? '2px solid #FF6B9D' : '2px solid rgba(255, 107, 157, 0.25)', 
              boxShadow: currentTurn === 'p2' && !winner ? '0 0 20px rgba(255, 107, 157, 0.35)' : 'none',
              background: 'rgba(13, 32, 66, 0.85)' 
            }}
          >
            <div className="small fw-semibold mb-1" style={{ color: '#FF6B9D' }}>{opponentName}</div>
            <div className="display-6 fw-bold mb-1" style={{ color: '#FF6B9D' }}>{scores.p2}</div>
            <span className="badge rounded-pill bg-danger bg-opacity-10 text-danger-emphasis small">
              {currentTurn === 'p2' && !winner ? '● Thinking...' : 'Boxes'}
            </span>
          </div>
        </div>

        {/* Interactive Dots and Boxes SVG Board */}
        <div 
          className="midnight-card p-3 p-sm-4 d-flex justify-content-center align-items-center w-100 position-relative"
          style={{
            background: 'radial-gradient(circle, rgba(13, 32, 66, 0.95) 0%, rgba(7, 21, 47, 0.98) 100%)',
            border: '2px solid rgba(57, 139, 255, 0.3)',
            borderRadius: '24px',
            boxShadow: '0 15px 35px rgba(0,0,0,0.6)',
            overflow: 'hidden'
          }}
        >
          <svg 
            viewBox={`0 0 ${BOARD_DIM} ${BOARD_DIM}`}
            style={{ width: '100%', maxWidth: '380px', height: 'auto', display: 'block' }}
          >
            {/* 1. Completed Boxes Backgrounds */}
            {boxes.map((row, r) => 
              row.map((owner, c) => {
                if (!owner) return null;
                const x = OFFSET + c * CELL_SIZE;
                const y = OFFSET + r * CELL_SIZE;
                const isP1 = owner === 'p1';
                return (
                  <g key={`box-${r}-${c}`}>
                    <rect
                      x={x + 4}
                      y={y + 4}
                      width={CELL_SIZE - 8}
                      height={CELL_SIZE - 8}
                      rx={8}
                      fill={isP1 ? 'rgba(57, 139, 255, 0.28)' : 'rgba(255, 107, 157, 0.28)'}
                      stroke={isP1 ? 'rgba(57, 139, 255, 0.6)' : 'rgba(255, 107, 157, 0.6)'}
                      strokeWidth={1.5}
                    />
                    <text
                      x={x + CELL_SIZE / 2}
                      y={y + CELL_SIZE / 2 + 6}
                      textAnchor="middle"
                      fill={isP1 ? '#398BFF' : '#FF6B9D'}
                      fontSize="18"
                      fontWeight="bold"
                    >
                      {isP1 ? '◆' : '◇'}
                    </text>
                  </g>
                );
              })
            )}

            {/* 2. Horizontal Lines */}
            {hLines.map((row, r) =>
              row.map((isDrawn, c) => {
                const x1 = OFFSET + c * CELL_SIZE;
                const y1 = OFFSET + r * CELL_SIZE;
                const x2 = x1 + CELL_SIZE;
                const y2 = y1;
                const isHovered = hoveredLine?.type === 'h' && hoveredLine.r === r && hoveredLine.c === c;

                return (
                  <g key={`hline-${r}-${c}`}>
                    {/* Visual Line */}
                    <line
                      x1={x1 + 6}
                      y1={y1}
                      x2={x2 - 6}
                      y2={y2}
                      stroke={
                        isDrawn 
                          ? '#00E5FF' 
                          : isHovered 
                          ? (currentTurn === 'p1' ? 'rgba(57, 139, 255, 0.7)' : 'rgba(255, 107, 157, 0.7)')
                          : 'rgba(255, 255, 255, 0.08)'
                      }
                      strokeWidth={isDrawn ? 5 : isHovered ? 4 : 3}
                      strokeLinecap="round"
                    />
                    {/* Wide Invisible Click Target */}
                    {!isDrawn && !winner && (
                      <line
                        x1={x1 + 6}
                        y1={y1}
                        x2={x2 - 6}
                        y2={y2}
                        stroke="transparent"
                        strokeWidth={20}
                        style={{ cursor: isMyTurn ? 'pointer' : 'default' }}
                        onMouseEnter={() => setHoveredLine({ type: 'h', r, c })}
                        onMouseLeave={() => setHoveredLine(null)}
                        onClick={() => handleLineClick('h', r, c)}
                      />
                    )}
                  </g>
                );
              })
            )}

            {/* 3. Vertical Lines */}
            {vLines.map((row, r) =>
              row.map((isDrawn, c) => {
                const x1 = OFFSET + c * CELL_SIZE;
                const y1 = OFFSET + r * CELL_SIZE;
                const x2 = x1;
                const y2 = y1 + CELL_SIZE;
                const isHovered = hoveredLine?.type === 'v' && hoveredLine.r === r && hoveredLine.c === c;

                return (
                  <g key={`vline-${r}-${c}`}>
                    {/* Visual Line */}
                    <line
                      x1={x1}
                      y1={y1 + 6}
                      x2={x2}
                      y2={y2 - 6}
                      stroke={
                        isDrawn 
                          ? '#00E5FF' 
                          : isHovered 
                          ? (currentTurn === 'p1' ? 'rgba(57, 139, 255, 0.7)' : 'rgba(255, 107, 157, 0.7)')
                          : 'rgba(255, 255, 255, 0.08)'
                      }
                      strokeWidth={isDrawn ? 5 : isHovered ? 4 : 3}
                      strokeLinecap="round"
                    />
                    {/* Wide Invisible Click Target */}
                    {!isDrawn && !winner && (
                      <line
                        x1={x1}
                        y1={y1 + 6}
                        x2={x2}
                        y2={y2 - 6}
                        stroke="transparent"
                        strokeWidth={20}
                        style={{ cursor: isMyTurn ? 'pointer' : 'default' }}
                        onMouseEnter={() => setHoveredLine({ type: 'v', r, c })}
                        onMouseLeave={() => setHoveredLine(null)}
                        onClick={() => handleLineClick('v', r, c)}
                      />
                    )}
                  </g>
                );
              })
            )}

            {/* 4. Dots on Top */}
            {Array.from({ length: DOTS_COUNT }).map((_, r) =>
              Array.from({ length: DOTS_COUNT }).map((_, c) => {
                const cx = OFFSET + c * CELL_SIZE;
                const cy = OFFSET + r * CELL_SIZE;
                return (
                  <circle
                    key={`dot-${r}-${c}`}
                    cx={cx}
                    cy={cy}
                    r={6}
                    fill="#FFFFFF"
                    stroke="#07152F"
                    strokeWidth={2}
                    style={{ filter: 'drop-shadow(0 0 4px rgba(57,139,255,0.8))' }}
                  />
                );
              })
            )}
          </svg>

          {/* Victory Overlay */}
          {winner && (
            <div 
              className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center p-4 text-center rounded-4"
              style={{ background: 'rgba(7, 21, 47, 0.92)', backdropFilter: 'blur(6px)', zIndex: 10 }}
            >
              <Trophy size={54} className="text-warning mb-2 animate-bounce" />
              <h3 className="text-white fw-bold mb-1">
                {winner === 'draw' 
                  ? "It's a Tie Game!" 
                  : (winner === 'p1' ? `${p1Name} Won!` : `${opponentName} Won!`)}
              </h3>
              <p className="text-secondary small mb-3">
                Final Score: {scores.p1} - {scores.p2}
              </p>
              <button onClick={handleRestart} className="btn-midnight-primary py-2 px-4">
                <RotateCcw size={16} /> Play Again
              </button>
            </div>
          )}
        </div>

      </div>
    </GameShell>
  );
};
