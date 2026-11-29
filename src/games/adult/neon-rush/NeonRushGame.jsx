import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameShell } from '../../../components/games/GameShell';
import { NeonRunnerCanvas } from './engine/NeonRunnerCanvas';
import { neonAudio } from './engine/audio';
import { CHARACTERS, ENVIRONMENTS, MISSIONS, POWERUP_TYPES } from './data/neonRushData';
import { loadGameData, saveGameData, resetGameData } from './utils/storage';

import { MainMenu } from './components/MainMenu';
import { HUD } from './components/HUD';
import { GameOverModal } from './components/GameOverModal';
import { PauseModal } from './components/PauseModal';
import { MissionsModal } from './components/MissionsModal';
import { CharacterSelectModal } from './components/CharacterSelectModal';
import { SettingsModal } from './components/SettingsModal';
import { HowToPlayModal } from './components/HowToPlayModal';

import './styles/neonRush.css';

export const NeonRushGame = () => {
  // Saved data state
  const [saveData, setSaveData] = useState(loadGameData());

  // Game UI state: 'menu' | 'playing' | 'paused' | 'gameover'
  const [gameState, setGameState] = useState('menu');
  const [isPaused, setIsPaused] = useState(false);
  const [runId, setRunId] = useState(1);

  // Active run stats
  const [currentScore, setCurrentScore] = useState(0);
  const [currentDistance, setCurrentDistance] = useState(0);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [currentOrbs, setCurrentOrbs] = useState(0);
  const [currentCrystals, setCurrentCrystals] = useState(0);
  const [powerupTimers, setPowerupTimers] = useState({});
  const [gameOverResults, setGameOverResults] = useState(null);

  // Modals state
  const [showMissions, setShowMissions] = useState(false);
  const [showCharacters, setShowCharacters] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);

  // Mobile touch buttons trigger
  const [mobileInputTrigger, setMobileInputTrigger] = useState(null);

  // Selected character & environment
  const selectedCharacter = CHARACTERS.find(c => c.id === saveData.selectedCharacterId) || CHARACTERS[0];
  const selectedEnvironment = ENVIRONMENTS.find(e => e.id === saveData.selectedEnvironmentId) || ENVIRONMENTS[0];

  // Sync settings into audio engine on mount / update
  useEffect(() => {
    neonAudio.setSettings(saveData.settings);
  }, [saveData.settings]);

  // Save changes to localStorage
  const updateSaveData = useCallback((updater) => {
    setSaveData(prev => {
      const next = typeof updater === 'function' ? updater(prev) : { ...prev, ...updater };
      saveGameData(next);
      return next;
    });
  }, []);

  // Check character unlock conditions automatically
  const checkCharacterUnlocks = useCallback((data) => {
    const newlyUnlocked = [...data.unlockedCharacterIds];

    CHARACTERS.forEach(char => {
      if (!newlyUnlocked.includes(char.id) && char.unlockRequirement) {
        const { type, value } = char.unlockRequirement;
        if (type === 'distance' && data.totalDistance >= value) {
          newlyUnlocked.push(char.id);
        } else if (type === 'crystals' && data.totalCrystals >= value) {
          newlyUnlocked.push(char.id);
        } else if (type === 'score' && data.highScore >= value) {
          newlyUnlocked.push(char.id);
        }
      }
    });

    if (newlyUnlocked.length !== data.unlockedCharacterIds.length) {
      updateSaveData({ unlockedCharacterIds: newlyUnlocked });
    }
  }, [updateSaveData]);

  // Handle Game Over
  const handleGameOver = useCallback((results) => {
    const isNewHigh = results.score > saveData.highScore;
    const isNewDist = results.distance > saveData.bestDistance;

    setGameOverResults({
      ...results,
      isNewHighScore: isNewHigh,
      isNewBestDist: isNewDist,
    });

    setGameState('gameover');

    // Update persistent progression
    updateSaveData(prev => {
      const updated = {
        ...prev,
        highScore: Math.max(prev.highScore, results.score),
        bestDistance: Math.max(prev.bestDistance, results.distance),
        totalDistance: prev.totalDistance + results.distance,
        totalOrbs: prev.totalOrbs + results.orbs,
        totalCrystals: prev.totalCrystals + results.crystals,
      };
      checkCharacterUnlocks(updated);
      return updated;
    });
  }, [saveData.highScore, saveData.bestDistance, updateSaveData, checkCharacterUnlocks]);

  // Real-time run HUD stats update
  const handleUpdateStats = useCallback((stats) => {
    setCurrentScore(stats.score);
    setCurrentDistance(stats.distance);
    setCurrentOrbs(stats.orbs);
    setCurrentCrystals(stats.crystals);
    setCurrentSpeed(stats.speed);
    setPowerupTimers(stats.powerupTimers);
  }, []);

  // Real-time mission progress checker
  const handleMissionProgress = useCallback((sessionStats) => {
    const { completedMissionIds } = saveData;
    const newlyCompleted = [];

    MISSIONS.forEach(m => {
      if (!completedMissionIds.includes(m.id)) {
        let isMet = false;
        switch (m.type) {
          case 'distance_single':
            if (sessionStats.distance >= m.target) isMet = true;
            break;
          case 'orbs_single':
            if (sessionStats.orbs >= m.target) isMet = true;
            break;
          case 'crystals_single':
            if (sessionStats.crystals >= m.target) isMet = true;
            break;
          case 'score_single':
            if (sessionStats.score >= m.target) isMet = true;
            break;
          case 'jumps_single':
            if (sessionStats.jumps >= m.target) isMet = true;
            break;
          case 'slides_single':
            if (sessionStats.slides >= m.target) isMet = true;
            break;
          case 'powerups_single':
            if (sessionStats.powerups >= m.target) isMet = true;
            break;
          default:
            break;
        }

        if (isMet) {
          newlyCompleted.push(m.id);
        }
      }
    });

    if (newlyCompleted.length > 0) {
      updateSaveData(prev => ({
        ...prev,
        completedMissionIds: [...prev.completedMissionIds, ...newlyCompleted],
      }));
    }
  }, [saveData, updateSaveData]);

  // Start / Restart / Retry run
  const handleStartGame = () => {
    neonAudio.init();
    neonAudio.resume();
    if (saveData.settings.musicEnabled) {
      neonAudio.startMusic();
    }

    setRunId(prev => prev + 1);
    setCurrentScore(0);
    setCurrentDistance(0);
    setCurrentOrbs(0);
    setCurrentCrystals(0);
    setCurrentSpeed(0);
    setPowerupTimers({});
    setGameOverResults(null);
    setIsPaused(false);
    setGameState('playing');
  };

  const handlePause = () => {
    setIsPaused(true);
    setGameState('paused');
  };

  const handleResume = () => {
    setIsPaused(false);
    setGameState('playing');
  };

  const handleHome = () => {
    neonAudio.stopMusic();
    setIsPaused(false);
    setGameState('menu');
  };

  // Claim Mission Reward
  const handleClaimMissionReward = (missionId, crystalsReward) => {
    updateSaveData(prev => {
      const updated = {
        ...prev,
        totalCrystals: prev.totalCrystals + crystalsReward,
        claimedMissionIds: [...prev.claimedMissionIds, missionId],
      };
      checkCharacterUnlocks(updated);
      return updated;
    });
  };

  // Change Character
  const handleSelectCharacter = (characterId) => {
    updateSaveData({ selectedCharacterId: characterId });
  };

  // Save Settings
  const handleSaveSettings = (newSettings) => {
    updateSaveData({ settings: newSettings });
    neonAudio.setSettings(newSettings);
  };

  // Reset Progression
  const handleResetProgress = () => {
    const fresh = resetGameData();
    setSaveData(fresh);
    neonAudio.setSettings(fresh.settings);
  };

  return (
    <GameShell
      title="NEON RUSH: THE LAST LIGHT"
      subtitle="Futuristic Cyberpunk Endless Runner • 60 FPS Canvas Engine"
      theme="midnight"
      score={gameState === 'playing' ? `⚡ ${currentScore} PTS` : undefined}
      onRestart={() => {
        if (gameState === 'playing') {
          handleStartGame();
        }
      }}
    >
      <div className="neon-rush-container position-relative">
        
        {/* ─── SCREEN 1: MAIN MENU ─── */}
        {gameState === 'menu' && (
          <MainMenu
            highScore={saveData.highScore}
            bestDistance={saveData.bestDistance}
            totalCrystals={saveData.totalCrystals}
            selectedCharacter={selectedCharacter}
            selectedEnvironment={selectedEnvironment}
            completedMissionsCount={saveData.completedMissionIds.length}
            totalMissionsCount={MISSIONS.length}
            onStartGame={handleStartGame}
            onOpenMissions={() => setShowMissions(true)}
            onOpenCharacters={() => setShowCharacters(true)}
            onOpenHowToPlay={() => setShowHowToPlay(true)}
            onOpenSettings={() => setShowSettings(true)}
          />
        )}

        {/* ─── SCREEN 2: ACTIVE RUN CANVAS & HUD ─── */}
        {(gameState === 'playing' || gameState === 'paused' || gameState === 'gameover') && (
          <div className="position-relative overflow-hidden rounded-4">
            <NeonRunnerCanvas
              key={runId}
              gameState={gameState}
              character={selectedCharacter}
              environment={selectedEnvironment}
              onGameOver={handleGameOver}
              onUpdateStats={handleUpdateStats}
              onMissionProgress={handleMissionProgress}
              isPaused={isPaused}
              activePowerups={powerupTimers}
              onPowerupActivated={() => {}}
              onPowerupExpired={() => {}}
              mobileInputTrigger={mobileInputTrigger}
            />

            {/* In-Game HUD */}
            {gameState === 'playing' && (
              <HUD
                score={currentScore}
                bestScore={saveData.highScore}
                distance={currentDistance}
                speed={currentSpeed}
                orbs={currentOrbs}
                crystals={currentCrystals}
                powerupTimers={powerupTimers}
                onPause={handlePause}
                showOnScreenControls={saveData.settings.onScreenControls}
                onTriggerControl={(type) => setMobileInputTrigger({ type, timestamp: performance.now() })}
              />
            )}

            {/* Pause Modal */}
            {gameState === 'paused' && (
              <PauseModal
                onResume={handleResume}
                onRestart={handleStartGame}
                onHome={handleHome}
              />
            )}

            {/* Game Over Modal */}
            {gameState === 'gameover' && gameOverResults && (
              <GameOverModal
                results={gameOverResults}
                bestScore={saveData.highScore}
                onRetry={handleStartGame}
                onHome={handleHome}
              />
            )}
          </div>
        )}

        {/* ─── MODALS ─── */}
        {showMissions && (
          <MissionsModal
            completedMissionIds={saveData.completedMissionIds}
            claimedMissionIds={saveData.claimedMissionIds}
            onClaimReward={handleClaimMissionReward}
            onClose={() => setShowMissions(false)}
          />
        )}

        {showCharacters && (
          <CharacterSelectModal
            selectedCharacterId={saveData.selectedCharacterId}
            unlockedCharacterIds={saveData.unlockedCharacterIds}
            onSelectCharacter={handleSelectCharacter}
            onClose={() => setShowCharacters(false)}
          />
        )}

        {showSettings && (
          <SettingsModal
            settings={saveData.settings}
            onSaveSettings={handleSaveSettings}
            onResetProgress={handleResetProgress}
            onClose={() => setShowSettings(false)}
          />
        )}

        {showHowToPlay && (
          <HowToPlayModal
            onClose={() => setShowHowToPlay(false)}
          />
        )}

      </div>
    </GameShell>
  );
};
