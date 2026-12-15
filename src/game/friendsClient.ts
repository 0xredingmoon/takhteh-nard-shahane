import Peer, { type DataConnection } from 'peerjs';

const USER_PEER_PREFIX = 'tn-usr-v1-';
const SOCIAL_BUS_NAME = 'tn-social-bus-v1';
const STORAGE_MY_CODE = 'tn_my_friend_code_v1';
const STORAGE_FRIENDS = 'tn_friends_list_v1';
const STORAGE_PENDING_REQS = 'tn_friend_reqs_v1';
const STORAGE_PENDING_OUTGOING = 'tn_friend_outgoing_v1';
const CONNECT_TIMEOUT_MS = 15000;
const PEER_OPEN_TIMEOUT_MS = 20000;
const RETRY_DELAY_MS = 600;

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

interface PendingOutgoing {
  targetCode: string;
  packet: SocialPacket;
  queuedAt: number;
}

interface PendingSend {
  targetCode: string;
  packet: SocialPacket;
  resolve: (delivered: boolean) => void;
  attempts: number;
  deadline: number;
  stopped: boolean;
  timer: number | null;
  abortCurrent: (() => void) | null;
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

function loadPendingOutgoing(): PendingOutgoing[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_PENDING_OUTGOING);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (p): p is PendingOutgoing =>
        !!p &&
        typeof p.targetCode === 'string' &&
        !!p.packet &&
        typeof (p.packet as SocialPacket).type === 'string'
    );
  } catch {
    return [];
  }
}

function savePendingOutgoing(list: PendingOutgoing[]): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_PENDING_OUTGOING, JSON.stringify(list));
  } catch {
    // Storage quota / private mode: delivery for this session still works.
  }
}

export interface FriendsCallbacks {
  onPresenceUpdate: (code: string, online: boolean, name?: string) => void;
  onIncomingFriendRequest: (req: IncomingFriendRequest) => void;
  onFriendAccepted: (friend: FriendRecord) => void;
  onIncomingGameInvite: (invite: IncomingGameInvite) => void;
  onFriendRequestDelivered?: (targetCode: string) => void;
}

/**
 * 100% Serverless P2P Friends, Live Online Presence & Game Invites Client.
 * Zero Firebase, zero custom backend — works statically on GitHub Pages via
 * PeerJS WebRTC + same-browser BroadcastChannel for instant multi-tab sync.
 *
 * A friend request is only reported as delivered after the WebRTC data
 * channel has opened and the packet has been sent (or after the same packet
 * is posted on the same-browser BroadcastChannel in multi-tab play). Until
 * then the request stays in a persistent outbox and is retried whenever a
 * connection succeeds, so closing/reopening the app does not lose it.
 */
export class ServerlessFriendsClient {
  private peer: Peer | null = null;
  private bus: BroadcastChannel | null = null;
  private myCode: string;
  private getMyName: () => string;
  private callbacks: FriendsCallbacks;
  private destroyed = false;
  private peerOpen = false;
  private peerOpenWaiters: Array<() => void> = [];
  private peerGeneration = 0;
  private pendingSends = new Set<PendingSend>();
  private pendingOutgoing: PendingOutgoing[] = [];
  private registerTimer: number | null = null;

  constructor(
    myCode: string,
    getMyName: () => string,
    callbacks: FriendsCallbacks
  ) {
    this.myCode = myCode;
    this.getMyName = getMyName;
    this.callbacks = callbacks;
    this.pendingOutgoing = loadPendingOutgoing().filter(
      (entry) => entry.packet.fromCode === this.myCode
    );
    this.persistOutgoing();
    this.init();
    this.flushPendingOutgoing();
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
    this.registerPeer();
  }

  private registerPeer(): void {
    if (this.destroyed) return;
    const generation = ++this.peerGeneration;
    this.peerOpen = false;

    try {
      const peer = new Peer(
        `${USER_PEER_PREFIX}${this.myCode}`,
        this.getPeerConfig()
      );
      this.peer = peer;

      peer.on('open', () => {
        if (this.destroyed || generation !== this.peerGeneration) return;
        this.peerOpen = true;
        const waiters = this.peerOpenWaiters.splice(0);
        for (const wake of waiters) wake();
        this.flushPendingOutgoing();
      });

      peer.on('connection', (conn: DataConnection) => {
        if (this.destroyed || generation !== this.peerGeneration) return;
        conn.on('data', (raw) => {
          const pkt = raw as SocialPacket;
          if (pkt && typeof pkt.type === 'string') {
            this.handlePacket(pkt, conn);
          }
        });
      });

      peer.on('disconnected', () => {
        if (this.destroyed || generation !== this.peerGeneration) return;
        this.peerOpen = false;
        // PeerJS can reconnect the signaling socket when it comes back.
        try {
          peer.reconnect();
        } catch {
          this.scheduleReregister();
        }
      });

      peer.on('error', (err) => {
        if (this.destroyed || generation !== this.peerGeneration) return;
        const type = (err as { type?: string }).type;
        if (type === 'unavailable-id' || type === 'peer-unavailable') {
          // Another tab/device may still hold this code, or the broker has a
          // stale registration. Retry after a pause instead of going silent.
          this.peerOpen = false;
          this.scheduleReregister();
        } else if (type === 'network' || type === 'server-error' || type === 'socket-error') {
          this.peerOpen = false;
          this.scheduleReregister();
        }
        // Keep BroadcastChannel alive even if STUN/PeerJS signaling is slow.
      });
    } catch {
      this.scheduleReregister();
    }
  }

  private scheduleReregister(): void {
    if (this.destroyed || this.registerTimer !== null) return;
    this.registerTimer = window.setTimeout(() => {
      this.registerTimer = null;
      if (this.destroyed) return;
      try {
        this.peer?.destroy();
      } catch {
        // ignore
      }
      this.peer = null;
      this.registerPeer();
    }, 3000);
  }

  private waitForPeerOpen(): Promise<boolean> {
    if (this.destroyed) return Promise.resolve(false);
    if (this.peerOpen && this.peer && !this.peer.destroyed && !this.peer.disconnected) {
      return Promise.resolve(true);
    }
    return new Promise<boolean>((resolve) => {
      let settled = false;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        const idx = this.peerOpenWaiters.indexOf(wake);
        if (idx !== -1) this.peerOpenWaiters.splice(idx, 1);
        resolve(ok && !this.destroyed);
      };
      const wake = () => finish(true);
      const timer = window.setTimeout(() => finish(false), PEER_OPEN_TIMEOUT_MS);
      this.peerOpenWaiters.push(wake);
    });
  }

  private persistOutgoing(): void {
    savePendingOutgoing(this.pendingOutgoing);
  }

  private queueOutgoing(targetCode: string, packet: SocialPacket): void {
    const entry: PendingOutgoing = {
      targetCode,
      packet,
      queuedAt: Date.now(),
    };
    const dedupeKey =
      packet.type === 'friend_request'
        ? `fr:${packet.fromCode}->${targetCode}`
        : packet.type === 'game_invite'
          ? `gi:${packet.inviteId}`
          : null;
    if (dedupeKey) {
      this.pendingOutgoing = this.pendingOutgoing.filter((e) => {
        const k =
          e.packet.type === 'friend_request'
            ? `fr:${e.packet.fromCode}->${e.targetCode}`
            : e.packet.type === 'game_invite'
              ? `gi:${e.packet.inviteId}`
              : '';
        return k !== dedupeKey;
      });
    }
    this.pendingOutgoing.push(entry);
    this.persistOutgoing();
  }

  private removeOutgoing(targetCode: string, packet: SocialPacket): void {
    const before = this.pendingOutgoing.length;
    this.pendingOutgoing = this.pendingOutgoing.filter(
      (e) => !(e.targetCode === targetCode && e.packet === packet)
    );
    if (this.pendingOutgoing.length !== before) this.persistOutgoing();
  }

  private flushPendingOutgoing(): void {
    if (this.destroyed || this.pendingOutgoing.length === 0) return;
    const entries = [...this.pendingOutgoing];
    for (const entry of entries) {
      // Friend requests and invites are durable; presence pings are not queued.
      if (entry.packet.type !== 'friend_request' && entry.packet.type !== 'game_invite') {
        this.removeOutgoing(entry.targetCode, entry.packet);
        continue;
      }
      this.sendToPeer(entry.targetCode, entry.packet, { durable: false }).then(
        (ok) => {
          if (ok) {
            this.removeOutgoing(entry.targetCode, entry.packet);
            if (entry.packet.type === 'friend_request') {
              this.callbacks.onFriendRequestDelivered?.(entry.targetCode);
            }
          }
        }
      );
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
        void this.sendToPeer(pkt.fromCode, pong);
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

  private sendViaBroadcastChannel(targetCode: string, packet: SocialPacket): boolean {
    if (!this.bus || this.destroyed) return false;
    try {
      this.bus.postMessage({
        targetCode,
        packet,
      } satisfies BusEnvelope);
      return true;
    } catch {
      return false;
    }
  }

  private tryPeerOnce(
    targetCode: string,
    packet: SocialPacket,
    timeoutMs: number
  ): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      if (this.destroyed || !this.peer || this.peer.destroyed || this.peer.disconnected) {
        resolve(false);
        return;
      }

      let settled = false;
      let conn: DataConnection | null = null;
      let closeTimer: number | null = null;
      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        if (closeTimer !== null) window.clearTimeout(closeTimer);
        try {
          conn?.close();
        } catch {
          // ignore
        }
        resolve(ok);
      };

      const timer = window.setTimeout(() => finish(false), timeoutMs);

      try {
        conn = this.peer.connect(`${USER_PEER_PREFIX}${targetCode}`, {
          reliable: true,
        });
      } catch {
        window.clearTimeout(timer);
        resolve(false);
        return;
      }

      conn.on('open', () => {
        try {
          conn!.send(packet);
        } catch {
          finish(false);
          return;
        }
        // The packet is handed to the data channel. Keep the socket briefly
        // open so an immediate presence pong can still come back, then settle.
        finish(true);
      });

      conn.on('data', (raw) => {
        const reply = raw as SocialPacket;
        if (reply && typeof reply.type === 'string') {
          this.handlePacket(reply);
        }
      });

      conn.on('error', () => finish(false));
      conn.on('close', () => {
        if (!settled) finish(false);
      });
    });
  }

  /**
   * Send a packet, retrying until the deadline. When `durable` is true the
   * packet is stored in the persistent outbox first and removed only after a
   * confirmed connection. The returned promise resolves true only on a real
   * WebRTC delivery (or a same-browser BroadcastChannel delivery).
   */
  private sendToPeer(
    targetCode: string,
    packet: SocialPacket,
    options: { durable?: boolean } = {}
  ): Promise<boolean> {
    const clean = normalizeFriendCode(targetCode);
    if (!clean || clean === this.myCode || this.destroyed) {
      return Promise.resolve(false);
    }

    const durable = options.durable ?? packet.type === 'friend_request';
    if (durable) this.queueOutgoing(clean, packet);

    // BroadcastChannel is only a same-browser shortcut. Posting there does NOT
    // prove cross-device delivery, so it must never clear the durable outbox
    // or report 'sent' by itself. We still post it (instant multi-tab sync),
    // but the promise below resolves only on a real WebRTC connection.
    this.sendViaBroadcastChannel(clean, packet);

    return new Promise<boolean>((resolve) => {
      const send: PendingSend = {
        targetCode: clean,
        packet,
        resolve,
        attempts: 0,
        deadline: Date.now() + CONNECT_TIMEOUT_MS,
        stopped: false,
        timer: null,
        abortCurrent: null,
      };
      this.pendingSends.add(send);

      const cleanup = () => {
        send.stopped = true;
        if (send.timer !== null) window.clearTimeout(send.timer);
        send.abortCurrent?.();
        this.pendingSends.delete(send);
      };

      const finish = (ok: boolean) => {
        if (send.stopped) return;
        cleanup();
        resolve(ok);
      };
      send.abortCurrent = () => finish(false);

      const attempt = async () => {
        if (send.stopped || this.destroyed) return;
        send.attempts += 1;

        const peerReady = await this.waitForPeerOpen();
        if (send.stopped || this.destroyed) return;
        if (!peerReady) {
          scheduleRetry();
          return;
        }

        const remaining = send.deadline - Date.now();
        if (remaining <= 0) {
          finish(false);
          return;
        }
        const ok = await this.tryPeerOnce(
          send.targetCode,
          send.packet,
          Math.max(1500, remaining)
        );
        if (send.stopped || this.destroyed) return;
        if (ok) {
          if (durable) this.removeOutgoing(send.targetCode, send.packet);
          finish(true);
          return;
        }
        scheduleRetry();
      };

      const scheduleRetry = () => {
        if (send.stopped || this.destroyed) return;
        if (Date.now() >= send.deadline) {
          finish(false);
          return;
        }
        send.timer = window.setTimeout(attempt, RETRY_DELAY_MS);
      };

      void attempt();
    });
  }

  public pingFriends(codes: string[]): void {
    // Presence traffic doubles as a retry tick for the durable outbox, so a
    // request queued while the friend was offline is delivered when they
    // come online in the same session (no duplicates: queueOutgoing dedupes).
    this.flushPendingOutgoing();
    const pkt: SocialPacket = {
      type: 'presence_ping',
      fromCode: this.myCode,
      fromName: this.getMyName(),
    };
    for (const code of codes) {
      void this.sendToPeer(code, pkt);
    }
  }

  public sendFriendRequest(
    targetCode: string,
    onResult?: (deliveredOnline: boolean) => void
  ): void {
    void this.sendToPeer(targetCode, {
      type: 'friend_request',
      fromCode: this.myCode,
      fromName: this.getMyName(),
    }).then((ok) => onResult?.(ok));
  }

  public acceptFriendRequest(targetCode: string): void {
    void this.sendToPeer(targetCode, {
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
    void this.sendToPeer(
      targetCode,
      {
        type: 'game_invite',
        inviteId: `inv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        fromCode: this.myCode,
        fromName: this.getMyName(),
        roomCode,
        targetScore,
      },
      { durable: true }
    ).then((ok) => onResult?.(ok));
  }

  public destroy(): void {
    this.destroyed = true;
    this.peerGeneration += 1;
    if (this.registerTimer !== null) {
      window.clearTimeout(this.registerTimer);
      this.registerTimer = null;
    }
    for (const send of [...this.pendingSends]) {
      send.stopped = true;
      if (send.timer !== null) window.clearTimeout(send.timer);
      send.resolve(false);
      this.pendingSends.delete(send);
    }
    const waiters = this.peerOpenWaiters.splice(0);
    for (const wake of waiters) wake();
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
