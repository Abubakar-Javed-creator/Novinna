import React from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertCircle } from 'lucide-react';
import { TicTacToeGame } from '../../games/adult/TicTacToeGame';
import { ConnectFourGame } from '../../games/adult/ConnectFourGame';
import { ChessGame } from '../../games/adult/ChessGame';
import { CheckersGame } from '../../games/adult/CheckersGame';
import { BattleshipGame } from '../../games/adult/BattleshipGame';
import { SudokuGame } from '../../games/adult/SudokuGame';
import { SnakeGame } from '../../games/adult/SnakeGame';
import { MinesweeperGame } from '../../games/adult/MinesweeperGame';
import { SolitaireGame } from '../../games/adult/SolitaireGame';
import { RockPaperScissorsGame } from '../../games/adult/RockPaperScissorsGame';
import { DotsAndBoxesGame } from '../../games/adult/DotsAndBoxesGame';
import { EchoesGame } from '../../games/adult/echoes/EchoesGame';
import { NeonRushGame } from '../../games/adult/neon-rush/NeonRushGame';

export const AdultGameScreen = () => {
  const { gameId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const roomCode = searchParams.get('room');

  const renderGame = () => {
    switch (gameId) {
      case 'tic-tac-toe':
        return <TicTacToeGame initialRoomCode={roomCode} />;
      case 'connect-four':
        return <ConnectFourGame initialRoomCode={roomCode} />;
      case 'chess':
        return <ChessGame initialRoomCode={roomCode} />;
      case 'checkers':
        return <CheckersGame initialRoomCode={roomCode} />;
      case 'battleship':
        return <BattleshipGame initialRoomCode={roomCode} />;
      case 'sudoku':
        return <SudokuGame />;
      case 'snake':
        return <SnakeGame />;
      case 'minesweeper':
        return <MinesweeperGame />;
      case 'solitaire':
        return <SolitaireGame />;
      case 'rock-paper-scissors':
        return <RockPaperScissorsGame initialRoomCode={roomCode} />;
      case 'dots-and-boxes':
        return <DotsAndBoxesGame initialRoomCode={roomCode} />;
      case 'echoes':
        return <EchoesGame />;
      case 'neon-rush':
        return <NeonRushGame />;
      default:
        return (
          <div className="text-center py-5 midnight-card p-5">
            <AlertCircle size={48} className="text-warning mb-3" />
            <h3 className="text-white fw-bold mb-2">Game Coming Soon</h3>
            <p className="text-secondary mb-4" style={{ color: '#9EB5D6' }}>
              The game "<strong>{gameId}</strong>" is currently in active development.
            </p>
            <button
              onClick={() => navigate('/adult')}
              className="btn-midnight-primary py-2 px-4"
            >
              <ArrowLeft size={16} /> Return to Dashboard
            </button>
          </div>
        );
    }
  };

  return <div className="container py-3">{renderGame()}</div>;
};
