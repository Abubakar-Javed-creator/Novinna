import React, { useState } from 'react';
import { GameShell } from '../../components/games/GameShell';
import { playSound } from '../../utils/soundEffects';
import { Sparkles, Circle, Square, Triangle, Star, Heart, Diamond } from 'lucide-react';

const SHAPES = [
  { id: 'circle', name: 'Circle', color: '#FF7B9C', Icon: Circle },
  { id: 'star', name: 'Star', color: '#FFD166', Icon: Star },
  { id: 'triangle', name: 'Triangle', color: '#06D6A0', Icon: Triangle },
  { id: 'square', name: 'Square', color: '#118AB2', Icon: Square },
  { id: 'heart', name: 'Heart', color: '#EF476F', Icon: Heart },
  { id: 'diamond', name: 'Diamond', color: '#8338EC', Icon: Diamond },
];

export const ShapeSorterGame = () => {
  const [placedShapes, setPlacedShapes] = useState([]); // ['circle', ...]
  const [selectedShape, setSelectedShape] = useState(null);
  const [stars, setStars] = useState(0);

  const resetGame = () => {
    setPlacedShapes([]);
    setSelectedShape(null);
    playSound('pop');
  };

  const handleShapePick = (shapeId) => {
    if (placedShapes.includes(shapeId)) return;
    setSelectedShape(shapeId);
    playSound('click');
  };

  const handleSlotClick = (slotId) => {
    if (!selectedShape) return;

    if (selectedShape === slotId) {
      // Correct fit!
      playSound('success');
      const nextPlaced = [...placedShapes, slotId];
      setPlacedShapes(nextPlaced);
      setSelectedShape(null);
      setStars((s) => s + 1);

      if (nextPlaced.length === SHAPES.length) {
        playSound('victory');
      }
    } else {
      playSound('error');
    }
  };

  const isAllPlaced = placedShapes.length === SHAPES.length;

  return (
    <GameShell
      title="Shape Sorter"
      subtitle="Match the Shapes into Their Slots"
      theme="kids"
      score={`⭐ ${stars} Stars`}
      onRestart={resetGame}
    >
      <div className="d-flex flex-column align-items-center gap-4 w-100" style={{ maxWidth: '560px' }}>
        {isAllPlaced && (
          <div className="alert alert-warning py-3 px-4 rounded-4 shadow d-flex align-items-center gap-3">
            <Sparkles size={28} color="#D98BAF" />
            <div>
              <h5 className="fw-bold mb-0 text-dark">Amazing Job! 🌟</h5>
              <p className="small mb-0 text-muted">You sorted all 6 friendly shapes!</p>
            </div>
          </div>
        )}

        {/* Silhouette Target Slots */}
        <div
          className="kids-card p-4 w-100"
          style={{
            backgroundColor: '#FFFFFF',
            border: '3px solid #F7C5D9',
            boxShadow: 'var(--kids-shadow)',
          }}
        >
          <h5 className="text-center fw-bold mb-3" style={{ color: '#4A293E' }}>
            Tap a matching slot below:
          </h5>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '16px',
            }}
          >
            {SHAPES.map((shape) => {
              const isPlaced = placedShapes.includes(shape.id);
              const { Icon } = shape;

              return (
                <div
                  key={shape.id}
                  onClick={() => handleSlotClick(shape.id)}
                  className="p-3 rounded-4 d-flex flex-column align-items-center justify-content-center cursor-pointer unselectable"
                  style={{
                    height: '110px',
                    backgroundColor: isPlaced ? '#FFF2F7' : '#F9F4F8',
                    border: isPlaced
                      ? `3px solid ${shape.color}`
                      : '3px dashed #D98BAF',
                    transition: 'all 0.25s ease',
                  }}
                >
                  <Icon
                    size={48}
                    color={isPlaced ? shape.color : '#D98BAF'}
                    fill={isPlaced ? shape.color : 'transparent'}
                    strokeWidth={isPlaced ? 2 : 2.5}
                  />
                  <span
                    className="small fw-bold mt-2"
                    style={{ color: isPlaced ? shape.color : '#A45D7D' }}
                  >
                    {shape.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Unplaced Shapes Bank */}
        <div className="w-100">
          <h6 className="text-center fw-bold mb-2" style={{ color: '#7F586F' }}>
            Pick a shape to place:
          </h6>

          <div className="d-flex flex-wrap justify-content-center gap-3">
            {SHAPES.map((shape) => {
              const isPlaced = placedShapes.includes(shape.id);
              const isSelected = selectedShape === shape.id;
              const { Icon } = shape;

              if (isPlaced) return null;

              return (
                <button
                  key={shape.id}
                  onClick={() => handleShapePick(shape.id)}
                  className="btn p-3 rounded-4 d-flex flex-column align-items-center justify-content-center border-0 cursor-pointer"
                  style={{
                    width: '90px',
                    height: '90px',
                    backgroundColor: '#FFFFFF',
                    border: isSelected ? `4px solid ${shape.color}` : '2px solid #FFF',
                    boxShadow: isSelected
                      ? `0 0 20px ${shape.color}`
                      : '0 6px 15px rgba(217,139,175,0.25)',
                    transform: isSelected ? 'scale(1.1)' : 'scale(1)',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <Icon size={40} color={shape.color} fill={shape.color} />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </GameShell>
  );
};
