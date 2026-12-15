import Peer, { type DataConnection } from 'peerjs';
import {
  applyMove,
  applyOpeningRoll,
  applyRollDice,
  canConfirmTurn,
  confirmTurn,
  createInitialMatch,
  createNextRound,
  offerDouble,
  resignRound,
  respondToDouble,
  rollDieRandom,
  swapDiceOrder,
  undoLastMove,
} from './backgammon';
import type {
  ClientMessage,
  OnlinePlayerInfo,
  RoomSnapshot,
  ServerMessage,
} from './protocol';
import type { MatchState, MoveStep, PlayerColor, ReactionPayload } from './types';

const PEER_PREFIX = 'tn-shah-v1-';

export function getOrCreatePlayerId(): string {
  if (typeof window === 'undefined') return 'player-ssr';
  const key = 'takhteh_nard_player_id';
  let id = localStorage.getItem(key);
  if (!id) {
    id = `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    localStorage.setItem(key, id);
  }
  return id;
}

type MessageHandler = (msg: ServerMessage) => void;
type StatusHandler = (status: 'idle' | 'connecting' | 'connected' | 'disconnected') => void;

type WireEnvelope =
  | { kind: 'client_msg'; senderId: string; msg: ClientMessage }
  | { kind: 'server_msg'; msg: ServerMessage };

function randomRoomCode(): string {
  return String(Math.floor(1000 + Math.random() * 9000));
}

function sanitizeName(name: string | undefined, fallback: string): string {
  const cleaned = (name ?? '').trim().slice(0, 18);
  return cleaned.length > 0 ? cleaned : fallback;
}

/**
 * 100% Serverless Online Multiplayer Engine (GitHub Pages compatible!).
 * Uses PeerJS (WebRTC DataChannels over public STUN + PeerJS cloud signaling)
 * AND a BroadcastChannel bridge so two tabs on the same browser also connect
 * instantaneously with zero backend server!
 */
export class ServerlessOnlineClient {
  private peer: Peer | null = null;
  private conn: DataConnection | null = null;
  private channel: BroadcastChannel | null = null;
  private role: 'host' | 'guest' | null = null;
  private onMessage: MessageHandler;
  private onStatus: StatusHandler;

  // Authoritative state held when this client is the room host ('white')
  private hostRoom: {
    roomCode: string;
    status: 'waiting' | 'playing';
    players: { white: OnlinePlayerInfo | null; black: OnlinePlayerInfo | null };
    match: MatchState;
    rematchVotes: { white: boolean; black: boolean };
  } | null = null;

  private joinTimeout: number | null = null;

  constructor(onMessage: MessageHandler, onStatus: StatusHandler) {
    this.onMessage = onMessage;
    this.onStatus = onStatus;
  }

  public disconnect(): void {
    if (this.joinTimeout) {
      window.clearTimeout(this.joinTimeout);
      this.joinTimeout = null;
    }
    if (this.conn) {
      try {
        this.conn.close();
      } catch {
        // ignore
      }
      this.conn = null;
    }
    if (this.peer) {
      try {
        this.peer.destroy();
      } catch {
        // ignore
      }
      this.peer = null;
    }
    if (this.channel) {
      try {
        this.channel.close();
      } catch {
        // ignore
      }
      this.channel = null;
    }
    this.hostRoom = null;
    this.role = null;
    this.onStatus('idle');
  }

  private getPeerConfig() {
    return {
      debug: 0,
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' },
          { urls: 'stun:stun.cloudflare.com:3478' },
        ],
      },
    };
  }

  private snapshotHostRoom(): RoomSnapshot | null {
    if (!this.hostRoom) return null;
    return {
      roomCode: this.hostRoom.roomCode,
      status: this.hostRoom.status,
      players: {
        white: this.hostRoom.players.white
          ? { ...this.hostRoom.players.white }
          : null,
        black: this.hostRoom.players.black
          ? { ...this.hostRoom.players.black }
          : null,
      },
      match: this.hostRoom.match,
      rematchVotes: { ...this.hostRoom.rematchVotes },
    };
  }

  private sendToGuest(msg: ServerMessage): void {
    const env: WireEnvelope = { kind: 'server_msg', msg };
    if (this.conn && this.conn.open) {
      this.conn.send(env);
    }
    if (this.channel) {
      this.channel.postMessage(env);
    }
  }

  private broadcastHostRoom(): void {
    const snap = this.snapshotHostRoom();
    if (!snap) return;
    const msg: ServerMessage = { type: 'room_updated', room: snap };
    this.onMessage(msg);
    this.sendToGuest(msg);
  }

  private startOpeningRoll(): void {
    if (!this.hostRoom) return;
    let w = rollDieRandom();
    let b = rollDieRandom();
    while (w === b) {
      w = rollDieRandom();
      b = rollDieRandom();
    }
    this.hostRoom.match = applyOpeningRoll(this.hostRoom.match, w, b);
  }

  public createRoom(playerName: string, targetScore: number): string {
    this.disconnect();
    this.role = 'host';
    this.onStatus('connecting');

    const code = randomRoomCode();
    const myId = getOrCreatePlayerId();
    const cleanName = sanitizeName(playerName, 'بازیکن ۱');

    this.hostRoom = {
      roomCode: code,
      status: 'waiting',
      players: {
        white: {
          playerId: myId,
          name: cleanName,
          color: 'white',
          connected: true,
        },
        black: null,
      },
      match: createInitialMatch(targetScore),
      rematchVotes: { white: false, black: false },
    };

    // 1. Open same-browser BroadcastChannel for instant local tab testing
    if (typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel(`${PEER_PREFIX}${code}`);
      this.channel.onmessage = (ev) => {
        const data = ev.data as WireEnvelope;
        if (data?.kind === 'client_msg') {
          this.handleHostAction(data.msg, 'black');
        }
      };
    }

    // 2. Open PeerJS P2P listener for real cross-phone internet play
    const peer = new Peer(`${PEER_PREFIX}${code}`, this.getPeerConfig());
    this.peer = peer;

    let roomAnnounced = false;
    const announceReady = () => {
      if (roomAnnounced || !this.hostRoom) return;
      roomAnnounced = true;
      this.onStatus('connected');
      const snap = this.snapshotHostRoom()!;
      this.onMessage({ type: 'room_joined', room: snap, yourColor: 'white' });
    };

    // Announce immediately once PeerJS registers (or after short grace if signaling is slow)
    const fallbackTimer = window.setTimeout(announceReady, 1800);

    peer.on('open', () => {
      window.clearTimeout(fallbackTimer);
      announceReady();
    });

    peer.on('connection', (incoming) => {
      if (this.conn && this.conn.open) {
        incoming.close();
        return;
      }
      this.conn = incoming;
      incoming.on('data', (raw) => {
        const env = raw as WireEnvelope;
        if (env?.kind === 'client_msg') {
          this.handleHostAction(env.msg, 'black');
        }
      });
      incoming.on('close', () => {
        if (this.hostRoom?.players.black) {
          this.hostRoom.players.black.connected = false;
          this.broadcastHostRoom();
        }
      });
    });

    peer.on('error', (err) => {
      window.clearTimeout(fallbackTimer);
      // If ID taken, retry once with a fresh code
      if (err.type === 'unavailable-id') {
        this.createRoom(playerName, targetScore);
        return;
      }
      // Still allow local BroadcastChannel room if PeerJS signaling is unreachable
      announceReady();
    });

    return code;
  }

  public joinRoom(roomCode: string, playerName: string): void {
    this.disconnect();
    this.role = 'guest';
    this.onStatus('connecting');

    const normalized = roomCode
      .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
      .trim()
      .toUpperCase();
    const myId = getOrCreatePlayerId();
    const cleanName = sanitizeName(playerName, 'بازیکن ۲');

    const joinPayload: ClientMessage = {
      type: 'join_room',
      roomCode: normalized,
      playerId: myId,
      playerName: cleanName,
    };

    let joined = false;

    this.joinTimeout = window.setTimeout(() => {
      if (!joined) {
        this.onMessage({
          type: 'error',
          code: 'ROOM_NOT_FOUND',
          message:
            'اتصال به اتاق برقرار نشد. کد ۴ رقمی را بررسی کنید و مطمئن شوید میزبان در صفحه اتاق منتظر است.',
        });
        this.disconnect();
      }
    }, 9000);

    // 1. Try BroadcastChannel first (instant if same browser)
    if (typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel(`${PEER_PREFIX}${normalized}`);
      this.channel.onmessage = (ev) => {
        const env = ev.data as WireEnvelope;
        if (env?.kind === 'server_msg') {
          if (env.msg.type === 'room_joined' || env.msg.type === 'room_updated') {
            joined = true;
            if (this.joinTimeout) {
              window.clearTimeout(this.joinTimeout);
              this.joinTimeout = null;
            }
            this.onStatus('connected');
          }
          this.onMessage(env.msg);
        }
      };
      this.channel.postMessage({
        kind: 'client_msg',
        senderId: myId,
        msg: joinPayload,
      } satisfies WireEnvelope);
    }

    // 2. Connect via PeerJS P2P across the internet
    const peer = new Peer(this.getPeerConfig());
    this.peer = peer;

    peer.on('open', () => {
      if (joined) return;
      const conn = peer.connect(`${PEER_PREFIX}${normalized}`, {
        reliable: true,
      });
      this.conn = conn;

      conn.on('open', () => {
        if (joined) return;
        this.onStatus('connected');
        conn.send({
          kind: 'client_msg',
          senderId: myId,
          msg: joinPayload,
        } satisfies WireEnvelope);
      });

      conn.on('data', (raw) => {
        const env = raw as WireEnvelope;
        if (env?.kind === 'server_msg') {
          if (env.msg.type === 'room_joined' || env.msg.type === 'room_updated') {
            joined = true;
            if (this.joinTimeout) {
              window.clearTimeout(this.joinTimeout);
              this.joinTimeout = null;
            }
          }
          this.onMessage(env.msg);
        }
      });

      conn.on('close', () => {
        if (joined) {
          this.onStatus('disconnected');
        }
      });

      conn.on('error', () => {
        // Wait for joinTimeout or BroadcastChannel
      });
    });

    peer.on('error', () => {
      // Wait for BroadcastChannel or joinTimeout
    });
  }

  public send(msg: ClientMessage): void {
    if (msg.type === 'leave_room') {
      this.disconnect();
      return;
    }

    if (this.role === 'host') {
      this.handleHostAction(msg, 'white');
      return;
    }

    if (this.role === 'guest') {
      const env: WireEnvelope = {
        kind: 'client_msg',
        senderId: getOrCreatePlayerId(),
        msg,
      };
      if (this.conn && this.conn.open) {
        this.conn.send(env);
      } else if (this.channel) {
        this.channel.postMessage(env);
      }
    }
  }

  private handleHostAction(msg: ClientMessage, actor: PlayerColor): void {
    const room = this.hostRoom;
    if (!room) return;

    if (msg.type === 'join_room' && actor === 'black') {
      if (room.players.black && room.players.black.playerId !== msg.playerId) {
        this.sendToGuest({
          type: 'error',
          code: 'ROOM_FULL',
          message: 'این اتاق تکمیل شده است.',
        });
        return;
      }

      const alreadyStarted = room.status === 'playing';
      room.players.black = {
        playerId: msg.playerId,
        name: sanitizeName(msg.playerName, 'بازیکن ۲'),
        color: 'black',
        connected: true,
      };
      room.status = 'playing';
      if (!alreadyStarted) {
        this.startOpeningRoll();
      }

      const snap = this.snapshotHostRoom()!;
      this.sendToGuest({
        type: 'room_joined',
        room: snap,
        yourColor: 'black',
      });
      this.onMessage({ type: 'room_updated', room: snap });
      return;
    }

    if (msg.type === 'send_reaction') {
      const senderInfo = room.players[actor];
      const payload: ReactionPayload = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        sender: actor,
        senderName:
          senderInfo?.name ?? (actor === 'white' ? 'سفید' : 'سیاه'),
        kind: msg.kind,
        stickerId: msg.stickerId,
        emoji: msg.emoji,
        text: (msg.text ?? '').slice(0, 40),
        timestamp: Date.now(),
      };
      const serverMsg: ServerMessage = { type: 'reaction', reaction: payload };
      this.onMessage(serverMsg);
      this.sendToGuest(serverMsg);
      return;
    }

    if (room.status !== 'playing') return;

    if (msg.type === 'roll_dice') {
      if (room.match.phase !== 'rolling' || room.match.turn !== actor) return;
      room.match = applyRollDice(room.match, rollDieRandom(), rollDieRandom());
      this.broadcastHostRoom();
      return;
    }

    if (msg.type === 'move') {
      if (room.match.phase !== 'moving' || room.match.turn !== actor) return;
      const next = applyMove(room.match, msg.move);
      if (next !== room.match) {
        room.match = next;
        this.broadcastHostRoom();
      }
      return;
    }

    if (msg.type === 'move_chain') {
      if (room.match.phase !== 'moving' || room.match.turn !== actor) return;
      let cur = room.match;
      for (const step of msg.moves) {
        cur = applyMove(cur, step);
      }
      if (cur !== room.match) {
        room.match = cur;
        this.broadcastHostRoom();
      }
      return;
    }

    if (msg.type === 'undo') {
      if (room.match.phase !== 'moving' || room.match.turn !== actor) return;
      room.match = undoLastMove(room.match);
      this.broadcastHostRoom();
      return;
    }

    if (msg.type === 'swap_dice') {
      if (room.match.phase !== 'moving' || room.match.turn !== actor) return;
      room.match = swapDiceOrder(room.match);
      this.broadcastHostRoom();
      return;
    }

    if (msg.type === 'confirm_turn') {
      if (room.match.phase !== 'moving' || room.match.turn !== actor) return;
      if (canConfirmTurn(room.match)) {
        room.match = confirmTurn(room.match);
        this.broadcastHostRoom();
      }
      return;
    }

    if (msg.type === 'offer_double') {
      if (room.match.phase !== 'rolling' || room.match.turn !== actor) return;
      room.match = offerDouble(room.match, actor);
      this.broadcastHostRoom();
      return;
    }

    if (msg.type === 'respond_double') {
      if (
        room.match.phase !== 'doubling_offer' ||
        room.match.pendingDoubleFrom === actor
      ) {
        return;
      }
      room.match = respondToDouble(room.match, Boolean(msg.accept));
      this.broadcastHostRoom();
      return;
    }

    if (msg.type === 'resign_round') {
      if (
        room.match.phase === 'round_over' ||
        room.match.phase === 'match_over'
      ) {
        return;
      }
      room.match = resignRound(room.match, actor);
      this.broadcastHostRoom();
      return;
    }

    if (msg.type === 'next_round') {
      if (room.match.phase !== 'round_over') return;
      room.match = createNextRound(room.match);
      this.startOpeningRoll();
      this.broadcastHostRoom();
      return;
    }

    if (msg.type === 'request_rematch') {
      if (room.match.phase !== 'match_over') return;
      room.rematchVotes[actor] = true;
      if (room.rematchVotes.white && room.rematchVotes.black) {
        room.match = createInitialMatch(room.match.targetScore);
        room.rematchVotes = { white: false, black: false };
        this.startOpeningRoll();
      }
      this.broadcastHostRoom();
    }
  }
}

export type { MoveStep };
