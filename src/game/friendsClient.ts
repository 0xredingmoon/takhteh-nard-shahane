import Peer, { type DataConnection } from 'peerjs';

const USER_PEER_PREFIX = 'tn-usr-v1-';
const SOCIAL_BUS_NAME = 'tn-social-bus-v1';
const STORAGE_MY_CODE = 'tn_my_friend_code_v1';
const STORAGE_FRIENDS = 'tn_friends_list_v1';
const STORAGE_PENDING_REQS = 'tn_friend_reqs_v1';

export interface FriendRecord {
  code: string;
  name: string;
  addedAt: number;
  lastSeen?: number;
}

export interface IncomingFriendRequest {
  id: string;
  fromCode: string;
  fromName: string;
  timestamp: number;
}

export interface IncomingGameInvite {
  id: string;
  fromCode: string;
  fromName: string;
  roomCode: string;
  targetScore: number;
  timestamp: number;
}

type SocialPacket =
  | { type: 'presence_ping'; fromCode: string; fromName: string }
  | { type: 'presence_pong'; fromCode: string; fromName: string }
  | { type: 'friend_request'; fromCode: string; fromName: string }
  | { type: 'friend_accept'; fromCode: string; fromName: string }
  | {
      type: 'game_invite';
      inviteId: string;
      fromCode: string;
      fromName: string;
      roomCode: string;
      targetScore: number;
    };

interface BusEnvelope {
  targetCode: string;
  packet: SocialPacket;
}

export function normalizeFriendCode(raw: string): string {
  return raw
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[^0-9]/g, '')
    .slice(0, 6);
}

export function getOrCreateMyFriendCode(): string {
  if (typeof window === 'undefined') return '100001';
  let code = localStorage.getItem(STORAGE_MY_CODE);
  if (!code || !/^\d{6}$/.test(code)) {
    code = String(Math.floor(100000 + Math.random() * 900000));
    localStorage.setItem(STORAGE_MY_CODE, code);
  }
  return code;
}

export function loadSavedFriends(): FriendRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_FRIENDS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (f): f is FriendRecord =>
        f && typeof f.code === 'string' && typeof f.name === 'string'
    );
  } catch {
    return [];
  }
}

export function saveFriendsList(list: FriendRecord[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_FRIENDS, JSON.stringify(list));
}

export function loadPendingFriendRequests(): IncomingFriendRequest[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_PENDING_REQS);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePendingFriendRequests(list: IncomingFriendRequest[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_PENDING_REQS, JSON.stringify(list));
}

export interface FriendsCallbacks {
  onPresenceUpdate: (code: string, online: boolean, name?: string) => void;
  onIncomingFriendRequest: (req: IncomingFriendRequest) => void;
  onFriendAccepted: (friend: FriendRecord) => void;
  onIncomingGameInvite: (invite: IncomingGameInvite) => void;
}

/**
 * 100% Serverless P2P Friends, Live Online Presence & Game Invites Client.
 * Zero Firebase, zero custom backend — works statically on GitHub Pages via
 * PeerJS WebRTC + same-browser BroadcastChannel for instant multi-tab sync!
 */
export class ServerlessFriendsClient {
  private peer: Peer | null = null;
  private bus: BroadcastChannel | null = null;
  private myCode: string;
  private getMyName: () => string;
  private callbacks: FriendsCallbacks;
  private destroyed = false;

  constructor(
    myCode: string,
    getMyName: () => string,
    callbacks: FriendsCallbacks
  ) {
    this.myCode = myCode;
    this.getMyName = getMyName;
    this.callbacks = callbacks;
    this.init();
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

  private init(): void {
    if (typeof window === 'undefined') return;

    // 1. Same-browser BroadcastChannel bus (instantaneous for local/multi-tab testing)
    if (typeof BroadcastChannel !== 'undefined') {
      this.bus = new BroadcastChannel(SOCIAL_BUS_NAME);
      this.bus.onmessage = (ev) => {
        const env = ev.data as BusEnvelope;
        if (env && env.targetCode === this.myCode && env.packet) {
          this.handlePacket(env.packet);
        }
      };
    }

    // 2. PeerJS persistent personal listener for cross-device internet presence & invites
    try {
      const peer = new Peer(
        `${USER_PEER_PREFIX}${this.myCode}`,
        this.getPeerConfig()
      );
      this.peer = peer;

      peer.on('connection', (conn: DataConnection) => {
        conn.on('data', (raw) => {
          const pkt = raw as SocialPacket;
          if (pkt && typeof pkt.type === 'string') {
            this.handlePacket(pkt, conn);
          }
        });
      });

      peer.on('error', () => {
        // Keep BroadcastChannel alive even if STUN/PeerJS signaling is slow
      });
    } catch {
      // Ignore if WebRTC unavailable
    }
  }

  private handlePacket(pkt: SocialPacket, replyConn?: DataConnection): void {
    if (this.destroyed) return;

    if (pkt.type === 'presence_ping') {
      this.callbacks.onPresenceUpdate(pkt.fromCode, true, pkt.fromName);
      const pong: SocialPacket = {
        type: 'presence_pong',
        fromCode: this.myCode,
        fromName: this.getMyName(),
      };
      if (replyConn && replyConn.open) {
        replyConn.send(pong);
      } else {
        this.sendToPeer(pkt.fromCode, pong);
      }
      return;
    }

    if (pkt.type === 'presence_pong') {
      this.callbacks.onPresenceUpdate(pkt.fromCode, true, pkt.fromName);
      return;
    }

    if (pkt.type === 'friend_request') {
      this.callbacks.onPresenceUpdate(pkt.fromCode, true, pkt.fromName);
      this.callbacks.onIncomingFriendRequest({
        id: `fr-${pkt.fromCode}-${Date.now()}`,
        fromCode: pkt.fromCode,
        fromName: pkt.fromName,
        timestamp: Date.now(),
      });
      return;
    }

    if (pkt.type === 'friend_accept') {
      this.callbacks.onPresenceUpdate(pkt.fromCode, true, pkt.fromName);
      this.callbacks.onFriendAccepted({
        code: pkt.fromCode,
        name: pkt.fromName,
        addedAt: Date.now(),
        lastSeen: Date.now(),
      });
      return;
    }

    if (pkt.type === 'game_invite') {
      this.callbacks.onPresenceUpdate(pkt.fromCode, true, pkt.fromName);
      this.callbacks.onIncomingGameInvite({
        id: pkt.inviteId,
        fromCode: pkt.fromCode,
        fromName: pkt.fromName,
        roomCode: pkt.roomCode,
        targetScore: pkt.targetScore,
        timestamp: Date.now(),
      });
    }
  }

  private sendToPeer(
    targetCode: string,
    packet: SocialPacket,
    onResult?: (delivered: boolean) => void
  ): void {
    const clean = normalizeFriendCode(targetCode);
    if (!clean || clean === this.myCode) {
      onResult?.(false);
      return;
    }

    // 1. Always post on BroadcastChannel (same-browser instant)
    if (this.bus) {
      this.bus.postMessage({
        targetCode: clean,
        packet,
      } satisfies BusEnvelope);
    }

    // 2. Dial over PeerJS WebRTC
    if (!this.peer || this.peer.destroyed || this.peer.disconnected) {
      onResult?.(false);
      return;
    }

    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      onResult?.(ok);
    };

    try {
      const conn = this.peer.connect(`${USER_PEER_PREFIX}${clean}`, {
        reliable: true,
      });

      const timer = window.setTimeout(() => {
        finish(false);
        try {
          conn.close();
        } catch {
          // ignore
        }
      }, 4500);

      conn.on('open', () => {
        conn.send(packet);
        finish(true);
        // Keep briefly open to receive immediate presence_pong if ping
        window.setTimeout(() => {
          window.clearTimeout(timer);
          try {
            conn.close();
          } catch {
            // ignore
          }
        }, 1200);
      });

      conn.on('data', (raw) => {
        const reply = raw as SocialPacket;
        if (reply && typeof reply.type === 'string') {
          this.handlePacket(reply);
        }
      });

      conn.on('error', () => {
        window.clearTimeout(timer);
        finish(false);
      });
    } catch {
      finish(false);
    }
  }

  public pingFriends(codes: string[]): void {
    const pkt: SocialPacket = {
      type: 'presence_ping',
      fromCode: this.myCode,
      fromName: this.getMyName(),
    };
    for (const code of codes) {
      this.sendToPeer(code, pkt, (ok) => {
        if (!ok) {
          // Only mark offline if not confirmed via BroadcastChannel shortly
          window.setTimeout(() => {
            // Presence map handles staleness cleanly in App
          }, 200);
        }
      });
    }
  }

  public sendFriendRequest(
    targetCode: string,
    onResult?: (deliveredOnline: boolean) => void
  ): void {
    this.sendToPeer(
      targetCode,
      {
        type: 'friend_request',
        fromCode: this.myCode,
        fromName: this.getMyName(),
      },
      onResult
    );
  }

  public acceptFriendRequest(targetCode: string): void {
    this.sendToPeer(targetCode, {
      type: 'friend_accept',
      fromCode: this.myCode,
      fromName: this.getMyName(),
    });
  }

  public sendGameInvite(
    targetCode: string,
    roomCode: string,
    targetScore: number,
    onResult?: (delivered: boolean) => void
  ): void {
    this.sendToPeer(
      targetCode,
      {
        type: 'game_invite',
        inviteId: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        fromCode: this.myCode,
        fromName: this.getMyName(),
        roomCode,
        targetScore,
      },
      onResult
    );
  }

  public destroy(): void {
    this.destroyed = true;
    try {
      this.bus?.close();
    } catch {
      // ignore
    }
    try {
      this.peer?.destroy();
    } catch {
      // ignore
    }
    this.bus = null;
    this.peer = null;
  }
}
