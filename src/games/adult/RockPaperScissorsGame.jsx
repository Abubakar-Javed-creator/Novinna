import React, { useState, useCallback } from 'react';
import { GameShell } from '../../components/games/GameShell';
import { playSound } from '../../utils/soundEffects';
import { usePlayer } from '../../hooks/usePlayer';
import { useMultiplayerRoom } from '../../hooks/useMultiplayerRoom';
import { MultiplayerRoomBar } from '../../components/games/MultiplayerRoomBar';
import {
  updateGameState,
  requestRematch,
  determineMyRole,
} from '../../services/firebase/multiplayerService';
import {
  Users,
  Bot,
  RotateCcw,
  Trophy,
  Flame,
} from 'lucide-react';

const CHOICES = [
  { id: 'rock', label: 'Rock', emoji: '✊', beats: 'scissors', color: '#398BFF' },
  { id: 'paper', label: 'Paper', emoji: '✋', beats: 'rock', color: '#00E5FF' },
  { id: 'scissors', label: 'Scissors', emoji: '✌️', beats: 'paper', color: '#FF6B9D' },
];

const determineOutcome = (p1Choice, p2Choice) => {
  if (!p1Choice || !p2Choice) return null;
  if (p1Choice === p2Choice) return 'draw';
  const c = CHOICES.find(item => item.id === p1Choice);
  return c.beats === p2Choice ? 'win' : 'lose';
};

export const RockPaperScissorsGame = ({ initialRoomCode }) => {
  const { activeProfile } = usePlayer();

  // Mode: 'bot' | 'local2p' | 'online'
  const [playMode, setPlayMode] = useState(initialRoomCode ? 'online' : 'bot');
  const [targetRounds, setTargetRounds] = useState(3); // First to 3 wins

  // Local Match State
  const [playerChoice, setPlayerChoice] = useState(null);
  const [opponentChoice, setOpponentChoice] = useState(null);
  const [roundResult, setRoundResult] = useState(null); // 'win' | 'lose' | 'draw'
  const [isRevealing, setIsRevealing] = useState(false);
  const [scores, setScores] = useState({ player: 0, opponent: 0 });
  const [currentRound, setCurrentRound] = useState(1);
  const [matchWinner, setMatchWinner] = useState(null); // 'player' | 'opponent' | 'host' | 'guest' | null
  const [winStreak, setWinStreak] = useState(0);
  const [onlineChoices, setOnlineChoices] = useState({ host: null, guest: null });

  const handleRoomUpdate = useCallback((data) => {
    if (!data?.gameState) return;
    const gs = data.gameState;
    const role = determineMyRole(data, data.roomCode);

    setPlayMode('online');
    setScores(gs.scores || { player: 0, opponent: 0 });
    setCurrentRound(gs.currentRound || 1);
    setMatchWinner(gs.matchWinner || null);
    setOnlineChoices(gs.choices || { host: null, guest: null });

    if (gs.revealed) {
      setPlayerChoice(role === 'host' ? gs.choices.host : gs.choices.guest);
      setOpponentChoice(role === 'host' ? gs.choices.guest : gs.choices.host);
      setRoundResult(
        gs.roundResult
          ? role === 'host'
            ? gs.roundResult
            : gs.roundResult === 'win'
            ? 'lose'
            : gs.roundResult === 'lose'
            ? 'win'
            : 'draw'
          : null
      );
      setIsRevealing(false);
    } else if (gs.choices?.host && gs.choices?.guest && role === 'host') {
      // Auto-resolve simultaneous moves cleanly on Host
      const outcomeHost = determineOutcome(gs.choices.host, gs.choices.guest);
      const nextScores = { ...(gs.scores || { player: 0, opponent: 0 }) };
      if (outcomeHost === 'win') nextScores.player += 1;
      else if (outcomeHost === 'lose') nextScores.opponent += 1;

      const nextWinner =
        nextScores.player >= targetRounds
          ? 'host'
          : nextScores.opponent >= targetRounds
          ? 'guest'
          : null;

      updateGameState(data.roomCode, {
        choices: gs.choices,
        revealed: true,
        roundResult: outcomeHost,
        scores: nextScores,
        currentRound: (gs.currentRound || 1) + 1,
        matchWinner: nextWinner,
      });
    } else if (!gs.choices?.[role]) {
      setPlayerChoice(null);
      setOpponentChoice(null);
      setRoundResult(null);
    }
  }, [targetRounds]);

  const handleExitedReset = useCallback(() => {
    setPlayMode('bot');
    setPlayerChoice(null);
    setOpponentChoice(null);
    setRoundResult(null);
    setScores({ player: 0, opponent: 0 });
    setCurrentRound(1);
    setMatchWinner(null);
    setIsRevealing(false);
    setOnlineChoices({ host: null, guest: null });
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
    gameId: 'rock-paper-scissors',
    initialRoomCode,
    activeProfile,
    defaultLocalRole: 'host',
    onRoomUpdate: handleRoomUpdate,
    onExitedRoom: handleExitedReset,
  });

  // Handle Player Making a Choice
  const handleMakeChoice = (choiceId) => {
    if (isRevealing || matchWinner) return;

    playSound('click');
    setPlayerChoice(choiceId);

    if (playMode === 'bot') {
      setIsRevealing(true);
      playSound('move');

      setTimeout(() => {
        // AI random choice with smart weighting
        const botOptions = ['rock', 'paper', 'scissors'];
        const botPick = botOptions[Math.floor(Math.random() * botOptions.length)];
        setOpponentChoice(botPick);

        const outcome = determineOutcome(choiceId, botPick);
        setRoundResult(outcome);
        setIsRevealing(false);

        let newScores = { ...scores };
        if (outcome === 'win') {
          newScores.player += 1;
          setWinStreak(prev => prev + 1);
          playSound('success');
        } else if (outcome === 'lose') {
          newScores.opponent += 1;
          setWinStreak(0);
          playSound('pop');
        } else {
          playSound('move');
        }
        setScores(newScores);
        setCurrentRound(prev => prev + 1);

        // Check Match Winner
        if (newScores.player >= targetRounds) {
          setMatchWinner('player');
          playSound('victory');
        } else if (newScores.opponent >= targetRounds) {
          setMatchWinner('opponent');
        }
      }, 550);
    } else if (playMode === 'online' && roomCode) {
      if (!isGuestReady) return;
      // Send choice to online room
      const updatedChoices = {
        ...onlineChoices,
        [myRole]: choiceId,
      };

      // If both players have now chosen, reveal results
      const bothReady = Boolean(updatedChoices.host && updatedChoices.guest);
      let outcomeHost = null;
      let newScores = { ...scores };
      let newWinner = matchWinner;

      if (bothReady) {
        outcomeHost = determineOutcome(updatedChoices.host, updatedChoices.guest);
        if (outcomeHost === 'win') {
          newScores.player += 1;
        } else if (outcomeHost === 'lose') {
          newScores.opponent += 1;
        }

        if (newScores.player >= targetRounds) {
          newWinner = 'host';
        } else if (newScores.opponent >= targetRounds) {
          newWinner = 'guest';
        }
      }

      updateGameState(roomCode, {
        choices: updatedChoices,
        revealed: bothReady,
        roundResult: outcomeHost,
        scores: newScores,
        currentRound: bothReady ? currentRound + 1 : currentRound,
        matchWinner: newWinner,
      });

      if (bothReady) {
        playSound('success');
      }
    }
  };

  // Reset / Rematch
  const handleRestart = async () => {
    playSound('click');
    setPlayerChoice(null);
    setOpponentChoice(null);
    setRoundResult(null);
    setScores({ player: 0, opponent: 0 });
    setCurrentRound(1);
    setMatchWinner(null);
    setIsRevealing(false);

    if (playMode === 'online' && roomCode) {
      await requestRematch(roomCode, myRole, {
        choices: { host: null, guest: null },
        revealed: false,
        roundResult: null,
        scores: { player: 0, opponent: 0 },
        currentRound: 1,
        matchWinner: null,
      });
    }
  };

  // Next round continuation for online or local
  const handleNextRound = async () => {
    setPlayerChoice(null);
    setOpponentChoice(null);
    setRoundResult(null);

    if (playMode === 'online' && roomCode) {
      await updateGameState(roomCode, {
        choices: { host: null, guest: null },
        revealed: false,
        roundResult: null,
        scores,
        currentRound,
        matchWinner,
      });
    }
  };

  const opponentName = playMode === 'online'
    ? (myRole === 'host' ? roomData?.guest?.nickname || 'Waiting Player 2...' : roomData?.host?.nickname || 'Host')
    : 'Novinna AI';

  const displayMyScore = playMode === 'online' && myRole === 'guest' ? scores.opponent : scores.player;
  const displayOppScore = playMode === 'online' && myRole === 'guest' ? scores.player : scores.opponent;

  return (
    <GameShell
      title="Rock Paper Scissors"
      subtitle={roomCode ? `Match Room: ${roomCode} • First to ${targetRounds}` : `Playable Right Now • First to ${targetRounds}`}
      theme="midnight"
      turnInfo={
        matchWinner
          ? (matchWinner === 'player' || (playMode === 'online' && matchWinner === myRole) ? '🏆 You Won the Match!' : 'Opponent Won the Match!')
          : playMode === 'online' && roomCode && !isGuestReady
          ? 'Waiting for Player 2 to join...'
          : isRevealing
          ? 'Deciding...'
          : playerChoice && !opponentChoice && playMode === 'online'
          ? 'Waiting for Opponent move...'
          : 'Choose your weapon!'
      }
      onRestart={handleRestart}
    >
      <div className="d-flex flex-column align-items-center gap-4 w-100" style={{ maxWidth: '580px' }}>
        
        {/* Mode Selector & Room Controls Bar */}
        <div className="w-100 d-flex flex-column gap-2">
          <div className="w-100 p-3 midnight-card rounded-4 border border-primary border-opacity-25 d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div className="d-flex gap-2">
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
                onClick={() => setPlayMode('online')}
                className={`btn btn-sm ${playMode === 'online' ? 'btn-midnight-primary' : 'btn-midnight-secondary'}`}
              >
                <Users size={15} /> Online Match
              </button>
            </div>

            {/* Target Rounds Toggle */}
            <div className="d-flex align-items-center gap-1">
              <span className="small text-muted me-1">First to:</span>
              {[3, 5].map((target) => (
                <button
                  key={target}
                  onClick={() => { setTargetRounds(target); handleRestart(); }}
                  className={`btn btn-sm px-2 py-0 rounded-pill ${targetRounds === target ? 'btn-midnight-primary' : 'btn-midnight-secondary'}`}
                  style={{ fontSize: '0.78rem' }}
                >
                  {target}
                </button>
              ))}
            </div>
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
                  choices: { host: null, guest: null },
                  revealed: false,
                  roundResult: null,
                  scores: { player: 0, opponent: 0 },
                  currentRound: 1,
                  matchWinner: null,
                })
              }
              onJoinRoom={handleJoinOnlineRoom}
              onExitRoom={handleExitRoom}
              onCopyCode={handleCopyCode}
              onCopyInviteLink={handleCopyInviteLink}
              hostLabel="P1"
              guestLabel="P2"
              hostButtonText="Host Online Room"
            />
          )}
        </div>

        {/* Scoreboard Cards */}
        <div className="w-100 d-flex justify-content-between gap-3">
          {/* Player Card */}
          <div 
            className="midnight-card p-3 flex-grow-1 text-center"
            style={{ border: '2px solid rgba(57, 139, 255, 0.4)', background: 'rgba(13, 32, 66, 0.85)' }}
          >
            <div className="small text-secondary mb-1">{activeProfile?.nickname || 'You'}</div>
            <div className="display-6 fw-bold text-white mb-1">{displayMyScore}</div>
            {winStreak > 1 && (
              <span className="badge rounded-pill bg-primary bg-opacity-25 text-info small">
                <Flame size={12} className="me-1" /> {winStreak} Streak!
              </span>
            )}
          </div>

          <div className="d-flex flex-column justify-content-center align-items-center">
            <span className="badge bg-secondary bg-opacity-25 text-muted px-2 py-1">VS</span>
            <span className="small text-secondary mt-1">Round {currentRound}</span>
          </div>

          {/* Opponent Card */}
          <div 
            className="midnight-card p-3 flex-grow-1 text-center"
            style={{ border: '2px solid rgba(255, 107, 157, 0.4)', background: 'rgba(13, 32, 66, 0.85)' }}
          >
            <div className="small text-secondary mb-1">{opponentName}</div>
            <div className="display-6 fw-bold mb-1" style={{ color: '#FF6B9D' }}>{displayOppScore}</div>
            <span className="badge rounded-pill bg-danger bg-opacity-10 text-danger-emphasis small">
              {playMode === 'bot' ? 'Computer' : 'Challenger'}
            </span>
          </div>
        </div>

        {/* Battle Ring / Duel Arena */}
        <div 
          className="midnight-card p-4 w-100 d-flex flex-column align-items-center justify-content-center"
          style={{
            minHeight: '220px',
            background: 'radial-gradient(circle, rgba(13, 32, 66, 0.95) 0%, rgba(7, 21, 47, 0.98) 100%)',
            border: roundResult === 'win' 
              ? '2px solid #00E5FF' 
              : roundResult === 'lose' 
              ? '2px solid #FF6B9D' 
              : '2px solid rgba(57, 139, 255, 0.3)',
            boxShadow: roundResult === 'win' ? '0 0 30px rgba(0, 229, 255, 0.3)' : 'none',
            borderRadius: '24px',
            position: 'relative'
          }}
        >
          {matchWinner ? (
            <div className="text-center p-3">
              <Trophy size={54} className="text-warning mb-2 animate-bounce" />
              <h3 className="text-white fw-bold mb-1">
                {matchWinner === 'player' || (playMode === 'online' && matchWinner === myRole)
                  ? 'Victory! You Won the Match!' 
                  : `${opponentName} Won the Match!`}
              </h3>
              <p className="text-secondary small mb-3">
                Final Score: {displayMyScore} - {displayOppScore}
              </p>
              <button onClick={handleRestart} className="btn-midnight-primary py-2 px-4">
                <RotateCcw size={16} /> Play Again
              </button>
            </div>
          ) : (
            <>
              {/* Hands Showdown */}
              <div className="d-flex align-items-center justify-content-around w-100 mb-3">
                {/* Player Hand */}
                <div className="text-center">
                  <div 
                    style={{ 
                      fontSize: '4.5rem', 
                      lineHeight: 1, 
                      transform: isRevealing ? 'scale(1.15) rotate(10deg)' : 'scale(1)',
                      transition: 'all 0.2s' 
                    }}
                  >
                    {playerChoice ? CHOICES.find(c => c.id === playerChoice)?.emoji : '❔'}
                  </div>
                  <div className="small text-muted mt-2">Your Weapon</div>
                </div>

                {/* Animated VS / Result Text */}
                <div className="text-center px-2">
                  {isRevealing ? (
                    <span className="text-info fw-bold animate-pulse">Shoot!...</span>
                  ) : roundResult ? (
                    <div className="d-flex flex-column align-items-center">
                      <span 
                        className="fw-bold fs-5 px-3 py-1 rounded-pill"
                        style={{
                          background: roundResult === 'win' ? 'rgba(0, 229, 255, 0.2)' : roundResult === 'lose' ? 'rgba(255, 107, 157, 0.2)' : 'rgba(255, 255, 255, 0.1)',
                          color: roundResult === 'win' ? '#00E5FF' : roundResult === 'lose' ? '#FF6B9D' : '#FFD700',
                          border: '1px solid currentColor'
                        }}
                      >
                        {roundResult === 'win' ? 'Round Won! 🎉' : roundResult === 'lose' ? 'Round Lost!' : 'Tie Round! 🤝'}
                      </span>
                    </div>
                  ) : (
                    <span className="text-secondary small">Ready</span>
                  )}
                </div>

                {/* Opponent Hand */}
                <div className="text-center">
                  <div 
                    style={{ 
                      fontSize: '4.5rem', 
                      lineHeight: 1, 
                      transform: isRevealing ? 'scale(1.15) rotate(-10deg)' : 'scale(1)',
                      transition: 'all 0.2s' 
                    }}
                  >
                    {opponentChoice ? CHOICES.find(c => c.id === opponentChoice)?.emoji : '❔'}
                  </div>
                  <div className="small text-muted mt-2">{opponentName}</div>
                </div>
              </div>

              {/* In Online Mode: Next Round Button if finished round */}
              {playMode === 'online' && roundResult && !matchWinner && (
                <button onClick={handleNextRound} className="btn btn-sm btn-midnight-primary mt-2 px-3">
                  Next Round ➔
                </button>
              )}
            </>
          )}
        </div>

        {/* Action Choice Buttons */}
        {!matchWinner && (
          <div className="w-100">
            <div className="text-center small text-secondary mb-2">Tap to play your move:</div>
            <div className="d-flex justify-content-center gap-3">
              {CHOICES.map((choice) => {
                const isSelected = playerChoice === choice.id;
                return (
                  <button
                    key={choice.id}
                    onClick={() => handleMakeChoice(choice.id)}
                    disabled={isRevealing || (playMode === 'online' && (playerChoice !== null || !isGuestReady))}
                    className="btn midnight-card d-flex flex-column align-items-center p-3 border-0 transition-fast"
                    style={{
                      flex: 1,
                      maxWidth: '140px',
                      background: isSelected ? 'rgba(57, 139, 255, 0.35)' : 'rgba(13, 32, 66, 0.75)',
                      border: isSelected ? `2px solid ${choice.color}` : '1px solid rgba(57, 139, 255, 0.2)',
                      boxShadow: isSelected ? `0 0 20px ${choice.color}55` : '0 4px 15px rgba(0,0,0,0.3)',
                      transform: isSelected ? 'scale(1.05)' : 'scale(1)',
                    }}
                  >
                    <span style={{ fontSize: '2.8rem', lineHeight: 1.2 }}>{choice.emoji}</span>
                    <span className="fw-bold text-white mt-1">{choice.label}</span>
                    <span className="text-muted" style={{ fontSize: '0.72rem' }}>beats {choice.beats}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </GameShell>
  );
};
