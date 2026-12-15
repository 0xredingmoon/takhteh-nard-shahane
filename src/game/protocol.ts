import type { MatchState, MoveStep, PlayerColor, ReactionPayload } from './types';

export interface OnlinePlayerInfo {
  playerId: string;
  name: string;
  color: PlayerColor;
  connected: boolean;
}

export interface RoomSnapshot {
  roomCode: string;
  status: 'waiting' | 'playing';
  players: {
    white: OnlinePlayerInfo | null;
    black: OnlinePlayerInfo | null;
  };
  match: MatchState;
  rematchVotes: { white: boolean; black: boolean };
}

export type ClientMessage =
  | {
      type: 'create_room';
      playerId: string;
      playerName: string;
      targetScore: number;
    }
  | {
      type: 'join_room';
      roomCode: string;
      playerId: string;
      playerName: string;
    }
  | {
      type: 'quick_match';
      playerId: string;
      playerName: string;
      targetScore: number;
    }
  | { type: 'cancel_quick_match'; playerId: string }
  | { type: 'roll_opening' }
  | { type: 'roll_dice' }
  | { type: 'move'; move: MoveStep }
  | { type: 'move_chain'; moves: MoveStep[] }
  | { type: 'undo' }
  | { type: 'swap_dice' }
  | { type: 'confirm_turn' }
  | { type: 'offer_double' }
  | { type: 'respond_double'; accept: boolean }
  | { type: 'resign_round' }
  | { type: 'next_round' }
  | { type: 'request_rematch' }
  | {
      type: 'send_reaction';
      kind: 'quick' | 'sticker';
      stickerId?: string;
      emoji?: string;
      text: string;
    }
  | { type: 'leave_room' }
  | { type: 'ping' };

export type ServerMessage =
  | {
      type: 'room_joined';
      room: RoomSnapshot;
      yourColor: PlayerColor;
    }
  | {
      type: 'room_updated';
      room: RoomSnapshot;
    }
  | {
      type: 'quick_match_waiting';
      queueSize: number;
    }
  | {
      type: 'reaction';
      reaction: ReactionPayload;
    }
  | {
      type: 'error';
      code: string;
      message: string;
    }
  | { type: 'pong' };
