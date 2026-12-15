import {
  applyMove,
  countAtPoint,
  getMaxLegalMoves,
  getPipCount,
  opponentOf,
} from './backgammon';
import type { BotDifficulty, MatchState, MoveStep, PlayerColor } from './types';

interface TurnCandidate {
  moves: MoveStep[];
  finalState: MatchState;
  score: number;
}

function stateKey(state: MatchState): string {
  return `${state.points.join(',')}|${state.bar.white},${state.bar.black}|${state.borneOff.white},${state.borneOff.black}`;
}

/**
 * Heuristic evaluation of a board position from `player`'s perspective.
 * Higher is better for `player`.
 */
export function evaluatePosition(
  state: MatchState,
  player: PlayerColor
): number {
  const opp = opponentOf(player);

  if (state.borneOff[player] === 15) return 100_000;
  if (state.borneOff[opp] === 15) return -100_000;

  let score = 0;

  // 1. Pip race advantage
  const myPips = getPipCount(state, player);
  const oppPips = getPipCount(state, opp);
  score += (oppPips - myPips) * 1.15;

  // 2. Borne off bonus
  score += state.borneOff[player] * 18;

  // 3. Opponent checkers on bar (huge advantage, especially with home points made)
  let myHomeMade = 0;
  for (let i = 0; i < 6; i++) {
    const p = player === 'white' ? i + 1 : 24 - i;
    if (countAtPoint(state.points, p, player) >= 2) {
      myHomeMade++;
    }
  }
  score += state.bar[opp] * (28 + myHomeMade * 8);
  score -= state.bar[player] * 36;

  // 4. Made points, golden points, prime chains, and blot vulnerability
  let consecutiveMade = 0;
  let maxPrime = 0;

  // Determine furthest opponent checker to see if we're in pure race (no contact)
  let contactExists = state.bar[player] > 0 || state.bar[opp] > 0;
  if (!contactExists) {
    let myBack = player === 'white' ? 1 : 24;
    let oppFront = player === 'white' ? 24 : 1;
    for (let p = 1; p <= 24; p++) {
      if (countAtPoint(state.points, p, player) > 0) {
        if (player === 'white' && p > myBack) myBack = p;
        if (player === 'black' && p < myBack) myBack = p;
      }
      if (countAtPoint(state.points, p, opp) > 0) {
        if (player === 'white' && p < oppFront) oppFront = p;
        if (player === 'black' && p > oppFront) oppFront = p;
      }
    }
    contactExists = player === 'white' ? myBack > oppFront : myBack < oppFront;
  }

  for (let p = 1; p <= 24; p++) {
    const count = countAtPoint(state.points, p, player);
    const distFromHome = player === 'white' ? p : 25 - p; // 1..6 = home, 7 = bar, 19..24 = opp home

    if (count >= 2) {
      consecutiveMade++;
      if (consecutiveMade > maxPrime) maxPrime = consecutiveMade;

      // Strategic point values
      if (distFromHome === 5) score += 20; // Golden 5-point
      else if (distFromHome === 7) score += 16; // Bar point
      else if (distFromHome === 4) score += 15;
      else if (distFromHome === 3 || distFromHome === 6) score += 12;
      else if (distFromHome === 2 || distFromHome === 8) score += 9;
      else if (distFromHome >= 19 && distFromHome <= 22) score += 14; // Strong defensive anchor
      else score += 5;

      // Slight penalty for over-stacking > 5 checkers on one point during contact
      if (contactExists && count > 5) {
        score -= (count - 5) * 3.5;
      }
    } else {
      consecutiveMade = 0;
      if (count === 1 && contactExists) {
        // Compute direct shot danger (1..6 pips ahead)
        let directThreats = 0;
        for (let d = 1; d <= 6; d++) {
          const attackerPoint = player === 'white' ? p - d : p + d;
          if (
            attackerPoint >= 1 &&
            attackerPoint <= 24 &&
            countAtPoint(state.points, attackerPoint, opp) > 0
          ) {
            directThreats++;
          }
        }
        if (state.bar[opp] > 0 && distFromHome >= 19) {
          directThreats += 2;
        }
        const exposureWeight = distFromHome <= 6 ? 1.3 : distFromHome <= 12 ? 1.15 : 0.85;
        score -= (10 + directThreats * 13) * exposureWeight;
      }
    }
  }

  if (contactExists && maxPrime >= 3) {
    score += maxPrime * maxPrime * 3.5;
  }

  return score;
}

/**
 * Generates all distinct legal full-turn move sequences for the current player.
 */
export function generateAllLegalTurnSequences(
  state: MatchState,
  maxSequences = 180
): TurnCandidate[] {
  const player = state.turn;
  const results: TurnCandidate[] = [];
  const visitedTerminal = new Set<string>();
  const visitedIntermediate = new Set<string>();

  function dfs(current: MatchState, path: MoveStep[]): void {
    if (results.length >= maxSequences) return;

    if (current.phase === 'round_over' || current.phase === 'match_over') {
      const key = stateKey(current);
      if (!visitedTerminal.has(key)) {
        visitedTerminal.add(key);
        results.push({
          moves: path,
          finalState: current,
          score: evaluatePosition(current, player),
        });
      }
      return;
    }

    const legal = getMaxLegalMoves(current, player);
    if (legal.length === 0) {
      const key = stateKey(current);
      if (!visitedTerminal.has(key)) {
        visitedTerminal.add(key);
        results.push({
          moves: path,
          finalState: current,
          score: evaluatePosition(current, player),
        });
      }
      return;
    }

    for (const move of legal) {
      const next = applyMove(current, move);
      const midKey = `${stateKey(next)}|${next.remainingDice.join(',')}`;
      if (visitedIntermediate.has(midKey)) continue;
      visitedIntermediate.add(midKey);
      dfs(next, [...path, move]);
      if (results.length >= maxSequences) return;
    }
  }

  dfs(state, []);
  return results;
}

export function chooseBotTurn(
  state: MatchState,
  difficulty: BotDifficulty = 'medium'
): MoveStep[] {
  const candidates = generateAllLegalTurnSequences(state);
  if (candidates.length === 0) return [];

  candidates.sort((a, b) => b.score - a.score);

  if (difficulty === 'hard') {
    return candidates[0].moves;
  }

  if (difficulty === 'medium') {
    const poolSize = Math.min(2, candidates.length);
    const pick = Math.random() < 0.78 ? 0 : Math.floor(Math.random() * poolSize);
    return candidates[pick].moves;
  }

  // Easy: pick randomly from top 60%
  const poolSize = Math.max(1, Math.ceil(candidates.length * 0.6));
  const pick = Math.floor(Math.random() * poolSize);
  return candidates[pick].moves;
}

export function shouldBotAcceptDouble(
  state: MatchState,
  botPlayer: PlayerColor
): boolean {
  const evalScore = evaluatePosition(state, botPlayer);
  // Accept unless overwhelmingly behind
  return evalScore > -55;
}
