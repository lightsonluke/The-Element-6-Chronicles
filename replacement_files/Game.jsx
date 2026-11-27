import db from './localBackend';


import React, { useState, useRef, useEffect, useCallback } from 'react';
import MainMenu from './MainMenu.jsx';
import ModeSelect from './ModeSelect.jsx';
import CharacterSelect from './CharacterSelect.jsx';
import MapSelect from './MapSelect.jsx';
import PlatformFighter from './PlatformFighter.jsx';
import StoryMode from './StoryMode.jsx';
import HeroCodex from './HeroCodex.jsx';
import PrologueCutscene from './PrologueCutscene.jsx';
import TournamentMode from './TournamentMode.jsx';
import TrainingMode from './TrainingMode.jsx';
import Tutorial from './Tutorial.jsx';
import SaveCodes from './SaveCodes.jsx';
import Shop from './Shop.jsx';
import StageEditor from './StageEditor.jsx';
import FightingQuests from './FightingQuests.jsx';
import Settings from './Settings.jsx';
import OnlineSettings from './OnlineSettings.jsx';
import SoccerMode from './SoccerMode.jsx';
import { calculateSoccerXP } from './SoccerMatchReview.jsx';
import SportsHub from './SportsHub.jsx';
import HowToPlay from './HowToPlay.jsx';
import TeamMode from './TeamMode.jsx';
import MeetCharacters from './MeetCharacters.jsx';
import DailyQuests from './DailyQuests.jsx';
import StorySaveSlots from './StorySaveSlots.jsx';
import EditCharacters from './EditCharacters.jsx';
import EventsScreen from './EventsScreen.jsx';
import EquipScreen from './EquipScreen.jsx';
import LoadingScreen from './LoadingScreen.jsx';
import CustomBattle from './CustomBattle.jsx';
import WinScreen from './WinScreen.jsx';
import CommunityHub from './CommunityHub.jsx';
import Sandbox from './Sandbox.jsx';
import CreatorMode from './CreatorMode.jsx';
import AboutTheGame from './AboutTheGame.jsx';
import GrandCircuit from './GrandCircuit.jsx';
import LoreLibrary from './LoreLibrary.jsx';
import DailyRewards from './DailyRewards.jsx';
import ComboTrainer from './ComboTrainer.jsx';
import OnlineSportsLobby from './OnlineSportsLobby.jsx';
import OnlineSportsHub from './OnlineSportsHub.jsx';
import EloScreen from './EloScreen.jsx';
import SportsRollbackArena from './SportsRollbackArena.jsx';
import ActualSportsOnlineMatch from './ActualSportsOnlineMatch.jsx';
import BattleRoyaleLobby from './BattleRoyaleLobby.jsx';
import ShapeshiftSelect from './ShapeshiftSelect.jsx';

import CharacterCreator from './CharacterCreator.jsx';
import FriendsScreen from './FriendsScreen.jsx';
import ChatPanel from './ChatPanel.jsx';
import RankedOnlineLobby from './RankedOnlineLobby.jsx';
import LANLobby from './LANLobby.jsx';
import CustomRoomLobby from './CustomRoomLobby.jsx';
import Leaderboard from './Leaderboard.jsx';
import MatchReview from './MatchReview.jsx';
import GameScreenErrorBoundary from './GameScreenErrorBoundary.jsx';

import LeaderboardHall from './LeaderboardHall.jsx';
import FlyerBoard from './FlyerBoard.jsx';
import ControllerSettings from './ControllerSettings.jsx';
import HubServerSelect from './HubServerSelect.jsx';
import HubCharSelect from './HubCharSelect.jsx';
import { buildCustomNumberMap } from './characterNumber.js';
import { recordMasteryWin, recordMasteryPlaytime } from './mastery.js';
import { ALL_CHARS } from './allCharacters.js';

import MatchRewards, { calculateBattleXP } from './MatchRewards.jsx';
import { getActiveEvent } from './events.js';
import { music } from './music.js';
import { sfx } from './sfx.js';
import { ELEMENTS, getCharLevelData, getUnlockedElements, applyElement, xpForLevel, MAX_LEVEL } from './elements.js';
import { HEROES } from './heroes.js';
import { VILLAINS } from './villains.js';
import { GUARDIANS } from './guardians.js';
import { ERAS } from './eras.js';
import { charPrice } from './charPrices.js';
import { getAccessory, accessoriesFor, isAccessoryCompatible, ACCESSORIES } from './cosmetics.js';
import { getSkin, skinsForChar, SKINS } from './skins.js';
import { CROSSOVERS, getCrossover } from './crossovers.js';
import { getKillFX, KILL_FX as KILL_FX_LIST } from './killFX.js';
import { getShikigami } from './shikigami.js';
import { getMovementTrail } from './movementTrails.js';
import { getEmoteById, EMOTES as ALL_EMOTES } from './emotes.js';
import { generateDailyQuests, getTodayKey, needsDailyReset } from './dailyQuests.js';
import { applyUiTheme } from './uiThemes.js';
import { setCustomBackdropUrl, clearCustomBackdrop } from './customBackdrop.js';
import { formatNumber } from './formatNumber.js';
import TouchControls from './TouchControls.jsx';
import MobileControlsTest from './MobileControlsTest.jsx';
import { useGamepadMenuNav } from './useGamepadMenuNav.js';
import ControllerTextEntry from './ControllerTextEntry.jsx';
import { loadCloudProgress, saveCloudProgress, getCloudSaveOwner, setCloudSaveOwner, markCloudSaveOwnerReady, isCloudSaveOwnerReady, invalidateCloudSaveOwner, acceptCloudProgressRevision, isAccountCloudUser } from './cloudSaves.js';
import { getActive2027BattlePass, getActive2027Holiday, get2027EventById } from './season2027.js';
import { supabase } from './supabaseClient.js';
import { syncSharedLeaderboard } from './sharedLeaderboard.js';

const DEFAULT_SPLIT_CITY_BACKDROP = `${import.meta.env.BASE_URL}assets/e6-home-menu-background.png`;
import { getKeybinds } from './keybinds.js';
import UsernamePrompt from './UsernamePrompt.jsx';
import GameIcon from "./GameIcon.jsx";
import ClipsScreen from './ClipsScreen.jsx';
import ClansScreen from './ClansScreen.jsx';
import GlobalClipRecorder from './GlobalClipRecorder.jsx';
import GlobalNotifications from './GlobalNotifications.jsx';
import OnlineHubScreen from './OnlineHubScreen.jsx';
import TheTableLobby from './TheTableLobby.jsx';
import PartyScreen from './PartyScreen.jsx';
import { sanitizeFreehandStroke } from './freehandSafe.js';
import { recordClanMatchActivity } from './clanActivity.js';
import { startMatchReplay, stopMatchReplay } from './matchReplayRecorder.js';

// Screens where a canvas game is actively running and the gamepad is used
// for gameplay. Menu navigation is disabled ONLY on these screens so the
// controller can drive the character; every other menu / lobby / shop /
// settings screen is fully navigable with the gamepad.
const GAME_SCREENS = ['fighting', 'soccer', 'sports', 'training', 'tutorial', 'team'];

const DEFAULT_PROGRESS = {
  unlockedIds: ['yellow'],
  defeatedVillains: [],
  favoriteId: null,
  coins: 0,
  ownedAccessories: [],
  equippedAccessories: {},
  ownedSkins: [],
  equippedSkins: {},
  stats: {},
  moveStats: {},
  claimedFightQuests: [],
  fightQuestTier: 0,
  customStage: null,
  customStages: [],
  rankedRating: 1000,
  onlineRankedRating: 1000,
  ownedKillFX: [],
  equippedKillFX: 'none',
  clips: [],
  charLevels: {},
  equippedElements: {},
  eventProgress: {},
  dailyQuests: null,
  settings: { theme: 'default', displayMode: 'dark', defaultCPUDifficulty: 'regular', autoSelectFavorite: true, showDamageNumbers: true, screenShake: true, musicVolume: 50, sfxVolume: 70, killFXEnabled: true, disableEventBackground: false,
    matchTime: 240, cameraZoom: 'normal', showBlastZones: true, showNametags: true, reducedMotion: false, bgParticleDensity: 30, autoPauseFocus: true, aiAggression: 50, defaultGameMode: 'regular', comboCounter: true, showFPS: false, customMusic: {}, penaltiesInsteadOfSuddenDeath: false, mobileMode: false, uiEra: 'dynamic', hideStockBoxes: false, hideStageAndMode: false, hideCountdown: false, hideTopUsername: false, mobileControls: { mode: 'arrows', joystickDynamic: false } },
  ownedPacks: [],
  ownedTitles: [],
  equippedTitle: null,
  battlePassPlus: false,
  playtimeSeconds: 0,
  trophies: { fight: 0, sport: 0 },
  ownedCrossovers: [],
  equippedCrossovers: {},
  ownedShikigami: [],
  equippedShikigami: {},
  ownedTrails: [],
  equippedMovementTrails: {},
  customCharSlots: 3, // starts with 3, can buy up to 10
};

function loadProgress() {
  try {
    // Guest progress is device-local only. Never fall back to the legacy
    // unscoped key, which may contain data from an account used on this device.
    const saved = localStorage.getItem('element6_progress_guest');
    if (saved) {
      const p = { ...DEFAULT_PROGRESS, ...JSON.parse(saved) };
      // Auto-delete duplicate items everywhere
      p.unlockedIds = [...new Set(p.unlockedIds || [])];
      p.ownedAccessories = [...new Set(p.ownedAccessories || [])];
      p.ownedSkins = [...new Set(p.ownedSkins || [])];
      p.ownedKillFX = [...new Set(p.ownedKillFX || [])];
      p.ownedPacks = [...new Set(p.ownedPacks || [])];
      p.ownedTitles = [...new Set(p.ownedTitles || [])];
      // Retired crossover content: strip legacy purchases and playable IDs safely.
      p.ownedCrossovers = [];
      p.equippedCrossovers = {};
      p.unlockedIds = [...new Set((p.unlockedIds || []).filter(id => !String(id).startsWith('crossover_')))];
      p.ownedShikigami = [...new Set(p.ownedShikigami || [])];
      p.ownedTrails = [...new Set(p.ownedTrails || [])];
      p.equippedMovementTrails = p.equippedMovementTrails || {};
      return p;
    }
  } catch {}
  return { ...DEFAULT_PROGRESS };
}
let _activeStorySlot = null;
const STORY_FIELDS = ['defeatedVillains', 'playerX', 'playerY', 'inventory', 'hotbar', 'currentHeroId', 'blockMods', 'worldSeed'];
const storySlotStorageKey = (slot, ownerId = getCloudSaveOwner()) => `element6_story_slot_${ownerId || 'guest'}_${slot}`;
const readStorySlot = (slot) => localStorage.getItem(storySlotStorageKey(slot))
  || (!getCloudSaveOwner() ? localStorage.getItem(`element6_story_slot_${slot}`) : null);

// Debounce cloud saves to avoid hammering the DB on rapid updates
let _cloudSaveTimer = null;
let _lastProgress = null;
let _lastCloudOwner = null;

async function _doCloudSave(prog, ownerId) {
  // A debounce can fire after sign-out or an account switch. Only sync while
  // the same authenticated account still owns the active, hydrated session.
  if (!ownerId || getCloudSaveOwner() !== ownerId || !isCloudSaveOwnerReady(ownerId)) return;
  try { await saveCloudProgress(prog, ownerId); }
  catch (error) {
    if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent('element6-cloud-save-error', { detail: { message: error?.message || 'Account progress could not be saved.' } }));
  }
}

function saveProgress(prog) {
  const ownerId = getCloudSaveOwner();
  // Never persist the previous account's in-memory state under a new account
  // while the authoritative account snapshot is still loading.
  if (ownerId && !isCloudSaveOwnerReady(ownerId)) return;
  const withTs = { ...prog, _lastSavedAt: Date.now() };
  _lastProgress = withTs;
  _lastCloudOwner = ownerId;
  try {
    localStorage.setItem(ownerId ? `element6_progress_${ownerId}` : 'element6_progress_guest', JSON.stringify(withTs));
    if (_activeStorySlot != null) {
      const storyData = { _savedAt: Date.now() };
      STORY_FIELDS.forEach(f => { if (withTs[f] !== undefined) storyData[f] = withTs[f]; });
      localStorage.setItem(`element6_story_slot_${ownerId || 'guest'}_${_activeStorySlot}`, JSON.stringify(storyData));
    }
  } catch {}
  // Guests keep a local profile, but account progress is never queued for
  // cloud synchronization without an authenticated owner.
  if (!ownerId) {
    if (_cloudSaveTimer) { clearTimeout(_cloudSaveTimer); _cloudSaveTimer = null; }
    return;
  }
  // Cloud-save (debounced, 1 second delay for faster persistence)
  if (_cloudSaveTimer) clearTimeout(_cloudSaveTimer);
  const cloudOwnerId = _lastCloudOwner;
  _cloudSaveTimer = setTimeout(() => { _cloudSaveTimer = null; _doCloudSave(_lastProgress, cloudOwnerId); }, 1000);
}

// Flush any pending cloud save immediately — used when the tab is hidden or closed
// so settings/progress persist even if the user leaves before the debounce fires.
function flushCloudSave() {
  if (_cloudSaveTimer) { clearTimeout(_cloudSaveTimer); _cloudSaveTimer = null; }
  if (_lastProgress) _doCloudSave(_lastProgress, _lastCloudOwner);
}

const ALL = [...ALL_CHARS];

const TOUCH_SCREENS = ['fighting', 'soccer', 'sports', 'training', 'tutorial', 'lan', 'team', 'customrooms', 'experimental', 'sportslobby', 'onlinesportsmatch'];
// The Home Menu keeps its authored presentation; every other routed screen
// uses the shared redesign system.
const UI_REDESIGN_EXEMPT_SCREENS = new Set(['menu']);
const SCREEN_DESIGN_FAMILY = Object.freeze({
  settings:'studio', onlinesettings:'studio', controller:'studio', mobilecontrols:'studio',
  shop:'store', battlepass:'seasonal', events:'seasonal', daily:'seasonal', dailyreward:'seasonal', rewards:'seasonal',
  friends:'social', chat:'social', party:'social', hub:'social', hubserverselect:'social', onlineusers:'social',
  lore:'story', story:'story', storySaves:'story', codex:'story', meet:'story', about:'story',
  modeSelect:'arena', charSelect:'arena', mapSelect:'arena', onlinelobby:'arena', onlinesports:'arena', sportslobby:'arena',
  tournament:'competition', grandcircuit:'competition', elo:'competition', leaderboard:'competition', leaderboardhall:'competition',
  equip:'atelier', editchars:'atelier', elements:'atelier', custombattle:'creator', creatormode:'creator', stageeditor:'creator',
  matchreview:'results', winscreen:'results', clips:'media', replay:'media', savecodes:'creator',
});
const SCREEN_DESIGN_COLORS = Object.freeze({
  studio:'#63d9df', store:'#f4c76c', seasonal:'#f08ddd', social:'#70c7ff', story:'#f2ad76',
  arena:'#a990ff', competition:'#80aaff', atelier:'#8be2b1', creator:'#a8db83', results:'#ffd36e', media:'#c09dff',
});

function detectMobileOrTablet() {
  if (typeof navigator === 'undefined') return false;
  const ua = String(navigator.userAgent || '').toLowerCase();
  const iPadOS = navigator.platform === 'MacIntel' && Number(navigator.maxTouchPoints || 0) > 1;
  const uaMobile = /android|iphone|ipod|ipad|windows phone|iemobile|mobile|tablet/.test(ua);
  const uaDataMobile = navigator.userAgentData?.mobile === true;
  return iPadOS || uaMobile || uaDataMobile;
}

export default function Game() {
  const [autoMobileDevice, setAutoMobileDevice] = useState(false);
  useEffect(() => { setAutoMobileDevice(detectMobileOrTablet()); }, []);
  useEffect(() => {
    const viewport = window.visualViewport;
    const updateViewportHeight = () => {
      const height = Math.max(1, Math.round(viewport?.height || window.innerHeight || document.documentElement.clientHeight));
      document.documentElement.style.setProperty('--e6-visual-viewport-height', `${height}px`);
    };
    updateViewportHeight();
    viewport?.addEventListener('resize', updateViewportHeight);
    viewport?.addEventListener('scroll', updateViewportHeight);
    window.addEventListener('resize', updateViewportHeight);
    window.addEventListener('orientationchange', updateViewportHeight);
    return () => {
      viewport?.removeEventListener('resize', updateViewportHeight);
      viewport?.removeEventListener('scroll', updateViewportHeight);
      window.removeEventListener('resize', updateViewportHeight);
      window.removeEventListener('orientationchange', updateViewportHeight);
    };
  }, []);
  const SCREEN_PATHS = {
    menu: '/home', shop: '/shop', modeSelect: '/fights', onlinelobby: '/online', onlinesports: '/onlinesports', onlinehub: '/online', thetable: '/online/the-table',
    sports: '/sports', elo: '/elo', hubserverselect: '/community', leaderboard: '/leaderboards', settings: '/settings',
    hub: '/community-hub', sandbox: '/sandbox-mode', stageeditor: '/stage-editor', mobilecontrols: '/mobile-controls', training: '/training', combos: '/combo-trainer',
    tutorial: '/tutorial', storySaves: '/story-mode', soccer: '/soccer', friends: '/friends', chat: '/chat',
    battleroyale: '/battle-royale', customrooms: '/custom-rooms', lan: '/lan-play', leaderboardhall: '/leaderboard',
    about: '/about-the-game', battlepass: '/battle-pass', lore: '/lore-library', equip: '/equip', meet: '/meet-characters',
    editchars: '/edit-characters', creator: '/create-character', codex: '/hero-codex', daily: '/daily-quests', dailyreward: '/daily-reward',
    fightquests: '/fight-quests', clips: '/clips', clans: '/clans', grandcircuit: '/grand-circuit', tournament: '/tournament', savecodes: '/save',
    onlinesettings: '/online-settings', sportslobby: '/online-sports', creatorMode: '/campaigns', creatormode: '/campaigns',
    custombattle: '/custom-battle', team: '/2v2-teams', shapeshiftSelect: '/shapeshift', cutscene: '/story-intro',
  };
  const CHARACTER_MODE_PATHS = {
    '/regular-battle': 'regular', '/time-battle': 'time', '/super-only': 'superonly', '/sudden-death': 'sudden',
    '/bot-ranked': 'ranked', '/coin-battle': 'coin', '/split-city-brawl': 'brawl', '/the-challenge': 'challenge',
    '/bot-battle': 'botbattle', '/low-gravity': 'lowgravity', '/2v2-teams': 'team', '/tournament-character-select': 'tournament',
  };
  const PATH_ALIASES = {
    '/home': 'menu', '/fights': 'modeSelect', '/online': 'onlinehub', '/online/the-table': 'thetable', '/ranked': 'onlinelobby', '/unranked': 'onlinelobby',
    '/online-fights': 'onlinelobby', '/sports': 'sports', '/online-sports': 'sportslobby', '/onlinesports': 'sportslobby',
    '/soccer': 'soccer', '/soccer-online': 'onlinesports', '/soccer-ranked': 'onlinesports', '/volleyball': 'sports',
    '/volleyball-online': 'onlinesports', '/volleyball-ranked-1v1': 'onlinesports', '/parkour': 'sports',
    '/rock-climbing': 'sports', '/capture-the-flag': 'sports', '/dodgeball': 'sports', '/dodgeball-ranked': 'onlinesports',
    '/dodgeball-online': 'onlinesports', '/ziplining': 'sports', '/banger': 'sports', '/banger-online': 'onlinesports',
    '/battle-royale': 'battleroyale', '/custom-rooms': 'customrooms', '/lan-play': 'lan', '/friends': 'friends', '/chat': 'chat',
    '/elo': 'elo', '/story': 'storySaves', '/story-mode': 'storySaves', '/community': 'hubserverselect', '/community-hub': 'hubserverselect',
    '/settings': 'settings', '/online-settings': 'onlinesettings', '/battle-pass': 'events', '/lore': 'lore', '/lore-library': 'lore',
    '/equip': 'equip', '/equip-tab': 'equip', '/meet-characters': 'meet', '/edit-characters': 'editchars', '/create-character': 'creator',
    '/hero-codex': 'codex', '/daily-reward': 'dailyreward', '/clips': 'clips', '/clans': 'clans', '/daily-quests': 'daily', '/fight-quests': 'fightquests', '/leaderboard': 'leaderboard', '/leaderboards': 'leaderboard',
    '/campaigns': 'creatormode', '/shop': 'shop', '/save': 'savecodes', '/about': 'about', '/about-the-game': 'about',
    '/sandbox': 'sandbox', '/sandbox-mode': 'sandbox', '/stage-editor': 'stageeditor', '/mobile-controls': 'mobilecontrols',
    '/training': 'training', '/combo-trainer': 'combos', '/tutorial': 'tutorial', '/custom-battle': 'custombattle', '/tournament': 'tournament',
    '/grand-circuit': 'grandcircuit', '/shapeshift': 'shapeshiftSelect', '/2v2-teams': 'charSelect',
    '/regular-battle': 'charSelect', '/time-battle': 'charSelect', '/super-only': 'charSelect', '/sudden-death': 'charSelect',
    '/bot-ranked': 'charSelect', '/coin-battle': 'charSelect', '/split-city-brawl': 'charSelect', '/the-challenge': 'charSelect',
    '/bot-battle': 'charSelect', '/low-gravity': 'charSelect',
  };
  const PATH_SCREENS = Object.fromEntries(Object.entries(SCREEN_PATHS).map(([name, path]) => [path, name]));
  const githubPrefix = window.location.hostname.endsWith('.github.io')
    ? `/${window.location.pathname.split('/').filter(Boolean)[0] || 'The-Element-6-Chronicles'}` : '';
  const rawInitialPath = sessionStorage.getItem('element6_requested_path') || window.location.pathname;
  sessionStorage.removeItem('element6_requested_path');
  const initialModeFromPath = CHARACTER_MODE_PATHS[rawInitialPath] || null;
  const initialScreenFromPath = initialModeFromPath ? 'charSelect' : (PATH_ALIASES[rawInitialPath] || PATH_SCREENS[rawInitialPath] || 'menu');
  const initialSportFromPath = ({ '/volleyball':'volleyball','/parkour':'parkour','/rock-climbing':'rockclimb','/capture-the-flag':'ctf','/dodgeball':'dodgeball','/ziplining':'zipline','/banger':'banger' })[rawInitialPath] || null;
  const routePathRef = useRef(rawInitialPath || '/home');
  const [screen, setScreenState] = useState(initialScreenFromPath);
  const [screenTransition, setScreenTransition] = useState(null);
  const visibleScreenRef = useRef(initialScreenFromPath);
  const queuedScreenRef = useRef(initialScreenFromPath);
  const transitionTimerRef = useRef(null);
  const transitionIdRef = useRef(0);
  const setScreen = useCallback((requestedScreen) => {
    const from = queuedScreenRef.current || visibleScreenRef.current;
    const destination = typeof requestedScreen === 'function' ? requestedScreen(from) : requestedScreen;
    if (!destination || destination === from) return;
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
    const id = ++transitionIdRef.current;
    const kind = from === 'menu' || destination === 'menu' ? 'scene' : 'light';
    // Wait past the animation's nominal duration so the cover reaches full
    // opacity before React mounts the destination screen underneath it.
    const coverDuration = kind === 'scene' ? 440 : 205;
    const revealDuration = kind === 'scene' ? 380 : 250;
    queuedScreenRef.current = destination;
    setScreenTransition({ id, kind, phase: 'cover' });
    transitionTimerRef.current = window.setTimeout(() => {
      visibleScreenRef.current = destination;
      setScreenState(destination);
      setScreenTransition({ id, kind, phase: 'reveal' });
      transitionTimerRef.current = window.setTimeout(() => {
        if (transitionIdRef.current !== id) return;
        queuedScreenRef.current = visibleScreenRef.current;
        setScreenTransition(null);
        transitionTimerRef.current = null;
      }, revealDuration);
    }, coverDuration);
  }, []);

  useEffect(() => () => {
    if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
  }, []);
  const [returnScreen, setReturnScreen] = useState('menu');
  const [hubServer, setHubServer] = useState(null);
  const [fighters, setFighters] = useState(null);
  const [pending, setPending] = useState(initialModeFromPath ? { mode: initialModeFromPath } : null); // { mode, p1, p2, isCPU, difficulty }
  const initialSportRouteRef = useRef(initialSportFromPath);
  const [onlineMode, setOnlineMode] = useState('unranked'); // ranked | unranked
  const [showCutscene, setShowCutscene] = useState(!localStorage.getItem('element6_progress'));
  const [progress, setProgress] = useState(loadProgress);
  const autoSaveReplayPreference = useRef(progress?.settings?.autoSaveMatchReplays !== false);
  const [accountLoadStatus, setAccountLoadStatus] = useState('checking');
  const [accountLoadError, setAccountLoadError] = useState('');
  const [accountLoadRetry, setAccountLoadRetry] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let authEventSeen = false;
    let loadGeneration = 0;
    let currentUserId = null;
    let sessionFallbackTimer = window.setTimeout(() => {
      // A guest can play from device-local progress without waiting on account
      // synchronization. If auth initialization stalls, open the local profile;
      // a later authenticated session event still switches to that account.
      if (!cancelled && !authEventSeen) loadSignedInProgress(null);
    }, 1800);
    const resetPendingSave = () => {
      if (_cloudSaveTimer) { window.clearTimeout(_cloudSaveTimer); _cloudSaveTimer = null; }
      _lastProgress = null;
      _lastCloudOwner = null;
    };
    const readAccountCache = (userId) => {
      try {
        const saved = localStorage.getItem(`element6_progress_${userId}`);
        return saved ? JSON.parse(saved) : null;
      } catch { return null; }
    };
    const loadSignedInProgress = async (userId) => {
      if (cancelled) return;
      if (!userId) {
        if (!currentUserId) {
          invalidateCloudSaveOwner();
          setCloudSaveOwner(null);
          setAccountLoadStatus('guest');
          setAccountLoadError('');
          return;
        }
        ++loadGeneration;
        currentUserId = null;
        resetPendingSave();
        invalidateCloudSaveOwner();
        setCloudSaveOwner(null);
        try { localStorage.removeItem('element6_progress'); } catch {}
        setProgress(loadProgress());
        setAccountLoadStatus('guest');
        setAccountLoadError('');
        return;
      }
      if (currentUserId === userId) return;
      currentUserId = userId;
      const generation = ++loadGeneration;
      resetPendingSave();
      invalidateCloudSaveOwner();
      setCloudSaveOwner(userId);
      setAccountLoadStatus('loading');
      setAccountLoadError('');
      setProgress({ ...DEFAULT_PROGRESS });
      try { localStorage.removeItem('element6_progress'); } catch {}
      try {
        const cloudProgress = await loadCloudProgress(userId);
        if (cancelled || generation !== loadGeneration || getCloudSaveOwner() !== userId) return;
        const accountCache = readAccountCache(userId);
        const snapshot = cloudProgress || accountCache;
        const merged = { ...DEFAULT_PROGRESS, ...(snapshot || {}) };
        // Normalize legacy cloud/account data after crossover retirement.
        merged.ownedCrossovers = [];
        merged.equippedCrossovers = {};
        merged.unlockedIds = [...new Set((merged.unlockedIds || []).filter(id => !String(id).startsWith('crossover_')))];
        setProgress(merged);
        if (snapshot) {
          try { localStorage.setItem(`element6_progress_${userId}`, JSON.stringify(merged)); } catch {}
        }
        markCloudSaveOwnerReady(userId);
        setAccountLoadStatus('ready');
      } catch (error) {
        if (cancelled || generation !== loadGeneration || getCloudSaveOwner() !== userId) return;
        setAccountLoadError(error?.message || 'Account progress could not be loaded.');
        setAccountLoadStatus('error');
      }
    };
    // This reads only the tab's auth session. A guest is switched to the local
    // profile path below; no account-progress query/save is started without a
    // session user ID.
    supabase.auth.getSession().then(({ data }) => {
      window.clearTimeout(sessionFallbackTimer);
      const sessionUser = data?.session?.user;
      if (!authEventSeen) loadSignedInProgress(isAccountCloudUser(sessionUser) ? sessionUser.id : null);
    }).catch(() => {
      window.clearTimeout(sessionFallbackTimer);
      if (!authEventSeen) {
        // No verified signed-in session means this tab remains device-local.
        // Do not leave a guest blocked behind an account-progress spinner.
        loadSignedInProgress(null);
      }
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      authEventSeen = true;
      window.clearTimeout(sessionFallbackTimer);
      const nextUserId = isAccountCloudUser(session?.user) ? session.user.id : null;
      window.setTimeout(() => {
        if (cancelled) return;
        if (nextUserId) loadSignedInProgress(nextUserId);
        else loadSignedInProgress(null);
      }, 0);
    });
    return () => { cancelled = true; loadGeneration += 1; window.clearTimeout(sessionFallbackTimer); listener.subscription.unsubscribe(); };
  }, [accountLoadRetry]);
  const [tokenFlash, setTokenFlash] = useState(null);
  const [storyRewardToast, setStoryRewardToast] = useState(null);
  const [battleResult, setBattleResult] = useState(null);
  const [playCampaign, setPlayCampaign] = useState(null);
  const [winData, setWinData] = useState(null);
  const [soccerResult, setSoccerResult] = useState(null);
  const [userProfile, setUserProfile] = useState({ username: '', title: '' });
  const [pendingDM, setPendingDM] = useState(null);
  const [customCharData, setCustomCharData] = useState({});
  const [customNumberMap, setCustomNumberMap] = useState({});
  const [unreadCount, setUnreadCount] = useState(0);
  const [chatToast, setChatToast] = useState(null);
  const [recordingToast, setRecordingToast] = useState(null);
  const [usernameToast, setUsernameToast] = useState(null); // { oldName, newName }
  const [matchRequestToast, setMatchRequestToast] = useState(null); // { req } incoming match invite
  const [pendingMatchRequest, setPendingMatchRequest] = useState(null); // accepted request ready to launch
  const [tradeGiftToast, setTradeGiftToast] = useState(null); // incoming gift or trade request notification
  const [customRoomMode, setCustomRoomMode] = useState('fight'); // fight | soccer | volleyball
  const [customBattleLaunchConfig, setCustomBattleLaunchConfig] = useState(null);
  const [partyLaunch, setPartyLaunch] = useState(null);
  const [onlineSport, setOnlineSport] = useState(null);        // sportId for online sports lobby
  const [onlineSportsLobby, setOnlineSportsLobby] = useState(null);
  const [partySportsActive, setPartySportsActive] = useState(false);
  const [onlineSportsRole, setOnlineSportsRole] = useState(null);
  const [onlineSportsMatchId, setOnlineSportsMatchId] = useState(null);
  const [me, setMe] = useState(null);
  const [showDailyReward, setShowDailyReward] = useState(false);
  const chatSeenRef = useRef({});
  const chatInitRef = useRef(false);
  const prevUnreadRef = useRef(0);
  const onChatScreenRef = useRef(false);
  const clanRewardSyncInFlightRef = useRef(false);

  useEffect(() => {
    const reportSaveFailure = event => {
      setChatToast({ name: 'ACCOUNT SYNC', text: event.detail?.message || 'Account progress could not be saved. Try again when connected.' });
      window.setTimeout(() => setChatToast(current => current?.name === 'ACCOUNT SYNC' ? null : current), 6000);
    };
    window.addEventListener('element6-cloud-save-error', reportSaveFailure);
    return () => window.removeEventListener('element6-cloud-save-error', reportSaveFailure);
  }, []);

  // Expose the current app state to the persistent party-status heartbeat so
  // party members can see whether each player is online, away, or in a match.
  useEffect(() => {
    window.__el6CurrentScreen = screen;
    window.__el6CurrentMode = fighters?.gameMode || (screen === 'sports' ? (initialSportRouteRef.current || 'sports') : screen === 'onlinesports' ? (onlineSport || 'online sports') : screen === 'soccer' ? 'soccer' : pending?.mode || screen);
    // The fight renderer is hosted on the `loading` screen after setup. Publish
    // the actual simulation state separately so presence never reports players
    // as merely online while their match is running.
    window.__el6IsPlaying = Boolean(fighters && screen === 'loading');
    return () => {
      if (window.__el6CurrentScreen === screen) window.__el6CurrentScreen = 'menu';
      if (window.__el6IsPlaying && screen === 'loading') window.__el6IsPlaying = false;
    };
  }, [screen, fighters, pending?.mode, onlineSport]);

  // Keep Supabase party presence alive from the authenticated application
  // session. Party launch RPCs use this timestamp to distinguish a real online
  // member from a stale row; without this heartbeat every member ages offline.
  useEffect(() => {
    if (!me?.id) return undefined;
    let active = true;
    const publishPresence = () => {
      if (!active) return;
      const status = (window.__el6IsPlaying || window.__el6GameplayActive) ? 'playing' : 'online';
      const mode = String(window.__el6CurrentMode || screen || '').slice(0, 80);
      supabase.rpc('element6_set_app_presence', {
        p_status: status,
        p_mode: mode || null,
      }).then(({ error }) => {
        if (error && active) console.warn('[Element 6] Presence heartbeat failed:', error.message);
      }).catch(error => {
        if (active) console.warn('[Element 6] Presence heartbeat failed:', error?.message || error);
      });
    };
    publishPresence();
    const heartbeat = window.setInterval(publishPresence, 25000);
    window.addEventListener('focus', publishPresence);
    document.addEventListener('visibilitychange', publishPresence);
    return () => {
      active = false;
      window.clearInterval(heartbeat);
      window.removeEventListener('focus', publishPresence);
      document.removeEventListener('visibilitychange', publishPresence);
    };
  }, [me?.id, screen, fighters?.gameMode, onlineSport, pending?.mode]);

  // Human-readable URLs work while browsing. GitHub Pages still needs its
  // normal SPA fallback for a direct refresh on a non-root URL.
  useEffect(() => {
    const syncFromBrowser = () => {
      const p = window.location.pathname;
      const mode = CHARACTER_MODE_PATHS[p];
      if (mode) { setPending({ mode }); setScreen('charSelect'); routePathRef.current = p; return; }
      const next = PATH_ALIASES[p] || PATH_SCREENS[p] || 'menu';
      const sportPath = ({ '/volleyball':'volleyball','/parkour':'parkour','/rock-climbing':'rockclimb','/capture-the-flag':'ctf','/dodgeball':'dodgeball','/ziplining':'zipline','/banger':'banger' })[p] || null;
      if (sportPath) initialSportRouteRef.current = sportPath;
      setScreen(next); routePathRef.current = p;
    };
    window.addEventListener('popstate', syncFromBrowser);
    return () => window.removeEventListener('popstate', syncFromBrowser);
  }, []);
  useEffect(() => {
    let target = null;
    if (screen === 'charSelect' && pending?.mode) {
      const found = Object.entries(CHARACTER_MODE_PATHS).find(([, mode]) => mode === pending.mode);
      target = found?.[0] || '/fights';
    } else if (screen === 'sports' && initialSportRouteRef.current) {
      target = `/${initialSportRouteRef.current === 'rockclimb' ? 'rock-climbing' : initialSportRouteRef.current === 'ctf' ? 'capture-the-flag' : initialSportRouteRef.current}`;
      initialSportRouteRef.current = null;
    } else { target = SCREEN_PATHS[screen] || null; }
    if (target) { routePathRef.current = target; const path = `${githubPrefix}${target}`; if (window.location.pathname !== path) window.history.pushState({ screen }, '', path); }
  }, [screen, pending?.mode]);

  // Controller menu navigation — active everywhere. During active matches each
  // game component sets window.__el6GameplayActive to suppress menu-nav so the
  // gamepad drives the fighter; pausing/finishing clears it so buttons are clickable.
  useGamepadMenuNav(progress?.settings?.controllerEnabled !== false && progress?.settings?.controllerMenuNav !== false);

  // Online matchmaking must use the real Supabase session rather than the
  // browser-only local adapter, otherwise a real signed-in account appears off.
  useEffect(() => {
    let alive = true;
    let authEventSeen = false;
    const applyUser = user => { if (alive) setMe(user || null); };
    supabase.auth.getUser().then(({ data }) => { if (!authEventSeen) applyUser(data.user); }).catch(() => { if (!authEventSeen) applyUser(null); });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      authEventSeen = true;
      applyUser(session?.user);
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  // Keep the current clan logo available to the cosmetic renderer everywhere,
  // including Shop/Equip screens where ClansScreen is not mounted.
  useEffect(() => {
    let alive = true;
    if (!me?.id) {
      window.__e6ClanBadgeLogo = '';
      try { localStorage.removeItem('element6_clan_badge_logo'); } catch {}
      return () => { alive = false; };
    }
    supabase
      .from('element6_clan_members')
      .select('element6_clans(icon_url)')
      .eq('user_id', me.id)
      .maybeSingle()
      .then(({ data }) => {
        if (!alive) return;
        const logo = data?.element6_clans?.icon_url || '';
        window.__e6ClanBadgeLogo = logo;
        try {
          if (logo) localStorage.setItem('element6_clan_badge_logo', logo);
          else localStorage.removeItem('element6_clan_badge_logo');
        } catch {}
      })
      .catch(() => {});
    return () => { alive = false; };
  }, [me?.id]);

  // ── Navigation history — every Back button returns to the previous screen ──
  // Forward navigation (setScreen) auto-records where we came from; goBack() pops
  // back to it. Reaching the menu clears the stack (menu is home base), so post-match
  // exits that dump you to the menu don't leave stale match screens in the history.
  const historyRef = useRef([]);
  const prevScreenRef = useRef(screen);
  const suppressHistoryRef = useRef(false);
  useEffect(() => {
    const prev = prevScreenRef.current;
    if (suppressHistoryRef.current) {
      suppressHistoryRef.current = false;
    } else if (prev !== screen && screen !== 'menu') {
      historyRef.current.push(prev);
    }
    prevScreenRef.current = screen;
    if (screen === 'menu') historyRef.current = [];
  }, [screen]);
  const goBack = () => {
    let back = historyRef.current.length ? historyRef.current.pop() : 'menu';
    if (back === screen && historyRef.current.length) back = historyRef.current.pop();
    if (back !== screen) { suppressHistoryRef.current = true; setScreen(back); }
  };

  const updateLeaderboard = async (mode, data, xp = 0) => {
    try {
      const user = await db.auth.me();
      if (!user) return;
      const entries = await db.entities.LeaderboardEntry.filter({ user_id: user.id });
      let entry = entries[0];
      if (!entry) {
        entry = await db.entities.LeaderboardEntry.create({
          user_id: user.id,
          user_name: user.full_name || (user.email || 'Player').split('@')[0],
          total_xp: 0, soccer_xp: 0, combat_xp: 0, wins: 0, losses: 0,
          soccer_goals: 0, soccer_saves: 0, soccer_shots: 0, soccer_shots_on_target: 0, soccer_count: 0,
          combat_kills: 0, combat_deaths: 0, fight_count: 0,
          baseball_xp: 0, baseball_count: 0, baseball_runs: 0, baseball_hits: 0,
          volleyball_xp: 0, volleyball_count: 0, volleyball_spikes: 0, volleyball_digs: 0,
          tennis_xp: 0, tennis_count: 0, tennis_points: 0, tennis_aces: 0,
          track_xp: 0, track_count: 0, track_best_time: 0,
          basketball_xp: 0, basketball_count: 0, basketball_points: 0, basketball_assists: 0, basketball_steals: 0, basketball_rebounds: 0,
          dodgeball_xp: 0, dodgeball_count: 0, dodgeball_hits: 0, dodgeball_throws: 0, dodgeball_super_throws: 0, dodgeball_dodges: 0,
        });
      }
      const won = data.p1Won === true;
      const set1 = (base, val) => { entry[base] = (entry[base] || 0) + val; };
      if (mode === 'soccer') {
        const s = data.soccerStats?.p1 || {};
        set1('soccer_count', 1); set1('soccer_goals', s.goals || 0); set1('soccer_saves', s.saves || 0);
        set1('soccer_shots', s.shots || 0); set1('soccer_shots_on_target', s.shotsOnTarget || 0); set1('soccer_xp', xp);
      } else if (mode === 'volleyball') {
        const s = data.stats || {}; set1('volleyball_count', 1); set1('volleyball_spikes', s.spikes || 0); set1('volleyball_digs', s.digs || 0); set1('volleyball_xp', xp);
      } else if (mode === 'tennis') {
        const s = data.stats || {}; set1('tennis_count', 1); set1('tennis_points', s.points || 0); set1('tennis_aces', s.aces || 0); set1('tennis_xp', xp);
      } else if (mode === 'track') {
        const s = data.stats || {}; set1('track_count', 1);
        const best = entry.track_best_time || 0; if (s.time && (!best || s.time < best)) entry.track_best_time = s.time;
        set1('track_xp', xp);
      } else if (mode === 'basketball') {
        const s = data.stats || {}; set1('basketball_count', 1); set1('basketball_points', s.pointsScored || 0); set1('basketball_assists', s.assists || 0); set1('basketball_steals', s.steals || 0); set1('basketball_rebounds', s.rebounds || 0); set1('basketball_xp', xp);
      } else if (mode === 'dodgeball') {
        const s = data.stats || {}; set1('dodgeball_count', 1); set1('dodgeball_hits', s.hits || 0); set1('dodgeball_throws', s.throws || 0); set1('dodgeball_super_throws', s.superThrows || 0); set1('dodgeball_dodges', s.dodges || 0); set1('dodgeball_xp', xp);
      } else if (mode === 'zipline') {
        // single-player survival — no win/loss or fight bookkeeping; only total_xp below
      } else if (mode === 'banger') {
        // team-elimination — wins/losses tracked below; no fight/combat column
      } else {
        entry.fight_count = (entry.fight_count || 0) + 1;
        if (won) entry.combat_kills = (entry.combat_kills || 0) + 1;
        else entry.combat_deaths = (entry.combat_deaths || 0) + 1;
        entry.combat_xp = (entry.combat_xp || 0) + xp;
      }
      entry.total_xp = (entry.total_xp || 0) + xp;
      if (won) entry.wins = (entry.wins || 0) + 1;
      else entry.losses = (entry.losses || 0) + 1;
      await db.entities.LeaderboardEntry.update(entry.id, entry);
      syncSharedLeaderboard(entry).catch(() => {});
    } catch {}
  };
  const progressRef = useRef(progress);
  useEffect(() => { music.setCustomTracks(progress?.settings?.customMusic || {}); }, [progress?.settings?.customMusic]);
  // Load (or clear) the custom backdrop image so it persists across reloads
  useEffect(() => {
    const url = progress?.settings?.customBackdrop;
    if (url) setCustomBackdropUrl(url); else clearCustomBackdrop();
  }, [progress?.settings?.customBackdrop]);
  progressRef.current = progress;
  const activeEvent = getActiveEvent();
  const eventColor = activeEvent?.color || '#7744FF';
  const disableEventBg = progress?.settings?.disableEventBackground === true;
  const effectiveEventColor = disableEventBg ? '#7744FF' : eventColor;
  const activeStorySlotRef = useRef(null);
  const [storySlots, setStorySlots] = useState(() => {
    const slots = [];
    for (let i = 0; i < 3; i++) {
      try { const d = readStorySlot(i); slots.push(d ? JSON.parse(d) : null); } catch { slots.push(null); }
    }
    return slots;
  });

  const refreshStorySlots = () => {
    const slots = [];
    for (let i = 0; i < 3; i++) {
      try { const d = readStorySlot(i); slots.push(d ? JSON.parse(d) : null); } catch { slots.push(null); }
    }
    setStorySlots(slots);
  };
  useEffect(() => {
    if (accountLoadStatus === 'ready' || accountLoadStatus === 'guest') refreshStorySlots();
  }, [accountLoadStatus]);

  const update = (patch) => {
    setProgress(prev => {
      const next = { ...prev, ...patch };
      saveProgress(next);
      return next;
    });
  };

  const unlockHero = (id) => {
    setProgress(prev => {
      if (prev.unlockedIds.includes(id)) return prev;
      const next = { ...prev, unlockedIds: [...prev.unlockedIds, id] };
      saveProgress(next);
      return next;
    });
  };
  const unlockVillain = unlockHero;
  const unlockAll = () => {
    setProgress(prev => {
      const all = [...HEROES.map(h => h.id), ...VILLAINS.map(v => v.id), ...GUARDIANS.map(g => g.id)];
      const charLevels = { ...(prev.charLevels || {}) };
      all.forEach(id => { charLevels[id] = { level: 50, xp: 0 }; });
      const next = {
        ...prev,
        unlockedIds: [...new Set([...prev.unlockedIds, ...all])],
        ownedAccessories: [...new Set([...(prev.ownedAccessories || []), ...ACCESSORIES.map(a => a.id)])],
        ownedSkins: [...new Set([...(prev.ownedSkins || []), ...SKINS.map(s => s.id)])],
        ownedKillFX: [...new Set([...(prev.ownedKillFX || []), ...KILL_FX_LIST.filter(k => k.price > 0).map(k => k.id)])],
        charLevels,
      };
      saveProgress(next);
      return next;
    });
  };

  const buyCharacter = (charId) => {
    const price = charPrice(charId);
    setProgress(prev => {
      if ((prev.unlockedIds || []).includes(charId)) return prev;
      if ((prev.coins || 0) < price) return prev;
      const next = { ...prev, coins: prev.coins - price, unlockedIds: [...prev.unlockedIds, charId] };
      saveProgress(next);
      return next;
    });
  };

  const setFavorite = (id) => update({ favoriteId: id });
  const addCoins = (n) => {
    setProgress(prev => { const next = { ...prev, coins: (prev.coins || 0) + n }; saveProgress(next); return next; });
    if (n > 0) { setTokenFlash(n); setTimeout(() => setTokenFlash(null), 2500); }
  };
  const spendClanTokens = async (amount) => {
    const cost = Math.max(0, Number(amount) || 0);
    if (!cost) return true;
    if ((progressRef.current?.coins || 0) < cost) return false;
    setProgress(prev => {
      if ((prev.coins || 0) < cost) return prev;
      const next = { ...prev, coins: (prev.coins || 0) - cost };
      saveProgress(next);
      return next;
    });
    return true;
  };
  const grantClanTokens = async (amount) => {
    const reward = Math.max(0, Number(amount) || 0);
    if (reward) addCoins(reward);
    return true;
  };
  const grantClanReward = async (reward) => {
    if (!reward) return false;
    const tokens = Math.max(0, Number(reward.token_reward) || 0);
    const shikigamiId = reward.shikigami_id || null;
    const accessoryId = reward.accessory_id || null;

    setProgress(prev => {
      const next = { ...prev };
      if (tokens > 0) next.coins = (next.coins || 0) + tokens;
      if (shikigamiId) next.ownedShikigami = [...new Set([...(next.ownedShikigami || []), shikigamiId])];
      if (accessoryId) next.ownedAccessories = [...new Set([...(next.ownedAccessories || []), accessoryId])];
      saveProgress(next);
      return next;
    });
    if (tokens > 0) {
      setTokenFlash(tokens);
      setTimeout(() => setTokenFlash(null), 2500);
    }
    return true;
  };
  const syncClanMilestoneRewards = async () => {
    if (!supabase || !me?.id || clanRewardSyncInFlightRef.current) return [];
    clanRewardSyncInFlightRef.current = true;
    try {
      const { data, error } = await supabase.rpc('element6_get_available_clan_milestones');
      if (error) throw error;
      const rewards = Array.isArray(data) ? data : [];
      const granted = [];
      for (const reward of rewards) {
        // Claim first: the server computes the member's tier-specific XP share
        // and returns the scaled token amount. This prevents a base reward from
        // being granted before the contribution check is applied.
        const { data: claimed, error: claimError } = await supabase.rpc('element6_claim_clan_milestone', { p_milestone_key: reward.milestone_key });
        if (claimError || !claimed) continue;
        const ok = await grantClanReward(claimed);
        if (ok) granted.push(claimed);
      }
      return granted;
    } catch {
      return [];
    } finally {
      clanRewardSyncInFlightRef.current = false;
    }
  };

  const syncClanTournamentWeeklyRewards = async () => {
    if (!supabase || !me?.id) return [];
    try {
      const { data, error } = await supabase.rpc('element6_claim_pending_clan_weekly_rewards');
      if (error) throw error;
      const rewards = Array.isArray(data) ? data : [];
      for (const reward of rewards) {
        const tokens = Math.max(0, Number(reward?.tokens) || 0);
        if (tokens > 0) await grantClanTokens(tokens);
      }
      return rewards;
    } catch {
      return [];
    }
  };

  useEffect(() => {
    if (!me?.id || accountLoadStatus !== 'ready' || getCloudSaveOwner() !== me.id) return;
    syncClanMilestoneRewards();
    syncClanTournamentWeeklyRewards();
  }, [me?.id, accountLoadStatus]);

  const addXP = (charId, xp) => {
    if (!charId || xp <= 0) return;
    setProgress(prev => {
      const levels = { ...(prev.charLevels || {}) };
      const cd = levels[charId] || { level: 1, xp: 0 };
      let nl = cd.level; let nxp = (cd.xp || 0) + xp;
      while (nl < MAX_LEVEL && nxp >= xpForLevel(nl)) { nxp -= xpForLevel(nl); nl++; }
      levels[charId] = { ...cd, level: nl, xp: nxp };
      const next = { ...prev, charLevels: levels };
      saveProgress(next); return next;
    });
  };

  const buyAccessory = (accId) => {
    const a = getAccessory(accId);
    if (!a) return;
    setProgress(prev => {
      if ((prev.ownedAccessories || []).includes(accId)) return prev;
      if ((prev.coins || 0) < a.price) return prev;
      const next = { ...prev, coins: prev.coins - a.price, ownedAccessories: [...(prev.ownedAccessories || []), accId] };
      saveProgress(next);
      return next;
    });
  };
  const equipAccessory = (charId, accId) => {
    if (!charId || (accId && !isAccessoryCompatible(accId, charId))) return;
    setProgress(prev => {
      const eq = { ...(prev.equippedAccessories || {}) };
      // Migrate legacy single-value format to array
      const current = Array.isArray(eq[charId]) ? [...eq[charId]] : (eq[charId] ? [eq[charId]] : []);
      if (!accId) {
        delete eq[charId];
      } else {
        const idx = current.indexOf(accId);
        if (idx >= 0) {
          current.splice(idx, 1);
          if (current.length > 0) eq[charId] = current; else delete eq[charId];
        } else {
          if (current.length >= 4) current.shift();
          current.push(accId);
          eq[charId] = current;
        }
      }
      const next = { ...prev, equippedAccessories: eq };
      saveProgress(next);
      return next;
    });
  };

  const buySkin = (skinId) => {
    const sk = getSkin(skinId);
    if (!sk) return;
    setProgress(prev => {
      if ((prev.ownedSkins || []).includes(skinId)) return prev;
      if ((prev.coins || 0) < sk.price) return prev;
      const next = { ...prev, coins: prev.coins - sk.price, ownedSkins: [...(prev.ownedSkins || []), skinId] };
      saveProgress(next);
      return next;
    });
  };
  const equipSkin = (charId, skinId) => {
    setProgress(prev => {
      const eq = { ...(prev.equippedSkins || {}) };
      if (skinId) eq[charId] = skinId; else delete eq[charId];
      const next = { ...prev, equippedSkins: eq };
      saveProgress(next);
      return next;
    });
  };

  const buyKillFX = (fxId) => {
    const fx = getKillFX(fxId);
    if (!fx) return;
    setProgress(prev => {
      if ((prev.ownedKillFX || []).includes(fxId)) return prev;
      if ((prev.coins || 0) < fx.price) return prev;
      const next = { ...prev, coins: prev.coins - fx.price, ownedKillFX: [...(prev.ownedKillFX || []), fxId] };
      saveProgress(next);
      return next;
    });
  };
  const equipKillFX = (fxId) => {
    setProgress(prev => {
      const next = { ...prev, equippedKillFX: fxId };
      saveProgress(next);
      return next;
    });
  };

  const equipMovementTrail = (charId, trailId) => {
    if (!charId || (trailId && (!getMovementTrail(trailId) || !(progress.ownedTrails || []).includes(trailId)))) return false;
    setProgress(prev => {
      const equipped = { ...(prev.equippedMovementTrails || {}) };
      if (trailId) equipped[charId] = trailId;
      else delete equipped[charId];
      const next = { ...prev, equippedMovementTrails: equipped };
      saveProgress(next);
      return next;
    });
    sfx.click();
    return true;
  };

  const equipElement = (charId, elementId) => {
    setProgress(prev => {
      const eq = { ...(prev.equippedElements || {}) };
      if (elementId && elementId !== 'basic') eq[charId] = elementId; else delete eq[charId];
      const next = { ...prev, equippedElements: eq };
      saveProgress(next);
      return next;
    });
  };

  // Equip a profile title (also persists to the user record for multiplayer display)
  const equipTitle = async (titleId) => {
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!user) {
        const current = progressRef.current || {};
        const owns = !titleId || (current.ownedTitles || []).includes(titleId) || (current.ownedPacks || []).includes('all_titles');
        if (!owns) throw new Error('Sign in to equip this profile title.');
        setProgress(previous => { const next = { ...previous, equippedTitle: titleId || null }; saveProgress(next); return next; });
        sfx.click();
        return true;
      }
      const { data, error } = await supabase.rpc('element6_equip_owned_title_v1', { p_title_id: titleId || '' });
      if (error) throw error;
      if (data?.progress && data?.updated_at) {
        acceptCloudProgressRevision(user.id, data.updated_at);
        setProgress(prev => { const next = { ...prev, ...data.progress }; saveProgress(next); return next; });
      }
      sfx.click();
      return true;
    } catch (error) {
      console.warn('[Element 6] Profile title update failed:', error?.message || error);
      return false;
    }
  };

  // Crossover buy/equip — crossovers are thematic cosmetic skins
  const buyCrossover = (crossoverId) => {
    setProgress(prev => {
      if ((prev.ownedCrossovers || []).includes(crossoverId)) return prev;
      const cx = getCrossover(crossoverId);
      if (!cx) return prev;
      if ((prev.coins || 0) < cx.price) return prev;
      const next = { ...prev, coins: prev.coins - cx.price, ownedCrossovers: [...(prev.ownedCrossovers || []), crossoverId], unlockedIds: [...new Set([...(prev.unlockedIds || []), crossoverId])] };
      saveProgress(next);
      return next;
    });
  };
  const equipCrossover = (charId, crossoverId) => {
    setProgress(prev => {
      const eq = { ...(prev.equippedCrossovers || {}) };
      if (crossoverId) eq[charId] = crossoverId; else delete eq[charId];
      const next = { ...prev, equippedCrossovers: eq };
      saveProgress(next);
      return next;
    });
    sfx.click();
  };

  // Shikigami — purely cosmetic floating companions (per-character equip)
  const buyShikigami = (shikigamiId) => {
    setProgress(prev => {
      if ((prev.ownedShikigami || []).includes(shikigamiId)) return prev;
      const sk = getShikigami(shikigamiId);
      if (!sk) return prev;
      if ((prev.coins || 0) < sk.price) return prev;
      const next = { ...prev, coins: prev.coins - sk.price, ownedShikigami: [...(prev.ownedShikigami || []), shikigamiId] };
      saveProgress(next);
      return next;
    });
  };
  const equipShikigami = (charId, shikigamiId) => {
    setProgress(prev => {
      const eq = { ...(prev.equippedShikigami || {}) };
      if (shikigamiId) eq[charId] = shikigamiId; else delete eq[charId];
      const next = { ...prev, equippedShikigami: eq };
      saveProgress(next);
      return next;
    });
    sfx.click();
  };

  // Buy an emote with Element 6 tokens
  const buyEmote = (emoteId) => {
    setProgress(prev => {
      if ((prev.ownedEmotes || []).includes(emoteId)) return prev;
      const emote = getEmoteById(emoteId);
      if (!emote || emote.price === 0) return prev;
      if ((prev.coins || 0) < emote.price) return prev;
      const next = { ...prev, coins: prev.coins - emote.price, ownedEmotes: [...(prev.ownedEmotes || []), emoteId] };
      saveProgress(next);
      return next;
    });
    sfx.purchaseSuccess();
  };
  // Equip an emote — accepts the full new equippedEmotes object from EmoteEquipSection
  // (which already handles slot assignment and victory emote via setEmoteSlot/setVictoryEmote)
  const equipEmote = (newEquippedEmotes) => {
    setProgress(prev => {
      const next = { ...prev, equippedEmotes: newEquippedEmotes };
      saveProgress(next);
      return next;
    });
    sfx.click();
  };

  // Stripe checkout placeholder — wired to the Stripe backend in a follow-up response
  const handleBuyPack = async (packId) => {
    sfx.click();
    try {
      await db.functions.invoke('stripeCheckout', { packId });
    } catch (e) {
      sfx.warning();
      alert('Stripe checkout is coming soon! This pack will be purchasable once Stripe is integrated.');
    }
  };

  // Custom character saved (new) — add to unlocks
  const onCustomCharSaved = (charId) => {
    setProgress(prev => {
      const next = { ...prev, unlockedIds: [...new Set([...(prev.unlockedIds || []), `custom_${charId}`])] };
      saveProgress(next); return next;
    });
    sfx.purchaseSuccess();
  };
  // Custom character deleted — remove from unlocks
  const onCustomCharDeleted = (charId) => {
    setProgress(prev => {
      const next = { ...prev, unlockedIds: (prev.unlockedIds || []).filter(id => id !== `custom_${charId}`) };
      saveProgress(next); return next;
    });
    sfx.warning();
  };

  // Story Mode completion rewards — 3 random locked chars + gear sets (NOT all chars)
  const handleStoryComplete = () => {
    const allCharIds = [...HEROES.map(h => h.id), ...VILLAINS.map(v => v.id), ...GUARDIANS.map(g => g.id)];
    const locked = allCharIds.filter(id => !progressRef.current.unlockedIds.includes(id));
    const shuffled = [...locked].sort(() => Math.random() - 0.5);
    const newUnlocks = shuffled.slice(0, 3);
    // Pre-compute one random skin per character for both unlock + notification
    const charSkins = {};
    const rewards = { chars: [], skins: [], accessories: [] };
    newUnlocks.forEach(cid => {
      const char = ALL.find(c => c.id === cid);
      rewards.chars.push(char?.name || cid);
      const skins = skinsForChar(cid);
      if (skins.length > 0) {
        const sk = skins[Math.floor(Math.random() * skins.length)];
        charSkins[cid] = sk;
        rewards.skins.push(`${char?.name || cid}: ${sk.name}`);
      }
      rewards.accessories.push(`${char?.name || cid} Headband, Gloves, Shoes, Cape`);
    });
    setProgress(prev => {
      const next = { ...prev };
      next.unlockedIds = [...next.unlockedIds, ...newUnlocks];
      newUnlocks.forEach(cid => {
        if (charSkins[cid]) {
          next.ownedSkins = [...new Set([...(next.ownedSkins || []), charSkins[cid].id])];
        }
        const exclusives = [`acc_${cid}_headband`, `acc_${cid}_gloves`, `acc_${cid}_shoes`, `acc_${cid}_cape`];
        next.ownedAccessories = [...new Set([...(next.ownedAccessories || []), ...exclusives])];
      });
      next.riftCompleted = true;
      saveProgress(next);
      return next;
    });
    sfx.battlePassReward();
    setStoryRewardToast(rewards);
    setTimeout(() => setStoryRewardToast(null), 12000);
  };

  const handleDailyClaim = (questState) => {
    setProgress(prev => {
      const next = { ...prev, dailyQuests: questState };
      saveProgress(next);
      return next;
    });
  };
  const handleDailyCosmeticUnlock = (cosmetic) => {
    setProgress(prev => {
      let next = { ...prev };
      if (cosmetic.type === 'accessory') {
        if (!(prev.ownedAccessories || []).includes(cosmetic.id)) {
          next.ownedAccessories = [...(prev.ownedAccessories || []), cosmetic.id];
        }
      } else if (cosmetic.type === 'skin') {
        if (!(prev.ownedSkins || []).includes(cosmetic.id)) {
          next.ownedSkins = [...(prev.ownedSkins || []), cosmetic.id];
        }
      } else if (cosmetic.type === 'killfx') {
        if (!(prev.ownedKillFX || []).includes(cosmetic.id)) {
          next.ownedKillFX = [...(prev.ownedKillFX || []), cosmetic.id];
        }
      }
      saveProgress(next);
      return next;
    });
  };

  const recordFightResult = (charId, statsDelta, won, moveStats) => {
    setProgress(prev => {
      const s = JSON.parse(JSON.stringify(prev.stats || {}));
      const bump = (cat, val) => { s[cat] = s[cat] || {}; s[cat][charId] = (s[cat][charId] || 0) + val; };
      bump('distance', statsDelta.distance || 0);
      bump('supers', statsDelta.supers || 0);
      bump('powers', statsDelta.powers || 0);
      bump('heavies', statsDelta.heavies || 0);
      if (won) bump('wins', 1);
      // Per-move usage stats
      let ms = prev.moveStats;
      if (moveStats) {
        ms = JSON.parse(JSON.stringify(prev.moveStats || {}));
        ms[charId] = ms[charId] || {};
        for (const [k, v] of Object.entries(moveStats)) {
          ms[charId][k] = (ms[charId][k] || 0) + v;
        }
      }
      const next = { ...prev, stats: s, moveStats: ms };
      if (won) {
        next.charMastery = recordMasteryWin(prev.charMastery || {}, charId);
      }
      saveProgress(next);
      return next;
    });
  };

  const claimFightQuest = (questId, reward) => {
    setProgress(prev => {
      const next = { ...prev, coins: (prev.coins || 0) + reward, claimedFightQuests: [...(prev.claimedFightQuests || []), questId] };
      saveProgress(next);
      return next;
    });
  };
  const nextFightQuestTier = () => {
    setProgress(prev => {
      const next = { ...prev, fightQuestTier: (prev.fightQuestTier || 0) + 1 };
      saveProgress(next);
      return next;
    });
  };

  const importSave = (parsed) => {
    const merged = { ...DEFAULT_PROGRESS, ...parsed };
    saveProgress(merged);
    setProgress(merged);
  };

  const handleStorySlotSelect = (idx) => {
    try {
      const data = readStorySlot(idx);
      _activeStorySlot = idx;
      activeStorySlotRef.current = idx;
      if (data) {
        const slotData = JSON.parse(data);
        // Merge story-specific fields into current global progress (preserves coins, cosmetics, etc.)
        const merged = { ...progressRef.current };
        STORY_FIELDS.forEach(f => { if (slotData[f] !== undefined) merged[f] = slotData[f]; });
        merged.unlockedIds = merged.unlockedIds || ['yellow'];
        saveProgress(merged);
        setProgress(merged);
        setScreen('story');
      } else {
        // New story — keep global progress, reset only story-specific fields
        const fresh = { ...progressRef.current, defeatedVillains: [], inventory: {}, hotbar: [], worldSeed: (Math.floor(Math.random() * 2147483646) + 1), currentHeroId: (progressRef.current.unlockedIds || ['yellow'])[0] };
        delete fresh.playerX; delete fresh.playerY; delete fresh.blockMods;
        fresh._savedAt = Date.now();
        saveProgress(fresh);
        setProgress(fresh);
        refreshStorySlots();
        setScreen('cutscene');
      }
    } catch {}
  };

  const handleStorySlotDelete = (idx) => {
    try {
      localStorage.removeItem(storySlotStorageKey(idx));
      if (!getCloudSaveOwner()) localStorage.removeItem(`element6_story_slot_${idx}`);
    } catch {}
    refreshStorySlots();
  };

  const handleNavigate = (dest) => {
    // Queue modes launched from the Hub return to the Hub on Back
    if (screen === 'hub' && ['onlineunranked','onlineranked','tournament','sports','customrooms','leaderboardhall','friends'].includes(dest)) setReturnScreen('hub');
    else if (screen !== 'hub') setReturnScreen('menu');
    const mobileMode = progress?.settings?.mobileMode === true;
    if (mobileMode && ['customrooms', 'team'].includes(dest)) {
      alert('Mobile Mode is ON\n\nMultiplayer is restricted in Mobile Mode. Only LAN Play is available for multiplayer.\n\nTurn off Mobile Mode in Settings to access all multiplayer features.');
      return;
    }
    if (dest === 'hub') { setScreen('hubserverselect'); sfx.click(); }
    else if (dest === 'sandbox') { setScreen('sandbox'); sfx.click(); }
    else if (dest === 'creatormode') { setPlayCampaign(null); setScreen('creatormode'); sfx.click(); }
    else if (dest === 'story') { setScreen('story'); sfx.click(); }
    else if (dest === 'fight') setScreen('modeSelect');
    else if (dest === 'creator') setScreen('creator');
    else if (dest === 'mobilecontrols') { setScreen('mobilecontrols'); sfx.click(); }
    else if (dest === 'friends') setScreen('friends');
    else if (dest === 'chat') setScreen('chat');
    else if (dest === 'clips') setScreen('clips');
    else if (dest === 'clans') setScreen('clans');
    else if (dest === 'leaderboard') setScreen('leaderboard');
    else if (dest === 'elo') setScreen('elo');
    else if (dest === 'regularbattle') { setPending({ mode: 'regular' }); setScreen('charSelect'); }
    else if (dest === 'dailyreward') { setScreen('dailyreward'); }
    else if (dest === 'onlineranked') { setOnlineMode('ranked'); setScreen('onlinelobby'); }
    else if (dest === 'onlineunranked') { setOnlineMode('unranked'); setScreen('onlinelobby'); }
    else if (dest === 'online') { setScreen('onlinehub'); }
    else if (dest === 'thetable') { setScreen('thetable'); }
    else if (dest === 'onlinesettings') setScreen('settings');
    else setScreen(dest);
  };

  const award2027EventXp = async (matchResult) => {
    if (!matchResult || typeof matchResult !== 'object') return;
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      // Only a server-issued match ID can unlock account-backed seasonal XP.
      // Offline/client-created IDs are not trusted evidence of a completed match.
      const candidate = matchResult?.authoritativeMatchId ?? matchResult?.serverMatchId ?? matchResult?.match_id ?? matchResult?.matchId;
      if (typeof candidate !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(candidate)) return;
      const { data, error } = await supabase.rpc('element6_award_verified_season_xp_v1', { p_match_id: candidate });
      if (error) throw error;
      if (data?.progress && data?.updated_at) {
        acceptCloudProgressRevision(user.id, data.updated_at);
        setProgress(previous => {
          const next = { ...previous, ...data.progress };
          saveProgress(next);
          return next;
        });
      }
    } catch (error) {
      console.warn('[Element 6] Verified seasonal progress could not be saved:', error?.message || error);
    }
  };

  const handleClaimEventReward = async (eventId, tier, reward) => {
    if (get2027EventById(eventId)) {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!user) throw new Error('Sign in to claim and save this event reward.');
      const { data, error } = await supabase.rpc('claim_element6_event_reward_v1', {
        p_event_id: eventId,
        p_tier: tier,
      });
      if (error) throw error;
      if (!data?.claimed && !data?.already_claimed) throw new Error('The server did not confirm this reward claim.');
      if (data?.progress && data?.updated_at) {
        acceptCloudProgressRevision(user.id, data.updated_at);
        setProgress(previous => {
          const next = { ...previous, ...data.progress };
          saveProgress(next);
          return next;
        });
      }
      return data;
    }
    setProgress(prev => {
      const eventProgress = { ...(prev.eventProgress || {}) };
      const ep = { ...(eventProgress[eventId] || { xp: 0, claimedTiers: [] }) };
      if ((ep.claimedTiers || []).includes(tier)) return prev;
      ep.claimedTiers = [...(ep.claimedTiers || []), tier];
      eventProgress[eventId] = ep;
      let next = { ...prev, eventProgress };
      const applyReward = (target, r) => {
        if (!r) return target;
        if (r.type === 'tokens') target.coins = (target.coins || 0) + (r.amount || 0);
        else if (r.type === 'skin' && r.item) target.ownedSkins = [...new Set([...(target.ownedSkins || []), r.item.id])];
        else if (r.type === 'allskins' && r.items) target.ownedSkins = [...new Set([...(target.ownedSkins || []), ...r.items.map(x => x.id)])];
        else if (r.type === 'accessory' && r.item) target.ownedAccessories = [...new Set([...(target.ownedAccessories || []), r.item.id])];
        else if (r.type === 'allaccessories' && r.items) target.ownedAccessories = [...new Set([...(target.ownedAccessories || []), ...r.items.map(x => x.id)])];
        else if (r.type === 'character' && r.charId) target.unlockedIds = [...new Set([...(target.unlockedIds || []), r.charId])];
        else if (r.type === 'killfx' && r.item) target.ownedKillFX = [...new Set([...(target.ownedKillFX || []), r.item.id])];
        else if (r.type === 'emote' && r.emoteId) target.ownedEmotes = [...new Set([...(target.ownedEmotes || []), r.emoteId])];
        return target;
      };
      next = applyReward(next, reward);
      // Premium Battle Pass grants the second reward on the same tier.
      if (next.battlePassPlus === true) next = applyReward(next, reward.premiumReward);
      saveProgress(next);
      return next;
    });
  };

  // Apply display mode — dark by default
  useEffect(() => {
    const mode = progress?.settings?.displayMode || 'dark';
    if (mode === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [progress?.settings?.displayMode]);

  // Apply UI Era theme — overrides primary/accent CSS variables with the selected era's palette
  useEffect(() => {
    const uiEra = progress?.settings?.uiEra || 'dynamic';
    if (uiEra === 'dynamic' || !uiEra) return; // keep default theme
    const era = ERAS.find(e => e.id === uiEra);
    if (!era) return;
    const root = document.documentElement;
    // Convert hex accent to HSL channels for the CSS variables
    const hexToHsl = (hex) => {
      const r = parseInt(hex.slice(1, 3), 16) / 255;
      const g = parseInt(hex.slice(3, 5), 16) / 255;
      const b = parseInt(hex.slice(5, 7), 16) / 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      let h, s, l = (max + min) / 2;
      if (max === min) { h = s = 0; }
      else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
      }
      return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
    };
    root.style.setProperty('--primary', hexToHsl(era.accent));
    root.style.setProperty('--accent', hexToHsl(era.accent));
    root.style.setProperty('--ring', hexToHsl(era.accent));
    root.style.setProperty('--sidebar-primary', hexToHsl(era.accent));
    return () => {
      // Restore defaults when uiEra changes back to dynamic
      root.style.removeProperty('--primary');
      root.style.removeProperty('--accent');
      root.style.removeProperty('--ring');
      root.style.removeProperty('--sidebar-primary');
    };
  }, [progress?.settings?.uiEra]);

  // Apply saved app theme on load — sets CSS variables so the chosen palette
  // persists across page reloads (not just when Settings is open).
  useEffect(() => {
    applyUiTheme(progress?.settings?.theme || 'default');
  }, [progress?.settings?.theme]);

  // Track total playtime + per-character mastery playtime (ANY game mode)
  const screenRef = useRef(screen);
  useEffect(() => { screenRef.current = screen; }, [screen]);
  const fightersRef = useRef(fighters);
  useEffect(() => { fightersRef.current = fighters; }, [fighters]);
  useEffect(() => {
    const t = setInterval(() => {
      const currentScreen = screenRef.current;
      const isGameScreen = ['fighting', 'soccer', 'sports', 'training', 'team', 'tutorial', 'lan', 'customrooms', 'sportslobby', 'battleroyale', 'grandcircuit', 'tournament', 'sandbox', 'combos'].includes(currentScreen);
      if (!isGameScreen) return;
      setProgress(prev => {
        let next = { ...prev, playtimeSeconds: (prev.playtimeSeconds || 0) + 30 };
        // Attribute playtime to the active fight character, or the favorite character
        const activeCharId = fightersRef.current?.p1 || prev.favoriteId || 'yellow';
        if (activeCharId) {
          next.charMastery = recordMasteryPlaytime(prev.charMastery || {}, activeCharId, 30);
        }
        saveProgress(next);
        return next;
      });
    }, 30000);
    return () => clearInterval(t);
  }, []);

  // Flush pending cloud save when the tab is hidden or closed so settings/progress persist
  useEffect(() => {
    const onVis = () => { if (document.visibilityState === 'hidden') flushCloudSave(); };
    const onHide = () => flushCloudSave();
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pagehide', onHide);
    window.addEventListener('beforeunload', onHide);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pagehide', onHide);
      window.removeEventListener('beforeunload', onHide);
    };
  }, []);

  const bumpTrophy = (type) => {
    setProgress(prev => {
      const tr = { ...(prev.trophies || { fight: 0, sport: 0 }) };
      tr[type] = (tr[type] || 0) + 1;
      const next = { ...prev, trophies: tr };
      saveProgress(next);
      return next;
    });
  };

  // Load the local profile first, then replace it with the signed-in Supabase
  // account profile. The auth listener updates the top bar immediately after
  // account creation or login.
  useEffect(() => {
    db.auth.me().then(u => {
      setUserProfile({ username: u.username || (u.full_name || (u.email || 'Player')).split('@')[0], title: u.profile_title || '' });
    }).catch(() => {});
    const applyCloudProfile = (user) => {
      if (!user) return;
      const meta = user.user_metadata || {};
      const username = meta.username || meta.full_name || (user.email || 'Player').split('@')[0];
      setUserProfile(prev => ({ ...prev, username }));
    };
    supabase.auth.getUser().then(({ data }) => applyCloudProfile(data.user)).catch(() => {});
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => applyCloudProfile(session?.user));
    return () => listener.subscription.unsubscribe();
  }, []);

  // Load custom character data for the fight engine
  useEffect(() => {
    db.auth.me().then(async (me) => {
      const chars = await db.entities.CustomCharacter.filter({ owner_user_id: me.id });
      const map = {};
      chars.forEach(c => {
        const cc = c.color || '#FF6600';
        // Defensive defaults — ensure every field the engine needs is present
        const stats = c.stats || { power: 6, speed: 6, defense: 6, utility: 6, control: 6 };
        const safeStats = {
          power: Math.min(10, Math.max(1, stats.power || 6)),
          speed: Math.min(10, Math.max(1, stats.speed || 6)),
          defense: Math.min(10, Math.max(1, stats.defense || 6)),
          utility: Math.min(10, Math.max(1, stats.utility || 6)),
          control: Math.min(10, Math.max(1, stats.control || 6)),
        };
        const abilities = c.abilities || {};
        const heavyAttack = abilities.heavyAttack || { name: 'Heavy Strike', damage: 20, knockback: 1.3, range: 170, duration: 22, color: cc, type: 'dash', desc: 'A powerful forward strike.' };
        const signatures = abilities.signatures || {
          side: { name: 'Side Slash', damage: 16, knockback: 1.0, range: 180, duration: 20, color: cc, type: 'dash', desc: 'A slashing attack.' },
          up: { name: 'Rising Strike', damage: 14, knockback: 1.2, range: 120, duration: 18, color: cc, type: 'launch', desc: 'An upward attack.' },
          down: { name: 'Ground Slam', damage: 18, knockback: 1.1, range: 150, duration: 22, color: cc, type: 'groundSlam', desc: 'A downward strike.' },
        };
        const superMove = abilities.superMove || { name: 'Custom Super', damage: 42, duration: 50, color: cc, desc: 'A devastating ultimate.' };
        map[`custom_${c.id}`] = {
          id: `custom_${c.id}`,
          name: c.name || 'Custom',
          color: cc,
          secondary_color: c.secondary_color || '#333333',
          title: c.title || 'The Custom',
          isSpirit: false,
          stats: safeStats,
          created_date: c.created_date || '',
          power: c.power_name || (c.power_effect?.name) || 'Custom Power',
          heavyAttack: { ...heavyAttack, color: heavyAttack.color || cc, knockback: heavyAttack.knockback ?? 1.3, damage: heavyAttack.damage ?? 20, range: heavyAttack.range ?? 170, duration: heavyAttack.duration ?? 22 },
          signatures: {
            side: { ...signatures.side, color: signatures.side?.color || cc, knockback: signatures.side?.knockback ?? 1.0, damage: signatures.side?.damage ?? 16, range: signatures.side?.range ?? 180, duration: signatures.side?.duration ?? 20 },
            up: { ...signatures.up, color: signatures.up?.color || cc, knockback: signatures.up?.knockback ?? 1.2, damage: signatures.up?.damage ?? 14, range: signatures.up?.range ?? 120, duration: signatures.up?.duration ?? 18 },
            down: { ...signatures.down, color: signatures.down?.color || cc, knockback: signatures.down?.knockback ?? 1.1, damage: signatures.down?.damage ?? 18, range: signatures.down?.range ?? 150, duration: signatures.down?.duration ?? 22 },
          },
          superMove: { ...superMove, color: superMove.color || cc, damage: superMove.damage ?? 42, duration: superMove.duration ?? 50 },
          appearance: c.appearance || null,
          power_effect: c.power_effect || null,
          isCustom: true,
        };
      });
      setCustomCharData(map);
      setCustomNumberMap(buildCustomNumberMap(map));
    }).catch(() => {});
  }, []);

  // ── Daily Reward: check on mount if the user hasn't claimed today ──
  useEffect(() => {
    const checkDailyReward = async () => {
      try {
        const { data: authData } = await supabase.auth.getUser().catch(() => ({ data: { user: null } }));
        const user = authData?.user || await db.auth.me().catch(() => null);
        if (!user) return;
        const existing = await db.entities.DailyReward.filter({ user_id: user.id });
        const today = new Date().toISOString().slice(0, 10);
        if (!existing[0] || existing[0].last_claim_date !== today) {
          setShowDailyReward(true);
        }
      } catch {}
    };
    checkDailyReward();
  }, []);

  // Match replay metadata is consumed by the automatic replay recorder.
  useEffect(() => {
    const active = ['fighting','soccer','sports','training','tutorial','team','sportslobby','onlinesports','onlinesportsmatch','battleroyale','onlinelobby','grandcircuit','partygrandcircuit','thetable','customrooms','lan','race','racegame','volleyball','dodgeball','banger','parkour','rockclimbing','rock-climbing','rockclimb','ziplining','zipline','capturetheflag','capture-the-flag'].includes(screen);
    const modeLabels = {
      fighting: 'Regular Fight', soccer: 'Soccer', sports: 'Sports', training: 'Training', tutorial: 'Tutorial Match', team: 'Team Battle',
      sportslobby: 'Online Sports', onlinesportsmatch: 'Online Sports Match', battleroyale: 'Battle Royale',
      onlinesports: 'Online Sports', onlinelobby: onlineMode === 'ranked' ? 'Ranked Fight' : 'Unranked Fight', grandcircuit: 'Grand Circuit', partygrandcircuit: 'Party Grand Circuit',
      thetable: 'The Table', customrooms: 'Custom Room', lan: 'LAN Play', race: 'Race', racegame: 'Race',
      volleyball: 'Volleyball', dodgeball: 'Dodgeball', banger: 'Banger', parkour: 'Parkour',
      rockclimbing: 'Rock Climbing', 'rock-climbing': 'Rock Climbing', rockclimb: 'Rock Climbing',
      ziplining: 'Ziplining', zipline: 'Ziplining', capturetheflag: 'Capture the Flag', 'capture-the-flag': 'Capture the Flag'
    };
    window.__e6MatchReplayMeta = active ? {
      mode: screen,
      modeLabel: modeLabels[screen] || screen,
      online: ['onlinelobby','sportslobby','onlinesports','onlinesportsmatch','battleroyale','partygrandcircuit','thetable','customrooms','race','racegame'].includes(screen),
      startedAt: Date.now(),
    } : null;
    return () => { if (window.__e6MatchReplayMeta?.mode === screen) window.__e6MatchReplayMeta = null; };
  }, [screen, onlineMode]);

  // Match replay recorder: attach to the actual game canvas only while a
  // match screen is active. This fixes replays not saving at all because the
  // recorder previously existed as a utility but was never started by Game.
  useEffect(() => {
    autoSaveReplayPreference.current = progress?.settings?.autoSaveMatchReplays !== false;
  }, [progress?.settings?.autoSaveMatchReplays]);

  useEffect(() => {
    const replayScreens = new Set([
       'fighting','soccer','sports','training','tutorial','team','sportslobby','onlinesports','volleyball','dodgeball','banger',
       'parkour','rockclimbing','rock-climbing','rockclimb','ziplining','zipline','capturetheflag','capture-the-flag','race','racegame',
       'onlinesportsmatch','battleroyale','onlinelobby','grandcircuit','partygrandcircuit',
      'customrooms','lan','story','custombattle','tournament','thetable'
    ]);
    let cancelled = false;
    let currentCanvas = null;
    let scanTimer = null;
    let gameplayWasActive = false;
    let recordCurrentMatch = false;

    const findGameCanvas = () => {
      const canvases = [...document.querySelectorAll('canvas[data-e6-game-canvas="true"]')];
      return canvases
        .filter(c => c.isConnected && c.width >= 240 && c.height >= 160 && c.getBoundingClientRect().width > 0 && c.getBoundingClientRect().height > 0)
        .sort((a,b) => (b.width*b.height) - (a.width*a.height))[0] || null;
    };

    const scan = async () => {
      if (cancelled) return;
      if (!replayScreens.has(screen)) {
        if (currentCanvas) {
          currentCanvas = null;
          await stopMatchReplay().catch(() => {});
        }
        gameplayWasActive = false;
        recordCurrentMatch = false;
        return;
      }
      // A mounted results canvas is not an active match. Stop once the
      // renderer reports completion and never restart against its frozen frame.
      if (window.__el6GameplayCaptureActive !== true) {
        if (currentCanvas) {
          currentCanvas = null;
          await stopMatchReplay().catch(() => {});
        }
        gameplayWasActive = false;
        recordCurrentMatch = false;
        return;
      }
      if (!gameplayWasActive) {
        gameplayWasActive = true;
        recordCurrentMatch = autoSaveReplayPreference.current;
      }
      // Apply a changed preference to the next match. A recording already in
      // progress is allowed to finish, but a new match will honor the toggle.
      if (!recordCurrentMatch) return;
      const canvas = findGameCanvas();
      if (!canvas) {
        if (currentCanvas) {
          currentCanvas = null;
          await stopMatchReplay().catch(() => {});
        }
        return;
      }
      if (canvas === currentCanvas) return;
      if (currentCanvas) await stopMatchReplay().catch(() => {});
      if (cancelled) return;
      const meta = window.__e6MatchReplayMeta || { mode: screen, modeLabel: screen };
      const started = startMatchReplay(canvas, meta);
      if (started) currentCanvas = canvas;
    };

    scan();
    scanTimer = setInterval(scan, 100);
    const observer = new MutationObserver(() => { scan(); });
    observer.observe(document.body, { childList: true, subtree: true });

    return () => {
      cancelled = true;
      if (scanTimer) clearInterval(scanTimer);
      observer.disconnect();
      currentCanvas = null;
      stopMatchReplay().catch(() => {});
    };
  }, [screen]);

  useEffect(() => {
    let timer = null;
    const announce = message => {
      setRecordingToast(message);
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => setRecordingToast(null), 7000);
    };
    const onSaved = () => announce({ ok: true, text: 'Match replay saved as an MP4. Open Clips & Replays to watch or download it.' });
    const onFailed = () => announce({ ok: false, text: 'Match replay could not be finalized. The match continued normally.' });
    window.addEventListener('replaySaved', onSaved);
    window.addEventListener('replaySaveFailed', onFailed);
    return () => {
      if (timer) window.clearTimeout(timer);
      window.removeEventListener('replaySaved', onSaved);
      window.removeEventListener('replaySaveFailed', onFailed);
    };
  }, []);

  // Track whether the chat screen is open (to suppress notifications while viewing)
  useEffect(() => { onChatScreenRef.current = screen === 'chat'; }, [screen]);

  // ── Chat notifications: poll conversations for new messages ──
  useEffect(() => {
    let me = null;
    let pollTimer = null;
    const poll = async () => {
      if (!me) { try { me = await db.auth.me(); } catch { return; } }
      try {
        const convs = await db.entities.ChatConversation.filter({});
        const myName = me.username || (me.full_name || (me.email || 'Player')).split('@')[0];
        const mine = convs.filter(c => c.member_ids && c.member_ids.includes(me.id));
        if (!chatInitRef.current) {
          mine.forEach(c => { if (c.last_message_at) chatSeenRef.current[c.id] = c.last_message_at; });
          chatInitRef.current = true;
          prevUnreadRef.current = 0;
          return;
        }
        let total = 0; let toastConv = null;
        mine.forEach(c => {
          if (c.last_message_at && c.last_message_at > (chatSeenRef.current[c.id] || '')) {
            total++;
            if (!toastConv) toastConv = c;
          }
        });
        setUnreadCount(total);
        if (total > prevUnreadRef.current && !onChatScreenRef.current && toastConv) {
          const name = toastConv.type === 'group' ? (toastConv.name || 'Group') : (toastConv.member_names?.find(n => n !== myName) || 'New DM');
          setChatToast({ name, text: toastConv.last_message });
          sfx.notification();
          setTimeout(() => setChatToast(null), 4000);
        }
        prevUnreadRef.current = total;
      } catch {}
    };
    poll();
    pollTimer = setInterval(poll, 5000);
    return () => { if (pollTimer) clearInterval(pollTimer); };
  }, []);

  const markChatSeen = (convId, lastAt) => {
    if (convId) chatSeenRef.current[convId] = lastAt || new Date().toISOString();
  };

  const acceptCommunityClanInvite = async (sessionId) => {
    if (!sessionId) return;
    if ((progressRef.current?.coins || 0) < 5000) { setChatToast({ name: 'Element 6', text: 'You need 5,000 tokens to accept this clan founding request.' }); setTimeout(() => setChatToast(null), 4500); return; }
    const spent = await spendClanTokens(5000);
    if (!spent) return;
    try {
      const { data, error } = await supabase.rpc('element6_pay_community_founding', { p_session_id: sessionId });
      if (error) throw error;
      setChatToast({ name: 'Element 6', text: data?.complete ? 'All three founders paid. The clan has been created!' : `Founding payment accepted (${data?.paid || 2}/3).` });
      sfx.notification();
      if (data?.complete) setTimeout(() => setScreen('clans'), 900);
    } catch (e) {
      addCoins(5000);
      setChatToast({ name: 'Element 6', text: e?.message || 'Could not accept the founding request.' });
      setTimeout(() => setChatToast(null), 5000);
    }
  };

  const handleChatTransfer = async (info) => {
    if (!info?.to) return;
    const give = info.give || {};
    try {
      if (info.kind === 'gift') {
        const { data, error } = await supabase.rpc('element6_create_gift', { p_to_user: info.to, p_give: { ...give, requestId: info.requestId } });
        if (error) throw error;
        if (!data?.transaction_id || data.status !== 'pending') throw new Error('The server did not confirm a pending gift offer.');
      }
      sfx.purchaseSuccess();
      return true;
    } catch (error) { sfx.warning(); throw error; }
  };

  const handleUsernameChange = ({ oldName, newName }) => {
    setUserProfile(prev => ({ ...prev, username: newName }));
    setUsernameToast({ oldName, newName });
    setTimeout(() => setUsernameToast(null), 5000);
  };

  const acceptMatchRequest = async (req) => {
    setMatchRequestToast(null);
    await db.entities.MatchRequest.update(req.id, { status: 'accepted' });
    // All match requests go to a custom room so both players can meet online
    setScreen('customrooms');
    sfx.notification();
  };

  const declineMatchRequest = async (req) => {
    setMatchRequestToast(null);
    await db.entities.MatchRequest.update(req.id, { status: 'declined' });
    sfx.click();
  };

  // Poll for incoming match requests
  useEffect(() => {
    let me = null;
    let seenIds = new Set();
    const poll = async () => {
      try {
        if (!me) me = await db.auth.me();
        const reqs = await db.entities.MatchRequest.filter({ to_user_id: me.id, status: 'pending' });
        const fresh = reqs.find(r => !seenIds.has(r.id));
        if (fresh) {
          seenIds.add(fresh.id);
          setMatchRequestToast(fresh);
          sfx.notification();
        }
        // Also check for declined responses to requests we sent
        const myDeclined = await db.entities.MatchRequest.filter({ from_user_id: me.id, status: 'declined' });
        const freshDecline = myDeclined.find(r => !seenIds.has(`d_${r.id}`));
        if (freshDecline) {
          seenIds.add(`d_${freshDecline.id}`);
          setChatToast({ name: ' Match Request', text: `${freshDecline.to_username} declined your ${freshDecline.sport} challenge.` });
          setTimeout(() => setChatToast(null), 4000);
        }
      } catch {}
    };
    poll();
    const t = setInterval(poll, 6000);
    return () => clearInterval(t);
  }, []);

  // Reset daily quests if needed
  useEffect(() => {
    if (needsDailyReset(progress?.dailyQuests?.dateKey)) {
      const todayKey = getTodayKey();
      setProgress(prev => {
        const next = {
          ...prev,
          dailyQuests: { dateKey: todayKey, quests: generateDailyQuests(todayKey), claimed: [], dailyStats: { _total: { sigs: 0, heavies: 0, powers: 0, supers: 0, distance: 0, wins: 0 } } },
        };
        saveProgress(next);
        return next;
      });
    }
  }, []);

  // Flow: mode selection, fighter selection, map selection, then the match.
  const handleModePick = (mode) => {
    if (mode === 'custom') { setScreen('custombattle'); return; }
    if (mode === 'tournament') { setScreen('tournament'); return; }
    if (mode === 'grandcircuit') { setScreen('grandcircuit'); return; }
    if (mode === 'team') { setScreen('team'); return; }
    if (mode === 'shapeshift') { setPending({ mode }); setScreen('shapeshiftSelect'); return; }
    const mobileMode = progress?.settings?.mobileMode === true;
    if (mobileMode && (mode === 'onlineranked' || mode === 'onlineunranked')) {
      alert('Mobile Mode is ON\n\nOnline multiplayer is restricted in Mobile Mode. Use LAN Play for multiplayer.');
      return;
    }
    if (mode === 'onlineranked') { setOnlineMode('ranked'); setScreen('onlinelobby'); return; }
    if (mode === 'onlineunranked') { setOnlineMode('unranked'); setScreen('onlinelobby'); return; }
    setPending({ mode }); setScreen('charSelect');
  };
  const handleCharSelect = (...rawArgs) => {
    // Keep the match-config payload at a stable position even when a sport or
    // team selector sends additional character picks for P3 and beyond.
    const lastArg = rawArgs[rawArgs.length - 1];
    const matchConfig = lastArg?.__matchConfig ? lastArg.config : null;
    if (lastArg?.__matchConfig) rawArgs.pop();
    const shikigamiOverride = rawArgs.pop();
    const extraCharacterPicks = rawArgs.slice(6).filter(Boolean);
    const [p1, p2, isCPU, difficulty, p1Element, p2Element] = rawArgs;
    // Match Settings is available on every character-select screen. If the player
    // changes from a local fight variant to a standalone mode, route into that
    // mode's real screen instead of silently starting the old fight mode.
    const selectedMatchType = matchConfig?.mode;
    if (selectedMatchType && selectedMatchType !== 'Fight') {
      const standaloneRoutes = {
        'Ranked': () => { setOnlineMode('ranked'); setScreen('onlinelobby'); },
        'Unranked Fight': () => { setOnlineMode('unranked'); setScreen('onlinelobby'); },
        'Tournament': () => setScreen('tournament'),
        'Grand Circuit': () => setScreen('grandcircuit'),
        'The Table': () => setScreen('thetable'),
        'Battle Royale': () => setScreen('battleroyale'),
        'Custom Rooms': () => { setCustomRoomMode('fight'); setScreen('customrooms'); },
        'Party': () => setScreen('party'),
        'LAN Play': () => setScreen('lan'),
        'Soccer': () => setScreen('soccer'),
        'Volleyball': () => { initialSportRouteRef.current = 'volleyball'; setScreen('sports'); },
        'Parkour': () => { initialSportRouteRef.current = 'parkour'; setScreen('sports'); },
        'Rock Climbing': () => { initialSportRouteRef.current = 'rockclimb'; setScreen('sports'); },
        'CTF': () => { initialSportRouteRef.current = 'ctf'; setScreen('sports'); },
        'Dodgeball': () => { initialSportRouteRef.current = 'dodgeball'; setScreen('sports'); },
        'Ziplining': () => { initialSportRouteRef.current = 'zipline'; setScreen('sports'); },
        'Banger': () => { initialSportRouteRef.current = 'banger'; setScreen('sports'); },
        'Soccer Ranked': () => { setOnlineSport('soccer'); setScreen('onlinesports'); },
        'Soccer Online': () => { setOnlineSport('soccer'); setScreen('onlinesports'); },
        'Volleyball 2v2 Online': () => { setOnlineSport('volleyball'); setScreen('onlinesports'); },
        'Volleyball 1v1 Ranked': () => { setOnlineSport('volleyball'); setScreen('onlinesports'); },
        'Dodgeball Ranked': () => { setOnlineSport('dodgeball'); setScreen('onlinesports'); },
        'Dodgeball Online': () => { setOnlineSport('dodgeball'); setScreen('onlinesports'); },
        'Banger 3v3 Online': () => { setOnlineSport('banger'); setScreen('onlinesports'); },
      };
      const route = standaloneRoutes[selectedMatchType];
      if (route) { route(); return; }
    }
    // Evil is banned from ranked and challenge modes
    const isEvilChar = (id) => id === 'evil' || ALL.find(c => c.id === id)?.baseCharId === 'evil';
    const isBotRankedMatch = matchConfig?.mode === 'Fight' ? matchConfig.fightVariant === 'Bot Ranked' : pending?.mode === 'ranked';
    const isChallengeMatch = matchConfig?.mode === 'Fight' ? matchConfig.fightVariant === 'Challenge' : pending?.mode === 'challenge';
    if ((isBotRankedMatch || isChallengeMatch) && (isEvilChar(p1) || isEvilChar(p2))) {
      return; // silently reject
    }
    let resolvedDifficulty = difficulty;
    if (isBotRankedMatch) {
      // Bot Ranked difficulty scales relative to the player's rating.
      const elo = progress.rankedRating || 1000;
      resolvedDifficulty = elo >= 2400 ? 'honored' : elo >= 2100 ? 'insane' : elo >= 1800 ? 'hard'
        : elo >= 1550 ? 'pro' : elo >= 1300 ? 'regular' : elo >= 1100 ? 'amateur'
        : elo >= 950 ? 'easy' : elo >= 800 ? 'beginner' : 'newcomer';
    }
    // Match Settings' Fight variant must control the simulation that launches,
    // not merely the label shown in the selector.
    const variantModes = {
      'Regular': 'regular', 'Timed': 'time', 'HP Battle': 'hp', 'Super': 'superonly',
      'Sudden Death': 'sudden', 'Bot Ranked': 'ranked', 'Coin': 'coin',
      'Split City Brawl': 'brawl', 'Challenge': 'challenge',
      'Low Gravity': 'lowgravity', 'Bot Battle': 'botbattle', '2v2': 'team', 'Shapeshift': 'shapeshift',
    };
    const selectedMode = matchConfig?.mode === 'Fight'
      ? (variantModes[matchConfig.fightVariant] || pending?.mode)
      : matchConfig?.mode === 'Ranked' ? 'ranked'
      : matchConfig?.mode === 'Unranked Fight' ? 'regular'
      : pending?.mode;
    const playerControls = Array.isArray(matchConfig?.slots) ? matchConfig.slots.map(slot => ({ ...slot })) : null;
    const isLocalFight = matchConfig?.mode === 'Fight';
    const matchHandicaps = isLocalFight && matchConfig?.handicapsEnabled
      ? { enabled: true, players: Array.from({ length: 8 }, (_, i) => ({ damageDealt: 100, damageTaken: 100, knockback: 100, movementSpeed: 100, jumpHeight: 100, ...(matchConfig?.handicaps?.[i] || {}) })) }
      : { enabled: false, players: [] };
    const ruleValues = matchConfig?.localRules || {};
    const hasPhysicsMods = ['gravity','jumpHeight','movementSpeed'].some(k => Number(ruleValues[k] ?? 100) !== 100) || ['infiniteJumps','infiniteStocks','infiniteHP','infinitePower'].some(k => !!ruleValues[k]);
    const localRules = isLocalFight ? { stocks: Number(ruleValues.stocks ?? 3), matchTime: Number(ruleValues.matchTime ?? 240), startingDamage: Number(ruleValues.startingDamage ?? 0), teamBattle: Boolean(matchConfig?.teamBattle), teamDamage: matchConfig?.teamDamage !== false, mods: hasPhysicsMods ? { gravity: Number(ruleValues.gravity ?? 100) / 100, jumpHeight: Number(ruleValues.jumpHeight ?? 100) / 100, movementSpeed: Number(ruleValues.movementSpeed ?? 100) / 100, infiniteJumps: !!ruleValues.infiniteJumps, infiniteStocks: !!ruleValues.infiniteStocks, infiniteHP: !!ruleValues.infiniteHP, infinitePower: !!ruleValues.infinitePower } : null } : null;
    // Regular Battle's multi-fighter rules use the existing eight-fighter
    // custom-battle simulation. PlatformFighter remains the two-player path.
    if (matchConfig?.mode === 'Fight' && matchConfig.fightVariant === 'Regular' && Number(matchConfig.slotCount) > 2) {
      const selectedCharacters = [p1, p2, ...extraCharacterPicks];
      const slots = matchConfig.slots || [];
      const count = Math.max(2, Math.min(8, Number(matchConfig.slotCount) || 2));
      const players = Array.from({ length: count }, (_, index) => ({
        char: selectedCharacters[index] || (index === 0 ? p1 : p2),
        type: slots[index]?.kind === 'player' && index < 2 ? 'human' : 'cpu',
        difficulty: resolvedDifficulty,
      }));
      const launchConfig = {
        players,
        numHumans: Math.max(1, Math.min(2, players.filter(player => player.type === 'human').length)),
        mapId: 'splitcity',
        matchTime: Number(ruleValues.matchTime ?? 240),
        stocks: Number(ruleValues.stocks ?? 3),
        startingDamage: Number(ruleValues.startingDamage ?? 0),
        teamBattle: Boolean(matchConfig?.teamBattle),
        teamDamage: matchConfig?.teamDamage !== false,
        teamAssignments: Array.from({ length: count }, (_, index) => index % 2),
        defaultCPUDifficulty: resolvedDifficulty,
      };
      setPending(prev => ({ ...prev, mode: 'regular', multiFighterSetup: launchConfig, playerControls, localRules }));
      setScreen('mapSelect');
      return;
    }
    if (selectedMode === 'shapeshift') {
      setPending(prev => ({ ...prev, mode: 'shapeshift', p1, p2, p1Element, p2Element, matchHandicaps, localRules }));
      setScreen('shapeshiftSelect');
      return;
    }
    if (selectedMode === 'team') {
      const teamFormat = matchConfig?.slots?.[1]?.kind === 'player' ? 'pp_cc' : matchConfig?.slots?.[2]?.kind === 'player' ? 'pc_pc' : 'pc_cc';
      setPending(prev => ({ ...prev, mode: 'team', p1, p2, teamPicks: [p1, p2, ...extraCharacterPicks].slice(0, 4), teamFormat, teamDamage: matchConfig?.teamDamage !== false, isCPU, difficulty: resolvedDifficulty, p1Element, p2Element, matchHandicaps, localRules }));
      setScreen('team');
      return;
    }
    // Brawl: skip map select, force Split City
    if (selectedMode === 'brawl') {
      setFighters({ p1, p2, isCPU, map: 'splitcity', difficulty: resolvedDifficulty, gameMode: 'brawl', playerControls, matchHandicaps, localRules, customPlatforms: [{ x: 40, y: 620, w: 1200, h: 48 }], p1Element, p2Element, shikigamiOverride: shikigamiOverride || null });
      setScreen('loading');
      return;
    }
    setPending(prev => ({ ...prev, mode: selectedMode, p1, p2, isCPU, difficulty: resolvedDifficulty, p1Element, p2Element, shikigamiOverride: shikigamiOverride || null, playerControls, matchHandicaps, localRules }));
    setScreen('mapSelect');
  };
  // Shapeshift: receive 3-character teams for P1 (and P2 if human), then go to map select
  const handleShapeshiftSelect = (p1Team, p2Team, p2IsCPU, difficulty, p1Element, p2Element) => {
    setPending(prev => ({ ...prev, p1: p1Team[0], p2: p2Team[0], isCPU: p2IsCPU, difficulty, p1Element, p2Element, p1Team, p2Team, shapeshiftMode: true }));
    setScreen('mapSelect');
  };
  const handleMapPick = (map) => {
    let customPlatforms = null;
    let customSpawnPoints = null;
    let customHazards = null;
    let customObjects = null;
    let customStageConfig = null;
    let resolvedMap = map;
    if (map && map.startsWith('custom_')) {
      const idx = parseInt(map.split('_')[1], 10);
      const rawStage = progress.customStages?.[idx];
      const stage = Array.isArray(rawStage)
        ? { platforms: rawStage }
        : (rawStage && typeof rawStage === 'object' ? rawStage : null);

      // Pass the COMPLETE stage object into the match. Do not reduce a custom
      // stage to its platform array here: materials, platform motion,
      // destroyable flags, hazards, items, spawns, backdrop, camera settings,
      // and KO-perimeter settings all belong to the stage definition.
      const finite = (v, fallback = 0) => Number.isFinite(Number(v)) ? Number(v) : fallback;
      const safeMotion = (m) => m && typeof m === 'object' ? { ...m, distance: finite(m.distance, 0), speed: finite(m.speed, 0), chain: Array.isArray(m.chain) ? m.chain.slice(0,10).map(step => ({ ...step, distance: finite(step?.distance, 0), speed: finite(step?.speed, 0) })) : m.chain } : null;
      customPlatforms = Array.isArray(stage?.platforms)
        ? stage.platforms.map(p => ({
            ...p,
            x: finite(p?.x), y: finite(p?.y), w: Math.max(1, finite(p?.w, 40)), h: Math.max(1, finite(p?.h, 18)),
            move: safeMotion(p?.move), motion: safeMotion(p?.motion),
          })).filter(p => Number.isFinite(p.x) && Number.isFinite(p.y) && p.w > 0 && p.h > 0)
        : (Array.isArray(progress.customStage) ? progress.customStage.map(p => ({ ...p })) : null);
      customSpawnPoints = Array.isArray(stage?.spawnPoints) ? stage.spawnPoints.slice(0,4).map(sp => ({ ...sp, x: finite(sp?.x), y: finite(sp?.y) })) : null;
      customHazards = Array.isArray(stage?.hazards) ? stage.hazards.map(h => ({ ...h, x: finite(h?.x), y: finite(h?.y), w: Math.max(1, finite(h?.w, 40)), h: Math.max(1, finite(h?.h, 40)), move: safeMotion(h?.move), motion: safeMotion(h?.motion) })).filter(h => h.type) : null;
      customObjects = Array.isArray(stage?.objects) ? stage.objects.map(o => ({ ...o, x: finite(o?.x), y: finite(o?.y), w: Math.max(1, finite(o?.w, 24)), h: Math.max(1, finite(o?.h, 24)) })).filter(o => o.type) : null;
      customStageConfig = stage || null;
      resolvedMap = 'custom';
    }
    if (pending?.multiFighterSetup) {
      const customStageIdx = typeof map === 'string' && map.startsWith('custom_') ? Number.parseInt(map.slice(7), 10) : null;
      setCustomBattleLaunchConfig({
        ...pending.multiFighterSetup,
        mapId: resolvedMap === 'custom' ? 'splitcity' : resolvedMap,
        customStageIdx: Number.isInteger(customStageIdx) ? customStageIdx : null,
      });
      setScreen('custombattle');
      return;
    }
    // Ranked: generate random accessories + skin for P2
    let rankedAccessories = null, rankedSkins = null;
    if (pending?.mode === 'ranked') {
      const p2Id = pending.p2;
      const availAccs = accessoriesFor(p2Id).filter(a => !a.id.startsWith('jersey_'));
      rankedAccessories = {};
      if (availAccs.length > 0 && Math.random() < 0.6) {
        rankedAccessories[p2Id] = availAccs[Math.floor(Math.random() * availAccs.length)].id;
      }
      const availSkins = skinsForChar(p2Id);
      rankedSkins = {};
      if (availSkins.length > 0 && Math.random() < 0.5) {
        rankedSkins[p2Id] = availSkins[Math.floor(Math.random() * availSkins.length)].id;
      }
    }
    setFighters({ p1: pending.p1, p2: pending.p2, isCPU: pending.isCPU, map: resolvedMap, difficulty: pending.difficulty, gameMode: pending.mode, customPlatforms, customSpawnPoints, customHazards, customObjects, customStageConfig, stageCamera: customStageConfig?.stageCamera || null, killPerimeter: customStageConfig?.killPerimeter || null, rankedAccessories, rankedSkins, p1Element: pending.p1Element || 'basic', p2Element: pending.p2Element || 'basic', shikigamiOverride: pending.shikigamiOverride || null, playerControls: pending.playerControls || null, matchHandicaps: pending.matchHandicaps || { enabled: false, players: [] }, localRules: pending.localRules || null, p1Team: pending.p1Team || null, p2Team: pending.p2Team || null, shapeshiftMode: pending.shapeshiftMode || false });
    setScreen('loading');
  };

  // Shared per-match award routine. Used by both the in-game Rematch button
  // (onAward — pays out immediately so progress is never lost mid-session) and
  // handleFightEnd (onEnd — pays the final match, then shows the rewards screen).
  const awardFightMatch = (m) => {
    if (!fighters || !m || m.p1Won === null || m.p1Won === undefined) return { reward: 0, xp: 0 };
    const usedEvil = fighters.p1 === 'evil' || fighters.p2 === 'evil';
    const isPvP = !fighters.isCPU;
    const activeEvent = getActiveEvent();
    const won = m.p1Won === true;
    let reward = usedEvil ? 0 : (won ? 10 : 3);
    if (fighters.gameMode === 'botbattle') reward = 0;
    if (won && fighters.gameMode === 'ranked' && !usedEvil) reward += 25;
    if (won && fighters.gameMode === 'sudden' && !usedEvil) reward += 15;
    if (won && fighters.gameMode === 'superonly' && !usedEvil) reward += 15;
    if (won && fighters.gameMode === 'hp' && !usedEvil) reward += 10;
    if (fighters.gameMode === 'coin' && !usedEvil) reward += (m.stats?.coins || 0);
    if (won && fighters.gameMode === 'challenge' && !usedEvil) reward += 40;
    if (won && fighters.gameMode === 'brawl' && !usedEvil) reward += 15;
    // Match tokens are intentionally disabled. Rewards come only from Daily Rewards and Clan rewards.
    recordFightResult(fighters.p1, m.stats || {}, won, m.moveStats);
    const clanMode = fighters.gameMode === 'regular' ? 'offline_regularbattle' : fighters.gameMode === 'ranked' ? 'bot_ranked' : fighters.gameMode === 'time' ? 'time_battle' : null;
    if (clanMode) {
      supabase.auth.getUser().then(({ data }) => {
        if (!data?.user?.id) return;
        const matchId = `fight_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        recordClanMatchActivity({ supabase, userId: data.user.id, mode: clanMode, matchId, result: won ? 'win' : 'loss' }).catch(() => {});
      }).catch(() => {});
    }
    const xpGained = calculateBattleXP(fighters.difficulty, won, isPvP);
    award2027EventXp(fighters);
    // Track daily quest stats
    const stats = m.stats || {};
    setProgress(prev => {
      if (!prev.dailyQuests) return prev;
      const dq = { ...prev.dailyQuests };
      dq.dailyStats = dq.dailyStats || {};
      dq.dailyStats._total = dq.dailyStats._total || {};
      const total = dq.dailyStats._total;
      total.heavies = (total.heavies || 0) + (stats.heavies || 0);
      total.powers = (total.powers || 0) + (stats.powers || 0);
      total.supers = (total.supers || 0) + (stats.supers || 0);
      total.distance = (total.distance || 0) + (stats.distance || 0);
      total.hits = (total.hits || 0) + (stats.hits || 0);
      total.kills = (total.kills || 0) + (stats.kills || 0);
      total.deaths = (total.deaths || 0) + (stats.deaths || 0);
      total.matches = (total.matches || 0) + 1;
      if (won) total.wins = (total.wins || 0) + 1;
      if (m.moveStats) {
        for (const v of Object.values(m.moveStats)) {
          total.sigs = (total.sigs || 0) + (v.sig || 0) + (v.recovery || 0);
          total.signatureKOs = (total.signatureKOs || 0) + (v.signatureKOs || 0);
          total.groundPoundKOs = (total.groundPoundKOs || 0) + (v.groundPoundKOs || 0);
          total.groundPounds = (total.groundPounds || 0) + (v.groundPound || 0);
          total.downHeavies = (total.downHeavies || 0) + (v.downHeavy || 0);
          total.aerials = (total.aerials || 0) + (v.aerial || 0);
          total.recoveries = (total.recoveries || 0) + (v.recovery || 0);
          total.emoteBeforeMove = (total.emoteBeforeMove || 0) + (v.emoteBeforeMove || 0);
        }
      }
      const next = { ...prev, dailyQuests: dq };
      saveProgress(next);
      return next;
    });
    // Ranked ELO — no change if Evil used
    if (fighters.gameMode === 'ranked' && !usedEvil) {
      setProgress(prev => {
        const elo = prev.rankedRating || 1000;
        const change = won ? 25 : -15;
        const nextElo = Math.max(0, elo + change);
        const next = { ...prev, rankedRating: nextElo };
        saveProgress(next);
        return next;
      });
    }
    // Event XP — earn toward active event battle pass
    if (activeEvent && xpGained > 0 && !getActive2027BattlePass(new Date()) && !getActive2027Holiday(new Date())) {
      setProgress(prev => {
        const eventProgress = { ...(prev.eventProgress || {}) };
        const ep = { ...(eventProgress[activeEvent.id] || { xp: 0, claimedTiers: [] }) };
        ep.xp = (ep.xp || 0) + xpGained;
        eventProgress[activeEvent.id] = ep;
        const next = { ...prev, eventProgress };
        saveProgress(next);
        return next;
      });
    }
    updateLeaderboard('fight', m, xpGained);
    try {
      const hist = JSON.parse(localStorage.getItem('element6_matchHistory') || '[]');
      hist.unshift({
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        mode: 'Fight',
        p1: ALL.find(c => c.id === fighters.p1)?.name || fighters.p1,
        p2: ALL.find(c => c.id === fighters.p2)?.name || fighters.p2,
        result: m.p1Won === true ? 'WIN' : 'LOSS',
        score: `${m.stats?.wins || 0} wins`,
        xp: xpGained,
      });
      localStorage.setItem('element6_matchHistory', JSON.stringify(hist.slice(0, 10)));
    } catch {}
    return { reward, xp: xpGained };
  };

  // Shared award routine for the 5 new sports (soccer has its own inline handler).
  const awardSportMatch = (sport, result) => {
    if (!result || result.p1Won === null || result.p1Won === undefined) return;
    const won = result.p1Won === true;
    const xp = 0;
    const seasonStats = result.soccerStats?.p1 || result.stats || {};
    award2027EventXp(result);
    // Match tokens/XP are intentionally disabled. Keep leaderboard/stat tracking below.
    const clanSportMode = ({
      soccer: result.online ? 'soccer_online' : 'soccer_offline',
      volleyball: result.online ? 'volleyball_online' : 'volleyball_offline',
      dodgeball: result.online ? 'dodgeball_online' : 'dodgeball_offline',
      banger: result.online ? 'banger_online' : null,
    })[sport];
    if (clanSportMode) {
      supabase.auth.getUser().then(({ data }) => {
        if (!data?.user?.id) return;
        const matchId = result.matchId || `${sport}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        recordClanMatchActivity({ supabase, userId: data.user.id, mode: clanSportMode, matchId, result: won ? 'win' : 'loss' }).catch(() => {});
      }).catch(() => {});
    }
    // No per-match reward for the second player either.
    // Mastery: award wins for any game mode
    if (won) {
      setProgress(prev => {
        const next = { ...prev, charMastery: recordMasteryWin(prev.charMastery || {}, result.p1CharId || progress.favoriteId || 'yellow') };
        saveProgress(next); return next;
      });
    }
    updateLeaderboard(sport, result, xp);
    try {
      const hist = JSON.parse(localStorage.getItem('element6_matchHistory') || '[]');
      hist.unshift({
        date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        mode: sport.charAt(0).toUpperCase() + sport.slice(1),
        p1: ALL.find(c => c.id === (result.p1CharId || progress.favoriteId || 'yellow'))?.name || 'P1',
        p2: ALL.find(c => c.id === result.p2CharId)?.name || 'P2',
        result: won ? 'WIN' : 'LOSS',
        score: result.tournamentWon ? 'Tournament Win' : (won ? 'Win' : 'Loss'),
        xp,
      });
      localStorage.setItem('element6_matchHistory', JSON.stringify(hist.slice(0, 10)));
    } catch {}
  };

  const handleFightEnd = (result) => {
    if (!fighters) { setFighters(null); setScreen('menu'); return; }
    const isPvP = !fighters.isCPU;
    const preBattleLevel = getCharLevelData(progressRef.current, fighters.p1);

    // Collect completed matches — supports accumulated rematches
    const matches = (result && Array.isArray(result.accumulatedMatches) && result.accumulatedMatches.length > 0)
      ? result.accumulatedMatches.filter(m => m && m.p1Won !== null && m.p1Won !== undefined)
      : (result && result.p1Won !== null && result.p1Won !== undefined ? [result] : []);

    if (matches.length === 0) { setFighters(null); setScreen('menu'); return; }

    let totalReward = 0;
    let totalXP = 0;
    matches.forEach((m) => {
      const { reward, xp } = awardFightMatch(m);
      totalReward += reward;
      totalXP += xp;
    });

    // Aggregate stats across all accumulated rematches so the rewards screen
    // reflects the full session, not just the final match.
    const aggStats = { distance: 0, supers: 0, powers: 0, heavies: 0, hits: 0, superHits: 0, heavyHits: 0, kills: 0, deaths: 0, coins: 0 };
    const aggP2 = { distance: 0, supers: 0, powers: 0, heavies: 0, hits: 0, superHits: 0, heavyHits: 0, kills: 0, deaths: 0, coins: 0 };
    const aggMove = {};
    let p1Wins = 0;
    matches.forEach(m => {
      const s = m.stats || {};
      for (const k of Object.keys(aggStats)) aggStats[k] += s[k] || 0;
      const s2 = m.p2Stats || {};
      for (const k of Object.keys(aggP2)) aggP2[k] += s2[k] || 0;
      if (m.moveStats) { for (const [k, v] of Object.entries(m.moveStats)) aggMove[k] = (aggMove[k] || 0) + (v || 0); }
      if (m.p1Won === true) p1Wins++;
    });
    const aggregatedResult = {
      p1Won: matches.length > 1 ? (p1Wins >= matches.length - p1Wins ? true : false) : matches[0].p1Won,
      stats: aggStats,
      p2Stats: aggP2,
      moveStats: aggMove,
      p2Char: fighters.p2,
    };
    setBattleResult({
      charId: fighters.p1,
      p2CharId: fighters.p2,
      result: aggregatedResult,
      difficulty: fighters.difficulty,
      gameMode: fighters.gameMode,
      isPlayerVsPlayer: isPvP,
      preBattleLevel,
      coinsEarned: totalReward,
      totalXP,
      matchCount: matches.length,
    });

    // ── Record Honored Bot matches for global tracking (1v1 vs honored bot in regular battle) ──
    if (fighters.isCPU && fighters.difficulty === 'honored' && (fighters.gameMode === 'regular' || fighters.gameMode === 'ranked')) {
      db.auth.me().then(user => {
        if (!user) return;
        const p1Char = ALL.find(c => c.id === fighters.p1);
        const p2Char = ALL.find(c => c.id === fighters.p2);
        matches.forEach(m => {
          db.entities.HonoredBotMatch.create({
            user_id: user.id,
            username: userProfile.username || (user.full_name || 'Player'),
            char_id: fighters.p1,
            char_name: p1Char?.name || fighters.p1,
            bot_char_id: fighters.p2,
            bot_char_name: p2Char?.name || fighters.p2,
            winner: m.p1Won === true ? 'player' : 'bot',
            player_stocks: m.stats?.p1Stocks ?? m.p1Stocks ?? (m.p1Won === true ? 1 : 0),
            bot_stocks: m.stats?.p2Stocks ?? m.p2Stocks ?? (m.p1Won === false ? 1 : 0),
            match_duration_seconds: m.stats?.duration ?? m.duration ?? 0,
          }).catch(() => {});
        });
      }).catch(() => {});
    }

    const _winCharId = fighters.p1;
    setFighters(null);
    if (aggregatedResult.p1Won === true) {
      setWinData({ charId: _winCharId, customCharsData: customCharData });
      setScreen('winscreen');
    } else {
      setScreen('rewards');
    }
  };

  const handleDeleteCustomStage = (idx) => {
    setProgress(prev => {
      const list = [...(prev.customStages || [])];
      list.splice(idx, 1);
      const next = { ...prev, customStages: list, customStage: list[0]?.platforms || null };
      saveProgress(next);
      return next;
    });
  };

  const handleSaveCustomStage = (stageData) => {
    const platforms = stageData.platforms || stageData;
    const freehandStrokes = (Array.isArray(stageData.freehandStrokes) ? stageData.freehandStrokes : [])
      .map(stroke => sanitizeFreehandStroke(stroke))
      .filter(Boolean)
      .slice(0, 64);
    const name = stageData.name || 'Custom Stage';
    const icon = 'map';
    const spawnPoints = stageData.spawnPoints || null;
    const backdrop = stageData.backdrop || null;
    const hazards = stageData.hazards || null;
    const objects = stageData.objects || null;
    const killPerimeter = stageData.killPerimeter || null;
    const stageCamera = stageData.stageCamera || null;
    const cameraZoom = stageData.cameraZoom || stageCamera?.zoom || 1;
    const cameraMotion = stageData.cameraMotion || stageCamera?.motion || null;
    const editIdx = stageData._editingIndex;
    const downloaded = !!stageData.downloaded;
    const originalOwnerId = stageData.originalOwnerId || null;
    setProgress(prev => {
      const list = [...(prev.customStages || [])];
      if (editIdx != null && editIdx >= 0 && editIdx < list.length) {
        // Editing an existing stage — update in place (no duplicate)
        list[editIdx] = { platforms, freehandStrokes, name, icon, spawnPoints, backdrop, hazards, objects, killPerimeter, stageCamera, cameraZoom, cameraMotion, downloaded, originalOwnerId };
      } else {
        if (list.length >= 10) list.shift(); // max 10 stages (includes downloads)
        list.push({ platforms, freehandStrokes, name, icon, spawnPoints, backdrop, hazards, objects, killPerimeter, stageCamera, cameraZoom, cameraMotion, downloaded, originalOwnerId });
      }
      const next = { ...prev, customStages: list, customStage: platforms };
      saveProgress(next);
      return next;
    });
    setScreen('menu');
  };

  const customStagesList = (progress.customStages || []).map(s => s.platforms || s);
  const useUnifiedUi = !UI_REDESIGN_EXEMPT_SCREENS.has(screen);
  const screenDesignFamily = SCREEN_DESIGN_FAMILY[screen] || 'arena';
  const screenDesignStyle = { '--e6-screen-accent': SCREEN_DESIGN_COLORS[screenDesignFamily] || SCREEN_DESIGN_COLORS.arena };

  return (
    <div
      className="e6-app-shell min-h-screen flex flex-col items-center justify-start p-4 relative overflow-y-auto"
    >
      <div className="e6-universal-backdrop" style={{ '--e6-shared-backdrop': `url("${DEFAULT_SPLIT_CITY_BACKDROP}")` }} aria-hidden="true" />
      {screenTransition && <div key={`${screenTransition.id}-${screenTransition.phase}`} aria-hidden="true" className={`e6-screen-transition e6-screen-transition--${screenTransition.kind} e6-screen-transition--${screenTransition.phase}`} />}
      <ControllerTextEntry />
      <UsernamePrompt onSet={(name) => setUserProfile(prev => ({ ...prev, username: name }))} />
      {screen !== 'menu' && <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {Array.from({ length: (progress.settings?.bgParticleDensity ?? 30) }).map((_, i) => (
          <div key={i} className="absolute rounded-full animate-pulse" style={{
            left: `${(i * 137.5) % 100}%`, top: `${(i * 79.3) % 100}%`,
            width: `${1 + (i % 3)}px`, height: `${1 + (i % 3)}px`,
            backgroundColor: [eventColor, '#4488FF', '#FF44AA', '#FFD700'][i % 4],
            opacity: 0.25 + (i % 5) * 0.05,
            animationDelay: `${(i * 0.4) % 3}s`, animationDuration: `${2 + (i % 4)}s`,
          }} />
        ))}
      </div>}

      <GameScreenErrorBoundary key={screen} screen={screen} onBack={goBack}>
      <div
        className={`relative z-10 w-full flex flex-col items-center my-auto${useUnifiedUi ? ' e6-unified-ui' : ''}`}
        data-e6-screen={screen}
        data-e6-screen-family={screenDesignFamily}
        style={screenDesignStyle}
        inert={accountLoadStatus === 'checking' || accountLoadStatus === 'loading' || accountLoadStatus === 'resetting' || accountLoadStatus === 'error'}
      >
        {tokenFlash && (
          <div className="e6-global-toast fixed top-4 right-4 z-50 bg-accent text-accent-foreground px-4 py-2 rounded-lg font-heading text-sm shadow-2xl animate-pulse">
            +{formatNumber(tokenFlash)} <GameIcon icon="star" size={14} /> Element 6 Tokens!
          </div>
        )}
        {storyRewardToast && (
          <div className="e6-global-toast fixed top-4 left-4 z-50 bg-card border-2 border-accent rounded-lg px-5 py-4 shadow-2xl max-w-sm">
            <div className="flex justify-between items-start mb-2">
              <p className="font-heading text-sm text-accent"><GameIcon icon="trophy" size={14} /> STORY COMPLETE!</p>
              <button onClick={() => setStoryRewardToast(null)} className="text-muted-foreground hover:text-foreground text-xs ml-2"><GameIcon icon="close" size={14} /></button>
            </div>
            <div className="space-y-1 text-xs font-body">
              <p className="text-foreground"><span className="text-muted-foreground">Characters:</span> <span className="text-accent font-heading">{storyRewardToast.chars.join(', ')}</span></p>
              <p className="text-foreground"><span className="text-muted-foreground">Skins:</span> <span className="text-primary font-heading">{storyRewardToast.skins.join(', ') || 'None'}</span></p>
              <p className="text-muted-foreground">+ Headband, Gloves, Shoes & Cape for each!</p>
            </div>
          </div>
        )}
        <GlobalNotifications settings={progress.settings || {}} />
        {recordingToast && (
          <div role="status" aria-live="polite" className={`e6-global-toast fixed top-4 left-1/2 -translate-x-1/2 z-[100] rounded-xl border px-4 py-3 shadow-2xl max-w-sm bg-card ${recordingToast.ok ? 'border-primary' : 'border-destructive'}`}>
            <p className={`text-[10px] font-heading ${recordingToast.ok ? 'text-primary' : 'text-destructive'}`}><GameIcon icon={recordingToast.ok ? 'checkCircle' : 'info'} size={14} /> MATCH REPLAY</p>
            <p className="text-xs font-body text-foreground">{recordingToast.text}</p>
          </div>
        )}
        {chatToast && (
          <div className="e6-global-toast fixed top-16 right-4 z-50 bg-card border-2 border-accent rounded-lg px-4 py-3 shadow-2xl max-w-xs animate-pulse">
            <p className="text-[10px] font-heading text-accent"><GameIcon icon="comment" size={14} /> NEW MESSAGE — {chatToast.name}</p>
            <p className="text-xs font-body text-foreground truncate">{chatToast.text}</p>
          </div>
        )}
        {usernameToast && (
          <div className="e6-global-toast fixed top-28 right-4 z-50 bg-card border-2 border-primary rounded-lg px-4 py-3 shadow-2xl max-w-xs">
            <p className="text-[10px] font-heading text-primary">USERNAME CHANGED</p>
            <p className="text-xs font-body text-foreground">You changed your username to <span className="text-accent font-heading">{usernameToast.newName}</span> from <span className="text-muted-foreground">{usernameToast.oldName}</span></p>
          </div>
        )}
        {matchRequestToast && (
          <div className="e6-global-toast fixed top-44 right-4 z-50 bg-card border-2 border-accent rounded-lg px-4 py-3 shadow-2xl max-w-xs">
            <p className="text-[10px] font-heading text-accent">MATCH REQUEST</p>
            <p className="text-xs font-body text-foreground mb-2"><span className="text-accent font-heading">{matchRequestToast.from_username}</span> challenged you to <span className="font-heading text-primary">{matchRequestToast.sport.toUpperCase()}</span>!</p>
            <div className="flex gap-2">
              <button onClick={() => acceptMatchRequest(matchRequestToast)} className="flex-1 px-3 py-1 bg-accent text-accent-foreground rounded font-heading text-xs"><GameIcon icon="check" size={14} /> ACCEPT</button>
              <button onClick={() => declineMatchRequest(matchRequestToast)} className="flex-1 px-3 py-1 bg-destructive text-destructive-foreground rounded font-heading text-xs"><GameIcon icon="close" size={14} /> DECLINE</button>
            </div>
          </div>
        )}
        {tradeGiftToast && (
          <div className="e6-global-toast fixed top-60 right-4 z-50 bg-card border-2 border-accent rounded-lg px-4 py-3 shadow-2xl max-w-xs animate-pulse">
            <p className="text-[10px] font-heading text-accent inline-flex items-center gap-1">{tradeGiftToast.type === 'gift' ? <><GameIcon icon="gift" size={14} /> GIFT RECEIVED</> : tradeGiftToast.type === 'trade' ? <><GameIcon icon="refresh" size={14} /> TRADE OFFER</> : <><GameIcon icon="checkCircle" size={14} /> TRADE ACCEPTED</>}</p>
            <p className="text-xs font-body text-foreground"><span className="text-accent font-heading">{tradeGiftToast.name}</span> {tradeGiftToast.text}</p>
          </div>
        )}
        {screen === 'menu' && (
          <MainMenu onNavigate={handleNavigate} backdropUrl={DEFAULT_SPLIT_CITY_BACKDROP} coins={progress.coins}
            favoriteName={ALL.find(c => c.id === progress.favoriteId)?.name}
            favoriteLevel={getCharLevelData(progress, progress.favoriteId)?.level || 1}
            rankedRating={progress.rankedRating} onlineRankedRating={progress.onlineRankedRating} musicVolume={progress.settings?.musicVolume ?? 50}
            disableEventBg={disableEventBg} activeEvent={activeEvent} mobileMode={progress?.settings?.mobileMode === true}
            username={userProfile.username} chatNotifCount={unreadCount} />
        )}

        {screen === 'cutscene' && (
          <PrologueCutscene onBack={goBack} onComplete={() => { setShowCutscene(false); setScreen('story'); }} />
        )}

        {screen === 'storySaves' && (
          <StorySaveSlots
            slots={storySlots}
            onSelect={handleStorySlotSelect}
            onDelete={handleStorySlotDelete}
            onBack={goBack}
          />
        )}

        {screen === 'story' && (
          <StoryMode
            onBack={() => { _activeStorySlot = null; activeStorySlotRef.current = null; goBack(); }} progress={progress}
            onUnlockHero={unlockHero} onUnlockVillain={unlockVillain} onUnlockAll={handleStoryComplete}
            onSaveProgress={(extra) => update(extra)}
            onAddCoins={() => {}}
            equippedAccessories={progress.equippedAccessories || {}}
            equippedSkins={progress.equippedSkins || {}}
            equippedShikigami={progress.equippedShikigami || {}}
            equippedEmotes={progress.equippedEmotes || {}}
          />
        )}

        {screen === 'hub' && (
          <CommunityHub
            progress={progress} userProfile={userProfile} customCharsData={customCharData}
            onRefreshProgress={async () => {
              const ownerId = getCloudSaveOwner();
              if (!ownerId) return;
              const cloud = await loadCloudProgress(ownerId);
              if (!cloud || getCloudSaveOwner() !== ownerId) return;
              const merged = { ...DEFAULT_PROGRESS, ...cloud };
              try { localStorage.setItem(`element6_progress_${ownerId}`, JSON.stringify(merged)); } catch {}
              markCloudSaveOwnerReady(ownerId);
              setProgress(merged);
            }}
            serverCode={hubServer?.room_code || hubServer?.code || 'default'}
            onBack={goBack}
            onNavigate={handleNavigate}
            onOpenServers={() => setScreen('customrooms')}
            onPlayCampaign={(c) => { setPlayCampaign(c); setScreen('creatormode'); }}
            onDownloadStage={handleSaveCustomStage}
            onEquipPatch={(patch) => {
              if (patch?.type === 'favorite') setFavorite(patch.id);
              else if (patch?.type === 'skin') equipSkin(patch.charId, patch.skinId);
              else if (patch?.type === 'acc') equipAccessory(patch.charId, patch.accId);
              else if (patch?.type === 'killfx') equipKillFX(patch.id);
              else if (patch?.type === 'title') equipTitle(patch.id);
              sfx.click();
            }}
            onTransfer={async (info) => {
              if (info.kind === 'trade') {
                // Trade offer already created via TradeOfferModal — pending peer acceptance
                return;
              }
              await handleChatTransfer(info);
            }}
          />
        )}

        {screen === 'hubserverselect' && (
          <HubServerSelect onBack={goBack} onJoin={(srv) => { setHubServer(srv); setScreen('hubcharselect'); }} />
        )}

        {screen === 'hubcharselect' && (
          <HubCharSelect
            unlockedIds={progress.unlockedIds} customCharsData={customCharData} favoriteId={progress.favoriteId}
            onEnter={(p1) => { setFavorite(p1); setScreen('hub'); }}
            onBack={goBack}
          />
        )}

        {screen === 'sandbox' && (
          <Sandbox progress={progress} customCharsData={customCharData} onBack={goBack} />
        )}

        {screen === 'creatormode' && (
          <CreatorMode
            progress={progress} customCharsData={customCharData}
            onBack={goBack}
            playCampaign={playCampaign}
            customStages={progress.customStages || []}
          />
        )}

        {screen === 'modeSelect' && (
          <ModeSelect onPick={handleModePick} onBack={goBack} />
        )}

        {screen === 'charSelect' && (
          <CharacterSelect
            onStart={handleCharSelect} onBack={goBack}
            unlockedIds={progress.unlockedIds} favoriteId={progress.favoriteId} onSetFavorite={setFavorite}
            equippedAccessories={progress.equippedAccessories} equippedSkins={progress.equippedSkins} gameMode={pending?.mode}
            charLevels={progress.charLevels || {}} equippedElements={progress.equippedElements || {}} onEquipElement={equipElement}
            defaultCPUDifficulty={progress.settings?.defaultCPUDifficulty || 'regular'} settings={progress.settings || {}}
            customCharsData={customCharData} customNumberMap={customNumberMap}
            ownedCrossovers={progress.ownedCrossovers || []} equippedCrossovers={progress.equippedCrossovers || {}}
            onEquipCrossover={equipCrossover}
            charMastery={progress.charMastery || {}}
            ownedShikigami={progress.ownedShikigami || []} equippedShikigami={progress.equippedShikigami || {}}
            ownedAccessories={progress.ownedAccessories || []} onEquipAccessory={equipAccessory}
            />
            )}

        {screen === 'mapSelect' && pending && (
          <MapSelect
            onPick={handleMapPick} onBack={goBack}
            p1Id={pending.p1} p2Id={pending.p2} customCharsData={customCharData} customStages={customStagesList}
            customStageMetas={progress.customStages || []}
            eventStage={activeEvent?.eventStage || null}
          />
        )}

        {screen === 'shapeshiftSelect' && (
          <ShapeshiftSelect
            onStart={handleShapeshiftSelect} onBack={goBack}
            unlockedIds={progress.unlockedIds} favoriteId={progress.favoriteId}
            defaultCPUDifficulty={progress.settings?.defaultCPUDifficulty || 'regular'} settings={progress.settings || {}}
            customCharsData={customCharData}
            ownedCrossovers={progress.ownedCrossovers || []}
          />
        )}

        {screen === 'loading' && fighters && (
          <LoadingScreen
            p1Char={fighters.p1} p2Char={fighters.p2} mapId={fighters.map} gameMode={fighters.gameMode}
            equippedAccessories={progress.equippedAccessories || {}} equippedSkins={progress.equippedSkins || {}}
            customCharsData={customCharData} equippedCrossovers={progress.equippedCrossovers || {}}
            onComplete={() => setScreen('fighting')}
          />
        )}

        {screen === 'fighting' && fighters && (
          <PlatformFighter
            p1Char={fighters.p1} p2Char={fighters.p2} p2IsCPU={fighters.isCPU}
            selectedMap={fighters.map} cpuDifficulty={fighters.difficulty}
            gameMode={fighters.gameMode} playerControls={fighters.playerControls || null} matchHandicaps={fighters.matchHandicaps || null} mods={fighters.localRules?.mods || null} stockCount={fighters.localRules?.stocks || 0} customPlatforms={fighters.customPlatforms} customSpawnPoints={fighters.customSpawnPoints} customHazards={fighters.customHazards} customObjects={fighters.customObjects} customStageConfig={fighters.customStageConfig} stageCamera={fighters.stageCamera} killPerimeter={fighters.killPerimeter}
            p1Element={fighters.p1Element || 'basic'} p2Element={fighters.p2Element || 'basic'}
            onEnd={handleFightEnd} onAward={(result) => awardFightMatch(result)} musicVolume={progress.settings?.musicVolume ?? 50} sfxVolume={progress.settings?.sfxVolume ?? 70}
            equippedAccessories={fighters.rankedAccessories ? { ...(progress.equippedAccessories || {}), ...fighters.rankedAccessories } : progress.equippedAccessories}
            equippedSkins={fighters.rankedSkins ? { ...(progress.equippedSkins || {}), ...fighters.rankedSkins } : progress.equippedSkins}
            equippedMovementTrails={progress.equippedMovementTrails || {}}
            killFXId={progress.settings?.killFXEnabled !== false ? (progress.equippedKillFX || 'none') : 'none'}
            matchTime={fighters.localRules?.matchTime ?? progress.settings?.matchTime ?? 240}
            settings={progress.settings || {}}
            p1Username={userProfile.username} p1Title={userProfile.title}
            customCharsData={customCharData}
            equippedCrossovers={progress.equippedCrossovers || {}}
            equippedShikigami={fighters.shikigamiOverride ? { ...(progress.equippedShikigami || {}), ...fighters.shikigamiOverride } : (progress.equippedShikigami || {})}
            equippedEmotes={progress.equippedEmotes || {}}
            shapeshiftMode={fighters.shapeshiftMode || false}
            p1Team={fighters.p1Team} p2Team={fighters.p2Team}
          />
        )}

        {screen === 'rewards' && battleResult && (
          <MatchRewards
            charId={battleResult.charId} p2CharId={battleResult.p2CharId} result={battleResult.result}
            difficulty={battleResult.difficulty} gameMode={battleResult.gameMode}
            isPlayerVsPlayer={battleResult.isPlayerVsPlayer}
            currentLevelData={battleResult.preBattleLevel} coinsEarned={0}
            onContinue={() => { setScreen('matchreview'); }}
            onBack={() => { setBattleResult(null); setScreen('menu'); }}
          />
        )}

        {screen === 'codex' && <HeroCodex onBack={goBack} progress={progress} />}

        {screen === 'tournament' && (
          <TournamentMode unlockedIds={progress.unlockedIds} favoriteId={progress.favoriteId} onUnlock={unlockHero} onAwardCoins={() => {}}             onChampion={() => bumpTrophy('fight')} onBack={goBack}
            equippedAccessories={progress.equippedAccessories || {}} equippedSkins={progress.equippedSkins || {}} onAwardXP={() => {}} />
        )}

        {screen === 'training' && (
          <TrainingMode unlockedIds={progress.unlockedIds} favoriteId={progress.favoriteId}
            equippedAccessories={progress.equippedAccessories || {}} equippedSkins={progress.equippedSkins || {}}
            customCharsData={customCharData}
            settings={progress.settings || {}}
            onBack={goBack} />
        )}

        {screen === 'combos' && (
          <ComboTrainer
            onBack={goBack}
            customCharsData={customCharData}
            equippedSkins={progress.equippedSkins || {}}
            equippedAccessories={progress.equippedAccessories || {}}
            sfxVolume={progress.settings?.sfxVolume ?? 70}
            musicVolume={progress.settings?.musicVolume ?? 50}
            settings={progress.settings || {}}
          />
        )}

        {screen === 'tutorial' && <Tutorial onBack={goBack} />}

        {screen === 'shop' && (
          <Shop progress={progress} onBuy={buyAccessory} onEquip={equipAccessory} onBuySkin={buySkin} onEquipSkin={equipSkin} onBuyKillFX={buyKillFX} onEquipKillFX={equipKillFX} onBuyCharacter={buyCharacter} onBuyPack={handleBuyPack} onEquipTitle={equipTitle} onBuyCrossover={buyCrossover} onEquipCrossover={equipCrossover} onBuyShikigami={buyShikigami} onEquipShikigami={equipShikigami} onBuyEmote={buyEmote} onBack={goBack} />
        )}

        {screen === 'savecodes' && (
          <SaveCodes progress={progress} onImport={importSave} onBack={goBack} />
        )}

        {screen === 'stageeditor' && (
          <StageEditor savedStages={progress.customStages || []} onSave={handleSaveCustomStage} onDeleteStage={handleDeleteCustomStage} onBack={goBack} />
        )}

        {screen === 'fightquests' && (
          <FightingQuests progress={progress} onClaim={claimFightQuest} onNextTier={nextFightQuestTier} onBack={goBack} />
        )}

        {screen === 'settings' && (
          <Settings onBack={goBack} settings={progress.settings} onSave={(s) => update({ settings: s })} onUsernameChange={handleUsernameChange} onEquipTitle={equipTitle} onOpenController={() => setScreen('controller')} onOpenMobileControls={() => setScreen('mobilecontrols')} onReset={async () => {
            const ownerId = getCloudSaveOwner();
            const resetProgress = { ...DEFAULT_PROGRESS, _lastSavedAt: Date.now() };
            setAccountLoadStatus('resetting');
            if (_cloudSaveTimer) { window.clearTimeout(_cloudSaveTimer); _cloudSaveTimer = null; }
            _lastProgress = null;
            _lastCloudOwner = null;
            try {
              if (ownerId) {
                const saved = await saveCloudProgress(resetProgress, ownerId);
                if (!saved) throw new Error('The account reset was not confirmed by the server.');
              }
              const progressKey = ownerId ? `element6_progress_${ownerId}` : 'element6_progress_guest';
              localStorage.removeItem(progressKey);
              localStorage.removeItem('element6_progress');
              for (let i = 0; i < 3; i++) {
                localStorage.removeItem(storySlotStorageKey(i, ownerId));
                if (!ownerId) localStorage.removeItem(`element6_story_slot_${i}`);
              }
              window.location.reload();
            } catch (error) {
              setAccountLoadStatus(ownerId ? 'ready' : 'guest');
              window.alert(error?.message || 'The account could not be reset. Your saved progress was kept.');
            }
          }} />
        )}

        {screen === 'mobilecontrols' && (
          <MobileControlsTest settings={progress.settings || {}} onSave={(s) => update({ settings: s })} onBack={goBack} />
        )}

        {screen === 'onlinesettings' && (
          <OnlineSettings onBack={goBack} settings={progress.settings} onSave={(s) => update({ settings: s })} />
        )}

        {screen === 'soccer' && (
          <SoccerMode onBack={goBack} onShop={() => setScreen('shop')} onOnlinePlay={() =>         { if (progress?.settings?.mobileMode === true) { alert('Mobile Mode is ON\n\nOnline multiplayer is restricted in Mobile Mode. Use LAN Play for multiplayer.'); return; } setReturnScreen('soccer'); setScreen('onlinesports'); }}
            onAward={(result) => {
              if (result.groupTournament) {
                bumpTrophy('sport');
                // No match rewards.
                const ev = getActiveEvent();
                if (result.battlePassXP) award2027EventXp(result);
                if (ev && result.battlePassXP && !getActive2027BattlePass(new Date()) && !getActive2027Holiday(new Date())) {
                  setProgress(prev => {
                    const ep2 = { ...(prev.eventProgress || {}) };
                    const evp = { ...(ep2[ev.id] || { xp: 0, claimedTiers: [] }) };
                    evp.xp = (evp.xp || 0) + result.battlePassXP;
                    ep2[ev.id] = evp;
                    const next = { ...prev, eventProgress: ep2 };
                    saveProgress(next); return next;
                  });
                }
                return;
              }
              if (result.tournamentWon) {
                bumpTrophy('sport');
                // No match rewards.
              } else {
                const s = result.soccerStats || {};
                const p1Won = result.p1Won === true;
                const p2Won = result.p1Won === false;
                // No match rewards.
              }
              // Mastery: award win for any soccer win
              if (result.p1Won === true || result.tournamentWon) {
                setProgress(prev => {
                  const next = { ...prev, charMastery: recordMasteryWin(prev.charMastery || {}, result.p1CharId || progress.favoriteId || 'yellow') };
                  saveProgress(next); return next;
                });
              }
              const _soccerXP = result.tournamentWon ? 30 : calculateSoccerXP(result.soccerStats?.p1 || {}, result.p1Won === true);
              updateLeaderboard('soccer', result, _soccerXP);
              try {
                const hist = JSON.parse(localStorage.getItem('element6_matchHistory') || '[]');
                hist.unshift({
                  date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                  mode: 'Soccer',
                  p1: ALL.find(c => c.id === (result.p1CharId || progress.favoriteId || 'yellow'))?.name || 'P1',
                  p2: ALL.find(c => c.id === result.p2CharId)?.name || 'P2',
                  result: result.p1Won === true ? 'WIN' : 'LOSS',
                  score: `${result.soccerStats?.p1?.goals || 0}-${result.soccerStats?.p2?.goals || 0}`,
                  xp: _soccerXP,
                });
                localStorage.setItem('element6_matchHistory', JSON.stringify(hist.slice(0, 10)));
              } catch {}
            }}
            onEnd={(result) => {
              // Award coins/XP (shared with onAward) then move to the review screen.
              if (result.tournamentWon) {
                // No match rewards.
              } else {
                const s = result.soccerStats || {};
                const p1Won = result.p1Won === true;
                const p2Won = result.p1Won === false;
                // No match rewards.
              }
              // Mastery: award win for any soccer win
              if (result.p1Won === true || result.tournamentWon) {
                setProgress(prev => {
                  const next = { ...prev, charMastery: recordMasteryWin(prev.charMastery || {}, result.p1CharId || progress.favoriteId || 'yellow') };
                  saveProgress(next); return next;
                });
              }
              const _soccerXP = result.tournamentWon ? 30 : calculateSoccerXP(result.soccerStats?.p1 || {}, result.p1Won === true);
              updateLeaderboard('soccer', result, _soccerXP);
              try {
                const hist = JSON.parse(localStorage.getItem('element6_matchHistory') || '[]');
                hist.unshift({
                  date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
                  mode: 'Soccer',
                  p1: ALL.find(c => c.id === (result.p1CharId || progress.favoriteId || 'yellow'))?.name || 'P1',
                  p2: ALL.find(c => c.id === result.p2CharId)?.name || 'P2',
                  result: result.p1Won === true ? 'WIN' : 'LOSS',
                  score: `${result.soccerStats?.p1?.goals || 0}-${result.soccerStats?.p2?.goals || 0}`,
                  xp: _soccerXP,
                });
                localStorage.setItem('element6_matchHistory', JSON.stringify(hist.slice(0, 10)));
              } catch {}
              setSoccerResult(result);
              setScreen('matchreview');
            }} unlockedIds={progress.unlockedIds} favoriteId={progress.favoriteId}
            equippedAccessories={progress.equippedAccessories || {}} equippedSkins={progress.equippedSkins || {}}
            sfxVolume={progress.settings?.sfxVolume ?? 70} musicVolume={progress.settings?.musicVolume ?? 50}
            settings={progress.settings || {}}
            charLevels={progress.charLevels || {}}
            equippedElements={progress.equippedElements || {}}
            onEquipElement={equipElement}
            customCharsData={customCharData}
            customNumberMap={customNumberMap}
            equippedCrossovers={progress.equippedCrossovers || {}}
            equippedShikigami={progress.equippedShikigami || {}}
            equippedEmotes={progress.equippedEmotes || {}}
            ownedAccessories={progress.ownedAccessories || []} onEquipAccessory={equipAccessory}
            />
        )}

        {screen === 'sports' && (
          <SportsHub
            initialSport={initialSportRouteRef.current}
            onBack={goBack}
            onPlaySoccer={() => setScreen('soccer')}
            onShop={() => setScreen('shop')}
            onAward={(result) => { awardSportMatch(result.sport, result); if (result.tournamentWon) setTokenFlash(result.reward || 50); }}
            onEnd={() => {}}
            onCustomRoom={(sportId) => { setCustomRoomMode(sportId); setReturnScreen('sports'); setScreen('customrooms'); }}
            onOnlineSports={() => { setReturnScreen('sports'); setScreen('onlinesports'); }}
            unlockedIds={progress.unlockedIds} favoriteId={progress.favoriteId}
            equippedAccessories={progress.equippedAccessories || {}} equippedSkins={progress.equippedSkins || {}}
            settings={progress.settings || {}} charLevels={progress.charLevels || {}} equippedElements={progress.equippedElements || {}} onEquipElement={equipElement}
            sfxVolume={progress.settings?.sfxVolume ?? 70} musicVolume={progress.settings?.musicVolume ?? 50}
            customCharsData={customCharData} customNumberMap={customNumberMap}
            charMastery={progress.charMastery || {}}
            equippedEmotes={progress.equippedEmotes || {}}
          />
            )}

        {screen === 'team' && (
          <TeamMode onBack={goBack} initialTeamCharacters={pending?.teamPicks || [pending?.p1, pending?.p2]} initialTeamFormat={pending?.teamFormat || 'pc_cc'} initialTeamDamage={pending?.teamDamage ?? true} initialStocks={pending?.localRules?.stocks ?? 3} initialStartingDamage={pending?.localRules?.startingDamage ?? 0} matchHandicaps={pending?.matchHandicaps || null} onEnd={(result) => {
            if (result.p1Won) {
              setProgress(prev => { const next = { ...prev, charMastery: recordMasteryWin(prev.charMastery || {}, result.p1CharId || prev.favoriteId || 'yellow') }; saveProgress(next); return next; });
            }
            setScreen('menu');
          }} unlockedIds={progress.unlockedIds} favoriteId={progress.favoriteId} musicVolume={progress.settings?.musicVolume ?? 50} sfxVolume={progress.settings?.sfxVolume ?? 70} matchTime={pending?.localRules?.matchTime ?? progress.settings?.matchTime ?? 240} settings={progress.settings || {}} equippedAccessories={progress.equippedAccessories || {}} equippedSkins={progress.equippedSkins || {}} equippedShikigami={progress.equippedShikigami || {}} charLevels={progress.charLevels || {}} equippedElements={progress.equippedElements || {}} onEquipElement={equipElement} customCharsData={customCharData} customNumberMap={customNumberMap} equippedEmotes={progress.equippedEmotes || {}} />
        )}

        {screen === 'onlinesports' && (
          <OnlineSportsHub
            onBack={goBack}
            unlockedIds={progress.unlockedIds}
            favoriteId={progress.favoriteId}
            equippedElements={progress.equippedElements || {}}
            equippedSkins={progress.equippedSkins || {}}
            equippedAccessories={progress.equippedAccessories || {}}
            equippedShikigami={progress.equippedShikigami || {}}
            onMatchReady={({ match, players }) => { setOnlineSportsLobby({ match, players }); setScreen('onlinesportsmatch'); }}
          />
        )}

        {screen === 'onlinesportsmatch' && onlineSportsLobby && (
          <ActualSportsOnlineMatch
            match={onlineSportsLobby.match}
            players={onlineSportsLobby.players}
            settings={progress.settings || {}}
            sfxVolume={progress.settings?.sfxVolume ?? 70}
            musicVolume={progress.settings?.musicVolume ?? 50}
            equippedAccessories={progress.equippedAccessories || {}}
            equippedElements={progress.equippedElements || {}}
            customCharsData={customCharData}
            onEnd={(res) => {
              // Online wins grow only the fighter the player actually queued.
              // Online matches have no per-match token/XP reward.
              setOnlineSportsLobby(null);
              if (partySportsActive) { setPartySportsActive(false); setScreen('party'); }
              else setScreen('sports');
            }}
          />
        )}

        {screen === 'elo' && <EloScreen onBack={goBack} botRankedElo={progress.rankedRating || 1000} />}

        {screen === 'meet' && (
          <MeetCharacters onBack={goBack} favoriteId={progress.favoriteId} onSetFavorite={setFavorite} progress={progress} customCharsData={customCharData} customNumberMap={customNumberMap} />
        )}

        {screen === 'clips' && (
          <ClipsScreen onBack={goBack} />
        )}
        {screen === 'onlinehub' && (
          <OnlineHubScreen
            onBack={goBack}
            onNavigate={(key) => {
              if (key === 'ranked') { setOnlineMode('ranked'); setScreen('onlinelobby'); }
              else if (key === 'unranked') { setOnlineMode('unranked'); setScreen('onlinelobby'); }
              else if (key === 'sports') { setReturnScreen('onlinehub'); setScreen('onlinesports'); }
              else if (key === 'battleroyale') { setScreen('battleroyale'); }
              else if (key === 'customrooms') { setCustomRoomMode('fight'); setScreen('customrooms'); }
              else if (key === 'lan') { setScreen('lan'); }
              else if (key === 'friends') { setScreen('friends'); }
              else if (key === 'chat') { setScreen('chat'); }
              else if (key === 'elo') { setScreen('elo'); }
              else if (key === 'thetable') { setScreen('thetable'); }
              else if (key === 'party') { setScreen('party'); }
            }}
          />
        )}
        {screen === 'thetable' && (
          <TheTableLobby
            onBack={goBack}
            partyTournamentId={partyLaunch?.active_table_id || null}
            unlockedIds={progress.unlockedIds}
            favoriteId={progress.favoriteId}
            equippedElements={progress.equippedElements || {}}
            equippedSkins={progress.equippedSkins || {}}
            equippedAccessories={progress.equippedAccessories || {}}
            equippedShikigami={progress.equippedShikigami || {}}
            equippedMovementTrails={progress.equippedMovementTrails || {}}
            settings={progress.settings || {}}
            sfxVolume={progress.settings?.sfxVolume ?? 70}
            musicVolume={progress.settings?.musicVolume ?? 50}
          />
        )}
        {screen === 'dailyreward' && (
          <DailyRewards
            coins={progress.coins || 0}
            onClose={goBack}
            onClaim={(reward) => addCoins(reward)}
          />
        )}
        {screen === 'partygrandcircuit' && (
          <TheTableLobby
            onBack={() => { setPartyLaunch(null); setScreen('party'); }}
            partyTournamentId={partyLaunch?.active_table_id || null}
            partyGrandCircuit
            unlockedIds={progress.unlockedIds}
            favoriteId={progress.favoriteId}
            equippedElements={progress.equippedElements || {}}
            equippedSkins={progress.equippedSkins || {}}
            equippedAccessories={progress.equippedAccessories || {}}
            equippedShikigami={progress.equippedShikigami || {}}
            equippedMovementTrails={progress.equippedMovementTrails || {}}
            settings={progress.settings || {}}
            sfxVolume={progress.settings?.sfxVolume ?? 70}
            musicVolume={progress.settings?.musicVolume ?? 50}
          />
        )}
        {screen === 'party' && (
        <PartyScreen onBack={goBack} onQueueMode={async (mode, partyState) => {
            if (mode === 'thetable') { setPartyLaunch(partyState || null); setScreen('thetable'); }
            else if (mode === 'battleroyale') { setPartyLaunch(partyState || null); setScreen('battleroyale'); }
            else if (mode === 'grandcircuit-online') { setPartyLaunch(partyState || null); setScreen('partygrandcircuit'); }
            else if (mode === 'sports') setScreen('onlinesports');
            else if (mode === 'customrooms') { setPartyLaunch(partyState || null); setCustomRoomMode('fight'); setScreen('customrooms'); }
            else if (mode === 'lan') setScreen('lan');
            else if (mode === 'sports-match') {
              const matchId = partyState?.active_sport_match_id;
              if (!matchId) { setChatToast({ name: 'PARTY MATCH', text: 'The party sport match is missing. Return to the party and try again.' }); return; }
              let match; let players; let loadError;
              try {
                const [matchResult, playersResult] = await Promise.all([
                  supabase.from('online_sport_matches').select('*').eq('id', matchId).single(),
                  supabase.from('online_sport_players').select('*').eq('match_id', matchId).order('slot'),
                ]);
                match = matchResult.data; players = playersResult.data;
                loadError = matchResult.error || playersResult.error;
              } catch (requestError) { loadError = requestError; }
              if (loadError || !match || !players?.length) {
                console.error('Could not load party sport match', loadError);
                setChatToast({ name: 'PARTY MATCH', text: 'Could not load the shared sport match. Return to the party and retry.' });
                setScreen('party');
                return;
              }
              setPartySportsActive(true);
              setOnlineSportsLobby({ match, players });
              setScreen('onlinesportsmatch');
            }
            else if (mode === 'soccer-online' || mode === 'volleyball-online' || mode === 'dodgeball-online' || mode === 'banger-online' || mode === 'ctf-online') { setOnlineSport(mode.replace('-online','')); setScreen('onlinesports'); }
          }} />
        )}

        {screen === 'clans' && (
          <ClansScreen
            supabase={supabase}
            onBack={goBack}
            tokenBalance={progress.coins || 0}
            onSpendTokens={spendClanTokens}
            onGrantTokens={grantClanTokens}
            onGrantClanReward={grantClanReward}
            onSyncClanMilestones={syncClanMilestoneRewards}
            currentUserId={me?.id}
            founderProgress={{
              wins: Object.values(progress.stats?.wins || {}).reduce((sum, value) => sum + (Number(value) || 0), 0),
              playtimeSeconds: Number(progress.playtimeSeconds || 0),
            }}
          />
        )}

        {screen === 'daily' && (
          <DailyQuests
            progress={progress}
            onClaimChest={handleDailyClaim}
            onCosmeticUnlock={handleDailyCosmeticUnlock}
            onAddCoins={() => {}}
            onBack={goBack}
          />
        )}

        {screen === 'editchars' && (
          <EditCharacters
            onBack={goBack}
            progress={progress}
            onEquipAccessory={equipAccessory}
            onEquipSkin={equipSkin}
            onEquipElement={equipElement}
            onSetFavorite={setFavorite}
          />
        )}

        {screen === 'events' && (
          <EventsScreen onBack={goBack} progress={progress} onClaimEventReward={handleClaimEventReward}
            onNavigateEquip={() => setScreen('equip')} />
        )}

        {screen === 'equip' && (
          <EquipScreen onBack={goBack} progress={progress}
            onEquipSkin={equipSkin} onEquipAccessory={equipAccessory} onEquipKillFX={equipKillFX} onEquipMovementTrail={equipMovementTrail}
            onEquipCrossover={equipCrossover} onEquipShikigami={equipShikigami} onEquipElement={equipElement}
            onEquipEmote={equipEmote} ownedEmotes={progress.ownedEmotes || []} equippedEmotes={progress.equippedEmotes || {}} />
        )}

        {screen === 'custombattle' && (
          <CustomBattle
            onBack={() => {
              if (customBattleLaunchConfig) {
                setCustomBattleLaunchConfig(null);
                setScreen('charSelect');
              } else goBack();
            }}
            unlockedIds={progress.unlockedIds}
            favoriteId={progress.favoriteId}
            equippedAccessories={progress.equippedAccessories || {}}
            equippedMovementTrails={progress.equippedMovementTrails || {}}
            equippedSkins={progress.equippedSkins || {}}
            musicVolume={progress.settings?.musicVolume ?? 50}
            sfxVolume={progress.settings?.sfxVolume ?? 70}
            customStages={progress.customStages || []}
            settings={progress.settings || {}}
            charLevels={progress.charLevels || {}}
            equippedElements={progress.equippedElements || {}}
            onEquipElement={equipElement}
            customCharsData={customCharData} customNumberMap={customNumberMap}
            equippedShikigami={progress.equippedShikigami || {}}
            equippedEmotes={progress.equippedEmotes || {}}
            sandboxConfig={customBattleLaunchConfig}
          />
        )}

        {screen === 'creator' && (
          <CharacterCreator
            onBack={goBack}
            onSave={onCustomCharSaved}
            onDelete={onCustomCharDeleted}
            progress={progress}
          />
        )}

        {screen === 'friends' && (
          <FriendsScreen onBack={goBack} onMessage={(f) => { setPendingDM(f); setScreen('chat'); }} />
        )}

        {screen === 'chat' && (
          <ChatPanel onBack={() => { setPendingDM(null); goBack(); }} initialDM={pendingDM} onMarkSeen={markChatSeen} progress={progress} onTransfer={handleChatTransfer} onAcceptClanInvite={acceptCommunityClanInvite} onRefreshProgress={async () => {
            const ownerId = getCloudSaveOwner();
            if (!ownerId) return;
            const cloud = await loadCloudProgress(ownerId);
            if (!cloud || getCloudSaveOwner() !== ownerId) return;
            const merged = { ...DEFAULT_PROGRESS, ...cloud };
            try { localStorage.setItem(`element6_progress_${ownerId}`, JSON.stringify(merged)); } catch {}
            markCloudSaveOwnerReady(ownerId);
            setProgress(merged);
          }} />
        )}

        {screen === 'customrooms' && (
          <CustomRoomLobby
            mode={customRoomMode}
            onBack={() => { setCustomRoomMode('fight'); goBack(); }}
            onEnd={() => { setCustomRoomMode('fight'); setScreen('menu'); }}
            partyId={partyLaunch?.id || null}
            partyRoomId={partyLaunch?.active_room_id || null}
            unlockedIds={progress.unlockedIds}
            favoriteId={progress.favoriteId}
            equippedSkins={progress.equippedSkins || {}}
            equippedAccessories={progress.equippedAccessories || {}}
            equippedMovementTrails={progress.equippedMovementTrails || {}}
            sfxVolume={progress.settings?.sfxVolume ?? 70}
            musicVolume={progress.settings?.musicVolume ?? 50}
            settings={progress.settings || {}}
            customStages={progress.customStages || []}
            charLevels={progress.charLevels || {}}
            equippedElements={progress.equippedElements || {}}
            onEquipElement={equipElement}
            customCharsData={customCharData} customNumberMap={customNumberMap}
            equippedEmotes={progress.equippedEmotes || {}}
          />
        )}

        {screen === 'sportslobby' && (
          <OnlineSportsLobby
            sport={onlineSport}
            me={me}
            onBack={goBack}
            onEnd={(res) => {
              // Award XP for online sports matches
              if (res && res.sport && res.won !== undefined) {
                awardSportMatch(res.sport, res);
              }
              setOnlineSport(null);
              setOnlineSportsLobby(null);
              setOnlineSportsRole(null);
              setOnlineSportsMatchId(null);
              setScreen(returnScreen || 'sports');
            }}
            settings={progress.settings || {}}
            sfxVolume={progress.settings?.sfxVolume ?? 70}
            musicVolume={progress.settings?.musicVolume ?? 50}
            unlockedIds={progress.unlockedIds}
            favoriteId={progress.favoriteId}
            equippedSkins={progress.equippedSkins || {}}
            equippedAccessories={progress.equippedAccessories || {}}
            charLevels={progress.charLevels || {}}
            equippedElements={progress.equippedElements || {}}
            onEquipElement={equipElement}
            customCharsData={customCharData}
            customNumberMap={customNumberMap}
            equippedShikigami={progress.equippedShikigami || {}}
            equippedEmotes={progress.equippedEmotes || {}}
          />
        )}

        {screen === 'battleroyale' && (
          <BattleRoyaleLobby
            partyId={partyLaunch?.queued_mode === 'battleroyale' ? partyLaunch.id : null}
            partyMemberCount={Number(partyLaunch?.member_count || partyLaunch?.members?.length || 0)}
            onBack={() => {
              if (partyLaunch?.queued_mode === 'battleroyale') { setPartyLaunch(null); setScreen('party'); }
              else goBack();
            }}
            onEnd={async (res) => {
              // Battle Royale has no per-match token reward.
              // Mastery: award win for BR victory
              if (res && res.placement === 1 && res.charId) {
                setProgress(prev => {
                  const next = { ...prev, charMastery: recordMasteryWin(prev.charMastery || {}, res.charId) };
                  saveProgress(next); return next;
                });
              }
              const partyId = partyLaunch?.queued_mode === 'battleroyale' ? partyLaunch.id : null;
              if (partyId) {
                const { error } = await supabase.rpc('element6_finish_party_battle_royale', { p_party_id: partyId, p_match_id: res?.matchId });
                if (error) {
                  console.error('Could not close party Battle Royale session', error);
                  setChatToast({ name: 'PARTY MATCH', text: 'The shared match is still closing. Select Continue again in a moment.' });
                  return;
                }
                setPartyLaunch(null);
                setScreen('party');
              } else setScreen('menu');
            }}
            unlockedIds={progress.unlockedIds}
            favoriteId={progress.favoriteId}
            equippedElements={progress.equippedElements || {}}
            equippedAccessories={progress.equippedAccessories || {}}
            equippedSkins={progress.equippedSkins || {}}
            charLevels={progress.charLevels || {}}
            settings={progress.settings || {}}
            sfxVolume={progress.settings?.sfxVolume ?? 70}
            musicVolume={progress.settings?.musicVolume ?? 50}
            onEquipElement={equipElement}
            equippedShikigami={progress.equippedShikigami || {}}
            equippedEmotes={progress.equippedEmotes || {}}
          />
        )}

        {screen === 'onlinelobby' && (
          <RankedOnlineLobby
            mode={onlineMode}
            onBack={goBack}
            onEnd={(res) => {
              // Online matches have no per-match token/XP reward.
              // Ranked ELO is calculated and written by Supabase, never by the browser.
              if (onlineMode === 'ranked' && Number.isFinite(res?.serverRating)) {
                setProgress(prev => {
                  const next = { ...prev, onlineRankedRating: res.serverRating };
                  saveProgress(next);
                  return next;
                });
              }
              setScreen('menu');
            }}
            onRatingChange={(serverRating) => {
              if (!Number.isFinite(serverRating)) return;
              setProgress(prev => {
                if (prev.onlineRankedRating === serverRating) return prev;
                const next = { ...prev, onlineRankedRating: serverRating };
                saveProgress(next);
                return next;
              });
            }}
            unlockedIds={progress.unlockedIds}
            favoriteId={progress.favoriteId}
            equippedSkins={progress.equippedSkins || {}}
            equippedAccessories={progress.equippedAccessories || {}}
            sfxVolume={progress.settings?.sfxVolume ?? 70}
            musicVolume={progress.settings?.musicVolume ?? 50}
            settings={progress.settings || {}}
            botElo={progress.rankedRating}
            onlineElo={progress.onlineRankedRating}
            equippedMovementTrails={progress.equippedMovementTrails || {}}
            charLevels={progress.charLevels || {}}
            equippedElements={progress.equippedElements || {}}
            onEquipElement={equipElement}
            equippedShikigami={progress.equippedShikigami || {}}
            equippedEmotes={progress.equippedEmotes || {}}
            ownedAccessories={progress.ownedAccessories || []}
            ownedShikigami={progress.ownedShikigami || []}
            onEquipAccessory={equipAccessory}
          />
        )}

        {screen === 'lan' && (
          <LANLobby
            onBack={goBack}
            onEnd={() => setScreen('menu')}
            unlockedIds={progress.unlockedIds}
            favoriteId={progress.favoriteId}
            equippedSkins={progress.equippedSkins || {}}
            equippedAccessories={progress.equippedAccessories || {}}
            equippedMovementTrails={progress.equippedMovementTrails || {}}
            settings={progress.settings || {}}
            sfxVolume={progress.settings?.sfxVolume ?? 70}
            musicVolume={progress.settings?.musicVolume ?? 50}
            charLevels={progress.charLevels || {}}
            equippedElements={progress.equippedElements || {}}
            onEquipElement={equipElement}
            equippedShikigami={progress.equippedShikigami || {}}
            ownedShikigami={progress.ownedShikigami || []}
            ownedAccessories={progress.ownedAccessories || []}
            onEquipAccessory={equipAccessory}
            ownedCrossovers={progress.ownedCrossovers || []}
            equippedCrossovers={progress.equippedCrossovers || {}}
            onEquipCrossover={equipCrossover}
            customCharsData={customCharData} customNumberMap={customNumberMap}
          />
        )}

        {screen === 'leaderboard' && (
          <Leaderboard onBack={goBack} />
        )}

        {screen === 'leaderboardhall' && (
          <LeaderboardHall onBack={goBack} />
        )}

        {screen === 'flyers' && (
          <FlyerBoard onBack={goBack} />
        )}

        {screen === 'controller' && (
          <ControllerSettings onBack={goBack} settings={progress.settings || {}} onSaveSettings={(s) => update({ settings: s })} />
        )}

        {screen === 'winscreen' && winData && (
          <WinScreen charId={winData.charId} customCharsData={winData.customCharsData}
            victoryEmote={progress.equippedEmotes?.victoryEmote}
            onContinue={() => setScreen('rewards')} />
        )}

        {screen === 'about' && <AboutTheGame onBack={goBack} />}

        {screen === 'grandcircuit' && (
          <GrandCircuit
            onBack={goBack}
            onEnd={(res) => {
              if (res?.userWon) {
                bumpTrophy('fight');
                setProgress(prev => { const next = { ...prev, charMastery: recordMasteryWin(prev.charMastery || {}, prev.favoriteId || 'yellow') }; saveProgress(next); return next; });
              }
              setScreen('menu');
            }}
            unlockedIds={progress.unlockedIds}
            favoriteId={progress.favoriteId}
            settings={progress.settings || {}}
            sfxVolume={progress.settings?.sfxVolume ?? 70}
            musicVolume={progress.settings?.musicVolume ?? 50}
            equippedAccessories={progress.equippedAccessories || {}}
            equippedSkins={progress.equippedSkins || {}}
            customCharsData={customCharData}
            charLevels={progress.charLevels || {}}
            equippedElements={progress.equippedElements || {}}
            onEquipElement={equipElement}
            equippedShikigami={progress.equippedShikigami || {}}
            equippedEmotes={progress.equippedEmotes || {}}
          />
        )}

        {screen === 'matchreview' && (battleResult || soccerResult) && (
          <MatchReview
            mode={battleResult ? 'fight' : 'soccer'}
            data={battleResult || soccerResult}
            onContinue={() => { setBattleResult(null); setSoccerResult(null); setScreen('menu'); }}
          />
        )}

        {screen === 'lore' && (
          <LoreLibrary onBack={goBack} />
        )}
      </div>
      </GameScreenErrorBoundary>

      {(progress?.settings?.mobileMode === true || autoMobileDevice) && TOUCH_SCREENS.includes(screen) && (
        <TouchControls keybinds={getKeybinds(progress.settings).p1} settings={progress.settings || {}} />
      )}
      <GlobalClipRecorder enabled={progress?.settings?.enableClips === true} />

      {showDailyReward && (
        <DailyRewards
          onClose={() => setShowDailyReward(false)}
          onClaim={(reward) => { addCoins(reward); }}
        />
      )}
      {(accountLoadStatus === 'checking' || accountLoadStatus === 'loading' || accountLoadStatus === 'resetting') && (
        <div className="fixed inset-0 z-[200] grid place-items-center bg-[#080617]/90 px-6 text-center" role="status" aria-live="polite">
          <div className="max-w-md rounded-3xl border border-violet-300/40 bg-[#17122d] px-8 py-7 shadow-2xl">
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-violet-300/25 border-t-violet-200" />
            <p className="font-heading text-lg text-white">{accountLoadStatus === 'resetting' ? 'Resetting account progress' : accountLoadStatus === 'checking' ? 'Checking sign-in' : 'Loading account progress'}</p>
            <p className="mt-2 text-sm text-slate-300">{accountLoadStatus === 'resetting' ? 'Waiting for the server to confirm the reset.' : accountLoadStatus === 'checking' ? 'Guest progress stays on this device.' : 'Your saved game data is being synchronized.'}</p>
          </div>
        </div>
      )}
      {accountLoadStatus === 'error' && (
        <div className="fixed inset-0 z-[200] grid place-items-center bg-[#080617]/95 px-6 text-center" role="alertdialog" aria-modal="true" aria-labelledby="account-load-title">
          <div className="max-w-lg rounded-3xl border border-rose-300/45 bg-[#17122d] px-8 py-7 shadow-2xl">
            <h2 id="account-load-title" className="font-heading text-xl text-white">Could not load account progress</h2>
            <p className="mt-3 text-sm text-slate-300">{accountLoadError || 'Your saved data is unavailable right now.'}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" className="rounded-full bg-violet-600 px-6 py-3 font-semibold text-white hover:bg-violet-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" onClick={() => setAccountLoadRetry(value => value + 1)}>Retry</button>
              <button type="button" className="rounded-full border border-white/25 px-6 py-3 font-semibold text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white" onClick={() => supabase.auth.signOut()}>Sign out</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
