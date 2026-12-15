import type {
  MatchState,
  MoveStep,
  PlayerColor,
  TurnSnapshot,
  WinType,
} from './types';

export const WHITE_BAR = 25;
export const WHITE_OFF = 0;
export const BLACK_BAR = 0;
export const BLACK_OFF = 25;

export function opponentOf(player: PlayerColor): PlayerColor {
  return player === 'white' ? 'black' : 'white';
}

export function barIndexOf(player: PlayerColor): number {
  return player === 'white' ? WHITE_BAR : BLACK_BAR;
}

export function offIndexOf(player: PlayerColor): number {
  return player === 'white' ? WHITE_OFF : BLACK_OFF;
}

export function createStandardPoints(): number[] {
  const points = new Array<number>(26).fill(0);
  // White moves 24 -> 1 (Home: 1..6)
  points[24] = 2;
  points[13] = 5;
  points[8] = 3;
  points[6] = 5;

  // Black moves 1 -> 24 (Home: 19..24)
  points[1] = -2;
  points[12] = -5;
  points[17] = -3;
  points[19] = -5;

  return points;
}

export function createInitialMatch(targetScore = 3): MatchState {
  return {
    points: createStandardPoints(),
    bar: { white: 0, black: 0 },
    borneOff: { white: 0, black: 0 },
    turn: 'white',
    phase: 'opening',
    dice: null,
    remainingDice: [],
    openingRoll: null,
    turnStartSnapshot: null,
    turnMoves: [],
    noMovesBlocked: false,
    cubeValue: 1,
    cubeOwner: null,
    pendingDoubleFrom: null,
    isCrawfordGame: false,
    crawfordUsed: false,
    targetScore,
    scores: { white: 0, black: 0 },
    roundNumber: 1,
    lastRoundResult: null,
    lastMove: null,
    moveSeq: 0,
    turnId: 1,
    rolledTurnId: 0,
  };
}

export function createNextRound(prev: MatchState): MatchState {
  // Official Crawford Rule: if match >= 3 pts and either player reaches targetScore - 1
  // for the first time, doubling cube is locked for this single Crawford game.
  const someoneAtMatchPoint =
    prev.targetScore >= 3 &&
    (prev.scores.white === prev.targetScore - 1 ||
      prev.scores.black === prev.targetScore - 1);
  const triggerCrawford = !prev.crawfordUsed && someoneAtMatchPoint;
  const crawfordUsed = prev.crawfordUsed || triggerCrawford;

  return {
    ...createInitialMatch(prev.targetScore),
    scores: { ...prev.scores },
    roundNumber: prev.roundNumber + 1,
    isCrawfordGame: triggerCrawford,
    crawfordUsed,
    moveSeq: prev.moveSeq,
    turnId: prev.turnId + 1,
    rolledTurnId: 0,
  };
}

export function cloneSnapshot(state: MatchState): TurnSnapshot {
  return {
    points: [...state.points],
    bar: { ...state.bar },
    borneOff: { ...state.borneOff },
    remainingDice: [...state.remainingDice],
  };
}

export function countAtPoint(
  points: number[],
  point: number,
  player: PlayerColor
): number {
  if (point < 1 || point > 24) return 0;
  const val = points[point];
  return player === 'white' ? (val > 0 ? val : 0) : val < 0 ? -val : 0;
}

export function isPointOpenFor(
  points: number[],
  point: number,
  player: PlayerColor
): boolean {
  if (point < 1 || point > 24) return false;
  const opp = opponentOf(player);
  return countAtPoint(points, point, opp) <= 1;
}

export function isPointBlotFor(
  points: number[],
  point: number,
  player: PlayerColor
): boolean {
  if (point < 1 || point > 24) return false;
  const opp = opponentOf(player);
  return countAtPoint(points, point, opp) === 1;
}

export function allCheckersInHome(
  points: number[],
  bar: { white: number; black: number },
  player: PlayerColor
): boolean {
  if (bar[player] > 0) return false;
  if (player === 'white') {
    for (let p = 7; p <= 24; p++) {
      if (points[p] > 0) return false;
    }
    return true;
  } else {
    for (let p = 1; p <= 18; p++) {
      if (points[p] < 0) return false;
    }
    return true;
  }
}

export function highestOccupiedHomePoint(
  points: number[],
  player: PlayerColor
): number {
  if (player === 'white') {
    for (let p = 6; p >= 1; p--) {
      if (points[p] > 0) return p;
    }
    return 0;
  } else {
    for (let p = 19; p <= 24; p++) {
      if (points[p] < 0) return p;
    }
    return 0;
  }
}

export function getPipCount(
  state: Pick<MatchState, 'points' | 'bar'>,
  player: PlayerColor
): number {
  let pips = 0;
  if (player === 'white') {
    pips += state.bar.white * 25;
    for (let p = 1; p <= 24; p++) {
      if (state.points[p] > 0) {
        pips += state.points[p] * p;
      }
    }
  } else {
    pips += state.bar.black * 25;
    for (let p = 1; p <= 24; p++) {
      if (state.points[p] < 0) {
        pips += -state.points[p] * (25 - p);
      }
    }
  }
  return pips;
}

/**
 * Generates all immediately legal single-die moves for `player` using `die`,
 * ignoring higher-order multi-die constraints (those are enforced by `getMaxLegalMoves`).
 */
export function getRawLegalSingleMoves(
  points: number[],
  bar: { white: number; black: number },
  player: PlayerColor,
  die: number
): MoveStep[] {
  const moves: MoveStep[] = [];
  const barIdx = barIndexOf(player);
  const offIdx = offIndexOf(player);

  // Rule 1: If player has any checker on the bar, MUST enter from bar first.
  if (bar[player] > 0) {
    const dest = player === 'white' ? 25 - die : die;
    if (isPointOpenFor(points, dest, player)) {
      moves.push({
        from: barIdx,
        to: dest,
        die,
        isHit: isPointBlotFor(points, dest, player),
      });
    }
    return moves;
  }

  const canBearOff = allCheckersInHome(points, bar, player);
  const highestHome = canBearOff ? highestOccupiedHomePoint(points, player) : 0;

  for (let p = 1; p <= 24; p++) {
    if (countAtPoint(points, p, player) === 0) continue;

    if (player === 'white') {
      const target = p - die;
      if (target >= 1) {
        if (isPointOpenFor(points, target, 'white')) {
          moves.push({
            from: p,
            to: target,
            die,
            isHit: isPointBlotFor(points, target, 'white'),
          });
        }
      } else if (canBearOff) {
        // Exact bear-off OR overshoot from highest occupied home point
        if (target === 0 || (target < 0 && p === highestHome)) {
          moves.push({
            from: p,
            to: offIdx,
            die,
            isHit: false,
          });
        }
      }
    } else {
      const target = p + die;
      if (target <= 24) {
        if (isPointOpenFor(points, target, 'black')) {
          moves.push({
            from: p,
            to: target,
            die,
            isHit: isPointBlotFor(points, target, 'black'),
          });
        }
      } else if (canBearOff) {
        // Black home is 19..24; distance to off is (25 - p)
        // Overshoot allowed if p is the furthest checker from off (lowest index in 19..24)
        if (target === 25 || (target > 25 && p === highestHome)) {
          moves.push({
            from: p,
            to: offIdx,
            die,
            isHit: false,
          });
        }
      }
    }
  }

  return moves;
}

interface SimBoard {
  points: number[];
  bar: { white: number; black: number };
  borneOff: { white: number; black: number };
}

function applyMoveOnSim(
  board: SimBoard,
  player: PlayerColor,
  move: MoveStep
): SimBoard {
  const points = [...board.points];
  const bar = { ...board.bar };
  const borneOff = { ...board.borneOff };
  const opp = opponentOf(player);
  const sign = player === 'white' ? 1 : -1;

  if (move.from === barIndexOf(player)) {
    bar[player] -= 1;
  } else {
    points[move.from] -= sign;
  }

  if (move.to === offIndexOf(player)) {
    borneOff[player] += 1;
  } else {
    if (countAtPoint(points, move.to, opp) === 1) {
      points[move.to] = 0;
      bar[opp] += 1;
    }
    points[move.to] += sign;
  }

  return { points, bar, borneOff };
}

function removeOneDie(dice: number[], die: number): number[] {
  const idx = dice.indexOf(die);
  if (idx === -1) return dice;
  return [...dice.slice(0, idx), ...dice.slice(idx + 1)];
}

function boardSignature(board: SimBoard, remainingDice: number[]): string {
  const sortedDice = [...remainingDice].sort((a, b) => a - b).join(',');
  return `${board.points.join(',')}|${board.bar.white},${board.bar.black}|${board.borneOff.white},${board.borneOff.black}|${sortedDice}`;
}

/**
 * Official tournament Backgammon legal move filter:
 * 1. Must play the maximum possible number of dice from the current state.
 * 2. If only 1 of 2 distinct remaining dice can be played (max depth = 1),
 *    the player MUST play the higher die.
 */
export function getMaxLegalMoves(
  state: Pick<MatchState, 'points' | 'bar' | 'borneOff' | 'remainingDice'>,
  player: PlayerColor
): MoveStep[] {
  const remaining = state.remainingDice;
  if (remaining.length === 0) return [];

  const uniqueDice = Array.from(new Set(remaining));
  const memo = new Map<string, number>();

  function maxPlayableCount(board: SimBoard, dice: number[]): number {
    if (dice.length === 0 || board.borneOff[player] === 15) return 0;
    const key = boardSignature(board, dice);
    const cached = memo.get(key);
    if (cached !== undefined) return cached;

    let best = 0;
    const distinct = Array.from(new Set(dice));
    for (const d of distinct) {
      const candidates = getRawLegalSingleMoves(board.points, board.bar, player, d);
      for (const m of candidates) {
        const nextBoard = applyMoveOnSim(board, player, m);
        const nextDice = removeOneDie(dice, d);
        const count = 1 + maxPlayableCount(nextBoard, nextDice);
        if (count > best) {
          best = count;
          if (best === dice.length) {
            memo.set(key, best);
            return best;
          }
        }
      }
    }

    memo.set(key, best);
    return best;
  }

  const rootBoard: SimBoard = {
    points: state.points,
    bar: state.bar,
    borneOff: state.borneOff,
  };

  interface ScoredCandidate {
    move: MoveStep;
    totalPlayable: number;
  }

  const allScored: ScoredCandidate[] = [];
  let globalMax = 0;

  for (const d of uniqueDice) {
    const raw = getRawLegalSingleMoves(state.points, state.bar, player, d);
    for (const m of raw) {
      const nextBoard = applyMoveOnSim(rootBoard, player, m);
      const nextDice = removeOneDie(remaining, d);
      const total = 1 + maxPlayableCount(nextBoard, nextDice);
      if (total > globalMax) globalMax = total;
      allScored.push({ move: m, totalPlayable: total });
    }
  }

  if (globalMax === 0) return [];

  let bestMoves = allScored
    .filter((c) => c.totalPlayable === globalMax)
    .map((c) => c.move);

  // Rule 2: If only 1 die can be played out of 2 distinct remaining dice, MUST use the higher die.
  if (globalMax === 1 && uniqueDice.length === 2) {
    const maxDie = Math.max(...bestMoves.map((m) => m.die));
    bestMoves = bestMoves.filter((m) => m.die === maxDie);
  }

  // Deduplicate identical (from, to) when multiple dice produce the same bear-off target
  // Keep the smaller die if bearing off? Actually in official rules either die is valid if max depth is equal,
  // but keeping distinct (from, to, die) sorted by die ascending makes selection clean.
  return bestMoves;
}

export function evaluateWinType(
  state: Pick<MatchState, 'points' | 'bar' | 'borneOff'>,
  winner: PlayerColor
): WinType {
  const loser = opponentOf(winner);
  if (state.borneOff[loser] > 0) return 'normal';

  // Loser has 0 checkers borne off -> at least Gammon (مارس)
  if (state.bar[loser] > 0) return 'backgammon';

  // Check if loser still has any checker inside winner's home board
  if (winner === 'white') {
    for (let p = 1; p <= 6; p++) {
      if (state.points[p] < 0) return 'backgammon';
    }
  } else {
    for (let p = 19; p <= 24; p++) {
      if (state.points[p] > 0) return 'backgammon';
    }
  }

  return 'gammon';
}

export function winTypeMultiplier(winType: WinType): number {
  if (winType === 'backgammon') return 3;
  if (winType === 'gammon') return 2;
  return 1;
}

export function rollDieRandom(): number {
  return Math.floor(Math.random() * 6) + 1;
}

export function applyOpeningRoll(
  state: MatchState,
  whiteDie: number,
  blackDie: number
): MatchState {
  if (whiteDie === blackDie) {
    return {
      ...state,
      phase: 'opening',
      openingRoll: { white: whiteDie, black: blackDie, tied: true },
      dice: [whiteDie, blackDie],
      remainingDice: [],
    };
  }

  const starter: PlayerColor = whiteDie > blackDie ? 'white' : 'black';
  const dice: [number, number] = [whiteDie, blackDie];
  const remainingDice = [whiteDie, blackDie];

  const base: MatchState = {
    ...state,
    turn: starter,
    phase: 'moving',
    dice,
    remainingDice,
    openingRoll: { white: whiteDie, black: blackDie, tied: false },
    turnMoves: [],
    noMovesBlocked: false,
    rolledTurnId: state.turnId,
  };

  return {
    ...base,
    turnStartSnapshot: cloneSnapshot(base),
  };
}

export function applyRollDice(
  state: MatchState,
  d1: number,
  d2: number
): MatchState {
  // Strict ironclad guard: cannot roll unless in rolling phase AND not already rolled this turn!
  if (state.phase !== 'rolling' || state.rolledTurnId === state.turnId) {
    return state;
  }
  const remainingDice = d1 === d2 ? [d1, d1, d1, d1] : [d1, d2];

  const next: MatchState = {
    ...state,
    phase: 'moving',
    dice: [d1, d2],
    remainingDice,
    turnMoves: [],
    noMovesBlocked: false,
    rolledTurnId: state.turnId,
  };

  const snapshot = cloneSnapshot(next);
  const legal = getMaxLegalMoves(next, next.turn);

  return {
    ...next,
    turnStartSnapshot: snapshot,
    noMovesBlocked: legal.length === 0,
  };
}

export function applyMove(state: MatchState, move: MoveStep): MatchState {
  if (state.phase !== 'moving') return state;

  const legal = getMaxLegalMoves(state, state.turn);
  const matched = legal.find(
    (m) => m.from === move.from && m.to === move.to && m.die === move.die
  );
  if (!matched) return state;

  const player = state.turn;
  const sim = applyMoveOnSim(
    { points: state.points, bar: state.bar, borneOff: state.borneOff },
    player,
    matched
  );
  const remainingDice = removeOneDie(state.remainingDice, matched.die);
  const nextSeq = state.moveSeq + 1;

  // Check if player just bore off all 15 checkers!
  if (sim.borneOff[player] === 15) {
    const winType = evaluateWinType(sim, player);
    const pointsAwarded = state.cubeValue * winTypeMultiplier(winType);
    const nextScores = {
      ...state.scores,
      [player]: state.scores[player] + pointsAwarded,
    };
    const matchOver = nextScores[player] >= state.targetScore;

    return {
      ...state,
      points: sim.points,
      bar: sim.bar,
      borneOff: sim.borneOff,
      remainingDice: [],
      turnMoves: [...state.turnMoves, matched],
      phase: matchOver ? 'match_over' : 'round_over',
      scores: nextScores,
      lastRoundResult: {
        winner: player,
        winType,
        pointsAwarded,
        matchOver,
        matchWinner: matchOver ? player : null,
      },
      lastMove: {
        from: matched.from,
        to: matched.to,
        player,
        isHit: matched.isHit,
        seq: nextSeq,
      },
      moveSeq: nextSeq,
      noMovesBlocked: false,
    };
  }

  const nextState: MatchState = {
    ...state,
    points: sim.points,
    bar: sim.bar,
    borneOff: sim.borneOff,
    remainingDice,
    turnMoves: [...state.turnMoves, matched],
    lastMove: {
      from: matched.from,
      to: matched.to,
      player,
      isHit: matched.isHit,
      seq: nextSeq,
    },
    moveSeq: nextSeq,
    noMovesBlocked: false,
  };

  return nextState;
}

export function undoLastMove(state: MatchState): MatchState {
  if (
    state.phase !== 'moving' ||
    !state.turnStartSnapshot ||
    state.turnMoves.length === 0
  ) {
    return state;
  }

  const keepMoves = state.turnMoves.slice(0, -1);
  let rebuilt: MatchState = {
    ...state,
    points: [...state.turnStartSnapshot.points],
    bar: { ...state.turnStartSnapshot.bar },
    borneOff: { ...state.turnStartSnapshot.borneOff },
    remainingDice: [...state.turnStartSnapshot.remainingDice],
    turnMoves: [],
    noMovesBlocked: false,
    lastMove: null,
  };

  for (const m of keepMoves) {
    rebuilt = applyMove(rebuilt, m);
  }

  return rebuilt;
}

export function undoAllTurnMoves(state: MatchState): MatchState {
  if (
    state.phase !== 'moving' ||
    !state.turnStartSnapshot ||
    state.turnMoves.length === 0
  ) {
    return state;
  }

  return {
    ...state,
    points: [...state.turnStartSnapshot.points],
    bar: { ...state.turnStartSnapshot.bar },
    borneOff: { ...state.turnStartSnapshot.borneOff },
    remainingDice: [...state.turnStartSnapshot.remainingDice],
    turnMoves: [],
    noMovesBlocked: false,
    lastMove: null,
  };
}

export function swapDiceOrder(state: MatchState): MatchState {
  if (state.phase !== 'moving' || !state.dice) return state;
  const [a, b] = state.dice;
  if (a === b) return state;
  const nextRemaining =
    state.remainingDice.length === 2
      ? [state.remainingDice[1], state.remainingDice[0]]
      : state.remainingDice;
  return {
    ...state,
    dice: [b, a],
    remainingDice: nextRemaining,
  };
}

export function canConfirmTurn(state: MatchState): boolean {
  if (state.phase !== 'moving') return false;
  return getMaxLegalMoves(state, state.turn).length === 0;
}

export function confirmTurn(state: MatchState): MatchState {
  if (!canConfirmTurn(state)) return state;
  return {
    ...state,
    turn: opponentOf(state.turn),
    phase: 'rolling',
    dice: null,
    remainingDice: [],
    turnStartSnapshot: null,
    turnMoves: [],
    noMovesBlocked: false,
    turnId: state.turnId + 1,
  };
}

export function canOfferDouble(state: MatchState, player: PlayerColor): boolean {
  if (state.phase !== 'rolling') return false;
  if (state.isCrawfordGame) return false;
  if (state.turn !== player) return false;
  if (state.cubeValue >= 64) return false;
  if (state.cubeOwner !== null && state.cubeOwner !== player) return false;
  return true;
}

export function resignRound(state: MatchState, resigner: PlayerColor): MatchState {
  if (state.phase === 'round_over' || state.phase === 'match_over') return state;
  const winner = opponentOf(resigner);
  const pointsAwarded = state.cubeValue;
  const nextScores = {
    ...state.scores,
    [winner]: state.scores[winner] + pointsAwarded,
  };
  const matchOver = nextScores[winner] >= state.targetScore;
  return {
    ...state,
    phase: matchOver ? 'match_over' : 'round_over',
    pendingDoubleFrom: null,
    remainingDice: [],
    scores: nextScores,
    lastRoundResult: {
      winner,
      winType: 'normal',
      pointsAwarded,
      byResign: true,
      matchOver,
      matchWinner: matchOver ? winner : null,
    },
  };
}

export function offerDouble(state: MatchState, player: PlayerColor): MatchState {
  if (!canOfferDouble(state, player)) return state;
  return {
    ...state,
    phase: 'doubling_offer',
    pendingDoubleFrom: player,
  };
}

export function respondToDouble(state: MatchState, accept: boolean): MatchState {
  if (state.phase !== 'doubling_offer' || !state.pendingDoubleFrom) {
    return state;
  }

  const offerer = state.pendingDoubleFrom;
  const responder = opponentOf(offerer);

  if (accept) {
    return {
      ...state,
      phase: 'rolling',
      cubeValue: state.cubeValue * 2,
      cubeOwner: responder,
      pendingDoubleFrom: null,
    };
  }

  // Responder drops -> offerer wins current cubeValue points
  const pointsAwarded = state.cubeValue;
  const nextScores = {
    ...state.scores,
    [offerer]: state.scores[offerer] + pointsAwarded,
  };
  const matchOver = nextScores[offerer] >= state.targetScore;

  return {
    ...state,
    phase: matchOver ? 'match_over' : 'round_over',
    pendingDoubleFrom: null,
    scores: nextScores,
    lastRoundResult: {
      winner: offerer,
      winType: 'normal',
      pointsAwarded,
      byDrop: true,
      matchOver,
      matchWinner: matchOver ? offerer : null,
    },
  };
}

export interface TargetMoveChain {
  to: number;
  steps: MoveStep[];
  totalPips: number;
  hitsAny: boolean;
}

/**
 * Finds all reachable destinations for a SINGLE checker starting at `from`,
 * including 1-die moves AND legal chained multi-die moves (e.g. die1 + die2,
 * or 2x/3x/4x doubles on the same checker) so mobile users can move a checker
 * across multiple dice in a single tap!
 */
export function getCombinedTargetsFrom(
  state: MatchState,
  from: number
): Map<number, TargetMoveChain> {
  const result = new Map<number, TargetMoveChain>();
  if (state.phase !== 'moving') return result;

  const player = state.turn;
  const offIdx = offIndexOf(player);

  function explore(
    curState: MatchState,
    curPos: number,
    path: MoveStep[]
  ): void {
    if (curState.phase !== 'moving' || curPos === offIdx) return;
    const legal = getMaxLegalMoves(curState, player);
    const fromHere = legal.filter((m) => m.from === curPos);

    for (const step of fromHere) {
      const nextPath = [...path, step];
      const nextState = applyMove(curState, step);
      const totalPips = nextPath.reduce((acc, s) => acc + s.die, 0);
      const hitsAny = nextPath.some((s) => s.isHit);

      const existing = result.get(step.to);
      // Prefer shorter step count; if equal steps, prefer hitting a blot or smaller die
      if (
        !existing ||
        nextPath.length < existing.steps.length ||
        (nextPath.length === existing.steps.length && hitsAny && !existing.hitsAny)
      ) {
        result.set(step.to, {
          to: step.to,
          steps: nextPath,
          totalPips,
          hitsAny,
        });
      }

      if (step.to !== offIdx && nextState.phase === 'moving') {
        explore(nextState, step.to, nextPath);
      }
    }
  }

  explore(state, from, []);
  return result;
}

