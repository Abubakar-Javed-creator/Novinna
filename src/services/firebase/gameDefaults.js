// Canonical game definitions, initial states, and sparse-array normalizers
// Ensures boards remain intact across Vite Relay, WebRTC DataChannels, and Firebase RTDB.

export const MULTIPLAYER_GAME_LIST = [
  { id: 'tic-tac-toe', title: 'Tic Tac Toe' },
  { id: 'connect-four', title: 'Connect Four' },
  { id: 'chess', title: 'Chess' },
  { id: 'checkers', title: 'Checkers' },
  { id: 'battleship', title: 'Battleship' },
  { id: 'rock-paper-scissors', title: 'Rock Paper Scissors' },
  { id: 'dots-and-boxes', title: 'Dots & Boxes' },
];

export const INITIAL_CHESS_BOARD = [
  ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'],
  ['p', 'p', 'p', 'p', 'p', 'p', 'p', 'p'],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  ['P', 'P', 'P', 'P', 'P', 'P', 'P', 'P'],
  ['R', 'N', 'B', 'Q', 'K', 'B', 'N', 'R'],
];

export const INITIAL_CHECKERS_BOARD = [
  [null, 'w', null, 'w', null, 'w', null, 'w'],
  ['w', null, 'w', null, 'w', null, 'w', null],
  [null, 'w', null, 'w', null, 'w', null, 'w'],
  [null, null, null, null, null, null, null, null],
  [null, null, null, null, null, null, null, null],
  ['r', null, 'r', null, 'r', null, 'r', null],
  [null, 'r', null, 'r', null, 'r', null, 'r'],
  ['r', null, 'r', null, 'r', null, 'r', null],
];

const makeMatrix = (rows, cols, defaultVal = null) =>
  Array.from({ length: rows }, () => Array(cols).fill(defaultVal));

const normalizeMatrix = (raw, rows, cols, defaultVal = null) => {
  const result = makeMatrix(rows, cols, defaultVal);
  if (!raw) return result;
  for (let r = 0; r < rows; r++) {
    const row = raw[r];
    if (!row) continue;
    for (let c = 0; c < cols; c++) {
      if (row[c] !== undefined) {
        result[r][c] = row[c];
      }
    }
  }
  return result;
};

const normalizeArray = (raw, length, defaultVal = null) => {
  const result = Array(length).fill(defaultVal);
  if (!raw) return result;
  for (let i = 0; i < length; i++) {
    if (raw[i] !== undefined) {
      result[i] = raw[i];
    }
  }
  return result;
};

export const getInitialGameState = (gameId) => {
  switch (gameId) {
    case 'tic-tac-toe':
      return {
        board: Array(9).fill(null),
        currentTurn: 'X',
        winner: null,
        winningLine: null,
        isDraw: false,
      };
    case 'connect-four':
      return {
        board: makeMatrix(6, 7, null),
        currentTurn: 'red',
        winner: null,
        winningCells: [],
      };
    case 'chess':
      return {
        board: INITIAL_CHESS_BOARD.map((r) => [...r]),
        turn: 'white',
        winner: null,
        capturedWhite: [],
        capturedBlack: [],
      };
    case 'checkers':
      return {
        board: INITIAL_CHECKERS_BOARD.map((r) => [...r]),
        turn: 'red',
        winner: null,
      };
    case 'battleship':
      return {
        hostShots: [],
        guestShots: [],
        turn: 'host',
        winner: null,
      };
    case 'rock-paper-scissors':
      return {
        choices: { host: null, guest: null },
        revealed: false,
        roundResult: null,
        scores: { player: 0, opponent: 0 },
        currentRound: 1,
        matchWinner: null,
      };
    case 'dots-and-boxes':
      return {
        hLines: makeMatrix(5, 4, false),
        vLines: makeMatrix(4, 5, false),
        boxes: makeMatrix(4, 4, null),
        scores: { p1: 0, p2: 0 },
        currentTurn: 'p1',
        winner: null,
      };
    default:
      return {};
  }
};

export const normalizeGameState = (gameId, gs) => {
  if (!gs) return getInitialGameState(gameId);
  switch (gameId) {
    case 'tic-tac-toe':
      return {
        board: normalizeArray(gs.board, 9, null),
        currentTurn: gs.currentTurn || 'X',
        winner: gs.winner || null,
        winningLine: Array.isArray(gs.winningLine) ? gs.winningLine : null,
        isDraw: Boolean(gs.isDraw),
      };
    case 'connect-four':
      return {
        board: normalizeMatrix(gs.board, 6, 7, null),
        currentTurn: gs.currentTurn || 'red',
        winner: gs.winner || null,
        winningCells: Array.isArray(gs.winningCells) ? gs.winningCells : [],
      };
    case 'chess':
      return {
        board: normalizeMatrix(gs.board, 8, 8, null),
        turn: gs.turn || 'white',
        winner: gs.winner || null,
        capturedWhite: Array.isArray(gs.capturedWhite) ? gs.capturedWhite : [],
        capturedBlack: Array.isArray(gs.capturedBlack) ? gs.capturedBlack : [],
      };
    case 'checkers':
      return {
        board: normalizeMatrix(gs.board, 8, 8, null),
        turn: gs.turn || 'red',
        winner: gs.winner || null,
      };
    case 'battleship':
      return {
        hostShots: Array.isArray(gs.hostShots) ? gs.hostShots : [],
        guestShots: Array.isArray(gs.guestShots) ? gs.guestShots : [],
        turn: gs.turn || 'host',
        winner: gs.winner || null,
      };
    case 'rock-paper-scissors':
      return {
        choices: {
          host: gs.choices?.host || null,
          guest: gs.choices?.guest || null,
        },
        revealed: Boolean(gs.revealed),
        roundResult: gs.roundResult || null,
        scores: {
          player: gs.scores?.player ?? 0,
          opponent: gs.scores?.opponent ?? 0,
        },
        currentRound: gs.currentRound || 1,
        matchWinner: gs.matchWinner || null,
      };
    case 'dots-and-boxes':
      return {
        hLines: normalizeMatrix(gs.hLines, 5, 4, false),
        vLines: normalizeMatrix(gs.vLines, 4, 5, false),
        boxes: normalizeMatrix(gs.boxes, 4, 4, null),
        scores: {
          p1: gs.scores?.p1 ?? 0,
          p2: gs.scores?.p2 ?? 0,
        },
        currentTurn: gs.currentTurn || 'p1',
        winner: gs.winner || null,
      };
    default:
      return gs;
  }
};
