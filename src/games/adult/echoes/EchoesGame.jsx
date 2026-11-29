import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameShell } from '../../../components/games/GameShell';
import { playSound } from '../../../utils/soundEffects';
import { MYSTERIES } from './data/mysteriesData';
import { 
  loadActiveCase, 
  saveActiveCase, 
  clearActiveCase, 
  loadRecords, 
  saveRecord, 
  loadAchievements, 
  unlockAchievement, 
  loadSettings, 
  saveSettings, 
  evaluatePerformance 
} from './utils/echoesStorage';

import { EchoesIntro } from './components/EchoesIntro';
import { MysteryLibrary } from './components/MysteryLibrary';
import { CaseBriefing } from './components/CaseBriefing';
import { EvidenceCollection } from './components/EvidenceCollection';
import { EvidenceBoard } from './components/EvidenceBoard';
import { TimelineReconstruction } from './components/TimelineReconstruction';
import { ContradictionDetector } from './components/ContradictionDetector';
import { MemoryFragmentViewer } from './components/MemoryFragmentViewer';
import { FinalDeduction } from './components/FinalDeduction';
import { CaseRevealModal } from './components/CaseRevealModal';
import { AchievementsModal } from './components/AchievementsModal';
import { RecordsModal } from './components/RecordsModal';
import { SettingsModal } from './components/SettingsModal';
import { HowToPlayModal } from './components/HowToPlayModal';

import './styles/echoes.css';
import { 
  Search, 
  BookOpen, 
  Link as LinkIcon, 
  Clock, 
  AlertTriangle, 
  Sparkles, 
  ShieldAlert, 
  ArrowLeft,
  RotateCcw,
  Eye
} from 'lucide-react';

export const EchoesGame = () => {
  // Navigation / Screen state: 'intro' | 'library' | 'briefing' | 'investigating'
  const [currentScreen, setCurrentScreen] = useState('intro');
  const [activeTab, setActiveTab] = useState('evidence'); // 'evidence' | 'board' | 'timeline' | 'contradictions' | 'fragments' | 'deduction'

  // Modals
  const [showAchievements, setShowAchievements] = useState(false);
  const [showRecords, setShowRecords] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [revealData, setRevealData] = useState(null); // When case completed

  // Persistent storage state
  const [records, setRecords] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [settings, setSettings] = useState(loadSettings());

  // Current Active Mystery State
  const [activeMystery, setActiveMystery] = useState(null);
  const [difficulty, setDifficulty] = useState('Medium');
  const [secondsElapsed, setSecondsElapsed] = useState(0);

  // Investigation Progress State
  const [examinedEvidenceIds, setExaminedEvidenceIds] = useState([]);
  const [pinnedEvidenceIds, setPinnedEvidenceIds] = useState([]);
  const [userNotes, setUserNotes] = useState({});
  const [discoveredConnectionIds, setDiscoveredConnectionIds] = useState([]);
  const [unlockedFragmentIds, setUnlockedFragmentIds] = useState([]);
  const [discoveredContradictionIds, setDiscoveredContradictionIds] = useState([]);
  const [isTimelineSolved, setIsTimelineSolved] = useState(false);
  const [timelineAttemptCount, setTimelineAttemptCount] = useState(0);
  const [hintsUsedCount, setHintsUsedCount] = useState(0);

  const timerRef = useRef(null);

  // Initial load from localStorage
  useEffect(() => {
    setRecords(loadRecords());
    setAchievements(loadAchievements());
    const saved = loadActiveCase();
    if (saved && saved.mysteryId) {
      const match = MYSTERIES.find(m => m.id === saved.mysteryId);
      if (match) {
        setActiveMystery(match);
        setDifficulty(saved.difficulty || 'Medium');
        setSecondsElapsed(saved.secondsElapsed || 0);
        setExaminedEvidenceIds(saved.examinedEvidenceIds || []);
        setPinnedEvidenceIds(saved.pinnedEvidenceIds || []);
        setUserNotes(saved.userNotes || {});
        setDiscoveredConnectionIds(saved.discoveredConnectionIds || []);
        setUnlockedFragmentIds(saved.unlockedFragmentIds || []);
        setDiscoveredContradictionIds(saved.discoveredContradictionIds || []);
        setIsTimelineSolved(saved.isTimelineSolved || false);
        setTimelineAttemptCount(saved.timelineAttemptCount || 0);
        setHintsUsedCount(saved.hintsUsedCount || 0);
      }
    }
  }, []);

  // Timer loop when in 'investigating'
  useEffect(() => {
    if (currentScreen === 'investigating' && !revealData) {
      timerRef.current = setInterval(() => {
        setSecondsElapsed(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentScreen, revealData]);

  // Auto-save active investigation progress
  useEffect(() => {
    if (activeMystery && currentScreen === 'investigating' && !revealData) {
      saveActiveCase({
        mysteryId: activeMystery.id,
        difficulty,
        secondsElapsed,
        examinedEvidenceIds,
        pinnedEvidenceIds,
        userNotes,
        discoveredConnectionIds,
        unlockedFragmentIds,
        discoveredContradictionIds,
        isTimelineSolved,
        timelineAttemptCount,
        hintsUsedCount,
      });
    }
  }, [
    activeMystery,
    currentScreen,
    difficulty,
    secondsElapsed,
    examinedEvidenceIds,
    pinnedEvidenceIds,
    userNotes,
    discoveredConnectionIds,
    unlockedFragmentIds,
    discoveredContradictionIds,
    isTimelineSolved,
    timelineAttemptCount,
    hintsUsedCount,
    revealData
  ]);

  // Check achievements helper
  const triggerAchievement = useCallback((achId) => {
    const updated = unlockAchievement(achId);
    setAchievements(updated);
  }, []);

  // Navigation handlers
  const handleStartNewMystery = () => {
    setCurrentScreen('library');
  };

  const handleResumeActive = () => {
    if (activeMystery) {
      setCurrentScreen('investigating');
    }
  };

  const handleSelectMysteryFromLibrary = (mystery) => {
    setActiveMystery(mystery);
    // Reset state for new mystery unless resuming same
    const saved = loadActiveCase();
    if (!saved || saved.mysteryId !== mystery.id) {
      setSecondsElapsed(0);
      setExaminedEvidenceIds([]);
      setPinnedEvidenceIds([]);
      setUserNotes({});
      setDiscoveredConnectionIds([]);
      setUnlockedFragmentIds([]);
      setDiscoveredContradictionIds([]);
      setIsTimelineSolved(false);
      setTimelineAttemptCount(0);
      setHintsUsedCount(0);
      setRevealData(null);
    }
    setCurrentScreen('briefing');
  };

  const handleBeginInvestigation = () => {
    setCurrentScreen('investigating');
    setActiveTab('evidence');
  };

  // Evidence handlers
  const handleExamineEvidence = (evidenceId) => {
    if (!examinedEvidenceIds.includes(evidenceId)) {
      const next = [...examinedEvidenceIds, evidenceId];
      setExaminedEvidenceIds(next);
      if (activeMystery && next.length === activeMystery.evidence.length) {
        triggerAchievement('sharp_eyes');
      }
    }
  };

  const handleTogglePin = (evidenceId) => {
    setPinnedEvidenceIds(prev => 
      prev.includes(evidenceId) ? prev.filter(id => id !== evidenceId) : [...prev, evidenceId]
    );
  };

  const handleSaveNote = (evidenceId, text) => {
    setUserNotes(prev => ({ ...prev, [evidenceId]: text }));
  };

  // Connection handler
  const handleMakeConnection = (connection) => {
    if (!discoveredConnectionIds.includes(connection.id)) {
      const next = [...discoveredConnectionIds, connection.id];
      setDiscoveredConnectionIds(next);

      // Unlock fragment
      if (connection.unlockedFragmentId && !unlockedFragmentIds.includes(connection.unlockedFragmentId)) {
        const nextFrags = [...unlockedFragmentIds, connection.unlockedFragmentId];
        setUnlockedFragmentIds(nextFrags);
        if (activeMystery && nextFrags.length === activeMystery.memoryFragments.length) {
          triggerAchievement('memory_synthesizer');
        }
      }

      // Check if all connections found
      if (activeMystery && next.length === activeMystery.connections.length) {
        triggerAchievement('evidence_expert');
      }
    }
  };

  // Contradiction handler
  const handleDiscoverContradiction = (contradiction) => {
    if (!discoveredContradictionIds.includes(contradiction.id)) {
      const next = [...discoveredContradictionIds, contradiction.id];
      setDiscoveredContradictionIds(next);
      triggerAchievement('contradiction_hunter');
    }
  };

  // Timeline handler
  const handleSolveTimeline = (isCorrect) => {
    setTimelineAttemptCount(prev => prev + 1);
    if (isCorrect) {
      setIsTimelineSolved(true);
      if (timelineAttemptCount === 0) {
        triggerAchievement('perfect_recall');
      }
    }
  };

  // Hint handler
  const handleUseHint = (hintTier) => {
    setHintsUsedCount(prev => prev + 1);
  };

  // Final deduction submit handler
  const handleSubmitDeductions = (deductionResult) => {
    const diffMultiplier = difficulty === 'Hard' ? 1.25 : difficulty === 'Medium' ? 1.0 : 0.8;

    const perf = evaluatePerformance({
      evidenceCount: activeMystery.evidence.length,
      examinedCount: examinedEvidenceIds.length,
      connectionsMade: discoveredConnectionIds.length,
      totalConnections: activeMystery.connections.length,
      timelineCorrect: isTimelineSolved,
      contradictionsFound: discoveredContradictionIds.length,
      totalContradictions: activeMystery.contradictions.length,
      deductionCorrectCount: deductionResult.correctCount,
      totalDeductions: deductionResult.totalCount,
      hintsUsedCount,
      secondsElapsed,
      difficultyMultiplier: diffMultiplier,
    });

    // Save record
    const updatedRecords = saveRecord({
      mysteryId: activeMystery.id,
      mysteryTitle: activeMystery.title,
      difficulty,
      finalScore: perf.finalScore,
      trustPercent: perf.trustPercent,
      grade: perf.grade,
      timeElapsed: secondsElapsed,
      hintsUsed: hintsUsedCount,
      questionsCorrect: deductionResult.correctCount,
    });
    setRecords(updatedRecords);

    // Achievements checks
    triggerAchievement('first_investigation');

    if (hintsUsedCount === 0) {
      triggerAchievement('no_doubt');
    }

    if (perf.trustPercent >= 90) {
      triggerAchievement('trust_worthy');
    }

    // Check all 5 mysteries solved
    if (MYSTERIES.every(m => updatedRecords.some(r => r.mysteryId === m.id))) {
      triggerAchievement('truth_seeker');
    }

    // Check S-ranks
    const sRanks = updatedRecords.filter(r => r.grade === 'S').length;
    if (sRanks >= 3) {
      triggerAchievement('memory_master');
    }

    // Clear active case from in-progress
    clearActiveCase();

    // Show reveal modal
    setRevealData({
      performance: perf,
      deductionResult,
    });
  };

  const handleReplayMystery = (mysteryId) => {
    const m = MYSTERIES.find(item => item.id === mysteryId) || activeMystery;
    setActiveMystery(m);
    setSecondsElapsed(0);
    setExaminedEvidenceIds([]);
    setPinnedEvidenceIds([]);
    setUserNotes({});
    setDiscoveredConnectionIds([]);
    setUnlockedFragmentIds([]);
    setDiscoveredContradictionIds([]);
    setIsTimelineSolved(false);
    setTimelineAttemptCount(0);
    setHintsUsedCount(0);
    setRevealData(null);
    setCurrentScreen('investigating');
    setActiveTab('evidence');
  };

  const handleSettingsSave = (newSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <GameShell
      title="ECHOES: The Memory Heist"
      subtitle="Single-Player Mystery Investigation • Neural Memory Vault"
      theme="midnight"
      score={currentScreen === 'investigating' ? `⏱ ${formatTimer(secondsElapsed)}` : undefined}
      onRestart={() => {
        if (currentScreen === 'investigating') {
          handleReplayMystery(activeMystery.id);
        }
      }}
    >
      <div className="echoes-container w-100">
        
        {/* ─── SCREEN 1: INTRO ─── */}
        {currentScreen === 'intro' && (
          <EchoesIntro
            hasActiveCase={Boolean(activeMystery)}
            onResumeActive={handleResumeActive}
            onStartNew={handleStartNewMystery}
            onOpenLibrary={() => setCurrentScreen('library')}
            onOpenRecords={() => setShowRecords(true)}
            onOpenAchievements={() => setShowAchievements(true)}
            onOpenSettings={() => setShowSettings(true)}
            onOpenHowToPlay={() => setShowHowToPlay(true)}
          />
        )}

        {/* ─── SCREEN 2: MYSTERY LIBRARY ─── */}
        {currentScreen === 'library' && (
          <MysteryLibrary
            records={records}
            onSelectMystery={handleSelectMysteryFromLibrary}
            onBack={() => setCurrentScreen('intro')}
          />
        )}

        {/* ─── SCREEN 3: CASE BRIEFING ─── */}
        {currentScreen === 'briefing' && activeMystery && (
          <CaseBriefing
            mystery={activeMystery}
            difficulty={difficulty}
            onDifficultyChange={setDifficulty}
            onStartInvestigation={handleBeginInvestigation}
            onBack={() => setCurrentScreen('library')}
          />
        )}

        {/* ─── SCREEN 4: INVESTIGATION WORKSPACE ─── */}
        {currentScreen === 'investigating' && activeMystery && (
          <div className="fade-in">
            {/* Top Case Navigation Bar */}
            <div className="echoes-card p-3 mb-4 d-flex flex-wrap justify-content-between align-items-center gap-3">
              <div className="d-flex align-items-center gap-3">
                <button
                  onClick={() => { playSound('click'); setCurrentScreen('library'); }}
                  className="btn btn-sm btn-midnight-secondary py-1 px-2"
                  title="Return to Library"
                >
                  <ArrowLeft size={16} />
                </button>
                <div>
                  <span className="badge bg-primary bg-opacity-25 text-info small me-2">
                    CASE #{activeMystery.number}
                  </span>
                  <strong className="text-white small">{activeMystery.title}</strong>
                  <span className="text-secondary small ms-2 d-none d-sm-inline" style={{ color: '#9EB5D6' }}>
                    • {difficulty}
                  </span>
                </div>
              </div>

              {/* Progress Summary Chips */}
              <div className="d-flex align-items-center gap-2 small">
                <span className="echoes-badge" style={{ fontSize: '0.72rem' }}>
                  <Eye size={12} /> {examinedEvidenceIds.length}/{activeMystery.evidence.length} Evidence
                </span>
                <span className="echoes-badge cyan" style={{ fontSize: '0.72rem' }}>
                  <Sparkles size={12} /> {unlockedFragmentIds.length}/{activeMystery.memoryFragments.length} Fragments
                </span>
              </div>
            </div>

            {/* Sub-Tabs Navigation Strip */}
            <div className="d-flex flex-wrap gap-2 mb-4 pb-2 border-bottom border-secondary border-opacity-25">
              <button
                onClick={() => { playSound('click'); setActiveTab('evidence'); }}
                className={`echoes-step-tab ${activeTab === 'evidence' ? 'active' : ''}`}
              >
                <Search size={15} /> 1. Evidence List ({activeMystery.evidence.length})
              </button>
              <button
                onClick={() => { playSound('click'); setActiveTab('board'); }}
                className={`echoes-step-tab ${activeTab === 'board' ? 'active' : ''}`}
              >
                <LinkIcon size={15} /> 2. Clue Board ({discoveredConnectionIds.length}/{activeMystery.connections.length})
              </button>
              <button
                onClick={() => { playSound('click'); setActiveTab('timeline'); }}
                className={`echoes-step-tab ${activeTab === 'timeline' ? 'active' : ''}`}
              >
                <Clock size={15} /> 3. Timeline {isTimelineSolved && '✓'}
              </button>
              <button
                onClick={() => { playSound('click'); setActiveTab('contradictions'); }}
                className={`echoes-step-tab ${activeTab === 'contradictions' ? 'active' : ''}`}
              >
                <AlertTriangle size={15} /> 4. Contradictions ({discoveredContradictionIds.length}/{activeMystery.contradictions.length})
              </button>
              <button
                onClick={() => { playSound('click'); setActiveTab('fragments'); }}
                className={`echoes-step-tab ${activeTab === 'fragments' ? 'active' : ''}`}
              >
                <Sparkles size={15} /> 5. Memory Fragments ({unlockedFragmentIds.length}/{activeMystery.memoryFragments.length})
              </button>
              <button
                onClick={() => { playSound('click'); setActiveTab('deduction'); }}
                className={`echoes-step-tab ${activeTab === 'deduction' ? 'active' : ''}`}
                style={{
                  border: activeTab === 'deduction' ? '1.5px solid #00E5FF' : '1px solid rgba(0, 229, 255, 0.4)',
                }}
              >
                <ShieldAlert size={15} /> 6. Final Deduction
              </button>
            </div>

            {/* Tab 1: Evidence Collection */}
            {activeTab === 'evidence' && (
              <EvidenceCollection
                evidenceList={activeMystery.evidence}
                examinedIds={examinedEvidenceIds}
                pinnedIds={pinnedEvidenceIds}
                userNotes={userNotes}
                onExamineEvidence={handleExamineEvidence}
                onTogglePin={handleTogglePin}
                onSaveNote={handleSaveNote}
              />
            )}

            {/* Tab 2: Evidence Correlation Board */}
            {activeTab === 'board' && (
              <EvidenceBoard
                evidenceList={activeMystery.evidence}
                connectionsList={activeMystery.connections}
                discoveredConnectionIds={discoveredConnectionIds}
                onMakeConnection={handleMakeConnection}
                userNotes={userNotes}
              />
            )}

            {/* Tab 3: Timeline Reconstruction */}
            {activeTab === 'timeline' && (
              <TimelineReconstruction
                timelineEvents={activeMystery.timelineEvents}
                isTimelineSolved={isTimelineSolved}
                onSolveTimeline={handleSolveTimeline}
              />
            )}

            {/* Tab 4: Contradiction Detection */}
            {activeTab === 'contradictions' && (
              <ContradictionDetector
                evidenceList={activeMystery.evidence}
                contradictionsList={activeMystery.contradictions}
                discoveredContradictionIds={discoveredContradictionIds}
                onDiscoverContradiction={handleDiscoverContradiction}
              />
            )}

            {/* Tab 5: Memory Fragments */}
            {activeTab === 'fragments' && (
              <MemoryFragmentViewer
                fragmentsList={activeMystery.memoryFragments}
                unlockedFragmentIds={unlockedFragmentIds}
              />
            )}

            {/* Tab 6: Final Deduction */}
            {activeTab === 'deduction' && (
              <FinalDeduction
                deductionQuestions={activeMystery.deductionQuestions}
                hintsData={activeMystery.hints}
                hintsUsed={hintsUsedCount}
                onUseHint={handleUseHint}
                onSubmitDeductions={handleSubmitDeductions}
              />
            )}
          </div>
        )}

        {/* ─── MODALS ─── */}
        {revealData && activeMystery && (
          <CaseRevealModal
            mystery={activeMystery}
            performance={revealData.performance}
            deductionResult={revealData.deductionResult}
            secondsElapsed={secondsElapsed}
            hintsUsedCount={hintsUsedCount}
            onReplay={() => handleReplayMystery(activeMystery.id)}
            onBackToLibrary={() => {
              setRevealData(null);
              setCurrentScreen('library');
            }}
          />
        )}

        {showAchievements && (
          <AchievementsModal
            unlockedIds={achievements}
            onClose={() => setShowAchievements(false)}
          />
        )}

        {showRecords && (
          <RecordsModal
            records={records}
            onReplayMystery={handleReplayMystery}
            onClose={() => setShowRecords(false)}
          />
        )}

        {showSettings && (
          <SettingsModal
            settings={settings}
            onSaveSettings={handleSettingsSave}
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
