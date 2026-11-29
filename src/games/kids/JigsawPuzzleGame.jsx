import React, { useState, useEffect, useCallback } from 'react';
import { GameShell } from '../../components/games/GameShell';
import { playSound } from '../../utils/soundEffects';
import { 
  Puzzle, 
  Sparkles, 
  Star, 
  RotateCcw, 
  Eye, 
  EyeOff, 
  Trophy, 
  CheckCircle2, 
  ArrowRight,
  Hash
} from 'lucide-react';

/* ─── PUZZLE ILLUSTRATIONS (Pure SVG vectors) ─── */
const PUZZLES = [
  {
    id: 'lion-safari',
    name: 'Sunny Safari Lion',
    emoji: '🦁',
    bg: '#FFF8E7',
    renderSvg: () => (
      <svg viewBox="0 0 400 400" width="100%" height="100%" style={{ display: 'block' }}>
        {/* Sky */}
        <rect width="400" height="400" fill="#B3E5FC" />
        {/* Sun */}
        <circle cx="70" cy="70" r="45" fill="#FFE082" />
        <circle cx="70" cy="70" r="35" fill="#FFD54F" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
          <line
            key={i}
            x1={70 + 50 * Math.cos((angle * Math.PI) / 180)}
            y1={70 + 50 * Math.sin((angle * Math.PI) / 180)}
            x2={70 + 65 * Math.cos((angle * Math.PI) / 180)}
            y2={70 + 65 * Math.sin((angle * Math.PI) / 180)}
            stroke="#FFD54F"
            strokeWidth="5"
            strokeLinecap="round"
          />
        ))}
        {/* Fluffy Cloud */}
        <ellipse cx="320" cy="90" rx="35" ry="20" fill="#FFFFFF" opacity="0.9" />
        <ellipse cx="345" cy="85" rx="25" ry="22" fill="#FFFFFF" opacity="0.9" />
        <ellipse cx="300" cy="92" rx="20" ry="16" fill="#FFFFFF" opacity="0.9" />
        {/* Rolling Green Hills */}
        <path d="M 0 320 Q 120 250 250 290 Q 340 320 400 270 L 400 400 L 0 400 Z" fill="#81C784" />
        <path d="M 0 350 Q 160 300 280 340 Q 360 360 400 330 L 400 400 L 0 400 Z" fill="#66BB6A" />
        {/* Cute Lion Mane */}
        <circle cx="200" cy="210" r="95" fill="#FF9800" />
        <circle cx="200" cy="210" r="88" fill="#FFA726" />
        {/* Mane Tuft Accents */}
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg, i) => (
          <circle
            key={i}
            cx={200 + 88 * Math.cos((deg * Math.PI) / 180)}
            cy={210 + 88 * Math.sin((deg * Math.PI) / 180)}
            r="16"
            fill="#FB8C00"
          />
        ))}
        {/* Lion Ears */}
        <circle cx="140" cy="145" r="24" fill="#FFA726" />
        <circle cx="140" cy="145" r="14" fill="#FFCC80" />
        <circle cx="260" cy="145" r="24" fill="#FFA726" />
        <circle cx="260" cy="145" r="14" fill="#FFCC80" />
        {/* Lion Face */}
        <circle cx="200" cy="210" r="68" fill="#FFE082" />
        {/* Eyes */}
        <circle cx="178" cy="195" r="8" fill="#4A293E" />
        <circle cx="176" cy="192" r="3" fill="#FFFFFF" />
        <circle cx="222" cy="195" r="8" fill="#4A293E" />
        <circle cx="220" cy="192" r="3" fill="#FFFFFF" />
        {/* Rosy Cheeks */}
        <circle cx="160" cy="220" r="12" fill="#FFAB91" opacity="0.6" />
        <circle cx="240" cy="220" r="12" fill="#FFAB91" opacity="0.6" />
        {/* Cute Snout & Heart Nose */}
        <ellipse cx="200" cy="225" rx="22" ry="16" fill="#FFF9C4" />
        <path d="M 194 216 L 206 216 L 200 224 Z" fill="#E65100" />
        <path d="M 200 224 L 200 234" stroke="#4A293E" strokeWidth="3" />
        <path d="M 192 234 Q 200 242 208 234" fill="none" stroke="#4A293E" strokeWidth="3" strokeLinecap="round" />
        {/* Little Crown */}
        <polygon points="175,130 185,150 200,125 215,150 225,130 225,155 175,155" fill="#FFD700" stroke="#FFA000" strokeWidth="2" />
        <circle cx="200" cy="125" r="4" fill="#FF1744" />
        {/* Colorful Flowers on the Grass */}
        <circle cx="80" cy="360" r="10" fill="#FF4081" />
        <circle cx="80" cy="360" r="4" fill="#FFEE58" />
        <circle cx="330" cy="355" r="10" fill="#FF9100" />
        <circle cx="330" cy="355" r="4" fill="#FFFFFF" />
        <circle cx="290" cy="375" r="8" fill="#AB47BC" />
        <circle cx="290" cy="375" r="3" fill="#FFEE58" />
      </svg>
    ),
  },
  {
    id: 'ocean-dolphin',
    name: 'Ocean Dolphin Friends',
    emoji: '🐬',
    bg: '#E0F7FA',
    renderSvg: () => (
      <svg viewBox="0 0 400 400" width="100%" height="100%" style={{ display: 'block' }}>
        {/* Sky & Ocean Gradient Base */}
        <rect width="400" height="200" fill="#B2EBF2" />
        <rect y="200" width="400" height="200" fill="#0097A7" />
        <path d="M 0 200 Q 50 180 100 200 T 200 200 T 300 200 T 400 200 L 400 400 L 0 400 Z" fill="#00ACC1" />
        <path d="M 0 220 Q 60 200 120 220 T 240 220 T 360 220 T 400 220 L 400 400 L 0 400 Z" fill="#00838F" />
        {/* Sun */}
        <circle cx="340" cy="65" r="35" fill="#FFE082" />
        {/* Joyful Jumping Dolphin */}
        <g transform="translate(140, 110) rotate(-15)">
          {/* Tail */}
          <path d="M -80 30 C -60 10, -30 10, 0 0 C -30 -10, -60 -10, -80 -20 Q -65 0 -80 30 Z" fill="#29B6F6" />
          {/* Body */}
          <path d="M -50 5 Q 0 -40 70 -20 Q 110 -5 130 10 Q 100 35 40 30 Q -10 25 -50 5 Z" fill="#29B6F6" stroke="#0288D1" strokeWidth="2" />
          {/* Belly */}
          <path d="M -10 18 Q 40 26 80 16 Q 105 8 115 12 Q 85 30 35 27 Q 5 24 -10 18 Z" fill="#E1F5FE" />
          {/* Dorsal Fin */}
          <path d="M 20 -25 Q 35 -55 55 -40 Q 45 -25 40 -20 Z" fill="#0288D1" />
          {/* Pectoral Fin */}
          <path d="M 35 15 Q 45 40 65 30 Q 55 18 45 12 Z" fill="#0288D1" />
          {/* Eye */}
          <circle cx="95" cy="-2" r="5" fill="#003666" />
          <circle cx="94" cy="-4" r="2" fill="#FFFFFF" />
          {/* Cheerful Smile */}
          <path d="M 105 5 Q 115 10 122 5" fill="none" stroke="#003666" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        {/* Water Splashes */}
        {[ [120, 210], [140, 205], [165, 215], [260, 205], [285, 210] ].map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx="6" ry="12" fill="#E0F7FA" opacity="0.8" transform={`rotate(${i * 15 - 30} ${x} ${y})`} />
        ))}
        {/* Sandy Sea Bed */}
        <path d="M 0 360 Q 200 340 400 360 L 400 400 L 0 400 Z" fill="#FFE082" />
        {/* Starfish */}
        <g transform="translate(60, 365) scale(0.7)">
          <polygon points="25,0 32,18 50,18 36,30 41,48 25,37 9,48 14,30 0,18 18,18" fill="#FF7043" stroke="#D84315" strokeWidth="2" />
          <circle cx="21" cy="22" r="2" fill="#3E2723" />
          <circle cx="29" cy="22" r="2" fill="#3E2723" />
        </g>
        {/* Sea Bubbles */}
        {[ [80, 270, 7], [100, 245, 5], [320, 280, 9], [335, 250, 6], [220, 310, 8] ].map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#B2EBF2" opacity="0.6" stroke="#FFFFFF" strokeWidth="1.5" />
        ))}
      </svg>
    ),
  },
  {
    id: 'space-explorer',
    name: 'Cosmic Bear Explorer',
    emoji: '🚀',
    bg: '#EDE7F6',
    renderSvg: () => (
      <svg viewBox="0 0 400 400" width="100%" height="100%" style={{ display: 'block' }}>
        {/* Deep Violet Galaxy Sky */}
        <rect width="400" height="400" fill="#2A1B4E" />
        {/* Twinkle Stars */}
        {[
          [50, 40], [120, 70], [350, 60], [280, 110], [40, 180], [360, 220],
          [90, 320], [320, 340], [170, 40], [220, 90], [260, 370]
        ].map(([x, y], i) => (
          <g key={i} transform={`translate(${x}, ${y})`}>
            <polygon points="0,-6 2,-2 6,0 2,2 0,6 -2,2 -6,0 -2,-2" fill={i % 2 === 0 ? '#FFE082' : '#FFF9C4'} />
          </g>
        ))}
        {/* Ringed Saturn Planet */}
        <g transform="translate(320, 110)">
          <ellipse cx="0" cy="0" rx="42" ry="12" fill="none" stroke="#FFB74D" strokeWidth="6" transform="rotate(-25)" opacity="0.9" />
          <circle cx="0" cy="0" r="28" fill="#FF8A65" />
          <ellipse cx="0" cy="0" rx="42" ry="12" fill="none" stroke="#FFCC80" strokeWidth="4" transform="rotate(-25)" />
        </g>
        {/* Flying Red Rocket */}
        <g transform="translate(90, 100) rotate(35)">
          {/* Flame */}
          <polygon points="0,50 -12,85 0,72 12,85" fill="#FF5252" />
          <polygon points="0,50 -7,72 0,64 7,72" fill="#FFD740" />
          {/* Fins */}
          <polygon points="-16,30 -32,50 -16,46" fill="#7E57C2" />
          <polygon points="16,30 32,50 16,46" fill="#7E57C2" />
          {/* Body */}
          <path d="M -16,35 L -16,-10 Q 0,-45 16,-10 L 16,35 Z" fill="#ECEFF1" stroke="#455A64" strokeWidth="2" />
          {/* Nose Tip */}
          <path d="M -14,-6 Q 0,-42 14,-6 Z" fill="#FF5252" />
          {/* Porthole */}
          <circle cx="0" cy="10" r="9" fill="#00E5FF" stroke="#37474F" strokeWidth="2" />
          <circle cx="3" cy="8" r="2.5" fill="#FFFFFF" />
        </g>
        {/* Friendly Bear Astronaut in Floating Space Suit */}
        <g transform="translate(200, 250)">
          {/* Space Suit Body */}
          <ellipse cx="0" cy="50" rx="42" ry="38" fill="#FFFFFF" stroke="#B0BEC5" strokeWidth="3" />
          {/* Chest Control Plate */}
          <rect x="-18" y="35" width="36" height="22" rx="6" fill="#E1BEE7" />
          <circle cx="-8" cy="46" r="4" fill="#00E676" />
          <circle cx="8" cy="46" r="4" fill="#FF4081" />
          {/* Floating Glove Hands */}
          <circle cx="-52" cy="42" r="14" fill="#FFFFFF" stroke="#B0BEC5" strokeWidth="2.5" />
          <circle cx="52" cy="42" r="14" fill="#FFFFFF" stroke="#B0BEC5" strokeWidth="2.5" />
          {/* Boots */}
          <ellipse cx="-20" cy="90" rx="14" ry="10" fill="#7E57C2" />
          <ellipse cx="20" cy="90" rx="14" ry="10" fill="#7E57C2" />
          {/* Helmet Glass Dome */}
          <circle cx="0" cy="-10" r="52" fill="#ECEFF1" stroke="#B0BEC5" strokeWidth="4" />
          <circle cx="0" cy="-10" r="44" fill="#3949AB" />
          <ellipse cx="14" cy="-24" rx="20" ry="10" fill="#FFFFFF" opacity="0.3" transform="rotate(-30 14 -24)" />
          {/* Bear Inside Helmet */}
          <ellipse cx="0" cy="-6" rx="30" ry="26" fill="#8D6E63" />
          {/* Bear Ears */}
          <circle cx="-24" cy="-28" r="10" fill="#8D6E63" />
          <circle cx="-24" cy="-28" r="5" fill="#D7CCC8" />
          <circle cx="24" cy="-28" r="10" fill="#8D6E63" />
          <circle cx="24" cy="-28" r="5" fill="#D7CCC8" />
          {/* Bear Eyes & Snout */}
          <circle cx="-10" cy="-12" r="3.5" fill="#212121" />
          <circle cx="10" cy="-12" r="3.5" fill="#212121" />
          <ellipse cx="0" cy="-2" rx="10" ry="8" fill="#D7CCC8" />
          <ellipse cx="0" cy="-4" rx="4" ry="3" fill="#3E2723" />
          <path d="M -4,1 Q 0,4 4,1" fill="none" stroke="#3E2723" strokeWidth="1.5" strokeLinecap="round" />
        </g>
      </svg>
    ),
  },
  {
    id: 'magic-unicorn',
    name: 'Magic Rainbow Pony',
    emoji: '🦄',
    bg: '#FCE4EC',
    renderSvg: () => (
      <svg viewBox="0 0 400 400" width="100%" height="100%" style={{ display: 'block' }}>
        {/* Soft Lavender Sky */}
        <rect width="400" height="400" fill="#F8BBD0" />
        {/* Radiant Rainbow Arches */}
        {[
          { color: '#FF5252', r: 240 },
          { color: '#FFA726', r: 220 },
          { color: '#FFEE58', r: 200 },
          { color: '#66BB6A', r: 180 },
          { color: '#42A5F5', r: 160 },
          { color: '#AB47BC', r: 140 },
        ].map(({ color, r }, i) => (
          <circle key={i} cx="200" cy="380" r={r} fill="none" stroke={color} strokeWidth="18" opacity="0.85" />
        ))}
        {/* Puffy Clouds at Rainbow Base */}
        <ellipse cx="60" cy="360" rx="60" ry="35" fill="#FFFFFF" />
        <ellipse cx="110" cy="345" rx="45" ry="32" fill="#FFFFFF" />
        <ellipse cx="330" cy="360" rx="60" ry="35" fill="#FFFFFF" />
        <ellipse cx="280" cy="345" rx="45" ry="32" fill="#FFFFFF" />
        {/* Golden Sparkles */}
        {[ [70, 100], [330, 90], [180, 60], [300, 170], [90, 220] ].map(([x, y], i) => (
          <g key={i} transform={`translate(${x}, ${y})`}>
            <polygon points="0,-8 3,-3 8,0 3,3 0,8 -3,3 -8,0 -3,-3" fill="#FFF176" />
            <circle cx="0" cy="0" r="2" fill="#FFFFFF" />
          </g>
        ))}
        {/* Cute Unicorn Head */}
        <g transform="translate(195, 230)">
          {/* Colorful Rainbow Mane */}
          <path d="M -45,-30 Q -85,-10 -65,30 Q -85,15 -75,60" fill="none" stroke="#FF4081" strokeWidth="18" strokeLinecap="round" />
          <path d="M -35,-20 Q -70,-5 -50,40 Q -70,25 -60,70" fill="none" stroke="#7C4DFF" strokeWidth="14" strokeLinecap="round" />
          <path d="M -25,-10 Q -55,0 -35,50" fill="none" stroke="#00E5FF" strokeWidth="12" strokeLinecap="round" />
          {/* Neck & Body */}
          <path d="M -30,60 C -30,20 -10,0 20,-10 L 20,90 L -30,90 Z" fill="#FFFFFF" stroke="#F48FB1" strokeWidth="3" />
          {/* Head */}
          <ellipse cx="30" cy="-10" rx="48" ry="36" fill="#FFFFFF" stroke="#F48FB1" strokeWidth="3" transform="rotate(-15 30 -10)" />
          {/* Cute Muzzle */}
          <ellipse cx="68" cy="4" rx="22" ry="16" fill="#FCE4EC" />
          <circle cx="72" cy="2" r="3" fill="#F06292" />
          {/* Golden Spiral Horn */}
          <polygon points="12,-42 28,-40 38,-95" fill="#FFD54F" stroke="#FFA000" strokeWidth="2" />
          <line x1="16" y1="-50" x2="33" y2="-48" stroke="#FFA000" strokeWidth="2" />
          <line x1="20" y1="-62" x2="35" y2="-60" stroke="#FFA000" strokeWidth="2" />
          <line x1="26" y1="-76" x2="36" y2="-74" stroke="#FFA000" strokeWidth="2" />
          {/* Ear */}
          <polygon points="-2,-40 10,-70 20,-35" fill="#FFFFFF" stroke="#F48FB1" strokeWidth="3" />
          <polygon points="2,-42 10,-60 16,-38" fill="#F8BBD0" />
          {/* Big Sparkly Anime Eye */}
          <ellipse cx="26" cy="-18" rx="10" ry="13" fill="#4A148C" />
          <circle cx="23" cy="-22" r="4" fill="#FFFFFF" />
          <circle cx="28" cy="-14" r="2" fill="#FFFFFF" />
          <path d="M 18,-30 Q 28,-36 38,-30" fill="none" stroke="#4A148C" strokeWidth="2" strokeLinecap="round" />
          {/* Rosy Cheek with Star */}
          <circle cx="40" cy="0" r="10" fill="#FF80AB" opacity="0.5" />
          <polygon points="40,-4 41,-1 44,0 41,1 40,4 39,1 36,0 39,-1" fill="#FFFFFF" />
        </g>
      </svg>
    ),
  },
];

/* ─── DIFFICULTY PRESETS ─── */
const DIFFICULTIES = [
  { id: 'easy', label: 'Tiny Tot', grid: 2, icon: '👶', pieces: 4, desc: '2×2 Big Pieces' },
  { id: 'medium', label: 'Explorer', grid: 3, icon: '🌟', pieces: 9, desc: '3×3 Fun Challenge' },
  { id: 'hard', label: 'Super Star', grid: 4, icon: '👑', pieces: 16, desc: '4×4 Big Kid Puzzle' },
];

export const JigsawPuzzleGame = () => {
  const [selectedPuzzleIdx, setSelectedPuzzleIdx] = useState(0);
  const [difficulty, setDifficulty] = useState(DIFFICULTIES[0]); // default: 2x2 for kids
  const [tiles, setTiles] = useState([]); // Array of { id, correctRow, correctCol, currentRow, currentCol }
  const [selectedTileIdx, setSelectedTileIdx] = useState(null);
  const [moves, setMoves] = useState(0);
  const [stars, setStars] = useState(0);
  const [isWon, setIsWon] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [showNumbers, setShowNumbers] = useState(true);

  const activePuzzle = PUZZLES[selectedPuzzleIdx];
  const N = difficulty.grid;

  // Initialize and shuffle puzzle pieces
  const shuffleTiles = useCallback((gridSize = N) => {
    const totalTiles = gridSize * gridSize;
    const initial = [];

    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        const id = r * gridSize + c;
        initial.push({
          id,
          targetR: r,
          targetC: c,
        });
      }
    }

    // Shuffle array thoroughly
    let shuffled = [...initial];
    let isSame = true;

    // Ensure it's not solved initially
    while (isSame) {
      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }
      isSame = shuffled.every((tile, idx) => tile.id === idx);
    }

    setTiles(shuffled);
    setSelectedTileIdx(null);
    setMoves(0);
    setIsWon(false);
    playSound('pop');
  }, [N]);

  // Re-shuffle when puzzle or difficulty changes
  useEffect(() => {
    shuffleTiles(difficulty.grid);
  }, [selectedPuzzleIdx, difficulty, shuffleTiles]);

  // Handle tile click (swap mechanism)
  const handleTileClick = (index) => {
    if (isWon) return;

    if (selectedTileIdx === null) {
      // First selection
      setSelectedTileIdx(index);
      playSound('click');
    } else if (selectedTileIdx === index) {
      // Deselect if tapped same piece
      setSelectedTileIdx(null);
      playSound('pop');
    } else {
      // Swap tiles!
      const nextTiles = [...tiles];
      const temp = nextTiles[selectedTileIdx];
      nextTiles[selectedTileIdx] = nextTiles[index];
      nextTiles[index] = temp;

      setTiles(nextTiles);
      setSelectedTileIdx(null);
      setMoves((m) => m + 1);

      // Check if either moved tile is now in its correct spot
      const targetA = nextTiles[selectedTileIdx].id === selectedTileIdx;
      const targetB = nextTiles[index].id === index;

      if (targetA || targetB) {
        playSound('success');
      } else {
        playSound('move');
      }

      // Check Win Condition: all tiles in their matching index
      const allCorrect = nextTiles.every((t, i) => t.id === i);
      if (allCorrect) {
        setIsWon(true);
        const earnedStars = difficulty.grid === 2 ? 3 : difficulty.grid === 3 ? 5 : 8;
        setStars((s) => s + earnedStars);
        playSound('victory');
      }
    }
  };

  // Next puzzle handler
  const handleNextPuzzle = () => {
    const nextIdx = (selectedPuzzleIdx + 1) % PUZZLES.length;
    setSelectedPuzzleIdx(nextIdx);
    playSound('pop');
  };

  return (
    <GameShell
      title="Magic Picture Puzzle"
      subtitle="Swap pieces to build the cheerful picture!"
      theme="kids"
      score={`⭐ ${stars} Stars • Moves: ${moves}`}
      onRestart={() => shuffleTiles(difficulty.grid)}
    >
      <div className="d-flex flex-column align-items-center gap-3 w-100" style={{ maxWidth: '580px' }}>
        
        {/* 1. Puzzle Theme Carousel Bar */}
        <div className="kids-card p-2 w-100 d-flex justify-content-center gap-2">
          {PUZZLES.map((puzzle, idx) => {
            const isSelected = selectedPuzzleIdx === idx;
            return (
              <button
                key={puzzle.id}
                onClick={() => {
                  setSelectedPuzzleIdx(idx);
                  playSound('pop');
                }}
                className={`btn rounded-pill px-3 py-2 fw-bold d-flex align-items-center gap-2 border-0 transition-fast ${
                  isSelected ? 'btn-kids-primary' : 'btn-kids-secondary'
                }`}
                style={{
                  transform: isSelected ? 'scale(1.05)' : 'scale(1)',
                  boxShadow: isSelected ? '0 4px 14px rgba(217, 139, 175, 0.45)' : 'none',
                }}
              >
                <span style={{ fontSize: '1.25rem' }}>{puzzle.emoji}</span>
                <span className="small d-none d-sm-inline">{puzzle.name}</span>
              </button>
            );
          })}
        </div>

        {/* 2. Difficulty & Helpful Aids Bar */}
        <div className="kids-card p-2 w-100 d-flex flex-wrap justify-content-between align-items-center gap-2">
          {/* Difficulty Buttons */}
          <div className="d-flex align-items-center gap-1">
            {DIFFICULTIES.map((diff) => (
              <button
                key={diff.id}
                onClick={() => {
                  setDifficulty(diff);
                  playSound('click');
                }}
                className={`btn btn-sm rounded-pill px-2 px-sm-3 py-1 fw-bold border-0 ${
                  difficulty.id === diff.id ? 'btn-kids-primary' : 'btn-kids-secondary'
                }`}
                style={{ fontSize: '0.82rem' }}
              >
                <span>{diff.icon} {diff.label}</span>
              </button>
            ))}
          </div>

          {/* Toggle Aids: Show Picture Guide & Numbers */}
          <div className="d-flex align-items-center gap-2">
            <button
              onClick={() => {
                setShowNumbers((v) => !v);
                playSound('click');
              }}
              className={`btn btn-sm rounded-pill px-2 py-1 fw-semibold border-0 ${
                showNumbers ? 'btn-kids-primary' : 'btn-kids-secondary'
              }`}
              title="Toggle piece numbers"
              style={{ fontSize: '0.8rem' }}
            >
              <Hash size={14} className="me-1" />
              {showNumbers ? 'Numbers On' : 'Numbers'}
            </button>

            <button
              onClick={() => {
                setShowGuide((v) => !v);
                playSound('click');
              }}
              className={`btn btn-sm rounded-pill px-2 py-1 fw-semibold border-0 ${
                showGuide ? 'btn-kids-primary' : 'btn-kids-secondary'
              }`}
              title="Peek at completed picture"
              style={{ fontSize: '0.8rem' }}
            >
              {showGuide ? <EyeOff size={14} className="me-1" /> : <Eye size={14} className="me-1" />}
              {showGuide ? 'Hide Peek' : 'Peek'}
            </button>
          </div>
        </div>

        {/* 3. Guide Preview Card (if toggled) */}
        {showGuide && (
          <div 
            className="kids-card p-3 w-100 d-flex flex-column align-items-center animate-bounce-in"
            style={{ border: '2px dashed #D98BAF', background: '#FFF5F9' }}
          >
            <span className="small fw-bold mb-2" style={{ color: '#A45D7D' }}>
              🖼️ Completed Goal Picture:
            </span>
            <div style={{ width: '140px', height: '140px', borderRadius: '14px', overflow: 'hidden', border: '3px solid #FFF', boxShadow: '0 4px 10px rgba(0,0,0,0.1)' }}>
              {activePuzzle.renderSvg()}
            </div>
          </div>
        )}

        {/* 4. Interactive Puzzle Grid Canvas */}
        <div
          className="kids-card p-3 p-sm-4 w-100 d-flex justify-content-center align-items-center position-relative"
          style={{
            backgroundColor: '#FFFFFF',
            border: '4px solid #F7C5D9',
            borderRadius: '28px',
            boxShadow: 'var(--kids-shadow)',
          }}
        >
          {/* Grid Box */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: `repeat(${N}, 1fr)`,
              gridTemplateRows: `repeat(${N}, 1fr)`,
              gap: '6px',
              width: '100%',
              maxWidth: '360px',
              aspectRatio: '1 / 1',
              backgroundColor: '#FFF0F5',
              padding: '6px',
              borderRadius: '20px',
              border: '2px solid rgba(217, 139, 175, 0.3)',
            }}
          >
            {tiles.map((tile, currentSlotIdx) => {
              const isSelected = selectedTileIdx === currentSlotIdx;
              const isCorrect = tile.id === currentSlotIdx;
              const targetR = Math.floor(tile.id / N);
              const targetC = tile.id % N;

              return (
                <div
                  key={`tile-${tile.id}`}
                  onClick={() => handleTileClick(currentSlotIdx)}
                  className="position-relative overflow-hidden cursor-pointer"
                  style={{
                    borderRadius: '12px',
                    border: isSelected
                      ? '3.5px solid #FF4081'
                      : isCorrect
                      ? '3px solid #66BB6A'
                      : '2px solid rgba(217, 139, 175, 0.4)',
                    boxShadow: isSelected
                      ? '0 0 16px rgba(255, 64, 129, 0.65)'
                      : isCorrect
                      ? '0 0 8px rgba(102, 187, 106, 0.35)'
                      : '0 2px 6px rgba(0,0,0,0.08)',
                    transform: isSelected ? 'scale(1.06)' : 'scale(1)',
                    transition: 'all 0.18s cubic-bezier(0.34, 1.56, 0.64, 1)',
                    backgroundColor: '#FFF',
                  }}
                >
                  {/* Sliced SVG Viewport */}
                  <div
                    style={{
                      width: `${N * 100}%`,
                      height: `${N * 100}%`,
                      position: 'absolute',
                      left: `${-targetC * 100}%`,
                      top: `${-targetR * 100}%`,
                      pointerEvents: 'none',
                    }}
                  >
                    {activePuzzle.renderSvg()}
                  </div>

                  {/* Number Badge (Helpful for young toddlers) */}
                  {showNumbers && (
                    <div
                      className="position-absolute top-0 start-0 m-1 rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-sm"
                      style={{
                        width: '22px',
                        height: '22px',
                        backgroundColor: isCorrect ? '#66BB6A' : 'rgba(255, 255, 255, 0.88)',
                        color: isCorrect ? '#FFF' : '#7F586F',
                        fontSize: '0.72rem',
                        border: '1px solid rgba(0,0,0,0.1)',
                        zIndex: 2,
                      }}
                    >
                      {tile.id + 1}
                    </div>
                  )}

                  {/* Sparkle badge when locked in correct position */}
                  {isCorrect && (
                    <div
                      className="position-absolute bottom-0 end-0 m-1 text-success d-flex align-items-center justify-content-center shadow-sm rounded-circle"
                      style={{
                        backgroundColor: '#FFFFFF',
                        width: '20px',
                        height: '20px',
                        zIndex: 2,
                      }}
                    >
                      <CheckCircle2 size={15} color="#43A047" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* 5. Celebration Victory Overlay */}
          {isWon && (
            <div
              className="position-absolute top-0 start-0 w-100 h-100 d-flex flex-column align-items-center justify-content-center p-4 text-center rounded-4"
              style={{
                backgroundColor: 'rgba(255, 245, 250, 0.94)',
                backdropFilter: 'blur(6px)',
                zIndex: 10,
              }}
            >
              <div style={{ fontSize: '3.8rem', lineHeight: 1 }} className="mb-2 animate-bounce">
                🎉
              </div>
              <h2 className="fw-bold mb-1" style={{ color: '#4A293E' }}>
                Hooray! You Solved It!
              </h2>
              <p className="small mb-3" style={{ color: '#7F586F' }}>
                You assembled <strong>{activePuzzle.name}</strong> in {moves} moves!
              </p>

              <div className="d-flex gap-2">
                <button
                  onClick={() => shuffleTiles(difficulty.grid)}
                  className="btn btn-kids-secondary py-2 px-3 fw-bold rounded-pill"
                >
                  <RotateCcw size={16} /> Play Again
                </button>
                <button
                  onClick={handleNextPuzzle}
                  className="btn btn-kids-primary py-2 px-4 fw-bold rounded-pill shadow"
                >
                  Next Puzzle <ArrowRight size={16} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Playful Instruction Footer */}
        <p className="text-center small m-0" style={{ color: '#A45D7D' }}>
          💡 <strong>How to play:</strong> Tap a puzzle piece to pick it up, then tap another piece to swap them!
        </p>
      </div>
    </GameShell>
  );
};
