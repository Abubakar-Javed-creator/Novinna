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
import { Target, Shield, Users, RotateCcw } from 'lucide-react';

const GRID_SIZE = 10;

// Standard sample fleet positions for instant balanced match setup
const DEFAULT_HOST_SHIPS = [
  [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], // Carrier (5)
  [2, 3], [3, 3], [4, 3], [5, 3],         // Battleship (4)
  [7, 0], [7, 1], [7, 2],                 // Cruiser (3)
  [4, 7], [5, 7], [6, 7],                 // Submarine (3)
  [9, 8], [9, 9],                         // Destroyer (2)
];

const DEFAULT_GUEST_SHIPS = [
  [1, 0], [2, 0], [3, 0], [4, 0], [5, 0], // Carrier (5)
  [8, 2], [8, 3], [8, 4], [8, 5],         // Battleship (4)
  [3, 5], [3, 6], [3, 7],                 // Cruiser (3)
  [6, 8], [7, 8], [8, 8],                 // Submarine (3)
  [0, 8], [0, 9],                         // Destroyer (2)
];

export const BattleshipGame = ({ initialRoomCode }) => {
  const { activeProfile } = usePlayer();
  const [hostShots, setHostShots] = useState([]); // [[r, c], ...]
  const [guestShots, setGuestShots] = useState([]); // [[r, c], ...]
  const [turn, setTurn] = useState('host'); // 'host' | 'guest'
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
        setHostShots(data.gameState.hostShots || []);
        setGuestShots(data.gameState.guestShots || []);
        setTurn(data.gameState.turn || 'host');
        setWinner(data.gameState.winner || null);
      }
    });
    return () => unsub && unsub();
  }, [roomCode]);

  const isHit = (r, c, targetShips) => {
    return targetShips.some(([sr, sc]) => sr === r && sc === c);
  };

  const handleFire = async (r, c) => {
    if (winner) return;
    if (myRole === 'host' && turn !== 'host') return;
    if (myRole === 'guest' && turn !== 'guest') return;
    if (roomCode && roomData && (!roomData.guest || !roomData.guest.connected)) return;

    const currentShots = turn === 'host' ? hostShots : guestShots;
    const alreadyFired = currentShots.some(([sr, sc]) => sr === r && sc === c);
    if (alreadyFired) return;

    const targetFleet = turn === 'host' ? DEFAULT_GUEST_SHIPS : DEFAULT_HOST_SHIPS;
    const nextShots = [...currentShots, [r, c]];
    const hit = isHit(r, c, targetFleet);

    if (hit) {
      playSound('pop');
    } else {
      playSound('move');
    }

    // Check if all ships hit
    const totalHits = targetFleet.filter(([sr, sc]) =>
      nextShots.some(([fr, fc]) => fr === sr && fc === sc)
    ).length;

    let newWinner = null;
    if (totalHits === targetFleet.length) {
      newWinner = turn;
      playSound('victory');
    }

    const nextTurn = turn === 'host' ? 'guest' : 'host';

    if (roomCode) {
      await updateGameState(roomCode, {
        hostShots: turn === 'host' ? nextShots : hostShots,
        guestShots: turn === 'guest' ? nextShots : guestShots,
        turn: nextTurn,
        winner: newWinner,
      }, newWinner ? 'finished' : 'playing');
    } else {
      if (turn === 'host') setHostShots(nextShots);
      else setGuestShots(nextShots);
      setTurn(nextTurn);
      setWinner(newWinner);
    }
  };

  const handleCreateRoom = async () => {
    const newRoom = await createRoom('battleship', activeProfile, {
      hostShots: [],
      guestShots: [],
      turn: 'host',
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
    if (roomCode) {
      await requestRematch(roomCode, myRole, {
        hostShots: [],
        guestShots: [],
        turn: 'host',
        winner: null,
      });
    } else {
      setHostShots([]);
      setGuestShots([]);
      setTurn('host');
      setWinner(null);
    }
    playSound('click');
  };

  const isMyTurn = myRole === 'local' 
    ? true 
    : (myRole === 'host' && turn === 'host') || (myRole === 'guest' && turn === 'guest');

  const myShots = myRole === 'guest' ? guestShots : hostShots;
  const enemyFleet = myRole === 'guest' ? DEFAULT_HOST_SHIPS : DEFAULT_GUEST_SHIPS;

  return (
    <GameShell
      title="Battleship Online"
      subtitle={roomCode ? `Naval Radar • Code: ${roomCode}` : 'Strategic Fleet Combat'}
      theme="midnight"
      turnInfo={
        winner
          ? `${winner.toUpperCase()} Fleet Sunk Opponent! 🏆`
          : isMyTurn
          ? `Your Salvo (${turn === 'host' ? 'Host' : 'Guest'})`
          : 'Opponent Aiming...'
      }
      onRestart={handleRematch}
    >
      <div className="d-flex flex-column align-items-center gap-3 w-100" style={{ maxWidth: '520px' }}>
        {/* Matchmaking bar */}
        {!roomCode ? (
          <div className="w-100 p-3 midnight-card rounded-4 border border-primary border-opacity-25 d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2">
            <button onClick={handleCreateRoom} className="btn-midnight-primary py-2 px-3">
              <Users size={16} /> Host Battleship Match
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

        {/* 10x10 Radar Target Grid */}
        <div
          className="p-3 midnight-card w-100 d-flex flex-column align-items-center"
          style={{
            backgroundColor: '#07152F',
            border: '2px solid rgba(57,139,255,0.4)',
            borderRadius: '18px',
          }}
        >
          <div className="d-flex align-items-center gap-2 mb-2">
            <Target size={18} color="#00E5FF" />
            <h6 className="mb-0 fw-bold text-white">Target Radar (Click to Fire)</h6>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${GRID_SIZE}, 36px)`,
              gridTemplateRows: `repeat(${GRID_SIZE}, 36px)`,
              gap: '3px',
              backgroundColor: 'rgba(57,139,255,0.15)',
              padding: '4px',
              borderRadius: '8px',
            }}
          >
            {Array(GRID_SIZE).fill(0).map((_, r) =>
              Array(GRID_SIZE).fill(0).map((_, c) => {
                const shotTaken = myShots.some(([sr, sc]) => sr === r && sc === c);
                const hit = shotTaken && isHit(r, c, enemyFleet);

                return (
                  <button
                    key={`${r}-${c}`}
                    onClick={() => handleFire(r, c)}
                    disabled={Boolean(shotTaken || winner || (!isMyTurn && roomCode))}
                    className="border-0 rounded-1 d-flex align-items-center justify-content-center cursor-pointer unselectable"
                    style={{
                      backgroundColor: shotTaken
                        ? hit
                          ? '#FF3366'
                          : 'rgba(57, 139, 255, 0.25)'
                        : 'rgba(13, 32, 66, 0.9)',
                      boxShadow: hit ? '0 0 10px #FF3366' : 'none',
                      transition: 'all 0.15s ease',
                    }}
                  >
                    {shotTaken && (
                      <span className="fw-bold" style={{ color: hit ? '#FFF' : '#398BFF', fontSize: '1rem' }}>
                        {hit ? '💥' : '•'}
                      </span>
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
