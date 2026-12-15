import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Check,
  Copy,
  Dices,
  Link2,
  RefreshCw,
  Send,
  Share2,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  normalizeFriendCode,
  type FriendRecord,
  type IncomingFriendRequest,
  type IncomingGameInvite,
} from '../game/friendsClient';
import { formatNum, type Lang, type TranslationDict } from '../game/i18n';

export type SocialTab = 'friends' | 'requests' | 'room';

interface FriendsModalProps {
  lang: Lang;
  t: TranslationDict;
  initialTab: SocialTab;
  myFriendCode: string;
  playerName: string;
  friends: FriendRecord[];
  onlineMap: Record<string, boolean>;
  friendRequests: IncomingFriendRequest[];
  gameInvites: IncomingGameInvite[];
  connectionStatus: 'idle' | 'connecting' | 'connected' | 'disconnected';
  waitingRoomCode: string | null;
  invitedFriendName: string | null;
  errorMessage: string | null;
  initialJoinCode?: string;
  initialAddFriendCode?: string;
  onChangePlayerName: (name: string) => void;
  onAddFriend: (code: string) => Promise<'sent' | 'saved' | 'invalid'>;
  onRemoveFriend: (code: string) => void;
  onRefreshOnline: () => void;
  onInviteFriend: (friend: FriendRecord) => void;
  onAcceptFriendRequest: (req: IncomingFriendRequest) => void;
  onDeclineFriendRequest: (id: string) => void;
  onAcceptGameInvite: (invite: IncomingGameInvite) => void;
  onDeclineGameInvite: (id: string) => void;
  onCreateRoom: () => void;
  onJoinRoom: (code: string) => void;
  onLeaveWaitingRoom: () => void;
  onClose: () => void;
}

export function FriendsModal({
  lang,
  t,
  initialTab,
  myFriendCode,
  playerName,
  friends,
  onlineMap,
  friendRequests,
  gameInvites,
  connectionStatus,
  waitingRoomCode,
  invitedFriendName,
  errorMessage,
  initialJoinCode,
  initialAddFriendCode,
  onChangePlayerName,
  onAddFriend,
  onRemoveFriend,
  onRefreshOnline,
  onInviteFriend,
  onAcceptFriendRequest,
  onDeclineFriendRequest,
  onAcceptGameInvite,
  onDeclineGameInvite,
  onCreateRoom,
  onJoinRoom,
  onLeaveWaitingRoom,
  onClose,
}: FriendsModalProps) {
  const [activeTab, setActiveTab] = useState<SocialTab>(initialTab);
  const [friendCodeInput, setFriendCodeInput] = useState(
    initialAddFriendCode ?? ''
  );
  const [addFeedback, setAddFeedback] = useState<string | null>(null);
  const [pendingDeliveryCode, setPendingDeliveryCode] = useState<string | null>(null);
  const [joinCode, setJoinCode] = useState(initialJoinCode ?? '');
  const [copiedTarget, setCopiedTarget] = useState<
    'mycode' | 'friendlink' | 'roomcode' | 'roomlink' | null
  >(null);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (initialAddFriendCode) {
      setFriendCodeInput(initialAddFriendCode);
      setActiveTab('friends');
    }
  }, [initialAddFriendCode]);

  useEffect(() => {
    if (!pendingDeliveryCode) return;
    setAddFeedback(t.friendRequestWaiting);
  }, [pendingDeliveryCode, t.friendRequestWaiting]);

  // Deferred delivery (saved request sent later when the friend comes
  // online): App's client callback marks the friend online; mirror that
  // here by clearing the amber waiting state and showing success once.
  const handledDeliveredRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (!pendingDeliveryCode) return;
    if (!onlineMap[pendingDeliveryCode]) return;
    if (handledDeliveredRef.current.has(pendingDeliveryCode)) return;
    handledDeliveredRef.current.add(pendingDeliveryCode);
    setPendingDeliveryCode(null);
    setAddFeedback(t.friendRequestSent);
  }, [pendingDeliveryCode, onlineMap, t.friendRequestSent]);


  useEffect(() => {
    if (initialJoinCode) {
      setJoinCode(initialJoinCode);
      setActiveTab('room');
    }
  }, [initialJoinCode]);

  const totalRequests = friendRequests.length + gameInvites.length;

  const baseAppUrl = () => {
    const u = new URL(window.location.href);
    u.search = '';
    return u;
  };

  const friendInviteUrl = (() => {
    const u = baseAppUrl();
    u.searchParams.set('add', myFriendCode);
    return u.toString();
  })();

  const roomInviteUrl = waitingRoomCode
    ? (() => {
        const u = baseAppUrl();
        u.searchParams.set('room', waitingRoomCode);
        return u.toString();
      })()
    : '';

  const copyText = async (
    text: string,
    target: 'mycode' | 'friendlink' | 'roomcode' | 'roomlink'
  ) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedTarget(target);
    window.setTimeout(() => setCopiedTarget(null), 1800);
  };

  const handleShareUrl = async (
    title: string,
    text: string,
    url: string,
    fallbackTarget: 'friendlink' | 'roomlink'
  ) => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        // User cancelled share sheet; fall back to copy
      }
    }
    await copyText(url, fallbackTarget);
  };

  const handleSubmitAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeFriendCode(friendCodeInput);
    if (cleaned.length < 6) {
      setAddFeedback(
        lang === 'fa'
          ? 'کد دوستی باید ۶ رقم باشد.'
          : 'Friend code must be 6 digits.'
      );
      return;
    }
    if (cleaned === myFriendCode) {
      setAddFeedback(
        lang === 'fa'
          ? 'این کد دوستی خودتان است!'
          : 'That is your own friend code!'
      );
      return;
    }
    setPendingDeliveryCode(cleaned);
    setAddFeedback(t.friendRequestWaiting);
    const result = await onAddFriend(cleaned);
    if (result === 'sent') {
      setPendingDeliveryCode(null);
      setAddFeedback(t.friendRequestSent);
      setFriendCodeInput('');
    } else if (result === 'saved') {
      setAddFeedback(t.friendRequestWaiting);
      setFriendCodeInput('');
    } else {
      setPendingDeliveryCode(null);
    }
    if (result !== 'saved') {
      window.setTimeout(() => setAddFeedback(null), 3200);
    }
  };

  const handleRefresh = () => {
    setRefreshing(true);
    onRefreshOnline();
    window.setTimeout(() => setRefreshing(false), 750);
  };

  // Sort online friends to top
  const sortedFriends = [...friends].sort((a, b) => {
    const aOn = onlineMap[a.code] ? 1 : 0;
    const bOn = onlineMap[b.code] ? 1 : 0;
    if (aOn !== bOn) return bOn - aOn;
    return b.addedAt - a.addedAt;
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/78"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.friendsTitle}
        data-testid="friends-modal"
        className="w-full max-w-[490px] max-h-[90dvh] rounded-2xl bg-[#1A120C] border border-amber-400/40 shadow-[0_24px_64px_rgba(0,0,0,0.82)] text-[#F7F1E5] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-amber-300/18 bg-[#120C08]">
          <div className="flex items-center gap-2.5 min-w-0">
            <Users className="w-5 h-5 text-amber-400 shrink-0" />
            <h2 className="text-base sm:text-lg font-extrabold text-[#FFF8EB] truncate">
              {t.friendsTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="w-9 h-9 rounded-xl bg-white/6 hover:bg-white/12 flex items-center justify-center text-amber-100 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3 Navigation Tabs */}
        <div className="grid grid-cols-3 gap-1 p-2 bg-[#140D09] border-b border-amber-300/15">
          <button
            type="button"
            onClick={() => setActiveTab('friends')}
            className={`min-h-[38px] px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'friends'
                ? 'bg-amber-500 text-[#1F1006]'
                : 'text-amber-100/80 hover:bg-white/6'
            }`}
          >
            <Users className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{t.tabFriends}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('requests')}
            className={`min-h-[38px] px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer relative ${
              activeTab === 'requests'
                ? 'bg-amber-500 text-[#1F1006]'
                : 'text-amber-100/80 hover:bg-white/6'
            }`}
          >
            <Bell className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{t.tabRequests}</span>
            {totalRequests > 0 && (
              <span
                className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-black flex items-center justify-center tabular-nums ${
                  activeTab === 'requests'
                    ? 'bg-[#1F1006] text-amber-300'
                    : 'bg-red-500 text-white'
                }`}
              >
                {formatNum(totalRequests, lang)}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('room')}
            className={`min-h-[38px] px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'room'
                ? 'bg-amber-500 text-[#1F1006]'
                : 'text-amber-100/80 hover:bg-white/6'
            }`}
          >
            <Dices className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{t.tabQuickRoom}</span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* Active Waiting Room Banner (when waiting for invited friend or quick room opponent) */}
          {waitingRoomCode ? (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#120C08] border border-amber-400/45 p-4 text-center space-y-2">
                <p className="text-xs font-bold text-amber-300">
                  {invitedFriendName
                    ? `${t.inviteSent} (${invitedFriendName})`
                    : t.roomReadyTitle}
                </p>
                <p className="text-[11px] text-amber-100/65">{t.roomCodeLabel}</p>
                <div
                  dir="ltr"
                  data-testid="waiting-room-code"
                  className="text-4xl font-extrabold tracking-[0.28em] text-[#FFF8EB] tabular-nums py-1"
                >
                  {formatNum(waitingRoomCode, lang)}
                </div>
                <p className="text-xs text-emerald-300 font-semibold">
                  {t.waitingOpponent}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => copyText(waitingRoomCode, 'roomcode')}
                  className="min-h-[42px] px-3 rounded-xl bg-[#271C14] hover:bg-[#34261B] border border-amber-300/25 text-amber-100 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedTarget === 'roomcode' ? (
                    <Check className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <Copy className="w-4 h-4 text-amber-300" />
                  )}
                  <span>
                    {copiedTarget === 'roomcode' ? t.copied : t.copyCode}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleShareUrl(
                      t.appTitle,
                      `${t.appTitle} — ${waitingRoomCode}`,
                      roomInviteUrl,
                      'roomlink'
                    )
                  }
                  className="min-h-[42px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-[#072116] text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedTarget === 'roomlink' ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Share2 className="w-4 h-4" />
                  )}
                  <span>
                    {copiedTarget === 'roomlink' ? t.copied : t.copyLink}
                  </span>
                </button>
              </div>

              <p className="text-xs text-amber-100/70 leading-relaxed text-center">
                {t.shareHint}
              </p>

              <button
                type="button"
                onClick={onLeaveWaitingRoom}
                className="w-full min-h-[42px] rounded-xl bg-white/6 hover:bg-white/12 border border-amber-200/18 text-amber-200/90 text-xs font-bold cursor-pointer"
              >
                {t.leaveRoom}
              </button>
            </div>
          ) : activeTab === 'friends' ? (
            /* ========== TAB 1: FRIENDS LIST & ADD FRIEND ========== */
            <div className="space-y-4">
              {/* Nickname + Permanent 6-Digit Friend Code Card */}
              <div className="rounded-xl bg-[#120C08] border border-amber-300/25 p-3.5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="social-player-name"
                    className="text-xs font-bold text-amber-200/90 shrink-0"
                  >
                    {t.yourName}
                  </label>
                  <input
                    id="social-player-name"
                    type="text"
                    maxLength={18}
                    value={playerName}
                    onChange={(e) => onChangePlayerName(e.target.value)}
                    placeholder={t.yourNamePlaceholder}
                    className="w-44 sm:w-52 h-9 px-3 rounded-lg bg-[#1F150E] border border-amber-200/25 text-xs font-bold text-[#FFF8EB] placeholder:text-amber-100/35 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div className="pt-2.5 border-t border-amber-300/12 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-[11px] text-amber-200/70">
                      {t.myFriendCodeLabel}
                    </div>
                    <div
                      dir="ltr"
                      data-testid="my-friend-code"
                      className="text-xl font-black tracking-[0.2em] text-amber-300 tabular-nums"
                    >
                      {formatNum(myFriendCode, lang)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => copyText(myFriendCode, 'mycode')}
                      className="h-9 px-2.5 rounded-lg bg-[#271C14] hover:bg-[#35261B] border border-amber-300/25 text-amber-100 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      {copiedTarget === 'mycode' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5 text-amber-300" />
                      )}
                      <span>
                        {copiedTarget === 'mycode' ? t.copied : t.copyCode}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        handleShareUrl(
                          t.appTitle,
                          `${t.myFriendCodeLabel}: ${myFriendCode}`,
                          friendInviteUrl,
                          'friendlink'
                        )
                      }
                      className="h-9 px-2.5 rounded-lg bg-[#1B3A2F] hover:bg-[#234B3D] border border-emerald-400/35 text-emerald-100 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      {copiedTarget === 'friendlink' ? (
                        <Check className="w-3.5 h-3.5 text-emerald-300" />
                      ) : (
                        <Link2 className="w-3.5 h-3.5 text-emerald-300" />
                      )}
                      <span>
                        {copiedTarget === 'friendlink'
                          ? t.copied
                          : t.copyFriendLink}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Add Friend Form */}
              <form onSubmit={handleSubmitAddFriend} className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={8}
                    dir="ltr"
                    value={friendCodeInput}
                    onChange={(e) => setFriendCodeInput(e.target.value)}
                    placeholder={t.addFriendPlaceholder}
                    aria-label={t.addFriendPlaceholder}
                    className="flex-1 h-11 px-3.5 rounded-xl bg-[#120C08] border border-amber-200/25 text-sm font-extrabold tracking-[0.12em] text-center text-[#FFF8EB] placeholder:tracking-normal placeholder:font-normal placeholder:text-amber-100/40 focus:outline-none focus:border-amber-400"
                  />
                  <button
                    type="submit"
                    className="h-11 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 active:scale-95 text-[#1F1006] font-extrabold text-xs flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                  >
                    <UserPlus className="w-4 h-4 shrink-0" />
                    <span>{t.sendFriendRequest}</span>
                  </button>
                </div>
                {pendingDeliveryCode && (
                  <p className="text-xs font-bold text-amber-200 px-1 animate-pulse">
                    {t.friendRequestWaiting}
                  </p>
                )}
                {addFeedback && !pendingDeliveryCode && (
                  <p className="text-xs font-bold text-emerald-300 px-1">
                    {addFeedback}
                  </p>
                )}
              </form>

              {/* Friends List Header */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs font-extrabold text-amber-200/90">
                  {t.tabFriends} ({formatNum(friends.length, lang)})
                </span>
                <button
                  type="button"
                  onClick={handleRefresh}
                  className="h-8 px-2.5 rounded-lg bg-white/6 hover:bg-white/12 border border-amber-200/18 text-[11px] font-bold text-amber-200 flex items-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`}
                  />
                  <span>{t.refreshOnline}</span>
                </button>
              </div>

              {/* Saved Friends List */}
              {sortedFriends.length === 0 ? (
                <div className="rounded-xl bg-[#120C08]/80 border border-amber-200/12 p-5 text-center text-xs text-amber-100/65 leading-relaxed">
                  {t.noFriendsYet}
                </div>
              ) : (
                <ul className="space-y-2">
                  {sortedFriends.map((friend) => {
                    const isOnline = Boolean(onlineMap[friend.code]);
                    return (
                      <li
                        key={friend.code}
                        className="rounded-xl bg-[#120C08] border border-amber-300/20 px-3 py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span
                            className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                              isOnline
                                ? 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.75)]'
                                : 'bg-stone-500'
                            }`}
                            aria-label={isOnline ? t.friendOnline : t.friendOffline}
                          />
                          <div className="min-w-0">
                            <div className="text-xs sm:text-sm font-extrabold text-[#FFF8EB] truncate">
                              {friend.name}
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] text-amber-100/65 tabular-nums">
                              <span dir="ltr">
                                #{formatNum(friend.code, lang)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span
                                className={
                                  isOnline
                                    ? 'text-emerald-300 font-bold'
                                    : 'text-stone-400'
                                }
                              >
                                {isOnline ? t.friendOnline : t.friendOffline}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onInviteFriend(friend)}
                            className={`h-9 px-3 rounded-lg text-xs font-extrabold flex items-center gap-1 cursor-pointer transition-colors ${
                              isOnline
                                ? 'bg-emerald-500 hover:bg-emerald-400 text-[#072116]'
                                : 'bg-[#2A1E15] hover:bg-[#38271B] border border-amber-300/25 text-amber-200'
                            }`}
                          >
                            <Send className="w-3.5 h-3.5 shrink-0" />
                            <span>{t.inviteToPlay}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveFriend(friend.code)}
                            aria-label={`${t.removeFriend} ${friend.name}`}
                            className="w-9 h-9 rounded-lg bg-white/5 hover:bg-red-950/60 border border-amber-200/12 text-amber-200/70 hover:text-red-300 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          ) : activeTab === 'requests' ? (
            /* ========== TAB 2: INCOMING GAME INVITES & FRIEND REQUESTS ========== */
            <div className="space-y-3">
              {totalRequests === 0 ? (
                <div className="rounded-xl bg-[#120C08]/80 border border-amber-200/12 p-6 text-center text-xs text-amber-100/65">
                  {t.noRequestsYet}
                </div>
              ) : (
                <>
                  {gameInvites.map((inv) => (
                    <div
                      key={inv.id}
                      className="rounded-xl bg-[#1F170B] border border-amber-400/50 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-bold text-amber-300">
                            {t.incomingGameInvite}
                          </div>
                          <div className="text-sm font-extrabold text-[#FFF8EB]">
                            {inv.fromName}{' '}
                            <span className="text-xs font-normal text-amber-200/75">
                              ({t.pointsMatch(inv.targetScore)})
                            </span>
                          </div>
                        </div>
                        <Dices className="w-5 h-5 text-amber-400 shrink-0" />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onAcceptGameInvite(inv)}
                          className="min-h-[38px] rounded-xl bg-emerald-500 hover:bg-emerald-400 text-[#072116] font-extrabold text-xs flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          <span>{t.acceptGameInvite}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeclineGameInvite(inv.id)}
                          className="min-h-[38px] rounded-xl bg-white/8 hover:bg-white/14 text-amber-100/80 font-bold text-xs cursor-pointer"
                        >
                          {t.declineReq}
                        </button>
                      </div>
                    </div>
                  ))}

                  {friendRequests.map((req) => (
                    <div
                      key={req.id}
                      className="rounded-xl bg-[#120C08] border border-amber-300/28 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-bold text-emerald-300">
                            {t.incomingFriendReq}
                          </div>
                          <div className="text-sm font-extrabold text-[#FFF8EB]">
                            {req.fromName}{' '}
                            <span
                              dir="ltr"
                              className="text-xs font-normal text-amber-200/70"
                            >
                              #{formatNum(req.fromCode, lang)}
                            </span>
                          </div>
                        </div>
                        <UserCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onAcceptFriendRequest(req)}
                          className="min-h-[38px] rounded-xl bg-amber-500 hover:bg-amber-400 text-[#1F1006] font-extrabold text-xs flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Check className="w-4 h-4" />
                          <span>{t.acceptFriend}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeclineFriendRequest(req.id)}
                          className="min-h-[38px] rounded-xl bg-white/8 hover:bg-white/14 text-amber-100/80 font-bold text-xs cursor-pointer"
                        >
                          {t.declineReq}
                        </button>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          ) : (
            /* ========== TAB 3: QUICK 4-DIGIT ROOM ========== */
            <div className="space-y-4">
              <div className="rounded-xl bg-[#120C08] border border-amber-300/20 px-3.5 py-2.5 text-xs text-amber-100/80 leading-relaxed">
                {t.onlineP2pNote}
              </div>

              {errorMessage && (
                <div className="rounded-xl bg-red-950/60 border border-red-400/40 px-3.5 py-2.5 text-xs text-red-200 font-semibold">
                  {errorMessage}
                </div>
              )}

              <button
                type="button"
                disabled={connectionStatus === 'connecting'}
                onClick={onCreateRoom}
                className="w-full min-h-[48px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-[#1F1006] font-extrabold text-sm shadow-md cursor-pointer"
              >
                {connectionStatus === 'connecting'
                  ? t.connectingServer
                  : t.createRoom}
              </button>

              <div className="relative flex items-center py-0.5">
                <div className="flex-1 border-t border-amber-200/15" />
                <span className="px-3 text-xs text-amber-200/55">
                  {t.joinRoom}
                </span>
                <div className="flex-1 border-t border-amber-200/15" />
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (joinCode.trim().length >= 4) {
                    onJoinRoom(joinCode.trim());
                  }
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  dir="ltr"
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  placeholder={t.roomCodePlaceholder}
                  aria-label={t.roomCodePlaceholder}
                  className="flex-1 h-11 px-3.5 rounded-xl bg-[#120C08] border border-amber-200/25 text-center text-sm font-extrabold tracking-[0.2em] text-[#FFF8EB] placeholder:tracking-normal placeholder:font-normal placeholder:text-amber-100/35 focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  disabled={
                    joinCode.trim().length < 4 ||
                    connectionStatus === 'connecting'
                  }
                  className="h-11 px-5 rounded-xl bg-[#1A332A] hover:bg-[#234438] disabled:opacity-45 border border-amber-300/35 text-amber-100 font-bold text-sm cursor-pointer"
                >
                  {t.joinBtn}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
