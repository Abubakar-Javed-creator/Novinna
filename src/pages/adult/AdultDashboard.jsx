import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  Flame, 
  Gamepad2, 
  Grid3X3, 
  Trophy, 
  PlusCircle, 
  KeyRound, 
  Hash,
  Crown,
  Scissors,
  Grid2X2,
  Brain,
  Zap
} from 'lucide-react';
import { GameCard } from '../../components/games/GameCard';
import { GameGrid } from '../../components/games/GameGrid';
import { usePlayer } from '../../hooks/usePlayer';
import { useAuth } from '../../hooks/useAuth';
import { createRoom } from '../../services/firebase/multiplayerService';

// Catalog of Midnight Lounge Games
const ADULT_GAMES = [
  {
    id: 'tic-tac-toe',
    title: 'Tic Tac Toe',
    description: 'Classic 3x3 strategy with real-time room synchronization, turn indicators, and rematch support.',
    category: 'Board',
    mode: 'multiplayer',
    icon: Grid3X3,
  },
  {
    id: 'connect-four',
    title: 'Connect Four',
    description: 'Drop colored discs into a 7x6 grid. Connect four in a row horizontally, vertically, or diagonally.',
    category: 'Strategy',
    mode: 'multiplayer',
    icon: Hash,
  },
  {
    id: 'chess',
    title: 'Chess',
    description: 'Timeless two-player board game with legal move validation and clean piece rendering.',
    category: 'Strategy',
    mode: 'multiplayer',
    icon: Crown,
  },
  {
    id: 'checkers',
    title: 'Checkers',
    description: 'Classic diagonal board game with jump captures, king promotion, and room sync.',
    category: 'Strategy',
    mode: 'multiplayer',
    icon: Users,
  },
  {
    id: 'battleship',
    title: 'Battleship',
    description: 'Strategic naval combat with radar grid, salvo strikes, ship sinks, and room sync.',
    category: 'Strategy',
    mode: 'multiplayer',
    icon: Trophy,
  },
  {
    id: 'sudoku',
    title: 'Sudoku Zen',
    description: 'Calming single-player numerical deduction puzzle with hint system, pencil marks, and timer.',
    category: 'Puzzle',
    mode: 'singleplayer',
    icon: Gamepad2,
  },
  {
    id: 'snake',
    title: 'Neon Snake',
    description: 'Smooth retro arcade classic with responsive keyboard and touch controls, score milestones and themes.',
    category: 'Arcade',
    mode: 'singleplayer',
    icon: Flame,
  },
  {
    id: 'minesweeper',
    title: 'Minesweeper',
    description: 'Strategic grid clearing with flag placement, first-click safety, and customizable mine density.',
    category: 'Puzzle',
    mode: 'singleplayer',
    icon: Trophy,
  },
  {
    id: 'solitaire',
    title: 'Klondike Solitaire',
    description: 'Classic 7-column card patience with tableau stacking, foundations, and move counter.',
    category: 'Cards',
    mode: 'singleplayer',
    icon: Trophy,
  },
  {
    id: 'rock-paper-scissors',
    title: 'Rock Paper Scissors',
    description: 'Simultaneous hidden choice reveal — best of 5 rounds. Classic hand-game with real-time room sync and scoreboard.',
    category: 'Party',
    mode: 'multiplayer',
    icon: Scissors,
  },
  {
    id: 'dots-and-boxes',
    title: 'Dots & Boxes',
    description: 'Draw lines to complete boxes on a 5×5 grid. Close a box to claim it and earn a bonus turn. First to most boxes wins.',
    category: 'Strategy',
    mode: 'multiplayer',
    icon: Grid2X2,
  },
  {
    id: 'echoes',
    title: 'ECHOES: The Memory Heist',
    description: 'Single-player mystery investigation. Analyze evidence, link clues on the detective board, reconstruct timelines, and recover lost memories.',
    category: 'Mystery',
    mode: 'singleplayer',
    icon: Brain,
  },
  {
    id: 'neon-rush',
    title: 'NEON RUSH: The Last Light',
    description: 'Futuristic 2D cyberpunk endless runner. Dash across 3 neon lanes, jump hurdles, slide under energy barriers, and collect power-ups.',
    category: 'Arcade',
    mode: 'singleplayer',
    icon: Zap,
  },
];

export const AdultDashboard = () => {
  const { activeProfile } = usePlayer();
  const { isFirebaseConnected } = useAuth();
  const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'multiplayer' | 'singleplayer' | 'favorites'
  const [roomCodeInput, setRoomCodeInput] = useState('');
  const [isCreatingRoom, setIsCreatingRoom] = useState(false);
  const navigate = useNavigate();

  const filteredGames = ADULT_GAMES.filter((game) => {
    if (activeFilter === 'multiplayer') return game.mode === 'multiplayer';
    if (activeFilter === 'singleplayer') return game.mode === 'singleplayer';
    if (activeFilter === 'favorites') return activeProfile?.favorites?.includes(game.id);
    return true;
  });

  const handleCreateRoom = async () => {
    setIsCreatingRoom(true);
    try {
      const room = await createRoom('tic-tac-toe', activeProfile, {
        board: Array(9).fill(null),
        currentTurn: 'X',
        winner: null,
      });
      navigate(`/adult/game/tic-tac-toe?room=${room.roomCode}`);
    } catch (err) {
      alert(`Could not create room: ${err.message}`);
    } finally {
      setIsCreatingRoom(false);
    }
  };

  const handleJoinRoom = (e) => {
    e.preventDefault();
    if (!roomCodeInput.trim()) return;
    navigate(`/adult/game/tic-tac-toe?room=${roomCodeInput.trim().toUpperCase()}`);
  };

  const handlePlayGame = (gameId) => {
    navigate(`/adult/game/${gameId}`);
  };

  return (
    <div className="fade-in">
      {/* Hero Quick-Action Bar */}
      <div 
        className="midnight-card p-4 p-md-5 mb-5 position-relative overflow-hidden"
        style={{
          border: '1px solid rgba(57, 139, 255, 0.35)',
          background: 'linear-gradient(135deg, rgba(13, 32, 66, 0.85) 0%, rgba(22, 49, 91, 0.6) 100%)',
        }}
      >
        <div className="row align-items-center g-4">
          <div className="col-12 col-lg-7">
            <div className="d-flex align-items-center gap-2 mb-2">
              <span className="midnight-badge-multi">Private Online Session</span>
              <span className="small text-muted" style={{ color: '#9EB5D6' }}>
                Signed in as <strong className="text-white">{activeProfile?.nickname}</strong>
              </span>
            </div>
            <h1 className="h2 fw-bold text-white mb-2">The Midnight Lounge</h1>
            <p className="text-secondary mb-3" style={{ color: '#9EB5D6', maxWidth: '540px' }}>
              Real-time two-player gaming designed for distant connections. Create a private room or enter a code to synchronize your match instantly.
            </p>

            <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill" style={{ backgroundColor: 'rgba(57, 139, 255, 0.1)', border: '1px solid rgba(57, 139, 255, 0.25)', fontSize: '0.78rem' }}>
              <span style={{ color: isFirebaseConnected ? '#00E5FF' : '#FFD700' }}>●</span>
              <span style={{ color: '#A9D1FF' }}>
                {isFirebaseConnected 
                  ? 'Cloud Mode: Firebase Realtime Database Active' 
                  : 'Local Dev Mode: Multi-Tab Synced Bridge Active (2 Windows/Tabs)'}
              </span>
            </div>
          </div>

          <div className="col-12 col-lg-5">
            <div className="d-flex flex-column flex-sm-row gap-3">
              <button
                onClick={handleCreateRoom}
                disabled={isCreatingRoom}
                className="btn-midnight-primary py-3 flex-grow-1"
              >
                <PlusCircle size={18} />
                <span>{isCreatingRoom ? 'Creating...' : 'Host Match Room'}</span>
              </button>

              <form onSubmit={handleJoinRoom} className="d-flex gap-2 flex-grow-1">
                <input
                  type="text"
                  placeholder="6-char code"
                  maxLength={6}
                  value={roomCodeInput}
                  onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                  className="form-control text-center text-uppercase fw-bold"
                  style={{
                    backgroundColor: 'rgba(7, 21, 47, 0.8)',
                    borderColor: 'rgba(57, 139, 255, 0.4)',
                    color: '#FFFFFF',
                    letterSpacing: '2px',
                    borderRadius: '10px',
                  }}
                />
                <button type="submit" className="btn-midnight-secondary px-3" title="Join Room">
                  <KeyRound size={18} />
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
        <div className="d-flex flex-wrap gap-2">
          <button
            onClick={() => setActiveFilter('all')}
            className={`btn btn-sm ${
              activeFilter === 'all' ? 'btn-midnight-primary' : 'btn-midnight-secondary'
            }`}
          >
            All Games ({ADULT_GAMES.length})
          </button>
          <button
            onClick={() => setActiveFilter('multiplayer')}
            className={`btn btn-sm ${
              activeFilter === 'multiplayer' ? 'btn-midnight-primary' : 'btn-midnight-secondary'
            }`}
          >
            <Users size={14} className="me-1" />
            Online Multiplayer
          </button>
          <button
            onClick={() => setActiveFilter('singleplayer')}
            className={`btn btn-sm ${
              activeFilter === 'singleplayer' ? 'btn-midnight-primary' : 'btn-midnight-secondary'
            }`}
          >
            <Flame size={14} className="me-1" />
            Single Player
          </button>
          <button
            onClick={() => setActiveFilter('favorites')}
            className={`btn btn-sm ${
              activeFilter === 'favorites' ? 'btn-midnight-primary' : 'btn-midnight-secondary'
            }`}
          >
            Favorites
          </button>
        </div>

        <div className="text-secondary small d-none d-md-block" style={{ color: '#627D9E' }}>
          Displaying {filteredGames.length} fully functional games
        </div>
      </div>

      {/* Games Grid */}
      <GameGrid emptyMessage="No games match your selected filter.">
        {filteredGames.map((game) => (
          <GameCard
            key={game.id}
            id={game.id}
            title={game.title}
            description={game.description}
            category={game.category}
            mode={game.mode}
            theme="midnight"
            icon={game.icon}
            onPlay={() => handlePlayGame(game.id)}
          />
        ))}
      </GameGrid>
    </div>
  );
};
