// RUNNER KING 3D - Complete 15-Page Interactive UI Hub
window.RKUI = (function () {
  const menuOverlay = document.getElementById('menu-overlay');
  const pageOverlay = document.getElementById('page-overlay');
  const pageTitle = document.getElementById('page-title');
  const pageBody = document.getElementById('page-body');
  const pageBack = document.getElementById('page-back');
  const toastEl = document.getElementById('toast');

  const menuCoins = document.getElementById('menu-coins');
  const menuDiamonds = document.getElementById('menu-diamonds');
  const menuBest = document.getElementById('menu-best');
  const menuCharName = document.getElementById('menu-char-name');
  const menuEventName = document.getElementById('menu-event-name');

  let currentPage = null;
  let toastTimer = null;

  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }

  function hexCss(num) {
    return '#' + num.toString(16).padStart(6, '0');
  }

  function refresh() {
    const s = window.RKStore.get();
    if (menuCoins) menuCoins.textContent = s.coins.toLocaleString();
    if (menuDiamonds) menuDiamonds.textContent = s.diamonds.toLocaleString();
    if (menuBest) menuBest.textContent = s.bestScore.toLocaleString();
    if (menuCharName) menuCharName.textContent = window.RKStore.getChar().name;
    if (menuEventName) menuEventName.textContent = window.RKStore.getEvent().name;
    const pCoins = document.getElementById('page-coins');
    const pDia = document.getElementById('page-diamonds');
    if (pCoins) pCoins.textContent = s.coins.toLocaleString();
    if (pDia) pDia.textContent = s.diamonds.toLocaleString();
    if (currentPage) renderPage(currentPage);
  }

  function hideAllPages() {
    currentPage = null;
    if (pageOverlay) pageOverlay.classList.add('hidden');
  }

  function openPage(pageId) {
    window.soundEngine.init();
    window.soundEngine.playButton();
    currentPage = pageId;
    menuOverlay.classList.add('hidden');
    pageOverlay.classList.remove('hidden');

    if (pageId === 'characters') window.RKGame.setPreview('char');
    else if (pageId === 'boards') window.RKGame.setPreview('board');
    else if (pageId === 'trains' || pageId === 'paint') window.RKGame.setPreview('train');
    else window.RKGame.setPreview('none');

    renderPage(pageId);
    refresh();
  }

  function closePage() {
    window.soundEngine.playButton();
    hideAllPages();
    window.RKGame.setPreview('none');
    menuOverlay.classList.remove('hidden');
    refresh();
  }

  if (pageBack) pageBack.addEventListener('click', closePage);

  function buyOrEquip(kind, item) {
    const s = window.RKStore.get();
    let unlockedKey, selectedKey;
    if (kind === 'char') { unlockedKey = 'unlockedChars'; selectedKey = 'selectedChar'; }
    else if (kind === 'board') { unlockedKey = 'unlockedBoards'; selectedKey = 'selectedBoard'; }
    else if (kind === 'train') { unlockedKey = 'unlockedTrains'; selectedKey = 'selectedTrain'; }
    else if (kind === 'paint') { unlockedKey = 'unlockedPaints'; selectedKey = 'selectedPaint'; }

    if (s[unlockedKey].includes(item.id)) {
      s[selectedKey] = item.id;
      window.RKStore.save();
      if (kind === 'char' || kind === 'board') window.RKGame.rebuildPlayer();
      if (kind === 'train' || kind === 'paint') window.RKGame.setPreview('train');
      window.soundEngine.playButton();
      toast('Equipped: ' + item.name);
      refresh();
      return;
    }

    const bal = item.currency === 'diamonds' ? s.diamonds : s.coins;
    if (bal < item.price) {
      toast('Not enough ' + item.currency + '!');
      return;
    }

    if (item.currency === 'diamonds') s.diamonds -= item.price;
    else s.coins -= item.price;

    s[unlockedKey].push(item.id);
    s[selectedKey] = item.id;
    window.RKStore.save();
    window.soundEngine.playDiamond();
    if (kind === 'char' || kind === 'board') window.RKGame.rebuildPlayer();
    if (kind === 'train' || kind === 'paint') window.RKGame.setPreview('train');
    toast('Unlocked & Equipped: ' + item.name + '!');
    refresh();
  }

  function renderPage(id) {
    const s = window.RKStore.get();
    const D = window.RKData;
    pageBody.innerHTML = '';

    if (id === 'characters') {
      pageTitle.textContent = 'CHARACTERS (20)';
      pageBody.innerHTML = '<div class="sub-hint">Live 3D Preview above! Tap any character to preview, buy, or equip.</div>';
      const grid = document.createElement('div');
      grid.className = 'item-grid';
      D.CHARACTERS.forEach((c) => {
        const owned = s.unlockedChars.includes(c.id);
        const equipped = s.selectedChar === c.id;
        const card = document.createElement('div');
        card.className = 'item-card' + (equipped ? ' equipped' : '');
        card.innerHTML = `
          <div class="swatch" style="background:linear-gradient(135deg,${hexCss(c.jacket)},${hexCss(c.trim)})">${c.hat === 'crown' ? '👑' : '🏃'}</div>
          <div class="item-name">${c.name}</div>
          <div class="item-meta">${c.title}</div>
          <button class="item-btn ${equipped ? 'btn-eq' : (owned ? 'btn-use' : 'btn-buy')}">
            ${equipped ? 'EQUIPPED' : (owned ? 'SELECT' : (c.currency === 'diamonds' ? '💎 ' + c.price : '🪙 ' + c.price))}
          </button>`;
        card.querySelector('button').onclick = () => buyOrEquip('char', c);
        grid.appendChild(card);
      });
      pageBody.appendChild(grid);
    }

    else if (id === 'collection') {
      pageTitle.textContent = 'COLLECTION';
      pageBody.innerHTML = `
        <div class="stats-grid" style="margin-bottom:14px;">
          <div class="stat-box"><div class="stat-label">Characters</div><div class="stat-value orange">${s.unlockedChars.length}/${D.CHARACTERS.length}</div></div>
          <div class="stat-box"><div class="stat-label">Boards</div><div class="stat-value cyan">${s.unlockedBoards.length}/${D.HOVERBOARDS.length}</div></div>
          <div class="stat-box"><div class="stat-label">Trains</div><div class="stat-value gold">${s.unlockedTrains.length}/${D.TRAIN_MODELS.length}</div></div>
        </div>
        <div class="section-label">Unlocked Characters & Skins</div>
        <div class="item-grid" id="col-chars"></div>
        <div class="section-label" style="margin-top:14px;">Unlocked Hoverboards</div>
        <div class="item-grid" id="col-boards"></div>
        <div class="section-label" style="margin-top:14px;">Unlocked Train Paints</div>
        <div class="item-grid" id="col-paints"></div>`;
      const cc = pageBody.querySelector('#col-chars');
      D.CHARACTERS.filter(c => s.unlockedChars.includes(c.id)).forEach(c => {
        const el = document.createElement('div');
        el.className = 'item-card';
        el.innerHTML = `<div class="swatch" style="background:${hexCss(c.jacket)}">👑</div><div class="item-name">${c.name}</div><div class="item-meta">Owned</div>`;
        cc.appendChild(el);
      });
      const cb = pageBody.querySelector('#col-boards');
      D.HOVERBOARDS.filter(b => s.unlockedBoards.includes(b.id)).forEach(b => {
        const el = document.createElement('div');
        el.className = 'item-card';
        el.innerHTML = `<div class="swatch" style="background:${hexCss(b.color)}">🛹</div><div class="item-name">${b.name}</div><div class="item-meta">Owned</div>`;
        cb.appendChild(el);
      });
      const cp = pageBody.querySelector('#col-paints');
      D.TRAIN_PAINTS.filter(p => s.unlockedPaints.includes(p.id)).forEach(p => {
        const el = document.createElement('div');
        el.className = 'item-card';
        el.innerHTML = `<div class="swatch" style="background:${hexCss(p.colors[0])}">🎨</div><div class="item-name">${p.name}</div><div class="item-meta">Owned</div>`;
        cp.appendChild(el);
      });
    }

    else if (id === 'shop') {
      pageTitle.textContent = 'SHOP';
      const grid = document.createElement('div');
      grid.className = 'item-grid';
      const specials = [
        { name: '3x Hoverboards', meta: 'Crash Shield', btn: '🪙 300', act: () => { if (s.coins < 300) return toast('Need 300 coins!'); s.coins -= 300; s.boardCount += 3; window.RKStore.save(); toast('+3 Hoverboards!'); refresh(); } },
        { name: '10x Hoverboards', meta: 'Mega Pack', btn: '💎 8', act: () => { if (s.diamonds < 8) return toast('Need 8 diamonds!'); s.diamonds -= 8; s.boardCount += 10; window.RKStore.save(); toast('+10 Hoverboards!'); refresh(); } },
        { name: '500 Coins Pack', meta: 'Exchange', btn: '💎 5', act: () => { if (s.diamonds < 5) return toast('Need 5 diamonds!'); s.diamonds -= 5; s.coins += 500; window.RKStore.save(); toast('+500 Coins!'); refresh(); } },
        { name: '2,000 Coins Pack', meta: 'Best Value', btn: '💎 16', act: () => { if (s.diamonds < 16) return toast('Need 16 diamonds!'); s.diamonds -= 16; s.coins += 2000; window.RKStore.save(); toast('+2,000 Coins!'); refresh(); } }
      ];
      specials.forEach(sp => {
        const card = document.createElement('div');
        card.className = 'item-card';
        card.innerHTML = `<div class="swatch" style="background:linear-gradient(135deg,#f59e0b,#ec4899)">🛒</div><div class="item-name">${sp.name}</div><div class="item-meta">${sp.meta}</div><button class="item-btn btn-buy">${sp.btn}</button>`;
        card.querySelector('button').onclick = sp.act;
        grid.appendChild(card);
      });
      pageBody.appendChild(grid);

      const quick = document.createElement('div');
      quick.className = 'sub-hint';
      quick.style.marginTop = '12px';
      quick.textContent = 'Also buy Skins, Boards & Train Paints directly in their tabs!';
      pageBody.appendChild(quick);
    }

    else if (id === 'boards') {
      pageTitle.textContent = 'HOVERBOARDS';
      pageBody.innerHTML = `<div class="sub-hint">Shields Owned: <b>${s.boardCount}</b> — Double-tap or press <b>H</b> in-game to activate!</div>`;
      const grid = document.createElement('div');
      grid.className = 'item-grid';
      D.HOVERBOARDS.forEach(b => {
        const owned = s.unlockedBoards.includes(b.id);
        const equipped = s.selectedBoard === b.id;
        const card = document.createElement('div');
        card.className = 'item-card' + (equipped ? ' equipped' : '');
        card.innerHTML = `
          <div class="swatch" style="background:linear-gradient(135deg,${hexCss(b.color)},${hexCss(b.glow)})">🛹</div>
          <div class="item-name">${b.name}</div>
          <div class="item-meta">${b.desc}</div>
          <button class="item-btn ${equipped ? 'btn-eq' : (owned ? 'btn-use' : 'btn-buy')}">
            ${equipped ? 'EQUIPPED' : (owned ? 'EQUIP' : (b.currency === 'diamonds' ? '💎 ' + b.price : '🪙 ' + b.price))}
          </button>`;
        card.querySelector('button').onclick = () => buyOrEquip('board', b);
        grid.appendChild(card);
      });
      pageBody.appendChild(grid);
    }

    else if (id === 'trains') {
      pageTitle.textContent = 'TRAIN COLLECTION';
      const grid = document.createElement('div');
      grid.className = 'item-grid';
      D.TRAIN_MODELS.forEach(t => {
        const owned = s.unlockedTrains.includes(t.id);
        const equipped = s.selectedTrain === t.id;
        const card = document.createElement('div');
        card.className = 'item-card' + (equipped ? ' equipped' : '');
        card.innerHTML = `
          <div class="swatch" style="background:linear-gradient(135deg,${hexCss(t.roofColor)},${hexCss(t.stripeColor)})">🚆</div>
          <div class="item-name">${t.name}</div>
          <div class="item-meta">${t.desc}</div>
          <button class="item-btn ${equipped ? 'btn-eq' : (owned ? 'btn-use' : 'btn-buy')}">
            ${equipped ? 'EQUIPPED' : (owned ? 'EQUIP' : (t.currency === 'diamonds' ? '💎 ' + t.price : '🪙 ' + t.price))}
          </button>`;
        card.querySelector('button').onclick = () => buyOrEquip('train', t);
        grid.appendChild(card);
      });
      pageBody.appendChild(grid);
    }

    else if (id === 'paint') {
      pageTitle.textContent = 'TRAIN PAINT & SKINS';
      const grid = document.createElement('div');
      grid.className = 'item-grid';
      D.TRAIN_PAINTS.forEach(p => {
        const owned = s.unlockedPaints.includes(p.id);
        const equipped = s.selectedPaint === p.id;
        const card = document.createElement('div');
        card.className = 'item-card' + (equipped ? ' equipped' : '');
        card.innerHTML = `
          <div class="swatch" style="background:linear-gradient(135deg,${hexCss(p.colors[0])},${hexCss(p.colors[p.colors.length - 1])})">🎨</div>
          <div class="item-name">${p.name}</div>
          <div class="item-meta">Live 3D coach skin</div>
          <button class="item-btn ${equipped ? 'btn-eq' : (owned ? 'btn-use' : 'btn-buy')}">
            ${equipped ? 'EQUIPPED' : (owned ? 'APPLY' : (p.currency === 'diamonds' ? '💎 ' + p.price : '🪙 ' + p.price))}
          </button>`;
        card.querySelector('button').onclick = () => buyOrEquip('paint', p);
        grid.appendChild(card);
      });
      pageBody.appendChild(grid);
    }

    else if (id === 'currency') {
      pageTitle.textContent = 'COINS & DIAMONDS';
      pageBody.innerHTML = `
        <div class="stats-grid">
          <div class="stat-box"><div class="stat-label">Coins</div><div class="stat-value gold">🪙 ${s.coins.toLocaleString()}</div></div>
          <div class="stat-box"><div class="stat-label">Diamonds</div><div class="stat-value cyan">💎 ${s.diamonds.toLocaleString()}</div></div>
          <div class="stat-box"><div class="stat-label">Boards</div><div class="stat-value orange">🛹 ${s.boardCount}</div></div>
        </div>
        <div class="sub-hint" style="margin-top:14px;">Exchange Diamonds for Coins instantly:</div>
        <div class="list-stack">
          <div class="list-row"><div><b>1,000 Coins</b><div class="item-meta">Instant wallet boost</div></div><button class="item-btn btn-buy" id="ex-1">💎 8</button></div>
          <div class="list-row"><div><b>3,000 Coins</b><div class="item-meta">Pro runner bundle</div></div><button class="item-btn btn-buy" id="ex-2">💎 20</button></div>
          <div class="list-row"><div><b>Free Daily Bonus</b><div class="item-meta">Claim in Daily Rewards</div></div><button class="item-btn btn-use" id="go-daily">OPEN</button></div>
        </div>`;
      pageBody.querySelector('#ex-1').onclick = () => { if (s.diamonds < 8) return toast('Need 8 diamonds!'); s.diamonds -= 8; s.coins += 1000; window.RKStore.save(); toast('+1,000 Coins!'); refresh(); };
      pageBody.querySelector('#ex-2').onclick = () => { if (s.diamonds < 20) return toast('Need 20 diamonds!'); s.diamonds -= 20; s.coins += 3000; window.RKStore.save(); toast('+3,000 Coins!'); refresh(); };
      pageBody.querySelector('#go-daily').onclick = () => openPage('daily');
    }

    else if (id === 'events') {
      pageTitle.textContent = 'EVENTS (10 MODES)';
      const list = document.createElement('div');
      list.className = 'list-stack';
      D.EVENTS.forEach(ev => {
        const done = s.completedEvents.includes(ev.id);
        const active = s.selectedEvent === ev.id;
        const row = document.createElement('div');
        row.className = 'list-row' + (active ? ' equipped' : '');
        row.innerHTML = `
          <div>
            <b>${ev.name}</b> <span class="badge">${ev.type}</span> ${done ? '<span class="badge ok">DONE</span>' : ''}
            <div class="item-meta">${ev.goal} • Reward: 🪙${ev.rewardCoins} 💎${ev.rewardDiamonds}</div>
          </div>
          <button class="item-btn ${active ? 'btn-eq' : 'btn-use'}">${active ? 'PLAY' : 'SELECT'}</button>`;
        row.querySelector('button').onclick = () => {
          s.selectedEvent = ev.id;
          window.RKStore.save();
          window.RKGame.applyEventTheme();
          if (active) window.RKGame.startGame();
          else { toast('Event selected: ' + ev.name); refresh(); }
        };
        list.appendChild(row);
      });
      pageBody.appendChild(list);
    }

    else if (id === 'missions') {
      pageTitle.textContent = 'MISSIONS';
      const list = document.createElement('div');
      list.className = 'list-stack';
      D.MISSIONS.forEach(m => {
        const val = s[m.key] || 0;
        const claimed = s.claimedMissions.includes(m.id);
        const ready = val >= m.target && !claimed;
        const row = document.createElement('div');
        row.className = 'list-row';
        row.innerHTML = `
          <div>
            <b>${m.title}</b>
            <div class="item-meta">${m.desc} (${Math.min(val, m.target)}/${m.target}) • 🪙${m.rewardCoins} 💎${m.rewardDiamonds}</div>
          </div>
          <button class="item-btn ${claimed ? 'btn-eq' : (ready ? 'btn-buy' : 'btn-disabled')}">${claimed ? 'CLAIMED' : (ready ? 'CLAIM' : 'IN PROGRESS')}</button>`;
        if (ready) {
          row.querySelector('button').onclick = () => {
            s.claimedMissions.push(m.id);
            s.coins += m.rewardCoins;
            s.diamonds += m.rewardDiamonds;
            window.RKStore.save();
            window.soundEngine.playDiamond();
            toast('Mission Claimed!');
            refresh();
          };
        }
        list.appendChild(row);
      });
      pageBody.appendChild(list);
    }

    else if (id === 'daily') {
      pageTitle.textContent = 'DAILY REWARDS';
      const today = new Date().toISOString().slice(0, 10);
      const canClaim = s.lastDailyClaim !== today;
      const nextDay = (s.dailyStreak % 7) + 1;
      const grid = document.createElement('div');
      grid.className = 'item-grid';
      D.DAILY_REWARDS.forEach(r => {
        const claimed = s.dailyStreak >= r.day && !(r.day === 7 && canClaim && s.dailyStreak === 7);
        const isToday = canClaim && r.day === nextDay;
        const card = document.createElement('div');
        card.className = 'item-card' + (isToday ? ' equipped' : '');
        card.innerHTML = `
          <div class="item-name">${r.label}</div>
          <div class="item-meta">🪙 ${r.coins}<br>💎 ${r.diamonds}</div>
          <button class="item-btn ${isToday ? 'btn-buy' : (claimed ? 'btn-eq' : 'btn-disabled')}">${isToday ? 'CLAIM' : (claimed ? 'DONE' : 'LOCKED')}</button>`;
        if (isToday) {
          card.querySelector('button').onclick = () => {
            s.coins += r.coins;
            s.diamonds += r.diamonds;
            s.dailyStreak = r.day;
            s.lastDailyClaim = today;
            window.RKStore.save();
            window.soundEngine.playDiamond();
            toast('Daily Reward Claimed!');
            refresh();
          };
        }
        grid.appendChild(card);
      });
      pageBody.appendChild(grid);
    }

    else if (id === 'achievements') {
      pageTitle.textContent = 'ACHIEVEMENTS';
      const list = document.createElement('div');
      list.className = 'list-stack';
      D.ACHIEVEMENTS.forEach(a => {
        const val = Array.isArray(s[a.key]) ? s[a.key].length : (s[a.key] || 0);
        const claimed = s.claimedAchievements.includes(a.id);
        const ready = val >= a.target && !claimed;
        const row = document.createElement('div');
        row.className = 'list-row';
        row.innerHTML = `
          <div>
            <b>${a.title}</b>
            <div class="item-meta">${a.desc} (${Math.min(val, a.target)}/${a.target}) • 💎${a.rewardDiamonds}</div>
          </div>
          <button class="item-btn ${claimed ? 'btn-eq' : (ready ? 'btn-buy' : 'btn-disabled')}">${claimed ? 'DONE' : (ready ? 'CLAIM' : 'LOCKED')}</button>`;
        if (ready) {
          row.querySelector('button').onclick = () => {
            s.claimedAchievements.push(a.id);
            s.diamonds += a.rewardDiamonds;
            window.RKStore.save();
            window.soundEngine.playDiamond();
            toast('Achievement Unlocked!');
            refresh();
          };
        }
        list.appendChild(row);
      });
      pageBody.appendChild(list);
    }

    else if (id === 'leaderboard') {
      pageTitle.textContent = 'LEADERBOARD';
      const list = document.createElement('div');
      list.className = 'list-stack';
      s.leaderboard.forEach((entry, idx) => {
        const row = document.createElement('div');
        row.className = 'list-row' + (entry.isPlayer ? ' equipped' : '');
        row.innerHTML = `<div><b>#${idx + 1} ${entry.name}</b></div><div class="stat-value orange" style="font-size:17px;">${entry.score.toLocaleString()}</div>`;
        list.appendChild(row);
      });
      pageBody.appendChild(list);
    }

    else if (id === 'settings') {
      pageTitle.textContent = 'SETTINGS';
      const st = s.settings;
      pageBody.innerHTML = `
        <div class="list-stack">
          <div class="list-row"><b>Background Music</b><button class="item-btn ${st.music ? 'btn-use' : 'btn-disabled'}" id="set-music">${st.music ? 'ON' : 'OFF'}</button></div>
          <div class="list-row"><b>Sound Effects</b><button class="item-btn ${st.sfx ? 'btn-use' : 'btn-disabled'}" id="set-sfx">${st.sfx ? 'ON' : 'OFF'}</button></div>
          <div class="list-row"><b>Graphics Quality</b><button class="item-btn btn-use" id="set-qual">${st.quality.toUpperCase()}</button></div>
          <div class="list-row"><b>Swipe Sensitivity</b><button class="item-btn btn-use" id="set-sens">${st.sensitivity.toUpperCase()}</button></div>
          <div class="list-row"><b>Reset All Progress</b><button class="item-btn btn-danger" id="set-reset">RESET</button></div>
        </div>`;
      pageBody.querySelector('#set-music').onclick = () => {
        st.music = !st.music;
        window.soundEngine.setMusicEnabled(st.music);
        window.RKStore.save();
        refresh();
      };
      pageBody.querySelector('#set-sfx').onclick = () => {
        st.sfx = !st.sfx;
        window.soundEngine.setSfxEnabled(st.sfx);
        window.RKStore.save();
        refresh();
      };
      pageBody.querySelector('#set-qual').onclick = () => {
        const order = ['high', 'medium', 'low'];
        const next = order[(order.indexOf(st.quality) + 1) % order.length];
        st.quality = next;
        window.RKGame.setGraphicsQuality(st.quality);
        window.RKStore.save();
        toast('Graphics: ' + st.quality.toUpperCase());
        refresh();
      };
      pageBody.querySelector('#set-sens').onclick = () => {
        st.sensitivity = st.sensitivity === 'normal' ? 'high' : 'normal';
        window.RKStore.save();
        toast('Sensitivity: ' + st.sensitivity.toUpperCase());
        refresh();
      };
      pageBody.querySelector('#set-reset').onclick = () => {
        if (confirm('Reset all coins, diamonds, unlocks, and scores?')) {
          window.RKStore.reset();
          window.RKGame.rebuildPlayer();
          window.RKGame.applyEventTheme();
          toast('Progress reset');
          refresh();
        }
      };
    }
  }

  // Wire all main-menu hub buttons
  document.querySelectorAll('[data-page]').forEach(btn => {
    btn.addEventListener('click', () => openPage(btn.getAttribute('data-page')));
  });

  refresh();
  return { openPage, closePage, hideAllPages, refresh, toast };
})();
