import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Bell,
  Box,
  Check,
  Clock,
  Dices,
  LogOut,
  Maximize2,
  Minimize2,
  Pause,
  SmilePlus,
  Undo2,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { CameraPreset } from './components/BackgammonBoard3D';
import { OfflineIndicator } from './components/PWAInstallButton';

const loadBoard3D = () =>
  import('./components/BackgammonBoard3D').then((m) => ({
    default: m.BackgammonBoard3D,
  }));
const BackgammonBoard3D = lazy(loadBoard3D);
import { FriendsModal, type SocialTab } from './components/FriendsModal';
import { IphoneFullscreenGuide } from './components/IphoneFullscreenGuide';
import {
  DoubleOfferModal,
  OutcomeModal,
  PauseSettingsModal,
} from './components/GameModals';
import { ReactionOverlay } from './components/ReactionOverlay';
import { RotatePromptOverlay } from './components/RotatePromptOverlay';
import { StickerDrawer } from './components/StickerDrawer';
import { TitleScreen } from './components/TitleScreen';
import {
  applyMove,
  applyOpeningRoll,
  applyRollDice,
  barIndexOf,
  canConfirmTurn,
  canOfferDouble,
  confirmTurn,
  createInitialMatch,
  createNextRound,
  getCombinedTargetsFrom,
  getMaxLegalMoves,
  getPipCount,
  offIndexOf,
  offerDouble,
  opponentOf,
  resignRound,
  respondToDouble,
  rollDieRandom,
  swapDiceOrder,
  undoLastMove,
  type TargetMoveChain,
} from './game/backgammon';
import { chooseBotTurn, shouldBotAcceptDouble } from './game/bot';
import {
  getOrCreateMyFriendCode,
  loadPendingFriendRequests,
  loadSavedFriends,
  normalizeFriendCode,
  saveFriendsList,
  savePendingFriendRequests,
  ServerlessFriendsClient,
  type FriendRecord,
  type IncomingFriendRequest,
  type IncomingGameInvite,
} from './game/friendsClient';
import { formatNum, TRANSLATIONS, type Lang } from './game/i18n';
import { ServerlessOnlineClient } from './game/onlineClient';
import type { RoomSnapshot, ServerMessage } from './game/protocol';
import { soundEngine } from './game/sound';
import {
  CHECKER_EBONY_IMG,
  CHECKER_IVORY_IMG,
  QUICK_REACTIONS,
} from './game/stickers';
import type {
  BoardTheme,
  BotDifficulty,
  GameMode,
  MatchState,
  MoveStep,
  PlayerColor,
  ReactionPayload,
} from './game/types';

type ScreenState = 'title' | 'playing';

function formatClock(sec: number, lang: Lang): string {
  const safe = Math.max(0, Math.floor(sec));
  const mins = Math.floor(safe / 60);
  const rem = safe % 60;
  const raw = `${mins}:${rem < 10 ? '0' : ''}${rem}`;
  return formatNum(raw, lang);
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => {
    const saved = localStorage.getItem('tn_lang');
    return saved === 'en' ? 'en' : 'fa';
  });
  const [theme, setTheme] = useState<BoardTheme>(() => {
    const saved = localStorage.getItem('tn_theme');
    return saved === 'emerald' || saved === 'marble' ? saved : 'cyrus';
  });
  const [muted, setMuted] = useState<boolean>(() => {
    const saved = localStorage.getItem('tn_muted') === '1';
    soundEngine.muted = saved;
    return saved;
  });
  const [autoConfirm, setAutoConfirm] = useState<boolean>(() => {
    return localStorage.getItem('tn_autoconfirm') === '1';
  });
  const [turnTimeLimit, setTurnTimeLimit] = useState<number>(() => {
    const raw = localStorage.getItem('tn_turn_timer');
    if (raw === null) return 30;
    const saved = Number(raw);
    return saved === 0 || saved === 30 || saved === 45 ? saved : 30;
  });
  const [playerName, setPlayerName] = useState<string>(() => {
    return localStorage.getItem('tn_name') ?? '';
  });

  const [screen, setScreen] = useState<ScreenState>('title');
  const [mode, setMode] = useState<GameMode>('bot');
  const [targetScore, setTargetScore] = useState<number>(3);
  const [difficulty, setDifficulty] = useState<BotDifficulty>('medium');
  const [match, setMatch] = useState<MatchState>(() => createInitialMatch(3));
  const [selectedFrom, setSelectedFrom] = useState<number | null>(null);
  const [diceRolling, setDiceRolling] = useState(false);
  const [rollTriggerKey, setRollTriggerKey] = useState(0);
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('3d');
  const [paused, setPaused] = useState(false);
  const [stickerDrawerOpen, setStickerDrawerOpen] = useState(false);
  const [reactions, setReactions] = useState<ReactionPayload[]>([]);
  const [turnSecondsLeft, setTurnSecondsLeft] = useState<number>(30);
  const [timeoutNotice, setTimeoutNotice] = useState<boolean>(false);

  // Mobile Orientation & Fullscreen UX state
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);
  const [portraitDismissed, setPortraitDismissed] = useState<boolean>(false);

  // Serverless P2P Friends, Invites & Online Room state
  const [myFriendCode] = useState<string>(() => getOrCreateMyFriendCode());
  const [friends, setFriends] = useState<FriendRecord[]>(() =>
    loadSavedFriends()
  );
  const [onlineMap, setOnlineMap] = useState<Record<string, boolean>>({});
  const [friendRequests, setFriendRequests] = useState<IncomingFriendRequest[]>(
    () => loadPendingFriendRequests()
  );
  const [gameInvites, setGameInvites] = useState<IncomingGameInvite[]>([]);
  const [onlineLobbyOpen, setOnlineLobbyOpen] = useState(false);
  const [socialModalTab, setSocialModalTab] = useState<SocialTab>('friends');
  const [initialRoomParam, setInitialRoomParam] = useState('');
  const [initialAddFriendParam, setInitialAddFriendParam] = useState('');
  const [invitedFriendName, setInvitedFriendName] = useState<string | null>(
    null
  );
  const [connStatus, setConnStatus] = useState<
    'idle' | 'connecting' | 'connected' | 'disconnected'
  >('idle');
  const [onlineRoom, setOnlineRoom] = useState<RoomSnapshot | null>(null);
  const [myOnlineColor, setMyOnlineColor] = useState<PlayerColor>('white');
  const [onlineError, setOnlineError] = useState<string | null>(null);

  const onlineClientRef = useRef<ServerlessOnlineClient | null>(null);
  const friendsClientRef = useRef<ServerlessFriendsClient | null>(null);
  const playerNameRef = useRef(playerName);
  playerNameRef.current = playerName;
  const friendsRef = useRef(friends);
  friendsRef.current = friends;
  const botTimersRef = useRef<number[]>([]);
  const lastMoveSeqRef = useRef<number>(0);
  // Ironclad ref lock preventing ANY double-roll on rapid clicks or stale state
  const rolledTurnIdRef = useRef<number>(-1);
  const timeoutHandledTurnRef = useRef<number>(-1);

  const t = TRANSLATIONS[lang];
  const pendingRequestsCount = friendRequests.length + gameInvites.length;

  const isMobilePortrait = viewport.w < viewport.h && viewport.w < 768;
  const isMobileLandscape = viewport.w > viewport.h && viewport.h <= 520;
  const showRotatePrompt =
    screen === 'playing' && isMobilePortrait && !portraitDismissed;

  useEffect(() => {
    const updateViewport = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    window.addEventListener('resize', updateViewport);
    window.addEventListener('orientationchange', updateViewport);
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => {
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('orientationchange', updateViewport);
      document.removeEventListener('fullscreenchange', onFullscreenChange);
    };
  }, []);

  // Silently prefetch Three.js 3D board chunk after Title Screen paints
  useEffect(() => {
    const tId = window.setTimeout(() => {
      loadBoard3D().catch(() => {});
    }, 650);
    return () => window.clearTimeout(tId);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'fa' ? 'rtl' : 'ltr';
    localStorage.setItem('tn_lang', lang);
  }, [lang]);

  useEffect(() => {
    localStorage.setItem('tn_theme', theme);
  }, [theme]);

  useEffect(() => {
    soundEngine.muted = muted;
    localStorage.setItem('tn_muted', muted ? '1' : '0');
  }, [muted]);

  useEffect(() => {
    localStorage.setItem('tn_autoconfirm', autoConfirm ? '1' : '0');
  }, [autoConfirm]);

  useEffect(() => {
    localStorage.setItem('tn_turn_timer', String(turnTimeLimit));
    setTurnSecondsLeft(turnTimeLimit);
  }, [turnTimeLimit]);

  useEffect(() => {
    localStorage.setItem('tn_name', playerName);
  }, [playerName]);

  const [showIphoneGuide, setShowIphoneGuide] = useState(false);

  // iPhone (Safari + Chrome) has NO in-page fullscreen API at all: the only
  // true fullscreen path is "Add to Home Screen" (standalone web-app mode).
  const isIosDevice = useMemo(() => {
    if (typeof navigator === 'undefined') return false;
    const ua = navigator.userAgent || '';
    const isIphoneLike =
      /iPhone|iPad|iPod/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isStandalone =
      window.matchMedia?.('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    return isIphoneLike && !isStandalone;
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (isIosDevice) {
      setShowIphoneGuide(true);
      return;
    }
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
      } else {
        await document.exitFullscreen?.();
      }
    } catch {
      // Some iOS mobile browsers disallow programmatic fullscreen; fail gracefully
    }
  }, [isIosDevice]);

  const enterFullscreenLandscape = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.();
      }
      const orientation = window.screen?.orientation as
        | (ScreenOrientation & { lock?: (mode: string) => Promise<void> })
        | undefined;
      if (orientation && typeof orientation.lock === 'function') {
        await orientation.lock('landscape');
      }
    } catch {
      // Orientation lock is only supported on Android Chrome/PWA fullscreen
    } finally {
      setPortraitDismissed(true);
    }
  }, []);

  const pushReaction = useCallback((payload: ReactionPayload) => {
    soundEngine.playReaction();
    setReactions((prev) => [...prev.slice(-3), payload]);
    window.setTimeout(() => {
      setReactions((prev) => prev.filter((r) => r.id !== payload.id));
    }, 2700);
  }, []);

  const clearBotTimers = useCallback(() => {
    for (const id of botTimersRef.current) {
      window.clearTimeout(id);
    }
    botTimersRef.current = [];
  }, []);

  const triggerDiceAnimation = useCallback(() => {
    soundEngine.playDiceRoll();
    setRollTriggerKey((k) => k + 1);
    setDiceRolling(true);
    window.setTimeout(() => setDiceRolling(false), 680);
  }, []);

  // Persist friends & pending requests
  useEffect(() => {
    saveFriendsList(friends);
  }, [friends]);

  useEffect(() => {
    savePendingFriendRequests(friendRequests);
  }, [friendRequests]);

  // Mount persistent serverless P2P Friends & Invites listener
  useEffect(() => {
    const client = new ServerlessFriendsClient(
      myFriendCode,
      () => playerNameRef.current.trim() || `بازیکن ${myFriendCode.slice(-3)}`,
      {
        onPresenceUpdate: (code, online, name) => {
          setOnlineMap((prev) =>
            prev[code] === online ? prev : { ...prev, [code]: online }
          );
          if (name) {
            setFriends((prev) =>
              prev.map((f) =>
                f.code === code ? { ...f, name, lastSeen: Date.now() } : f
              )
            );
          }
        },
        onIncomingFriendRequest: (req) => {
          soundEngine.playInviteChime();
          setFriendRequests((prev) => {
            if (prev.some((r) => r.fromCode === req.fromCode)) return prev;
            return [req, ...prev];
          });
        },
        onFriendAccepted: (friend) => {
          soundEngine.playInviteChime();
          setFriends((prev) => {
            const exists = prev.find((f) => f.code === friend.code);
            if (exists) {
              return prev.map((f) =>
                f.code === friend.code ? { ...f, name: friend.name } : f
              );
            }
            return [friend, ...prev];
          });
          setOnlineMap((prev) => ({ ...prev, [friend.code]: true }));
        },
        onFriendRequestDelivered: (code) => {
          setOnlineMap((prev) => ({ ...prev, [code]: true }));
        },
        onIncomingGameInvite: (invite) => {
          soundEngine.playInviteChime();
          setGameInvites((prev) => [
            invite,
            ...prev.filter((i) => i.fromCode !== invite.fromCode),
          ]);
        },
      }
    );
    friendsClientRef.current = client;

    // Initial & periodic presence check for saved friends
    const pingAll = () => {
      const codes = friendsRef.current.map((f) => f.code);
      if (codes.length > 0) client.pingFriends(codes);
    };
    const initTimer = window.setTimeout(pingAll, 1400);
    const intervalId = window.setInterval(pingAll, 22000);

    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(intervalId);
      client.destroy();
      friendsClientRef.current = null;
    };
  }, [myFriendCode]);

  const startFreshOfflineMatch = useCallback(
    (nextMode: 'bot' | 'local', pts = targetScore) => {
      clearBotTimers();
      setMode(nextMode);
      setPaused(false);
      setStickerDrawerOpen(false);
      setSelectedFrom(null);
      setTimeoutNotice(false);
      rolledTurnIdRef.current = -1;
      timeoutHandledTurnRef.current = -1;

      let initial = createInitialMatch(pts);
      let w = rollDieRandom();
      let b = rollDieRandom();
      while (w === b) {
        w = rollDieRandom();
        b = rollDieRandom();
      }
      initial = applyOpeningRoll(initial, w, b);
      lastMoveSeqRef.current = initial.moveSeq;
      rolledTurnIdRef.current = initial.rolledTurnId;
      setMatch(initial);
      setTurnSecondsLeft(turnTimeLimit);
      setScreen('playing');
      triggerDiceAnimation();
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur();
      }
    },
    [clearBotTimers, targetScore, turnTimeLimit, triggerDiceAnimation]
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const addParam = params.get('add');
    if (addParam) {
      const cleaned = normalizeFriendCode(addParam);
      if (cleaned.length === 6 && cleaned !== myFriendCode) {
        setInitialAddFriendParam(cleaned);
        setSocialModalTab('friends');
        setOnlineLobbyOpen(true);
        return;
      }
    }
    const roomParam = params.get('room');
    if (roomParam) {
      setInitialRoomParam(roomParam);
      setSocialModalTab('room');
      setOnlineLobbyOpen(true);
      return;
    }
    if (params.get('autostart') === '1') {
      setPortraitDismissed(true);
      startFreshOfflineMatch('bot', 3);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (screen === 'title') {
      document.body.dataset.state = 'title';
    } else if (match.phase === 'match_over') {
      document.body.dataset.state = 'gameover';
    } else if (paused) {
      document.body.dataset.state = 'paused';
    } else {
      document.body.dataset.state = 'playing';
    }
  }, [screen, match.phase, paused]);

  const handleServerMessage = useCallback(
    (msg: ServerMessage) => {
      if (msg.type === 'error') {
        setOnlineError(msg.message);
        return;
      }

      if (msg.type === 'reaction') {
        pushReaction(msg.reaction);
        return;
      }

      if (msg.type === 'room_joined' || msg.type === 'room_updated') {
        setOnlineError(null);
        setOnlineRoom(msg.room);
        if (msg.type === 'room_joined') {
          setMyOnlineColor(msg.yourColor);
        }

        if (msg.room.status === 'playing') {
          setOnlineLobbyOpen(false);
          setMode('online');
          setScreen('playing');
          setSelectedFrom(null);

          const nextMatch = msg.room.match;
          rolledTurnIdRef.current = nextMatch.rolledTurnId;
          if (nextMatch.moveSeq !== lastMoveSeqRef.current) {
            lastMoveSeqRef.current = nextMatch.moveSeq;
            if (nextMatch.lastMove?.isHit) soundEngine.playHit();
            else {
              soundEngine.playMove(
                nextMatch.lastMove?.to === 0 || nextMatch.lastMove?.to === 25
              );
            }
          }
          setMatch((prev) => {
            if (prev.phase === 'rolling' && nextMatch.phase === 'moving') {
              triggerDiceAnimation();
            }
            if (
              prev.phase !== 'round_over' &&
              prev.phase !== 'match_over' &&
              (nextMatch.phase === 'round_over' ||
                nextMatch.phase === 'match_over')
            ) {
              soundEngine.playGameEnd(
                nextMatch.lastRoundResult?.winner ===
                  (msg.type === 'room_joined' ? msg.yourColor : myOnlineColor)
              );
            }
            return nextMatch;
          });
        }
      }
    },
    [myOnlineColor, pushReaction, triggerDiceAnimation]
  );

  const ensureOnlineClient = useCallback(() => {
    if (!onlineClientRef.current) {
      onlineClientRef.current = new ServerlessOnlineClient(
        handleServerMessage,
        setConnStatus
      );
    }
    return onlineClientRef.current;
  }, [handleServerMessage]);

  // Social / Friends Handlers (100% serverless PeerJS + BroadcastChannel)
  const handleAddFriend = useCallback(
    (rawCode: string): Promise<'sent' | 'saved' | 'invalid'> => {
      const code = normalizeFriendCode(rawCode);
      if (code.length < 6 || code === myFriendCode) {
        return Promise.resolve('invalid');
      }
      setFriends((prev) => {
        if (prev.some((f) => f.code === code)) return prev;
        return [
          {
            code,
            name: `${lang === 'fa' ? 'دوست' : 'Friend'} #${code.slice(-3)}`,
            addedAt: Date.now(),
          },
          ...prev,
        ];
      });
      return new Promise((resolve) => {
        const client = friendsClientRef.current;
        if (!client) {
          resolve('saved');
          return;
        }
        client.sendFriendRequest(code, (deliveredOnline) => {
          if (deliveredOnline) {
            setOnlineMap((prev) => ({ ...prev, [code]: true }));
            resolve('sent');
          } else {
            resolve('saved');
          }
        });
      });
    },
    [lang, myFriendCode]
  );

  const handleRemoveFriend = useCallback((code: string) => {
    setFriends((prev) => prev.filter((f) => f.code !== code));
  }, []);

  const handleRefreshOnline = useCallback(() => {
    const codes = friendsRef.current.map((f) => f.code);
    if (codes.length > 0) {
      friendsClientRef.current?.pingFriends(codes);
    }
  }, []);

  const handleInviteFriend = useCallback(
    (friend: FriendRecord) => {
      const client = ensureOnlineClient();
      setOnlineError(null);
      setInvitedFriendName(friend.name);
      const roomCode = client.createRoom(
        playerNameRef.current.trim() || t.player1,
        targetScore
      );
      friendsClientRef.current?.sendGameInvite(
        friend.code,
        roomCode,
        targetScore
      );
    },
    [ensureOnlineClient, t.player1, targetScore]
  );

  const handleAcceptFriendRequest = useCallback((req: IncomingFriendRequest) => {
    setFriendRequests((prev) => prev.filter((r) => r.id !== req.id));
    setFriends((prev) => {
      const exists = prev.find((f) => f.code === req.fromCode);
      if (exists) {
        return prev.map((f) =>
          f.code === req.fromCode ? { ...f, name: req.fromName } : f
        );
      }
      return [
        {
          code: req.fromCode,
          name: req.fromName,
          addedAt: Date.now(),
          lastSeen: Date.now(),
        },
        ...prev,
      ];
    });
    setOnlineMap((prev) => ({ ...prev, [req.fromCode]: true }));
    friendsClientRef.current?.acceptFriendRequest(req.fromCode);
  }, []);

  const handleDeclineFriendRequest = useCallback((id: string) => {
    setFriendRequests((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const handleAcceptGameInvite = useCallback(
    (invite: IncomingGameInvite) => {
      setGameInvites((prev) => prev.filter((i) => i.id !== invite.id));
      const client = ensureOnlineClient();
      setOnlineError(null);
      setInvitedFriendName(null);
      setOnlineLobbyOpen(true);
      setSocialModalTab('room');
      client.joinRoom(
        invite.roomCode,
        playerNameRef.current.trim() || t.player2
      );
    },
    [ensureOnlineClient, t.player2]
  );

  const handleDeclineGameInvite = useCallback((id: string) => {
    setGameInvites((prev) => prev.filter((i) => i.id !== id));
  }, []);

  useEffect(() => {
    return () => {
      clearBotTimers();
      onlineClientRef.current?.disconnect();
    };
  }, [clearBotTimers]);

  const perspective: PlayerColor = mode === 'online' ? myOnlineColor : 'white';
  const isMyTurn =
    mode === 'local'
      ? true
      : mode === 'bot'
        ? match.turn === 'white'
        : match.turn === myOnlineColor;

  const canInteract =
    screen === 'playing' &&
    !paused &&
    !showRotatePrompt &&
    isMyTurn &&
    !diceRolling &&
    (match.phase === 'rolling' || match.phase === 'moving');

  const legalMoves = useMemo(() => {
    if (match.phase !== 'moving' || !isMyTurn) return [];
    return getMaxLegalMoves(match, match.turn);
  }, [match, isMyTurn]);

  const combinedTargets = useMemo<Map<number, TargetMoveChain>>(() => {
    if (!canInteract || match.phase !== 'moving' || selectedFrom === null) {
      return new Map();
    }
    return getCombinedTargetsFrom(match, selectedFrom);
  }, [canInteract, match, selectedFrom]);

  const turnConfirmable = useMemo(() => {
    return match.phase === 'moving' && isMyTurn && canConfirmTurn(match);
  }, [match, isMyTurn]);

  // Reset Turn Clock cleanly on every new turnId
  useEffect(() => {
    setTurnSecondsLeft(turnTimeLimit);
    timeoutHandledTurnRef.current = -1;
  }, [match.turnId, match.roundNumber, turnTimeLimit]);

  // Auto-select bar checker when player MUST re-enter from bar
  useEffect(() => {
    if (canInteract && match.phase === 'moving' && match.bar[match.turn] > 0) {
      const barIdx = barIndexOf(match.turn);
      if (legalMoves.some((m) => m.from === barIdx)) {
        setSelectedFrom(barIdx);
      }
    }
  }, [canInteract, match.phase, match.turn, match.bar, legalMoves]);

  const handleConfirmTurn = useCallback(() => {
    if (!turnConfirmable) return;
    setSelectedFrom(null);
    if (mode === 'online') {
      onlineClientRef.current?.send({ type: 'confirm_turn' });
    } else {
      setMatch((prev) => confirmTurn(prev));
    }
  }, [mode, turnConfirmable]);

  useEffect(() => {
    if (
      screen === 'playing' &&
      !paused &&
      !showRotatePrompt &&
      match.phase === 'moving' &&
      match.noMovesBlocked &&
      isMyTurn
    ) {
      const id = window.setTimeout(() => {
        handleConfirmTurn();
      }, 1150);
      return () => window.clearTimeout(id);
    }
  }, [
    screen,
    paused,
    showRotatePrompt,
    match.phase,
    match.noMovesBlocked,
    isMyTurn,
    handleConfirmTurn,
  ]);

  useEffect(() => {
    if (
      autoConfirm &&
      screen === 'playing' &&
      !paused &&
      !showRotatePrompt &&
      turnConfirmable &&
      !match.noMovesBlocked &&
      match.turnMoves.length > 0
    ) {
      const id = window.setTimeout(() => {
        handleConfirmTurn();
      }, 360);
      return () => window.clearTimeout(id);
    }
  }, [
    autoConfirm,
    screen,
    paused,
    showRotatePrompt,
    turnConfirmable,
    match.noMovesBlocked,
    match.turnMoves.length,
    handleConfirmTurn,
  ]);

  const executeMoveChain = useCallback(
    (steps: MoveStep[]) => {
      if (steps.length === 0) return;
      setSelectedFrom(null);
      const anyHit = steps.some((s) => s.isHit);
      const anyBearOff = steps.some((s) => s.to === 0 || s.to === 25);
      if (anyHit) soundEngine.playHit();
      else soundEngine.playMove(anyBearOff);

      if (mode === 'online') {
        if (steps.length === 1) {
          onlineClientRef.current?.send({ type: 'move', move: steps[0] });
        } else {
          onlineClientRef.current?.send({ type: 'move_chain', moves: steps });
        }
        return;
      }

      setMatch((prev) => {
        let cur = prev;
        for (const step of steps) {
          cur = applyMove(cur, step);
        }
        if (cur.phase === 'round_over' || cur.phase === 'match_over') {
          soundEngine.playGameEnd(cur.lastRoundResult?.winner === perspective);
        }
        return cur;
      });
    },
    [mode, perspective]
  );

  // STRICT SINGLE-ROLL GUARD: impossible to roll twice in the same turn!
  const handleRollDice = useCallback(() => {
    if (
      !canInteract ||
      match.phase !== 'rolling' ||
      match.rolledTurnId === match.turnId ||
      rolledTurnIdRef.current === match.turnId
    ) {
      return;
    }
    rolledTurnIdRef.current = match.turnId;
    setSelectedFrom(null);
    if (!window.matchMedia?.('(pointer: coarse)').matches) {
      triggerDiceAnimation();
    }

    if (mode === 'online') {
      onlineClientRef.current?.send({ type: 'roll_dice' });
      return;
    }

    const d1 = rollDieRandom();
    const d2 = rollDieRandom();
    setMatch((prev) => applyRollDice(prev, d1, d2));
  }, [
    canInteract,
    match.phase,
    match.rolledTurnId,
    match.turnId,
    mode,
    triggerDiceAnimation,
  ]);

  // LIVE TURN CLOCK TICK & AUTO-PLAY ON TIMEOUT
  useEffect(() => {
    if (
      turnTimeLimit <= 0 ||
      screen !== 'playing' ||
      paused ||
      showRotatePrompt ||
      (match.phase !== 'rolling' && match.phase !== 'moving')
    ) {
      return;
    }

    const intervalId = window.setInterval(() => {
      setTurnSecondsLeft((prev) => {
        if (prev <= 1) return 0;
        const next = prev - 1;
        if (next <= 5 && isMyTurn) {
          soundEngine.playTick();
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, [
    turnTimeLimit,
    screen,
    paused,
    showRotatePrompt,
    match.phase,
    isMyTurn,
  ]);

  useEffect(() => {
    if (
      turnTimeLimit <= 0 ||
      turnSecondsLeft > 0 ||
      !canInteract ||
      timeoutHandledTurnRef.current === match.turnId
    ) {
      return;
    }

    if (match.phase === 'rolling') {
      handleRollDice();
      setTurnSecondsLeft(Math.min(12, turnTimeLimit));
      return;
    }

    if (match.phase === 'moving') {
      timeoutHandledTurnRef.current = match.turnId;
      setTimeoutNotice(true);
      window.setTimeout(() => setTimeoutNotice(false), 2600);

      if (canConfirmTurn(match)) {
        handleConfirmTurn();
        return;
      }

      const autoPlan = chooseBotTurn(match, 'easy');
      if (autoPlan.length > 0) {
        executeMoveChain(autoPlan);
        window.setTimeout(() => {
          if (mode === 'online') {
            onlineClientRef.current?.send({ type: 'confirm_turn' });
          } else {
            setMatch((prev) =>
              canConfirmTurn(prev) ? confirmTurn(prev) : prev
            );
          }
        }, 280);
      } else {
        handleConfirmTurn();
      }
    }
  }, [
    turnTimeLimit,
    turnSecondsLeft,
    canInteract,
    match,
    mode,
    handleRollDice,
    handleConfirmTurn,
    executeMoveChain,
  ]);

  const handleUndo = useCallback(() => {
    if (
      !canInteract ||
      match.phase !== 'moving' ||
      match.turnMoves.length === 0
    ) {
      return;
    }
    setSelectedFrom(null);
    soundEngine.playMove(false);
    if (mode === 'online') {
      onlineClientRef.current?.send({ type: 'undo' });
    } else {
      setMatch((prev) => undoLastMove(prev));
    }
  }, [canInteract, match.phase, match.turnMoves.length, mode]);

  const handleSwapDice = useCallback(() => {
    if (!canInteract || match.phase !== 'moving') return;
    if (mode === 'online') {
      onlineClientRef.current?.send({ type: 'swap_dice' });
    } else {
      setMatch((prev) => swapDiceOrder(prev));
    }
  }, [canInteract, match.phase, mode]);

  const handleOfferDouble = useCallback(() => {
    if (!canInteract || !canOfferDouble(match, match.turn)) return;
    soundEngine.playDouble();
    if (mode === 'online') {
      onlineClientRef.current?.send({ type: 'offer_double' });
    } else {
      setMatch((prev) => offerDouble(prev, prev.turn));
    }
  }, [canInteract, match, mode]);

  const handleRespondDouble = useCallback(
    (accept: boolean) => {
      soundEngine.playDouble();
      if (mode === 'online') {
        onlineClientRef.current?.send({ type: 'respond_double', accept });
      } else {
        setMatch((prev) => {
          const next = respondToDouble(prev, accept);
          if (next.phase === 'round_over' || next.phase === 'match_over') {
            soundEngine.playGameEnd(
              next.lastRoundResult?.winner === perspective
            );
          }
          return next;
        });
      }
    },
    [mode, perspective]
  );

  const handleResignHand = useCallback(() => {
    setPaused(false);
    setSelectedFrom(null);
    const resigningColor: PlayerColor =
      mode === 'online'
        ? myOnlineColor
        : mode === 'local'
          ? match.turn
          : 'white';

    if (mode === 'online') {
      onlineClientRef.current?.send({ type: 'resign_round' });
      return;
    }

    setMatch((prev) => {
      const next = resignRound(prev, resigningColor);
      soundEngine.playGameEnd(next.lastRoundResult?.winner === perspective);
      return next;
    });
  }, [mode, myOnlineColor, match.turn, perspective]);

  // Bot turn automation
  useEffect(() => {
    if (screen !== 'playing' || paused || showRotatePrompt || mode !== 'bot') {
      return;
    }

    if (match.phase === 'doubling_offer' && match.pendingDoubleFrom === 'white') {
      const id = window.setTimeout(() => {
        const accept = shouldBotAcceptDouble(match, 'black');
        handleRespondDouble(accept);
        if (accept) {
          pushReaction({
            id: `bot-r-${Date.now()}`,
            sender: 'black',
            senderName: t.botName,
            kind: 'quick',
            emoji: '🔥',
            text: t.quickLabels.qr_fire,
            timestamp: Date.now(),
          });
        }
      }, 900);
      botTimersRef.current.push(id);
      return () => clearBotTimers();
    }

    if (match.turn !== 'black') return;

    if (match.phase === 'rolling') {
      const id = window.setTimeout(() => {
        triggerDiceAnimation();
        const d1 = rollDieRandom();
        const d2 = rollDieRandom();
        setMatch((prev) => applyRollDice(prev, d1, d2));
        if (d1 === 6 && d2 === 6) {
          pushReaction({
            id: `bot-66-${Date.now()}`,
            sender: 'black',
            senderName: t.botName,
            kind: 'sticker',
            stickerId: 'st_dice_king',
            text: t.stickerCaptions.st_dice_king,
            timestamp: Date.now(),
          });
        }
      }, 700);
      botTimersRef.current.push(id);
      return () => clearBotTimers();
    }

    if (match.phase === 'moving') {
      if (match.noMovesBlocked || canConfirmTurn(match)) {
        const id = window.setTimeout(() => {
          setMatch((prev) => confirmTurn(prev));
        }, match.noMovesBlocked ? 1050 : 460);
        botTimersRef.current.push(id);
        return () => clearBotTimers();
      }

      const plan = chooseBotTurn(match, difficulty);
      if (plan.length === 0) {
        const id = window.setTimeout(() => {
          setMatch((prev) => confirmTurn(prev));
        }, 500);
        botTimersRef.current.push(id);
        return () => clearBotTimers();
      }

      const step = plan[0];
      const id = window.setTimeout(() => {
        if (step.isHit) {
          soundEngine.playHit();
          if (Math.random() < 0.45) {
            pushReaction({
              id: `bot-hit-${Date.now()}`,
              sender: 'black',
              senderName: t.botName,
              kind: 'sticker',
              stickerId: 'st_tea_master',
              text: t.stickerCaptions.st_tea_master,
              timestamp: Date.now(),
            });
          }
        } else {
          soundEngine.playMove(step.to === 25);
        }

        setMatch((prev) => {
          const next = applyMove(prev, step);
          if (next.phase === 'round_over' || next.phase === 'match_over') {
            soundEngine.playGameEnd(next.lastRoundResult?.winner === 'white');
          }
          return next;
        });
      }, 580);
      botTimersRef.current.push(id);
      return () => clearBotTimers();
    }
  }, [
    screen,
    paused,
    showRotatePrompt,
    mode,
    match,
    difficulty,
    clearBotTimers,
    handleRespondDouble,
    pushReaction,
    t,
    triggerDiceAnimation,
  ]);

  const handleSelectPoint = useCallback(
    (pointIdx: number) => {
      if (!canInteract || match.phase !== 'moving') return;

      if (selectedFrom !== null) {
        const chain = combinedTargets.get(pointIdx);
        if (chain) {
          executeMoveChain(chain.steps);
          return;
        }
      }

      if (selectedFrom === pointIdx) {
        const fromHere = legalMoves.filter((m) => m.from === pointIdx);
        if (fromHere.length > 0) {
          const preferredDie = match.remainingDice[0];
          const preferred =
            fromHere.find((m) => m.die === preferredDie) ?? fromHere[0];
          executeMoveChain([preferred]);
          return;
        }
      }

      if (legalMoves.some((m) => m.from === pointIdx)) {
        setSelectedFrom(pointIdx);
      } else {
        setSelectedFrom(null);
      }
    },
    [
      canInteract,
      match.phase,
      match.remainingDice,
      selectedFrom,
      combinedTargets,
      legalMoves,
      executeMoveChain,
    ]
  );

  const handleSelectBar = useCallback(
    (color: PlayerColor) => {
      if (!canInteract || match.phase !== 'moving' || color !== match.turn) return;
      const barIdx = barIndexOf(color);
      const fromBar = legalMoves.filter((m) => m.from === barIdx);
      if (fromBar.length === 0) return;

      if (selectedFrom === barIdx && fromBar.length === 1) {
        executeMoveChain([fromBar[0]]);
      } else {
        setSelectedFrom(barIdx);
      }
    },
    [
      canInteract,
      match.phase,
      match.turn,
      legalMoves,
      selectedFrom,
      executeMoveChain,
    ]
  );

  const handleSelectBearOff = useCallback(
    (color: PlayerColor) => {
      if (!canInteract || match.phase !== 'moving' || color !== match.turn) return;
      if (selectedFrom === null) return;
      const offIdx = offIndexOf(color);
      const chain = combinedTargets.get(offIdx);
      if (chain) {
        executeMoveChain(chain.steps);
      }
    },
    [
      canInteract,
      match.phase,
      match.turn,
      selectedFrom,
      combinedTargets,
      executeMoveChain,
    ]
  );

  const handleSendReaction = useCallback(
    (
      kind: 'quick' | 'sticker',
      text: string,
      opts?: { emoji?: string; stickerId?: string }
    ) => {
      const senderColor: PlayerColor =
        mode === 'online'
          ? myOnlineColor
          : mode === 'local'
            ? match.turn
            : 'white';
      const senderLabel =
        mode === 'online'
          ? playerName.trim() || t.you
          : mode === 'local'
            ? senderColor === 'white'
              ? t.player1
              : t.player2
            : t.you;

      if (mode === 'online') {
        onlineClientRef.current?.send({
          type: 'send_reaction',
          kind,
          text,
          emoji: opts?.emoji,
          stickerId: opts?.stickerId,
        });
        return;
      }

      pushReaction({
        id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        sender: senderColor,
        senderName: senderLabel,
        kind,
        text,
        emoji: opts?.emoji,
        stickerId: opts?.stickerId,
        timestamp: Date.now(),
      });

      if (mode === 'bot' && Math.random() < 0.55) {
        const replies = [
          { stickerId: 'st_chay', text: t.stickerCaptions.st_chay },
          { stickerId: 'st_clap_star', text: t.stickerCaptions.st_clap_star },
          { stickerId: 'st_lucky', text: t.stickerCaptions.st_lucky },
        ];
        const pick = replies[Math.floor(Math.random() * replies.length)];
        window.setTimeout(() => {
          pushReaction({
            id: `bot-reply-${Date.now()}`,
            sender: 'black',
            senderName: t.botName,
            kind: 'sticker',
            stickerId: pick.stickerId,
            text: pick.text,
            timestamp: Date.now(),
          });
        }, 1200);
      }
    },
    [mode, myOnlineColor, match.turn, playerName, pushReaction, t]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (screen === 'title' && !onlineLobbyOpen) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          startFreshOfflineMatch('bot');
        }
        return;
      }

      if (screen === 'playing') {
        if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
          e.preventDefault();
          if (stickerDrawerOpen) setStickerDrawerOpen(false);
          else setPaused((v) => !v);
        } else if (e.key === 'm' || e.key === 'M') {
          e.preventDefault();
          setMuted((v) => !v);
        } else if (e.key === ' ' && !paused && canInteract) {
          if (match.phase === 'rolling') {
            e.preventDefault();
            handleRollDice();
          } else if (turnConfirmable) {
            e.preventDefault();
            handleConfirmTurn();
          }
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    screen,
    onlineLobbyOpen,
    stickerDrawerOpen,
    paused,
    canInteract,
    match.phase,
    turnConfirmable,
    startFreshOfflineMatch,
    handleRollDice,
    handleConfirmTurn,
  ]);

  const handleOutcomePrimary = () => {
    if (mode === 'online') {
      if (match.phase === 'round_over') {
        onlineClientRef.current?.send({ type: 'next_round' });
      } else {
        onlineClientRef.current?.send({ type: 'request_rematch' });
      }
      return;
    }

    if (match.phase === 'round_over') {
      let next = createNextRound(match);
      let w = rollDieRandom();
      let b = rollDieRandom();
      while (w === b) {
        w = rollDieRandom();
        b = rollDieRandom();
      }
      next = applyOpeningRoll(next, w, b);
      rolledTurnIdRef.current = next.rolledTurnId;
      setMatch(next);
      setSelectedFrom(null);
      triggerDiceAnimation();
    } else {
      startFreshOfflineMatch(mode, targetScore);
    }
  };

  const handleBackToTitle = () => {
    clearBotTimers();
    if (mode === 'online') {
      onlineClientRef.current?.disconnect();
      setOnlineRoom(null);
    }
    setPaused(false);
    setStickerDrawerOpen(false);
    setScreen('title');
  };

  const whiteName =
    mode === 'online'
      ? onlineRoom?.players.white?.name ?? t.playerWhite
      : mode === 'local'
        ? t.player1
        : t.you;
  const blackName =
    mode === 'online'
      ? onlineRoom?.players.black?.name ?? t.playerBlack
      : mode === 'local'
        ? t.player2
        : t.botName;

  const topColor: PlayerColor = opponentOf(perspective);
  const bottomColor: PlayerColor = perspective;
  const topName = topColor === 'white' ? whiteName : blackName;
  const bottomName = bottomColor === 'white' ? whiteName : blackName;

  const topPips = getPipCount(match, topColor);
  const bottomPips = getPipCount(match, bottomColor);

  const statusBanner = useMemo(() => {
    if (timeoutNotice) return t.timeOutAuto;
    if (
      mode === 'online' &&
      onlineRoom &&
      !onlineRoom.players[opponentOf(myOnlineColor)]?.connected
    ) {
      return t.opponentOffline;
    }
    if (match.phase === 'moving' && match.noMovesBlocked) {
      return t.noMoves;
    }
    if (match.phase === 'rolling') {
      if (isMyTurn) return t.yourTurnRoll;
      return mode === 'bot' ? t.botThinking : t.opponentTurn;
    }
    if (match.phase === 'moving') {
      if (!isMyTurn) return mode === 'bot' ? t.botThinking : t.opponentTurn;
      if (match.bar[match.turn] > 0) return t.mustEnterBar;
      return t.yourTurnMove;
    }
    return '';
  }, [timeoutNotice, mode, onlineRoom, myOnlineColor, match, isMyTurn, t]);

  // Shared Floating Incoming Invite / Friend Request Toast Banner
  const latestInvite = gameInvites[0] ?? null;
  const latestFriendReq = !latestInvite ? (friendRequests[0] ?? null) : null;
  const liveSocialBanner =
    !onlineLobbyOpen && (latestInvite || latestFriendReq) ? (
      <div
        role="status"
        data-testid="live-invite-banner"
        className="fixed top-3 inset-x-3 sm:inset-x-auto sm:start-1/2 sm:-translate-x-1/2 z-50 max-w-[440px] mx-auto rounded-2xl bg-[#1E140B] border-2 border-amber-400/75 shadow-[0_18px_48px_rgba(0,0,0,0.85)] px-3.5 py-2.5 flex items-center justify-between gap-2.5 text-[#FFF8EB]"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/50 flex items-center justify-center text-amber-300 shrink-0">
            <Bell className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="text-[11px] font-bold text-amber-300 truncate">
              {latestInvite ? t.incomingGameInvite : t.incomingFriendReq}
            </div>
            <div className="text-xs font-extrabold truncate">
              {latestInvite ? latestInvite.fromName : latestFriendReq?.fromName}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => {
              if (latestInvite) handleAcceptGameInvite(latestInvite);
              else if (latestFriendReq) handleAcceptFriendRequest(latestFriendReq);
            }}
            className="h-9 px-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#072116] font-extrabold text-xs cursor-pointer whitespace-nowrap"
          >
            {latestInvite ? t.acceptGameInvite : t.acceptFriend}
          </button>
          <button
            type="button"
            onClick={() => {
              if (latestInvite) handleDeclineGameInvite(latestInvite.id);
              else if (latestFriendReq)
                handleDeclineFriendRequest(latestFriendReq.id);
            }}
            aria-label={t.declineReq}
            className="w-9 h-9 rounded-xl bg-white/8 hover:bg-white/15 text-amber-200 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    ) : null;

  const friendsModalEl = onlineLobbyOpen ? (
    <FriendsModal
      lang={lang}
      t={t}
      initialTab={socialModalTab}
      myFriendCode={myFriendCode}
      playerName={playerName}
      friends={friends}
      onlineMap={onlineMap}
      friendRequests={friendRequests}
      gameInvites={gameInvites}
      connectionStatus={connStatus}
      waitingRoomCode={
        onlineRoom?.status === 'waiting' ? onlineRoom.roomCode : null
      }
      invitedFriendName={invitedFriendName}
      errorMessage={onlineError}
      initialJoinCode={initialRoomParam}
      initialAddFriendCode={initialAddFriendParam}
      onChangePlayerName={setPlayerName}
      onAddFriend={handleAddFriend}
      onRemoveFriend={handleRemoveFriend}
      onRefreshOnline={handleRefreshOnline}
      onInviteFriend={handleInviteFriend}
      onAcceptFriendRequest={handleAcceptFriendRequest}
      onDeclineFriendRequest={handleDeclineFriendRequest}
      onAcceptGameInvite={handleAcceptGameInvite}
      onDeclineGameInvite={handleDeclineGameInvite}
      onCreateRoom={() => {
        const client = ensureOnlineClient();
        setOnlineError(null);
        setInvitedFriendName(null);
        client.createRoom(playerName.trim() || t.player1, targetScore);
      }}
      onJoinRoom={(code) => {
        const client = ensureOnlineClient();
        setOnlineError(null);
        setInvitedFriendName(null);
        client.joinRoom(code, playerName.trim() || t.player2);
      }}
      onLeaveWaitingRoom={() => {
        onlineClientRef.current?.disconnect();
        setOnlineRoom(null);
        setInvitedFriendName(null);
      }}
      onClose={() => {
        if (onlineRoom?.status === 'waiting') {
          onlineClientRef.current?.disconnect();
          setOnlineRoom(null);
          setInvitedFriendName(null);
        }
        setOnlineLobbyOpen(false);
      }}
    />
  ) : null;

  if (screen === 'title') {
    return (
      <>
        <TitleScreen
          lang={lang}
          t={t}
          targetScore={targetScore}
          difficulty={difficulty}
          turnTimeLimit={turnTimeLimit}
          muted={muted}
          pendingRequestsCount={pendingRequestsCount}
          onChangeLang={setLang}
          onToggleMute={() => setMuted((v) => !v)}
          onChangeTargetScore={setTargetScore}
          onChangeDifficulty={setDifficulty}
          onChangeTurnTimeLimit={setTurnTimeLimit}
          onStartBot={() => startFreshOfflineMatch('bot')}
          onOpenFriends={() => {
            setOnlineError(null);
            setSocialModalTab(
              pendingRequestsCount > 0 ? 'requests' : 'friends'
            );
            setOnlineLobbyOpen(true);
            handleRefreshOnline();
          }}
          onOpenOnline={() => {
            setOnlineError(null);
            setSocialModalTab('room');
            setOnlineLobbyOpen(true);
          }}
          onStartLocal={() => startFreshOfflineMatch('local')}
        />
        <OfflineIndicator lang={lang} />
        {liveSocialBanner}
        {friendsModalEl}
      </>
    );
  }

  const canRollNow =
    canInteract &&
    match.phase === 'rolling' &&
    match.rolledTurnId !== match.turnId &&
    !diceRolling;
  const canDoubleNow = canInteract && canOfferDouble(match, match.turn);
  const canUndoNow =
    canInteract && match.phase === 'moving' && match.turnMoves.length > 0;
  const canSwapNow =
    canInteract &&
    match.phase === 'moving' &&
    match.dice !== null &&
    match.dice[0] !== match.dice[1] &&
    match.remainingDice.length === 2;
  const canBearOffNow =
    canInteract &&
    match.phase === 'moving' &&
    selectedFrom !== null &&
    combinedTargets.has(offIndexOf(match.turn));
  const isClockUrgent = turnTimeLimit > 0 && turnSecondsLeft <= 5;
  const clockPct =
    turnTimeLimit > 0
      ? Math.max(0, Math.min(100, (turnSecondsLeft / turnTimeLimit) * 100))
      : 100;

  // Instant 1-tap quick banter buttons (کل‌کل سریع) right next to gameplay
  const quickBanterPicks = QUICK_REACTIONS.slice(0, 4);

  return (
    <div
      className={`relative w-full h-[100dvh] bg-[#120A06] text-[#F7F1E5] flex overflow-hidden ${
        isMobileLandscape ? 'flex-row' : 'flex-col'
      }`}
    >
      {/* Desktop & Mobile Portrait Top Opponent Strip */}
      {!isMobileLandscape && (
        <>
          <header className="relative z-20 shrink-0 h-11 sm:h-12 px-2 sm:px-5 flex items-center justify-between gap-1.5 sm:gap-2 border-b border-amber-300/20 bg-[#120A06]">
            <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 flex-1 sm:flex-initial">
              <div
                className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full shrink-0 overflow-hidden border-2 ${
                  match.turn === topColor
                    ? 'border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.75)]'
                    : 'border-amber-200/30'
                }`}
              >
                <img
                  src={
                    topColor === 'white' ? CHECKER_IVORY_IMG : CHECKER_EBONY_IMG
                  }
                  alt=""
                  className="w-full h-full object-cover scale-[1.2]"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs sm:text-sm font-extrabold text-[#FFF8EB] truncate whitespace-nowrap">
                    {topName}
                  </span>
                  {mode === 'online' && onlineRoom && (
                    <span className="text-[11px] font-bold text-amber-300/80 tabular-nums whitespace-nowrap">
                      #{formatNum(onlineRoom.roomCode, lang)}
                    </span>
                  )}
                  {match.isCrawfordGame && (
                    <span className="hidden sm:inline text-[10px] font-extrabold text-amber-300 border border-amber-400/40 bg-amber-500/15 px-1.5 py-0.5 rounded-md whitespace-nowrap">
                      {t.crawfordBadge}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-[10px] sm:text-[11px] text-amber-100/75 tabular-nums whitespace-nowrap">
                  <strong className="text-amber-300">
                    {formatNum(match.scores[topColor], lang)}/
                    {formatNum(match.targetScore, lang)}
                  </strong>
                  <span aria-hidden="true">·</span>
                  <span>
                    {t.pip} {formatNum(topPips, lang)}
                  </span>
                </div>
              </div>
            </div>

            {/* Center Status + Turn Timer (Desktop) */}
            <div className="hidden md:flex items-center gap-3 min-w-0">
              <span className="text-xs font-bold text-amber-200/95 whitespace-nowrap truncate max-w-[300px]">
                {statusBanner}
              </span>
              {turnTimeLimit > 0 && (
                <div
                  data-testid="turn-clock"
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-extrabold tabular-nums ${
                    isClockUrgent
                      ? 'bg-red-950/90 border-red-400/70 text-red-200'
                      : 'bg-[#1F150E] border-amber-400/35 text-amber-200'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span>{formatClock(turnSecondsLeft, lang)}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
              {turnTimeLimit > 0 && (
                <div
                  data-testid="mobile-turn-clock"
                  className={`md:hidden flex items-center gap-1 px-1.5 h-7 rounded-lg border text-[10px] font-extrabold tabular-nums ${
                    isClockUrgent
                      ? 'bg-red-950/90 border-red-400/70 text-red-200'
                      : 'bg-[#1F150E] border-amber-400/35 text-amber-200'
                  }`}
                >
                  <Clock className="w-3 h-3 shrink-0" />
                  <span>{formatClock(turnSecondsLeft, lang)}</span>
                </div>
              )}

              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setSocialModalTab(
                    pendingRequestsCount > 0 ? 'requests' : 'friends'
                  );
                  setOnlineLobbyOpen(true);
                  handleRefreshOnline();
                }}
                aria-label={t.friendsBtn}
                title={t.friendsBtn}
                className="relative w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-white/6 hover:bg-white/12 border border-amber-200/18 text-amber-200 flex items-center justify-center cursor-pointer"
              >
                <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />
                {pendingRequestsCount > 0 && (
                  <span className="absolute -top-1 -end-1 min-w-[15px] h-3.5 px-1 rounded-full bg-red-500 text-white text-[9px] font-black flex items-center justify-center tabular-nums">
                    {formatNum(pendingRequestsCount, lang)}
                  </span>
                )}
              </button>

              <button
                type="button"
                tabIndex={-1}
                data-testid="camera-toggle-btn"
                onClick={(e) => {
                  e.currentTarget.blur();
                  setCameraPreset((c) => (c === '3d' ? 'top' : '3d'));
                }}
                aria-label={t.cameraToggle}
                title={cameraPreset === '3d' ? t.cameraTop : t.camera3D}
                className="h-7 w-7 sm:w-auto sm:h-9 sm:px-2.5 rounded-lg sm:rounded-xl bg-white/6 hover:bg-white/12 border border-amber-200/18 text-amber-200 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <Box className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span className="hidden lg:inline">
                  {cameraPreset === '3d' ? t.camera3D : t.cameraTop}
                </span>
              </button>

              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  toggleFullscreen();
                }}
                aria-label={isFullscreen ? t.fullscreenExit : t.fullscreenEnter}
                title={isFullscreen ? t.fullscreenExit : t.fullscreenEnter}
                className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-white/6 hover:bg-white/12 border border-amber-200/18 text-amber-100 flex items-center justify-center cursor-pointer"
              >
                {isFullscreen ? (
                  <Minimize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />
                )}
              </button>

              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setMuted((v) => !v);
                }}
                aria-label={t.soundEffects}
                className="hidden sm:flex w-9 h-9 rounded-xl bg-white/6 hover:bg-white/12 border border-amber-200/18 text-amber-100 items-center justify-center cursor-pointer"
              >
                {muted ? (
                  <VolumeX className="w-4 h-4 text-amber-200/55" />
                ) : (
                  <Volume2 className="w-4 h-4 text-amber-300" />
                )}
              </button>

              <button
                type="button"
                tabIndex={-1}
                onClick={(e) => {
                  e.currentTarget.blur();
                  setPaused(true);
                }}
                aria-label={t.pauseTitle}
                className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-white/6 hover:bg-white/12 border border-amber-200/18 text-amber-100 flex items-center justify-center cursor-pointer"
              >
                <Pause className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" />
              </button>
            </div>
          </header>

          {turnTimeLimit > 0 && (
            <div className="relative z-20 shrink-0 w-full h-[3px] bg-black/70">
              <div
                className={`h-full transition-all duration-700 ${
                  isClockUrgent ? 'bg-red-500' : 'bg-amber-400'
                }`}
                style={{ width: `${clockPct}%` }}
              />
            </div>
          )}
        </>
      )}

      {/* SINGLE PERSISTENT 3D BACKGAMMON VIEWPORT (never unmounts on phone rotation!) */}
      <main className="relative z-10 flex-1 min-w-0 min-h-0 overflow-hidden">
        {!isMobileLandscape && statusBanner && (
          <div className="md:hidden pointer-events-none absolute top-2 inset-x-0 z-20 flex justify-center px-3">
            <div className="px-3 py-1 rounded-full bg-[#120A06]/90 border border-amber-400/35 text-[11px] font-bold text-amber-200 truncate max-w-full shadow-lg">
              {statusBanner}
            </div>
          </div>
        )}

        <Suspense
          fallback={
            <div className="w-full h-full flex items-center justify-center bg-[#120A06] text-amber-200/80 text-xs sm:text-sm font-bold">
              {lang === 'fa' ? 'در حال آماده‌سازی تخته سه‌بعدی...' : 'Preparing 3D Board...'}
            </div>
          }
        >
          <BackgammonBoard3D
            match={match}
            perspective={perspective}
            theme={theme}
            cameraPreset={cameraPreset}
            lang={lang}
            t={t}
            canInteract={canInteract}
            legalMoves={legalMoves}
            combinedTargets={combinedTargets}
            selectedFrom={selectedFrom}
            rollTriggerKey={rollTriggerKey}
            diceRolling={diceRolling}
            onSelectPoint={handleSelectPoint}
            onSelectBar={handleSelectBar}
            onSelectBearOff={handleSelectBearOff}
            onRollClick={handleRollDice}
          />
        </Suspense>
      </main>

      {isMobileLandscape ? (
        /* Slim High-Focus Side Rail for Mobile Landscape (Game + Quick Banter) */
        <aside
          data-testid="landscape-side-dock"
          className="relative z-20 w-[116px] shrink-0 h-full px-1.5 py-1.5 border-s border-amber-400/25 bg-gradient-to-b from-[#170D08] via-[#120A06] to-[#170D08] flex flex-col justify-between gap-1"
        >
            {/* Opponent Compact Strip */}
            <div className="flex flex-col gap-0.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <div
                  className={`w-5 h-5 rounded-full shrink-0 overflow-hidden border-2 ${
                    match.turn === topColor
                      ? 'border-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.75)]'
                      : 'border-amber-200/25'
                  }`}
                >
                  <img
                    src={
                      topColor === 'white' ? CHECKER_IVORY_IMG : CHECKER_EBONY_IMG
                    }
                    alt=""
                    className="w-full h-full object-cover scale-[1.2]"
                  />
                </div>
                <span className="text-[11px] font-extrabold text-[#FFF8EB] truncate">
                  {topName}
                </span>
              </div>
              <div className="flex items-center justify-between text-[10px] text-amber-100/80 tabular-nums">
                <span className="text-amber-300 font-bold">
                  {formatNum(match.scores[topColor], lang)}/
                  {formatNum(match.targetScore, lang)}
                </span>
                <span>
                  {t.pip} {formatNum(topPips, lang)}
                </span>
              </div>
            </div>

            {/* Turn Timer + Status */}
            <div className="flex flex-col gap-0.5 py-1 border-y border-amber-300/15">
              {turnTimeLimit > 0 && (
                <div className="flex flex-col gap-0.5">
                  <div
                    className={`flex items-center justify-between text-[11px] font-extrabold tabular-nums ${
                      isClockUrgent ? 'text-red-400' : 'text-amber-300'
                    }`}
                  >
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {formatClock(turnSecondsLeft, lang)}
                    </span>
                    {match.isCrawfordGame && (
                      <span className="text-[9px] text-amber-200">
                        {t.crawfordBadge}
                      </span>
                    )}
                  </div>
                  <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className={`h-full transition-all duration-700 ${
                        isClockUrgent ? 'bg-red-500' : 'bg-amber-400'
                      }`}
                      style={{ width: `${clockPct}%` }}
                    />
                  </div>
                </div>
              )}
              <div className="text-[10px] font-bold text-amber-100/90 leading-tight line-clamp-2">
                {statusBanner}
              </div>
            </div>

            {/* Primary Actions */}
            <div className="flex flex-col gap-1">
              {canRollNow && (
                <button
                  type="button"
                  data-testid="roll-dice-btn"
                  onClick={handleRollDice}
                  className="w-full min-h-[36px] px-2 rounded-xl bg-gradient-to-b from-[#F0B44B] via-[#E19828] to-[#C27B18] hover:from-[#F6C25E] hover:to-[#D18920] active:scale-95 text-[#1F1006] font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-[0_4px_14px_rgba(225,152,40,0.35),inset_0_1px_0_rgba(255,244,210,0.6)] border border-amber-200/60 cursor-pointer"
                >
                  <Dices className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.rollDice}</span>
                </button>
              )}

              {canBearOffNow && (
                <button
                  type="button"
                  onClick={() => handleSelectBearOff(match.turn)}
                  className="w-full min-h-[36px] px-2 rounded-xl bg-gradient-to-b from-[#F5C55C] to-[#D99126] hover:from-[#F9D072] hover:to-[#E5A235] text-[#1F1006] font-extrabold text-xs flex items-center justify-center gap-1 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.bearOffNow}</span>
                </button>
              )}

              {turnConfirmable && !match.noMovesBlocked && (
                <button
                  type="button"
                  onClick={handleConfirmTurn}
                  className="w-full min-h-[36px] px-2 rounded-xl bg-gradient-to-b from-emerald-400 to-emerald-600 hover:from-emerald-300 hover:to-emerald-500 text-[#062015] font-extrabold text-xs flex items-center justify-center gap-1 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.confirmTurn}</span>
                </button>
              )}

              {(canUndoNow || canSwapNow || canDoubleNow) && (
                <div className="grid grid-cols-2 gap-1">
                  {canUndoNow && (
                    <button
                      type="button"
                      onClick={handleUndo}
                      aria-label={t.undo}
                      className="min-h-[30px] rounded-lg bg-[#241A13] border border-amber-300/25 text-amber-100 text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Undo2 className="w-3 h-3" />
                      <span>{t.undo}</span>
                    </button>
                  )}
                  {canSwapNow && (
                    <button
                      type="button"
                      onClick={handleSwapDice}
                      aria-label={t.swapDice}
                      className="min-h-[30px] rounded-lg bg-[#241A13] border border-amber-300/25 text-amber-200 flex items-center justify-center cursor-pointer"
                    >
                      <ArrowLeftRight className="w-3 h-3" />
                    </button>
                  )}
                  {canDoubleNow && (
                    <button
                      type="button"
                      onClick={handleOfferDouble}
                      className="min-h-[30px] rounded-lg bg-[#352212] border border-amber-400/50 text-amber-300 font-extrabold text-[10px] flex items-center justify-center gap-0.5 cursor-pointer"
                    >
                      <span>{t.double}</span>
                      <span>{formatNum(match.cubeValue * 2, lang)}×</span>
                    </button>
                  )}
                </div>
              )}

              {/* 1-Tap Quick Banter (کل‌کل سریع) + Sticker Drawer */}
              <div className="grid grid-cols-4 gap-1 pt-0.5">
                {quickBanterPicks.map((item) => {
                  const label = t.quickLabels[item.id] ?? item.label;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        handleSendReaction('quick', label, { emoji: item.emoji })
                      }
                      aria-label={label}
                      title={label}
                      className="h-8 rounded-lg bg-[#1F150E] hover:bg-[#2E2016] active:scale-90 border border-amber-300/25 text-sm flex items-center justify-center cursor-pointer"
                    >
                      {item.emoji}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setStickerDrawerOpen(true)}
                aria-label={t.reactionsTitle}
                className="w-full min-h-[30px] rounded-lg bg-[#1A332A] hover:bg-[#234539] border border-amber-300/35 text-amber-200 font-bold text-[10px] flex items-center justify-center gap-1 cursor-pointer"
              >
                <SmilePlus className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>{t.stickers}</span>
              </button>
            </div>

            {/* Bottom Player + Utility Icons */}
            <div className="flex flex-col gap-1 pt-1 border-t border-amber-300/15">
              <div className="flex items-center justify-between text-[10px] text-amber-100/85 tabular-nums">
                <span className="font-extrabold text-[#FFF8EB] truncate max-w-[64px]">
                  {bottomName}
                </span>
                <span className="text-amber-300 font-bold">
                  {formatNum(match.scores[bottomColor], lang)}/
                  {formatNum(match.targetScore, lang)} ·{' '}
                  {formatNum(bottomPips, lang)}
                </span>
              </div>

              <div className="grid grid-cols-5 gap-1">
                <button
                  type="button"
                  onClick={() => {
                    setSocialModalTab(
                      pendingRequestsCount > 0 ? 'requests' : 'friends'
                    );
                    setOnlineLobbyOpen(true);
                    handleRefreshOnline();
                  }}
                  aria-label={t.friendsBtn}
                  title={t.friendsBtn}
                  className="relative h-7 rounded-lg bg-white/8 hover:bg-white/14 border border-amber-200/15 text-amber-200 flex items-center justify-center cursor-pointer"
                >
                  <Users className="w-3 h-3 text-amber-300" />
                  {pendingRequestsCount > 0 && (
                    <span className="absolute -top-1 -end-1 min-w-[13px] h-3.5 px-0.5 rounded-full bg-red-500 text-white text-[8px] font-black flex items-center justify-center tabular-nums">
                      {formatNum(pendingRequestsCount, lang)}
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setCameraPreset((c) => (c === '3d' ? 'top' : '3d'))
                  }
                  aria-label={t.cameraToggle}
                  title={cameraPreset === '3d' ? t.cameraTop : t.camera3D}
                  className="h-7 rounded-lg bg-white/8 hover:bg-white/14 border border-amber-200/15 text-amber-200 flex items-center justify-center cursor-pointer"
                >
                  <Box className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={toggleFullscreen}
                  aria-label={
                    isFullscreen ? t.fullscreenExit : t.fullscreenEnter
                  }
                  className="h-7 rounded-lg bg-white/8 hover:bg-white/14 border border-amber-200/15 text-amber-200 flex items-center justify-center cursor-pointer"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-3 h-3" />
                  ) : (
                    <Maximize2 className="w-3 h-3" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setMuted((v) => !v)}
                  aria-label={t.soundEffects}
                  className="h-7 rounded-lg bg-white/8 hover:bg-white/14 border border-amber-200/15 text-amber-200 flex items-center justify-center cursor-pointer"
                >
                  {muted ? (
                    <VolumeX className="w-3 h-3 text-amber-200/55" />
                  ) : (
                    <Volume2 className="w-3 h-3 text-amber-300" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setPaused(true)}
                  aria-label={t.pauseTitle}
                  className="h-7 rounded-lg bg-white/8 hover:bg-white/14 border border-amber-200/15 text-amber-200 flex items-center justify-center cursor-pointer"
                >
                  <Pause className="w-3 h-3 text-amber-300" />
                </button>
              </div>
            </div>
        </aside>
      ) : (
        <>

          {/* MOBILE-ONLY CLEAN PLAYER INFO BAR */}
          <div className="relative z-20 sm:hidden shrink-0 px-3 py-1.5 border-t border-amber-300/18 bg-[#120A06] flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <div
                className={`w-6 h-6 rounded-full shrink-0 overflow-hidden border-2 ${
                  match.turn === bottomColor
                    ? 'border-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.75)]'
                    : 'border-amber-200/30'
                }`}
              >
                <img
                  src={
                    bottomColor === 'white'
                      ? CHECKER_IVORY_IMG
                      : CHECKER_EBONY_IMG
                  }
                  alt=""
                  className="w-full h-full object-cover scale-[1.2]"
                />
              </div>
              <span className="font-extrabold text-[#FFF8EB] truncate">
                {bottomName}
              </span>
              <span className="text-amber-300 font-bold tabular-nums">
                {formatNum(match.scores[bottomColor], lang)}/
                {formatNum(match.targetScore, lang)}
              </span>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-amber-100/80 tabular-nums shrink-0">
              <span>
                {t.pip} {formatNum(bottomPips, lang)}
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {t.borneOffShort} {formatNum(match.borneOff[bottomColor], lang)}/
                {formatNum(15, lang)}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-amber-300 font-bold">
                {t.cube} {formatNum(match.cubeValue, lang)}×
              </span>
            </div>
          </div>

          {/* BOTTOM ERGONOMIC THUMB-ZONE DOCK + 1-TAP QUICK BANTER (کل‌کل) */}
          <footer className="relative z-20 shrink-0 px-2.5 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] sm:px-5 sm:py-2 border-t border-amber-300/20 bg-[#120A06]">
            <div className="max-w-[1120px] mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              {/* Desktop Player Summary */}
              <div className="hidden sm:flex items-center gap-2.5 min-w-0 shrink">
                <div
                  className={`w-8 h-8 rounded-full shrink-0 overflow-hidden border-2 ${
                    match.turn === bottomColor
                      ? 'border-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.75)]'
                      : 'border-amber-200/30'
                  }`}
                >
                  <img
                    src={
                      bottomColor === 'white'
                        ? CHECKER_IVORY_IMG
                        : CHECKER_EBONY_IMG
                    }
                    alt=""
                    className="w-full h-full object-cover scale-[1.2]"
                  />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-extrabold text-[#FFF8EB] truncate">
                    {bottomName}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-amber-100/75 tabular-nums">
                    <span className="text-amber-300 font-bold">
                      {formatNum(match.scores[bottomColor], lang)}/
                      {formatNum(match.targetScore, lang)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {t.pip} {formatNum(bottomPips, lang)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Action Controls + Quick Banter Strip */}
              <div className="w-full sm:w-auto flex items-center justify-between sm:justify-end gap-1.5 sm:gap-2">
                <div className="flex-1 sm:flex-none flex items-center gap-1.5 sm:gap-2 min-w-0">
                  {canRollNow && (
                    <button
                      type="button"
                      data-testid="roll-dice-btn"
                      onClick={handleRollDice}
                      className="flex-1 sm:flex-none min-h-[44px] px-4 sm:px-6 rounded-xl bg-gradient-to-b from-[#F0B44B] via-[#E19828] to-[#C27B18] hover:from-[#F6C25E] hover:to-[#D18920] active:scale-95 text-[#1F1006] font-extrabold text-sm flex items-center justify-center gap-2 shadow-[0_6px_18px_rgba(225,152,40,0.35),inset_0_1px_0_rgba(255,244,210,0.6)] border border-amber-200/60 cursor-pointer whitespace-nowrap"
                    >
                      <Dices className="w-4 h-4 shrink-0" />
                      <span>{t.rollDice}</span>
                    </button>
                  )}

                  {canBearOffNow && (
                    <button
                      type="button"
                      onClick={() => handleSelectBearOff(match.turn)}
                      className="flex-1 sm:flex-none min-h-[44px] px-4 sm:px-5 rounded-xl bg-gradient-to-b from-[#F5C55C] to-[#D99126] hover:from-[#F9D072] hover:to-[#E5A235] active:scale-95 text-[#1F1006] font-extrabold text-sm flex items-center justify-center gap-1.5 shadow-md cursor-pointer whitespace-nowrap"
                    >
                      <LogOut className="w-4 h-4 shrink-0" />
                      <span>{t.bearOffNow}</span>
                    </button>
                  )}

                  {turnConfirmable && !match.noMovesBlocked && (
                    <button
                      type="button"
                      onClick={handleConfirmTurn}
                      className="flex-1 sm:flex-none min-h-[44px] px-4 sm:px-6 rounded-xl bg-gradient-to-b from-emerald-400 to-emerald-600 hover:from-emerald-300 hover:to-emerald-500 active:scale-95 text-[#062015] font-extrabold text-sm flex items-center justify-center gap-1.5 shadow-[0_6px_18px_rgba(16,185,129,0.32)] cursor-pointer whitespace-nowrap"
                    >
                      <Check className="w-4 h-4 shrink-0" />
                      <span>{t.confirmTurn}</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                  {canUndoNow && (
                    <button
                      type="button"
                      onClick={handleUndo}
                      aria-label={t.undo}
                      className="min-h-[44px] min-w-[44px] px-2.5 sm:px-3 rounded-xl bg-[#241A13] hover:bg-[#31241B] border border-amber-300/25 text-amber-100 font-bold text-xs flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Undo2 className="w-4 h-4 shrink-0" />
                      <span className="hidden sm:inline">{t.undo}</span>
                    </button>
                  )}

                  {canSwapNow && (
                    <button
                      type="button"
                      onClick={handleSwapDice}
                      aria-label={t.swapDice}
                      title={t.swapDice}
                      className="min-h-[44px] min-w-[44px] rounded-xl bg-[#241A13] hover:bg-[#31241B] border border-amber-200/25 text-amber-200 flex items-center justify-center cursor-pointer"
                    >
                      <ArrowLeftRight className="w-4 h-4" />
                    </button>
                  )}

                  {canDoubleNow && (
                    <button
                      type="button"
                      onClick={handleOfferDouble}
                      aria-label={t.double}
                      className="min-h-[44px] px-2.5 sm:px-3 rounded-xl bg-[#352212] hover:bg-[#462D18] border border-amber-400/55 text-amber-300 font-extrabold text-xs flex items-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <span>{t.double}</span>
                      <span className="tabular-nums">
                        {formatNum(match.cubeValue * 2, lang)}×
                      </span>
                    </button>
                  )}

                  {/* 1-Tap Quick Banter Emojis (کل‌کل سریع) */}
                  <div
                    data-testid="quick-banter-bar"
                    className="flex items-center gap-1 ps-1 border-s border-amber-300/20"
                  >
                    {quickBanterPicks.slice(0, 3).map((item) => {
                      const label = t.quickLabels[item.id] ?? item.label;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            handleSendReaction('quick', label, {
                              emoji: item.emoji,
                            })
                          }
                          aria-label={label}
                          title={label}
                          className="w-10 h-11 rounded-xl bg-[#1F150E] hover:bg-[#2F2016] active:scale-90 border border-amber-300/25 text-base flex items-center justify-center cursor-pointer"
                        >
                          {item.emoji}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => setStickerDrawerOpen(true)}
                      aria-label={t.reactionsTitle}
                      className="min-h-[44px] min-w-[44px] px-2.5 sm:px-3 rounded-xl bg-[#1A332A] hover:bg-[#234539] border border-amber-300/35 text-amber-200 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <SmilePlus className="w-5 h-5 text-amber-400 shrink-0" />
                      <span className="hidden xs:inline sm:inline">
                        {t.stickers}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </footer>
        </>
      )}

      {/* Mobile Portrait Rotate-to-Landscape + Fullscreen Prompt */}
      {showRotatePrompt && (
        <RotatePromptOverlay
          t={t}
          isIos={isIosDevice}
          onEnterFullscreenLandscape={enterFullscreenLandscape}
          onOpenIphoneGuide={() => setShowIphoneGuide(true)}
          onDismiss={() => setPortraitDismissed(true)}
        />
      )}
      {showIphoneGuide && (
        <IphoneFullscreenGuide t={t} onClose={() => setShowIphoneGuide(false)} />
      )}

      <OfflineIndicator lang={lang} />
      {liveSocialBanner}
      {friendsModalEl}

      <ReactionOverlay reactions={reactions} perspective={perspective} />

      {stickerDrawerOpen && (
        <StickerDrawer
          t={t}
          onSendQuick={(emoji, label) =>
            handleSendReaction('quick', label, { emoji })
          }
          onSendSticker={(stickerId, caption) =>
            handleSendReaction('sticker', caption, { stickerId })
          }
          onClose={() => setStickerDrawerOpen(false)}
        />
      )}

      {match.phase === 'doubling_offer' && match.pendingDoubleFrom && (
        <DoubleOfferModal
          lang={lang}
          t={t}
          offererName={match.pendingDoubleFrom === 'white' ? whiteName : blackName}
          nextCubeValue={match.cubeValue * 2}
          isWaiting={
            mode === 'online'
              ? match.pendingDoubleFrom === myOnlineColor
              : mode === 'bot'
                ? match.pendingDoubleFrom === 'white'
                : false
          }
          onAccept={() => handleRespondDouble(true)}
          onDrop={() => handleRespondDouble(false)}
        />
      )}

      {paused && (
        <PauseSettingsModal
          lang={lang}
          t={t}
          theme={theme}
          muted={muted}
          autoConfirm={autoConfirm}
          turnTimeLimit={turnTimeLimit}
          canRestart={mode !== 'online'}
          canResign={
            match.phase !== 'round_over' && match.phase !== 'match_over'
          }
          onChangeTheme={setTheme}
          onChangeLang={setLang}
          onToggleMute={() => setMuted((v) => !v)}
          onToggleAutoConfirm={() => setAutoConfirm((v) => !v)}
          onChangeTurnTimeLimit={setTurnTimeLimit}
          onResume={() => setPaused(false)}
          onRestart={() =>
            startFreshOfflineMatch(
              mode === 'local' ? 'local' : 'bot',
              targetScore
            )
          }
          onResign={handleResignHand}
          onBackToTitle={handleBackToTitle}
        />
      )}

      {(match.phase === 'round_over' || match.phase === 'match_over') &&
        match.lastRoundResult && (
          <OutcomeModal
            lang={lang}
            t={t}
            match={match}
            perspective={perspective}
            winnerName={
              match.lastRoundResult.winner === 'white' ? whiteName : blackName
            }
            opponentPips={getPipCount(
              match,
              opponentOf(match.lastRoundResult.winner)
            )}
            waitingRematch={
              mode === 'online' &&
              match.phase === 'match_over' &&
              Boolean(onlineRoom?.rematchVotes[myOnlineColor])
            }
            onPrimaryAction={handleOutcomePrimary}
            onBackToTitle={handleBackToTitle}
          />
        )}
    </div>
  );
}
