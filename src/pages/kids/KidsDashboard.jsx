import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  Gamepad, 
  Heart, 
  Star, 
  Palette, 
  CircleDot,
  Puzzle
} from 'lucide-react';
import { GameCard } from '../../components/games/GameCard';
import { GameGrid } from '../../components/games/GameGrid';
import { usePlayer } from '../../hooks/usePlayer';

// Active catalog of child-safe playable games
const KIDS_GAMES = [
  {
    id: 'jigsaw-puzzle',
    title: 'Magic Picture Puzzle',
    description: 'Swap and assemble colorful pieces of friendly lions, dolphins, and unicorns. 2×2, 3×3, & 4×4 sizes!',
    category: 'Puzzle',
    ageGroup: 'Ages 3–8',
    icon: Puzzle,
    coverImage: '/images/kids/jigsaw-puzzle-cover.svg',
    appIcon: '/images/kids/jigsaw-puzzle-icon.svg',
  },
  {
    id: 'animal-matching',
    title: 'Animal Matching',
    description: 'Flip cute cards to find pairs of playful puppies, kittens, and gentle pandas. Friendly sounds included!',
    category: 'Memory',
    ageGroup: 'Ages 3+',
    icon: Heart,
    coverImage: '/images/kids/animal-matching-cover.svg',
    appIcon: '/images/kids/animal-matching-icon.svg',
  },
  {
    id: 'shape-sorter',
    title: 'Shape Sorter',
    description: 'Drag colorful circles, stars, and triangles into matching slots. Great for coordination!',
    category: 'Learning',
    ageGroup: 'Ages 3–5',
    icon: Sparkles,
    coverImage: '/images/kids/shape-sorter-cover.svg',
    appIcon: '/images/kids/shape-sorter-icon.svg',
  },
  {
    id: 'coloring-book',
    title: 'Magic Coloring Book',
    description: 'Pick bright crayons to color friendly dinosaurs, spaceships, and stars without any mess.',
    category: 'Creative',
    ageGroup: 'All Ages',
    icon: Palette,
    coverImage: '/images/kids/coloring-book-cover.svg',
    appIcon: '/images/kids/coloring-book-icon.svg',
  },
  {
    id: 'bubble-pop',
    title: 'Bubble Pop Party',
    description: 'Tap colorful floating bubbles before they drift away! Encourages gentle focus and hand-eye speed.',
    category: 'Arcade',
    ageGroup: 'Ages 3+',
    icon: CircleDot,
    coverImage: '/images/kids/bubble-pop-cover.svg',
    appIcon: '/images/kids/bubble-pop-icon.svg',
  },
  {
    id: 'fruit-catcher',
    title: 'Fruit Catcher',
    description: 'Catch delicious falling apples, bananas, and strawberries in your friendly basket!',
    category: 'Arcade',
    ageGroup: 'Ages 4+',
    icon: Star,
    coverImage: '/images/kids/fruit-catcher-cover.svg',
    appIcon: '/images/kids/fruit-catcher-icon.svg',
  },
  {
    id: 'alphabet-adventure',
    title: 'Alphabet Adventure',
    description: 'Discover letters and friendly animals with cheerful sounds and phonics cards.',
    category: 'Learning',
    ageGroup: 'Ages 4–7',
    icon: Sparkles,
    coverImage: '/images/kids/alphabet-adventure-cover.svg',
    appIcon: '/images/kids/alphabet-adventure-icon.svg',
  },
];

export const KidsDashboard = () => {
  const { activeProfile } = usePlayer();
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('Gentle');
  const navigate = useNavigate();

  const filteredGames = KIDS_GAMES.filter((game) => {
    if (categoryFilter === 'all') return true;
    return game.category === categoryFilter;
  });

  const handlePlayGame = (gameId) => {
    navigate(`/kids/game/${gameId}`);
  };

  return (
    <div className="fade-in">
      {/* Playful Welcome Header */}
      <div 
        className="kids-card p-4 p-md-5 mb-5 position-relative overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, #FFFFFF 0%, #FFF5F9 100%)',
          border: '3px solid #FFF',
          boxShadow: 'var(--kids-shadow)',
        }}
      >
        <div className="row align-items-center g-4">
          <div className="col-12 col-lg-8">
            <div className="d-flex align-items-center gap-2 mb-2">
              <span className="kids-badge">
                <Star size={14} fill="#D98BAF" /> Family Safe Zone
              </span>
              <span className="fw-semibold" style={{ color: '#7F586F' }}>
                Hello, {activeProfile?.nickname || 'Friend'}! 🎈
              </span>
            </div>
            <h1 className="display-6 fw-bold mb-2" style={{ color: '#4A293E' }}>
              Welcome to The Little Playground!
            </h1>
            <p className="lead mb-0" style={{ color: '#7F586F', fontSize: '1.05rem', maxWidth: '580px' }}>
              Pick a cheerful game below to start playing. Play puzzles, color pictures, or pop bubbles with gentle sounds.
            </p>
          </div>

          <div className="col-12 col-lg-4 text-lg-end">
            <div className="d-inline-flex flex-column align-items-lg-end gap-2">
              <span className="small fw-bold text-uppercase" style={{ color: '#A45D7D', letterSpacing: '0.5px' }}>
                Game Pace:
              </span>
              <div className="btn-group p-1 rounded-pill" style={{ backgroundColor: '#FDF0F6', border: '2px solid #F7C5D9' }}>
                {['Gentle', 'Fun', 'Super Star'].map((diff) => (
                  <button
                    key={diff}
                    onClick={() => setSelectedDifficulty(diff)}
                    className={`btn btn-sm rounded-pill px-3 fw-bold ${
                      selectedDifficulty === diff ? 'btn-kids-primary' : 'btn-link text-decoration-none'
                    }`}
                    style={{
                      color: selectedDifficulty === diff ? '#FFF' : '#A45D7D',
                      fontSize: '0.85rem',
                    }}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Categories Filter Pills */}
      <div className="d-flex flex-wrap gap-2 mb-4 justify-content-between align-items-center">
        <div className="d-flex flex-wrap gap-2">
          <button
            onClick={() => setCategoryFilter('all')}
            className={`kids-nav-pill border-0 ${categoryFilter === 'all' ? 'active' : ''}`}
            style={{ cursor: 'pointer' }}
          >
            <Gamepad size={16} /> All Games ({KIDS_GAMES.length})
          </button>
          <button
            onClick={() => setCategoryFilter('Puzzle')}
            className={`kids-nav-pill border-0 ${categoryFilter === 'Puzzle' ? 'active' : ''}`}
            style={{ cursor: 'pointer' }}
          >
            <Puzzle size={16} /> Puzzle
          </button>
          <button
            onClick={() => setCategoryFilter('Memory')}
            className={`kids-nav-pill border-0 ${categoryFilter === 'Memory' ? 'active' : ''}`}
            style={{ cursor: 'pointer' }}
          >
            <Heart size={16} /> Memory
          </button>
          <button
            onClick={() => setCategoryFilter('Learning')}
            className={`kids-nav-pill border-0 ${categoryFilter === 'Learning' ? 'active' : ''}`}
            style={{ cursor: 'pointer' }}
          >
            <Sparkles size={16} /> Learning
          </button>
          <button
            onClick={() => setCategoryFilter('Creative')}
            className={`kids-nav-pill border-0 ${categoryFilter === 'Creative' ? 'active' : ''}`}
            style={{ cursor: 'pointer' }}
          >
            <Palette size={16} /> Creative
          </button>
          <button
            onClick={() => setCategoryFilter('Arcade')}
            className={`kids-nav-pill border-0 ${categoryFilter === 'Arcade' ? 'active' : ''}`}
            style={{ cursor: 'pointer' }}
          >
            <CircleDot size={16} /> Arcade
          </button>
        </div>

        <div className="fw-semibold small" style={{ color: '#A45D7D' }}>
          ⭐ 100% Child Safe • No Ads • No Chat
        </div>
      </div>

      {/* Kids Games Grid */}
      <GameGrid emptyMessage="No games in this section right now.">
        {filteredGames.map((game) => (
          <GameCard
            key={game.id}
            id={game.id}
            title={game.title}
            description={game.description}
            category={game.category}
            ageGroup={game.ageGroup}
            theme="kids"
            icon={game.icon}
            coverImage={game.coverImage}
            appIcon={game.appIcon}
            onPlay={() => handlePlayGame(game.id)}
          />
        ))}
      </GameGrid>
    </div>
  );
};
