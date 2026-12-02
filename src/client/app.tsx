import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { Content } from '../content/schema.js';
import { gameData, type JournalRow, type PlayerState } from '../engine/index.js';
import { api, checkVersion, onStale, stale, type User } from './api.js';
import { emptySession, GameContext, trimLog, type Game, type SessionStats } from './game.js';
import { aliasArt, loadArt } from './lib/art.js';
import { buzz, getPrefs, playSound } from './lib/prefs.js';
import { AchievementBanner, AchievementPopup, ReleasePopup, WelcomePopup } from './screens/achievements.js';
import { NewCatchPopup, NewCatchToast, type NewCatch } from './screens/newcatch.js';
import { go, useRoute } from './lib/route.js';
import { ArsenalScreen, ItemScreen } from './screens/gear.js';
import { AuthScreen } from './screens/auth.js';
import { HuntScreen } from './screens/hunt.js';
import { ImpScreen, NaughtyListScreen } from './screens/list.js';
import { HistoryScreen } from './screens/log.js';
import { AccountScreen, AdminScreen, FeedbackScreen, HowToScreen, HunterProfileScreen, HuntersScreen, MoreMenu, ProfileScreen, SettingsScreen, TravelScreen, WhatsNewScreen } from './screens/more.js';
import { EmporiumScreen, WorkshopScreen } from './screens/shop.js';
import { GuildHallScreen, GuildScreen, GuildsOpenPopup } from './screens/guilds.js';

export function App() {
  const [content, setContent] = useState<Content | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    const c = fetch('/api/content').then((r) => { checkVersion(r); return r; }).then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))));
    Promise.all([c, loadArt()]).then(([content]) => setContent(content as Content)).catch((e) => setError(String(e)));
  }, []);
  if (error) return <main class="center">Couldn't load the game: {error}</main>;
  if (!content) return <main class="center">Loading Santa's lair…</main>;
  return <><Session content={content} /><UpdatePopup /></>;
}

/** Blocks the game when the server has been updated since this page loaded. */
function UpdatePopup() {
  const [old, setOld] = useState(stale);
  useEffect(() => onStale(() => setOld(true)), []);
  // An idle tab makes no API calls, so check the version when it comes back into view (at most once a minute).
  useEffect(() => {
    let last = 0;
    const check = () => {
      if (document.visibilityState !== 'visible' || Date.now() - last < 60_000) return;
      last = Date.now();
      fetch('/api/health').then(checkVersion).catch(() => {});
    };
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    return () => { document.removeEventListener('visibilitychange', check); window.removeEventListener('focus', check); };
  }, []);
  if (!old) return null;
  return (
    <div class="popup-backdrop update-backdrop" style="z-index:100">
      <div class="popup" role="alertdialog" aria-modal="true" aria-label="New version available" style="padding:24px 20px;text-align:center">
        <h2>New version!</h2>
        <p>The North Pole lair was updated while you were playing. Refresh your browser to get the changes.</p>
        <button class="hunt-btn wide" onClick={() => location.reload()}>Refresh now</button>
      </div>
    </div>
  );
}

interface MeResponse { user: User; player: PlayerState; journal: JournalRow[]; backfill?: string[] }

function Session({ content }: { content: Content }) {
  const [me, setMe] = useState<MeResponse | null | undefined>(undefined);
  const refresh = () => api<MeResponse>('GET', '/api/me').then(setMe).catch(() => setMe(null));
  useEffect(() => { refresh(); }, []);
  if (me === undefined) return <main class="center">Loading Santa's lair…</main>;
  if (me === null) return <AuthScreen onDone={refresh} />;
  return <Playing content={content} me={me} onLogout={() => setMe(null)} />;
}

type Toast = { message: string; kind: 'info' | 'good' | 'bad'; id: number };

function Playing({ content, me, onLogout }: { content: Content; me: MeResponse; onLogout: () => void }) {
  const data = useMemo(() => gameData(content), [content]);
  useMemo(() => { for (const m of content.guilds?.masters ?? []) aliasArt('traps', m.id, m.of); }, [content]);
  const [player, setPlayer] = useState(me.player);
  const [log, setLog] = useState(me.journal);
  const [busy, setBusy] = useState(false);
  const [session, setSession] = useState<SessionStats>(emptySession);
  const [toastState, setToast] = useState<Toast | null>(null);
  const [newCatch, setNewCatch] = useState<(NewCatch & { quiet: boolean }) | null>(null);
  const [badges, setBadges] = useState<{ ids: string[]; backfill: boolean } | null>(
    me.backfill?.length ? { ids: me.backfill, backfill: true } : null);
  const [guildsOpen, setGuildsOpen] = useState(false);
  const [welcome, setWelcome] = useState(me.player.welcomeSeen === false);
  // Start over gives a new game, and a new game opens with the welcome popup.
  useEffect(() => { if (player.welcomeSeen === false) setWelcome(true); }, [player.welcomeSeen]);
  const latest = content.releases[0]?.version;
  // Derived from the save, so it shows on load and when the player asks to see the notes again.
  const notes = !!latest && player.releaseSeen !== latest && player.welcomeSeen !== false;
  const lastHuntAt = useRef(0);

  const celebrate = useCallback((ids: string[], backfill = false) => {
    if (!ids.length) return;
    playSound('badge');
    buzz(60);
    // Badges earned while one popup is open join its queue.
    setBadges((cur) => ({ ids: [...(cur?.ids ?? []), ...ids], backfill: cur?.backfill ?? backfill }));
  }, []);
  const busyRef = useRef(false);

  const toast = useCallback((message: string, kind: Toast['kind'] = 'info') => setToast({ message, kind, id: Date.now() }), []);
  useEffect(() => {
    if (!toastState) return;
    const t = setTimeout(() => setToast((cur) => (cur?.id === toastState.id ? null : cur)), toastState.kind === 'bad' ? 5000 : 3000);
    return () => clearTimeout(t);
  }, [toastState]);

  const act: Game['act'] = async (path, body, ok) => {
    try {
      const r = await api<{ player: PlayerState; log: JournalRow | null; logs?: JournalRow[]; newAchievements?: string[] }>('POST', path, body);
      setPlayer(r.player);
      const rows = r.logs ?? (r.log ? [r.log] : []);
      if (rows.length) setLog((l) => trimLog([...[...rows].reverse(), ...l]));
      if (ok) toast(ok, 'good');
      celebrate(r.newAchievements ?? []);
      return true;
    } catch (e) {
      toast((e as Error).message, 'bad');
      return false;
    }
  };

  const hunt = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusy(true);
    // The server allows a few hunts a second; pace rapid presses instead of showing an error.
    const gap = 1000 / content.constants.maxHuntsPerSecond + 20;
    const wait = lastHuntAt.current + gap - Date.now();
    if (wait > 0) await new Promise((r) => setTimeout(r, wait));
    lastHuntAt.current = Date.now();
    try {
      const r = await api<{ player: PlayerState; entry: JournalRow; logs?: JournalRow[]; newAchievements?: string[] }>('POST', '/api/hunt', {});
      setPlayer(r.player);
      setLog((l) => trimLog([...[...(r.logs ?? [r.entry])].reverse(), ...l]));
      celebrate(r.newAchievements ?? []);
      if (r.entry.kind === 'hunt') {
        const e = r.entry.entry;
        setSession((s) => ({ ...s, hunts: s.hunts + 1, earned: s.earned + e.gold, spent: s.spent + (e.baitCost ?? 0) + (e.pillage?.gold ?? 0) }));
        const imp = e.imp ? data.imps.get(e.imp) : undefined;
        if (e.guild?.some((n) => n.type === 'open')) setGuildsOpen(true);
        if (e.outcome === 'catch' && e.firstCatch && e.imp) setNewCatch({ imp: e.imp, points: e.points ?? 0, quiet: !getPrefs().newCatchPopups });
        if (e.rankUp) {
          toast(`Rank up! You are now ${content.ranks[e.rankUp - 1]!.name}.`, 'good');
          playSound('rank');
        } else if (e.outcome === 'catch') {
          playSound(imp && (imp.tier === 'boss' || imp.tier === 'miniboss') ? 'boss' : 'catch');
        } else if (e.outcome === 'escape') playSound('escape');
        if (e.outcome === 'catch') buzz(imp?.tier === 'boss' ? 120 : 40);
        if (e.pillage) {
          document.body.classList.remove('pillaged');
          void document.body.offsetWidth; // restart the animation on back-to-back pillages
          document.body.classList.add('pillaged');
          setTimeout(() => document.body.classList.remove('pillaged'), 1000);
          buzz(80);
        }
      }
    } catch (e) {
      toast((e as Error).message, 'bad');
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  }, [content, data, toast, celebrate]);

  const game: Game = {
    session, resetSession: () => setSession(emptySession()),
    content, data, user: me.user, player, log, act, toast, hunt, busy, setPlayer, celebrate,
    resetLog: (rows = []) => setLog(rows),
    logout: () => { api('POST', '/api/auth/logout', {}).finally(() => { go('hunt', true); onLogout(); }); },
  };

  return (
    <GameContext.Provider value={game}>
      <Router />
      {welcome && (
        <WelcomePopup onClose={(letter) => {
          setWelcome(false);
          api<{ player: PlayerState }>('POST', '/api/welcome', {}).then((r) => setPlayer(r.player)).catch(() => {});
          go('hunt');
          if (letter) setTimeout(() => document.querySelector('.story-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
        }} />
      )}
      {!welcome && notes && (
        <ReleasePopup onClose={(all) => {
          setPlayer((cur) => ({ ...cur, releaseSeen: latest }));
          api<{ player: PlayerState }>('POST', '/api/release-seen', {}).then((r) => setPlayer(r.player)).catch(() => {});
          if (all) go('more/whatsnew');
        }} />
      )}
      {!welcome && !notes && newCatch && (newCatch.quiet
        ? <NewCatchToast found={newCatch} onClose={() => setNewCatch(null)} />
        : <NewCatchPopup found={newCatch} onClose={() => setNewCatch(null)} />)}
      {/* Old saves get one Welcome back popup; every other badge is a non-blocking banner. */}
      {!welcome && badges && (badges.backfill
        ? (!newCatch || newCatch.quiet) && <AchievementPopup ids={badges.ids} backfill onClose={() => setBadges(null)} />
        : !(newCatch && newCatch.quiet) && <AchievementBanner ids={badges.ids} onClose={() => setBadges(null)} />)}
      {!welcome && !notes && !newCatch && guildsOpen && <GuildsOpenPopup onClose={() => setGuildsOpen(false)} />}
      {toastState && (
        <div class={`toast ${toastState.kind}`} role="status" onClick={() => setToast(null)}>{toastState.message}</div>
      )}
    </GameContext.Provider>
  );
}

function Router() {
  const [page, a, b, c] = useRoute();
  useEffect(() => { document.querySelector('.scroll')?.scrollTo(0, 0); }, [page, a]);
  switch (page) {
    case undefined:
    case 'hunt': return <HuntScreen />;
    case 'history': return <HistoryScreen />;
    case 'list': return <NaughtyListScreen />;
    case 'imp': return <ImpScreen id={a ?? ''} />;
    case 'arsenal': return <ArsenalScreen slot={(['trap', 'base', 'bait', 'charm'].includes(a ?? '') ? a : 'trap') as 'trap'} previewId={b} />;
    case 'item': return <ItemScreen id={a ?? ''} />;
    case 'emporium': return <EmporiumScreen tab={(['traps', 'bases', 'bait', 'charms', 'sell'].includes(a ?? '') ? a : 'traps') as 'traps'} />;
    case 'workshop': return <WorkshopScreen focus={a} />;
    case 'guilds': return <GuildHallScreen />;
    case 'guild': return <GuildScreen id={a ?? ''} />;
    case 'more':
      switch (a) {
        case 'travel': return <TravelScreen />;
        case 'hunters': return <HuntersScreen />;
        case 'hunter': return <HunterProfileScreen name={decodeURIComponent(b ?? '')} />;
        case 'stats': return <ProfileScreen tab="stats" />;
        case 'profile': return <ProfileScreen tab={b === 'achievements' ? 'achievements' : 'stats'} openId={c} />;
        case 'howto': return <HowToScreen />;
        case 'settings': return <SettingsScreen />;
        case 'admin': return <AdminScreen />;
        case 'feedback': return <FeedbackScreen />;
        case 'whatsnew': return <WhatsNewScreen />;
        case 'account': return <AccountScreen />;
        default: return <MoreMenu />;
      }
    default: return <HuntScreen />;
  }
}
