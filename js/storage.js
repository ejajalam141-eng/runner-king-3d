// RUNNER KING 3D - Persistent Save System (localStorage)
window.RKStore = (function () {
  const SAVE_KEY = 'rk3d_save_v2';

  function defaultState() {
    const legacyBest = parseInt(localStorage.getItem('rk3d_best') || '0', 10) || 0;
    return {
      coins: 1200,
      diamonds: 35,
      bestScore: legacyBest,
      totalRuns: 0,
      totalDist: 0,
      totalCoins: 0,
      totalDiamonds: 0,
      unlockedChars: ['king'],
      selectedChar: 'king',
      unlockedBoards: ['classic'],
      selectedBoard: 'classic',
      boardCount: 3,
      unlockedTrains: ['metro'],
      selectedTrain: 'metro',
      unlockedPaints: ['default'],
      selectedPaint: 'default',
      selectedEvent: 'city',
      completedEvents: [],
      claimedMissions: [],
      claimedAchievements: [],
      dailyStreak: 0,
      lastDailyClaim: '',
      leaderboard: window.RKData.DEFAULT_LEADERBOARD.slice(),
      settings: {
        music: true,
        sfx: true,
        quality: 'high',
        sensitivity: 'normal'
      }
    };
  }

  let data = load();

  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return Object.assign(defaultState(), parsed, {
        settings: Object.assign(defaultState().settings, parsed.settings || {})
      });
    } catch (e) {
      return defaultState();
    }
  }

  function save() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
      localStorage.setItem('rk3d_best', String(data.bestScore));
    } catch (e) {}
  }

  function get() {
    return data;
  }

  function reset() {
    data = defaultState();
    save();
    return data;
  }

  function recordRun(runScore, runCoins, runDiamonds, runDist, eventId) {
    const s = Math.floor(runScore);
    const d = Math.floor(runDist);
    data.coins += runCoins;
    data.diamonds += runDiamonds;
    data.totalRuns += 1;
    data.totalCoins += runCoins;
    data.totalDiamonds += runDiamonds;
    data.totalDist += d;
    if (s > data.bestScore) data.bestScore = s;

    // Update leaderboard
    data.leaderboard.push({ name: 'YOU (' + (getChar().name) + ')', score: s, isPlayer: true });
    data.leaderboard.sort((a, b) => b.score - a.score);
    data.leaderboard = data.leaderboard.slice(0, 10);

    // Check event completion
    const ev = window.RKData.EVENTS.find(e => e.id === eventId);
    if (ev && d >= ev.targetDist && !data.completedEvents.includes(ev.id)) {
      data.completedEvents.push(ev.id);
      data.coins += ev.rewardCoins;
      data.diamonds += ev.rewardDiamonds;
    }

    save();
  }

  function getChar() {
    return window.RKData.CHARACTERS.find(c => c.id === data.selectedChar) || window.RKData.CHARACTERS[0];
  }

  function getBoard() {
    return window.RKData.HOVERBOARDS.find(b => b.id === data.selectedBoard) || window.RKData.HOVERBOARDS[0];
  }

  function getTrain() {
    return window.RKData.TRAIN_MODELS.find(t => t.id === data.selectedTrain) || window.RKData.TRAIN_MODELS[0];
  }

  function getPaint() {
    return window.RKData.TRAIN_PAINTS.find(p => p.id === data.selectedPaint) || window.RKData.TRAIN_PAINTS[0];
  }

  function getEvent() {
    return window.RKData.EVENTS.find(e => e.id === data.selectedEvent) || window.RKData.EVENTS[0];
  }

  return {
    get,
    save,
    reset,
    recordRun,
    getChar,
    getBoard,
    getTrain,
    getPaint,
    getEvent
  };
})();
