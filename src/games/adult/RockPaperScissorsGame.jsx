import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameShell } from '../../components/games/GameShell';
import { playSound } from '../../utils/soundEffects';
import { usePlayer } from '../../hooks/usePlayer';
import { 
  createRoom, 
  joinRoom, 
  subscribeToRoom, 
  updateGameState, 
  leaveRoom,
  requestRematch
} from '../../services/firebase/multiplayerService';
import { 
  Users, 
  Bot, 
  RotateCcw, 
  Copy, 
  Check, 
  Sparkles, 
  Trophy, 
  Flame,
  ShieldAlert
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
  const [matchWinner, setMatchWinner] = useState(null); // 'player' | 'opponent' | null
  const [winStreak, setWinStreak] = useState(0);

  // Online Multiplayer State
  const [roomCode, setRoomCode] = useState(initialRoomCode || null);
  const [roomData, setRoomData] = useState(null);
  const [myRole, setMyRole] = useState(initialRoomCode ? 'guest' : 'host');
  const [inputCode, setInputCode] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [onlineError, setOnlineError] = useState('');
  const [onlineChoices, setOnlineChoices] = useState({ host: null, guest: null });

  // Subscribe to room updates if in online room
  useEffect(() => {
    if (!roomCode) return;

    const unsubscribe = subscribeToRoom(roomCode, (data) => {
      if (!data) return;
      setRoomData(data);
      if (data.gameState) {
        const gs = data.gameState;
        setScores(gs.scores || { player: 0, opponent: 0 });
        setCurrentRound(gs.currentRound || 1);
        setMatchWinner(gs.matchWinner || null);
        setOnlineChoices(gs.choices || { host: null, guest: null });

        if (gs.revealed) {
          setPlayerChoice(myRole === 'host' ? gs.choices.host : gs.choices.guest);
          setOpponentChoice(myRole === 'host' ? gs.choices.guest : gs.choices.host);
          setRoundResult(gs.roundResult ? (myRole === 'host' ? gs.roundResult : (gs.roundResult === 'win' ? 'lose' : gs.roundResult === 'lose' ? 'win' : 'draw')) : null);
          setIsRevealing(false);
        } else {
          // Reset choices display for new round
          if (!gs.choices[myRole]) {
            setPlayerChoice(null);
            setOpponentChoice(null);
            setRoundResult(null);
          }
        }
      }
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [roomCode, myRole]);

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

  // Online Room Handlers
  const handleCreateRoom = async () => {
    try {
      setOnlineError('');
      const newRoom = await createRoom('rock-paper-scissors', activeProfile, {
        choices: { host: null, guest: null },
        revealed: false,
        roundResult: null,
        scores: { player: 0, opponent: 0 },
        currentRound: 1,
        matchWinner: null,
      });
      setRoomCode(newRoom.roomCode);
      setMyRole('host');
      setPlayMode('online');
      setRoomData(newRoom);
      playSound('success');
    } catch (err) {
      setOnlineError(err.message);
    }
  };

  const handleJoinRoom = async (e) => {
    e.preventDefault();
    if (!inputCode.trim()) return;
    try {
      setOnlineError('');
      const joined = await joinRoom(inputCode, activeProfile);
      setRoomCode(joined.roomCode);
      setMyRole(joined.host.profileId === activeProfile.id ? 'host' : 'guest');
      setPlayMode('online');
      setRoomData(joined);
      playSound('success');
    } catch (err) {
      setOnlineError(err.message);
    }
  };

  const handleExitRoom = async () => {
    if (roomCode) {
      leaveRoom(roomCode, myRole).catch(() => {});
    }
    setRoomCode(null);
    setPlayMode('bot');
    setMyRole('host');
    handleRestart();
  };

  const handleCopyCode = () => {
    if (roomCode) {
      navigator.clipboard.writeText(roomCode);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
      playSound('pop');
    }
  };

  const opponentName = playMode === 'online'
    ? (myRole === 'host' ? roomData?.guest?.nickname || 'Waiting Guest...' : roomData?.host?.nickname || 'Host')
    : 'Novinna AI';

  return (
    <GameShell
      title="Rock Paper Scissors"
      subtitle={roomCode ? `Match Room: ${roomCode} • First to ${targetRounds}` : `Playable Right Now • First to ${targetRounds}`}
      theme="midnight"
      turnInfo={
        matchWinner
          ? (matchWinner === 'player' || (playMode === 'online' && matchWinner === myRole) ? '🏆 You Won the Match!' : 'Opponent Won the Match!')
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
        <div className="w-100 p-3 midnight-card rounded-4 border border-primary border-opacity-25 d-flex flex-column gap-2">
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
            <div className="d-flex gap-2">
              <button
                onClick={() => { setPlayMode('bot'); if (roomCode) handleExitRoom(); }}
                className={`btn btn-sm ${playMode === 'bot' ? 'btn-midnight-primary' : 'btn-midnight-secondary'}`}
              >
                <Bot size={15} /> vs AI (Instant)
              </button>
              <button
                onClick={() => { if (!roomCode) handleCreateRoom(); }}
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

          {/* Join / Share Room Bar */}
          {!roomCode && playMode === 'online' && (
            <div className="pt-2 border-top border-secondary border-opacity-25 d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2">
              <button onClick={handleCreateRoom} className="btn-midnight-primary py-1 px-3 small">
                Host New Room
              </button>
              <form onSubmit={handleJoinRoom} className="d-flex gap-2">
                <input
                  type="text"
                  placeholder="Enter 6-char code"
                  maxLength={6}
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                  className="form-control form-control-sm text-center fw-bold text-uppercase"
                  style={{ backgroundColor: 'rgba(7, 21, 47, 0.8)', color: '#FFF', maxWidth: '160px' }}
                />
                <button type="submit" className="btn btn-sm btn-midnight-secondary px-3">
                  Join
                </button>
              </form>
            </div>
          )}

          {roomCode && (
            <div className="pt-2 border-top border-secondary border-opacity-25 d-flex justify-content-between align-items-center">
              <div className="d-flex align-items-center gap-2">
                <span className="small text-white">Room: <strong className="text-primary">{roomCode}</strong></span>
                <button
                  onClick={handleCopyCode}
                  className="btn btn-sm py-0 px-2 btn-midnight-secondary text-primary"
                  title="Copy Code"
                >
                  {copiedCode ? <Check size={14} /> : <Copy size={14} />}
                </button>
              </div>
              <button onClick={handleExitRoom} className="btn btn-sm btn-outline-danger py-0 px-2">
                Exit Room
              </button>
            </div>
          )}

          {onlineError && <div className="text-danger small">{onlineError}</div>}
        </div>

        {/* Scoreboard Cards */}
        <div className="w-100 d-flex justify-content-between gap-3">
          {/* Player Card */}
          <div 
            className="midnight-card p-3 flex-grow-1 text-center"
            style={{ border: '2px solid rgba(57, 139, 255, 0.4)', background: 'rgba(13, 32, 66, 0.85)' }}
          >
            <div className="small text-secondary mb-1">{activeProfile?.nickname || 'You'}</div>
            <div className="display-6 fw-bold text-white mb-1">{scores.player}</div>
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
            <div className="display-6 fw-bold mb-1" style={{ color: '#FF6B9D' }}>{scores.opponent}</div>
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
                Final Score: {scores.player} - {scores.opponent}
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
                    disabled={isRevealing || (playMode === 'online' && playerChoice !== null)}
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
