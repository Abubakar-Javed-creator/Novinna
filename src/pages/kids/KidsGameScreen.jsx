import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Sparkles } from 'lucide-react';
import { AnimalMatchingGame } from '../../games/kids/AnimalMatchingGame';
import { ShapeSorterGame } from '../../games/kids/ShapeSorterGame';
import { ColoringBookGame } from '../../games/kids/ColoringBookGame';
import { BubblePopGame } from '../../games/kids/BubblePopGame';
import { FruitCatcherGame } from '../../games/kids/FruitCatcherGame';
import { AlphabetAdventureGame } from '../../games/kids/AlphabetAdventureGame';
import { JigsawPuzzleGame } from '../../games/kids/JigsawPuzzleGame';

export const KidsGameScreen = () => {
  const { gameId } = useParams();
  const navigate = useNavigate();

  const renderGame = () => {
    switch (gameId) {
      case 'animal-matching':
        return <AnimalMatchingGame />;
      case 'shape-sorter':
        return <ShapeSorterGame />;
      case 'coloring-book':
        return <ColoringBookGame />;
      case 'bubble-pop':
        return <BubblePopGame />;
      case 'fruit-catcher':
        return <FruitCatcherGame />;
      case 'alphabet-adventure':
        return <AlphabetAdventureGame />;
      case 'jigsaw-puzzle':
      case 'puzzle':
        return <JigsawPuzzleGame />;
      default:
        return (
          <div className="text-center py-5 kids-card p-5">
            <Sparkles size={48} className="text-warning mb-3" />
            <h3 className="fw-bold mb-2" style={{ color: '#4A293E' }}>New Game Coming Soon!</h3>
            <p className="small mb-4" style={{ color: '#7F586F' }}>
              We are making this game extra cheerful for you!
            </p>
            <button
              onClick={() => navigate('/kids')}
              className="btn-kids-primary py-2 px-4"
            >
              <ArrowLeft size={16} /> Back to Playground
            </button>
          </div>
        );
    }
  };

  return <div className="container py-3">{renderGame()}</div>;
};
