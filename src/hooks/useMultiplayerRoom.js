import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  createRoom,
  joinRoom,
  subscribeToRoom,
  leaveRoom,
  determineMyRole,
} from '../services/firebase/multiplayerService';
import { getInitialGameState } from '../services/firebase/gameDefaults';
import { playSound } from '../utils/soundEffects';

export const useMultiplayerRoom = ({
  gameId,
  initialRoomCode,
  activeProfile,
  defaultLocalRole = 'local',
  onRoomUpdate,
  onJoinedRoom,
  onExitedRoom,
}) => {
  const navigate = useNavigate();
  const [roomCode, setRoomCode] = useState(initialRoomCode ? initialRoomCode.trim().toUpperCase() : null);
  const [roomData, setRoomData] = useState(null);
  const [myRole, setMyRole] = useState(defaultLocalRole);
  const [inputCode, setInputCode] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [onlineError, setOnlineError] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const onRoomUpdateRef = useRef(onRoomUpdate);
  const onJoinedRoomRef = useRef(onJoinedRoom);
  const profileRef = useRef(activeProfile);

  useEffect(() => {
    onRoomUpdateRef.current = onRoomUpdate;
  }, [onRoomUpdate]);

  useEffect(() => {
    onJoinedRoomRef.current = onJoinedRoom;
  }, [onJoinedRoom]);

  useEffect(() => {
    profileRef.current = activeProfile;
  }, [activeProfile]);

  // Sync URL prop changes
  useEffect(() => {
    if (initialRoomCode) {
      setRoomCode(initialRoomCode.trim().toUpperCase());
    }
  }, [initialRoomCode]);

  // Ensure session is joined/attached and subscribed whenever roomCode changes
  useEffect(() => {
    if (!roomCode) return;

    let cancelled = false;
    let unsubscribe = null;

    const attach = async () => {
      setIsConnecting(true);
      setOnlineError('');

      try {
        const joined = await joinRoom(roomCode, profileRef.current);
        if (cancelled) return;

        // If user entered a room belonging to a different game, send them straight to that game!
        if (joined.gameId && joined.gameId !== gameId) {
          navigate(`/adult/game/${joined.gameId}?room=${joined.roomCode}`, { replace: true });
          return;
        }

        const resolvedRole = determineMyRole(joined, joined.roomCode);
        setMyRole(resolvedRole);
        setRoomData(joined);
        onJoinedRoomRef.current?.(joined, resolvedRole);
        if (joined.gameState) {
          onRoomUpdateRef.current?.(joined);
        }

        unsubscribe = subscribeToRoom(joined.roomCode, (liveData) => {
          if (cancelled || !liveData) return;
          setRoomData(liveData);
          const nextRole = determineMyRole(liveData, liveData.roomCode);
          setMyRole(nextRole);
          onRoomUpdateRef.current?.(liveData);
        });
      } catch (err) {
        if (!cancelled) {
          setOnlineError(err.message || 'Could not connect to room.');
          setRoomCode(null);
          setMyRole(defaultLocalRole);
        }
      } finally {
        if (!cancelled) setIsConnecting(false);
      }
    };

    attach();

    return () => {
      cancelled = true;
      if (unsubscribe) unsubscribe();
    };
  }, [roomCode, gameId, navigate, defaultLocalRole]);

  const handleCreateOnlineRoom = useCallback(
    async (customInitialState) => {
      try {
        setIsConnecting(true);
        setOnlineError('');
        const initialState = customInitialState || getInitialGameState(gameId);
        const newRoom = await createRoom(gameId, profileRef.current, initialState);
        setMyRole('host');
        setRoomData(newRoom);
        setRoomCode(newRoom.roomCode);
        if (typeof window !== 'undefined') {
          window.history.replaceState(null, '', `${window.location.pathname}?room=${newRoom.roomCode}`);
        }
        onJoinedRoomRef.current?.(newRoom, 'host');
        onRoomUpdateRef.current?.(newRoom);
        playSound('success');
        return newRoom;
      } catch (err) {
        setOnlineError(err.message || 'Could not create online room.');
        return null;
      } finally {
        setIsConnecting(false);
      }
    },
    [gameId]
  );

  const handleJoinOnlineRoom = useCallback(
    async (codeOrEvent) => {
      let targetCode = inputCode;
      if (codeOrEvent && typeof codeOrEvent === 'object' && codeOrEvent.preventDefault) {
        codeOrEvent.preventDefault();
      } else if (typeof codeOrEvent === 'string') {
        targetCode = codeOrEvent;
      }

      const cleaned = (targetCode || '').trim().toUpperCase();
      if (!cleaned) return null;

      try {
        setIsConnecting(true);
        setOnlineError('');
        const joined = await joinRoom(cleaned, profileRef.current);

        if (joined.gameId && joined.gameId !== gameId) {
          navigate(`/adult/game/${joined.gameId}?room=${joined.roomCode}`);
          return joined;
        }

        const resolvedRole = determineMyRole(joined, joined.roomCode);
        setMyRole(resolvedRole);
        setRoomData(joined);
        setRoomCode(joined.roomCode);
        setInputCode('');
        if (typeof window !== 'undefined') {
          window.history.replaceState(null, '', `${window.location.pathname}?room=${joined.roomCode}`);
        }
        onJoinedRoomRef.current?.(joined, resolvedRole);
        onRoomUpdateRef.current?.(joined);
        playSound('success');
        return joined;
      } catch (err) {
        setOnlineError(err.message || 'Could not join room.');
        return null;
      } finally {
        setIsConnecting(false);
      }
    },
    [gameId, inputCode, navigate]
  );

  const handleExitRoom = useCallback(async () => {
    const activeCode = roomCode;
    const role = myRole;
    setRoomCode(null);
    setRoomData(null);
    setMyRole(defaultLocalRole);
    setOnlineError('');
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', window.location.pathname);
    }
    if (activeCode) {
      await leaveRoom(activeCode, role).catch(() => {});
    }
    onExitedRoom?.();
  }, [roomCode, myRole, defaultLocalRole, onExitedRoom]);

  const handleCopyCode = useCallback(() => {
    if (!roomCode) return;
    navigator.clipboard?.writeText(roomCode).catch(() => {});
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
    playSound('pop');
  }, [roomCode]);

  const handleCopyInviteLink = useCallback(() => {
    if (!roomCode) return;
    const url = `${window.location.origin}/adult/game/${gameId}?room=${roomCode}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
    playSound('pop');
  }, [roomCode, gameId]);

  const isGuestReady = Boolean(roomData?.guest && roomData.guest.connected !== false);

  return {
    roomCode,
    roomData,
    myRole,
    inputCode,
    setInputCode,
    isConnecting,
    onlineError,
    setOnlineError,
    copiedCode,
    copiedLink,
    isGuestReady,
    handleCreateOnlineRoom,
    handleJoinOnlineRoom,
    handleExitRoom,
    handleCopyCode,
    handleCopyInviteLink,
  };
};
