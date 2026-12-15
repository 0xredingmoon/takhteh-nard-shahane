export type PlayerColor = 'white' | 'black';

export type GameMode = 'bot' | 'local' | 'online';

export type BotDifficulty = 'easy' | 'medium' | 'hard';

export type BoardTheme = 'cyrus' | 'emerald' | 'marble';

export type WinType = 'normal' | 'gammon' | 'backgammon';

export type MatchPhase =
  | 'opening'
  | 'rolling'
  | 'moving'
  | 'doubling_offer'
  | 'round_over'
  | 'match_over';

export interface MoveStep {
  /** 1..24 for board points, 25 for white bar, 0 for black bar */
  from: number;
  /** 1..24 for board points, 0 for white bear-off, 25 for black bear-off */
  to: number;
  /** Die pip value consumed by this move (1..6) */
  die: number;
  /** Whether this move hits an opponent blot */
  isHit: boolean;
}

export interface TurnSnapshot {
  points: number[];
  bar: { white: number; black: number };
  borneOff: { white: number; black: number };
  remainingDice: number[];
}

export interface RoundResult {
  winner: PlayerColor;
  winType: WinType;
  pointsAwarded: number;
  byDrop?: boolean;
  byResign?: boolean;
  matchOver: boolean;
  matchWinner: PlayerColor | null;
}

export interface MatchState {
  /**
   * Length 26 array (indices 1..24 are points).
   * Positive integer = number of white checkers.
   * Negative integer = number of black checkers.
   */
  points: number[];
  bar: { white: number; black: number };
  borneOff: { white: number; black: number };
  turn: PlayerColor;
  phase: MatchPhase;
  dice: [number, number] | null;
  remainingDice: number[];
  openingRoll: { white: number; black: number; tied?: boolean } | null;
  turnStartSnapshot: TurnSnapshot | null;
  turnMoves: MoveStep[];
  noMovesBlocked: boolean;
  cubeValue: number;
  cubeOwner: PlayerColor | null;
  pendingDoubleFrom: PlayerColor | null;
  isCrawfordGame: boolean;
  crawfordUsed: boolean;
  targetScore: number;
  scores: { white: number; black: number };
  roundNumber: number;
  lastRoundResult: RoundResult | null;
  lastMove: {
    from: number;
    to: number;
    player: PlayerColor;
    isHit: boolean;
    seq: number;
  } | null;
  moveSeq: number;
  /** Monotonic turn counter preventing duplicate dice rolls within the same turn */
  turnId: number;
  rolledTurnId: number;
}

export interface ReactionPayload {
  id: string;
  sender: PlayerColor;
  senderName: string;
  kind: 'quick' | 'sticker';
  stickerId?: string;
  emoji?: string;
  text: string;
  timestamp: number;
}
