// Главный игровой цикл 3D-рыбалки «Второй смены» (Лыжный пер., д. 2 -> ИТШ № 777)
// Новая механика боя: выносливость рыбы, QTE-выкачивание, контр-увод, внезапные рабочие события,
// Ультиматум шефа «НАДО БЫЛО ВЧЕРА!», магазин снастей (удочки, Анти-БПЛА сетки, наживки) + MacBook & iPhone!

(function () {
  const STORAGE_KEY_SAVE = 'lyzhny_fishing_save_v2';
  const STORAGE_KEY_CFG = 'lyzhny_fishing_cfg_v2';

  const canvas = document.getElementById('scene');
  const renderer = new window.CourtyardRenderer(canvas);
  const sonarCanvas = document.getElementById('sonarCanvas');
  const sonar = sonarCanvas ? new window.CourtyardSonar(sonarCanvas) : null;

  // === Персонализация ===
  function loadConfig() {
    let cfg = JSON.parse(JSON.stringify(window.DEFAULT_CONFIG));
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CFG);
      if (saved) {
        const p = JSON.parse(saved);
        cfg = { ...cfg, ...p, customNames: { ...cfg.customNames, ...(p.customNames || {}) } };
      }
    } catch (_) {}
    try {
      if (location.hash && location.hash.startsWith('#gift=')) {
        const b64 = location.hash.slice(6).replace(/-/g, '+').replace(/_/g, '/');
        const jsonStr = decodeURIComponent(escape(atob(b64)));
        const p = JSON.parse(jsonStr);
        cfg = { ...cfg, ...p, customNames: { ...cfg.customNames, ...(p.customNames || {}) } };
      }
    } catch (_) {}
    return cfg;
  }

  function saveConfig(cfg) {
    try { localStorage.setItem(STORAGE_KEY_CFG, JSON.stringify(cfg)); } catch (_) {}
  }

  function defaultSave() {
    const baits = {};
    for (const b of window.BAITS) baits[b.id] = b.infinite ? 999 : b.startCount;
    return {
      totalCaught: 0,
      totalKg: 0,
      totalMln: 0,
      budgetMln: 10.0, // Стартовый бюджет «Второй смены», чтобы сразу попробовать улучшения!
      ownedRods: ['rod_start'],
      equippedRod: 'rod_start',
      ownedLines: ['line_start'],
      equippedLine: 'line_start',
      bestKg: null,
      bestDeal: null,
      collection: {},
      baits
    };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SAVE);
      if (raw) {
        const d = JSON.parse(raw);
        const def = defaultSave();
        return {
          ...def,
          ...d,
          ownedRods: d.ownedRods || def.ownedRods,
          ownedLines: d.ownedLines || def.ownedLines,
          baits: { ...def.baits, ...(d.baits || {}) }
        };
      }
    } catch (_) {}
    return defaultSave();
  }

  function persistSave() {
    try { localStorage.setItem(STORAGE_KEY_SAVE, JSON.stringify(save)); } catch (_) {}
  }

  let config = loadConfig();
  let save = loadSave();

  function getEquippedRod() {
    return window.RODS.find((r) => r.id === save.equippedRod) || window.RODS[0];
  }
  function getEquippedLine() {
    return window.LINES.find((l) => l.id === save.equippedLine) || window.LINES[0];
  }
  function displayName(item) {
    if (item.customKey && config.customNames && config.customNames[item.customKey]) {
      return config.customNames[item.customKey];
    }
    return item.name;
  }

  // === Состояние игры ===
  const state = {
    phase: 'idle', // 'idle' | 'casting' | 'bouncing' | 'waiting' | 'biting' | 'fighting' | 'snagged' | 'caught'
    selectedBait: 'kp',
    hoverNormX: 0,
    hoverWorld: null,
    hoverZone: null,
    hoverInspect: null,
    activeZone: window.FISHING_ZONES[1],
    bobber: null,
    castAnim: 0,
    castTimer: 0,
    jerkAnim: 0,
    jerkDir: 1,
    rodLeanX: 0,
    waitTimer: 0,
    nibbleTimer: 0,
    biteWindow: 0,
    currentCatch: null,
    currentKg: 0,
    currentDeal: 0,
    // Зацеп
    snagObstacle: null,
    snagProgress: 0,
    lastMouseX: null,
    lastFlickTime: 0,
    // Динамический бой (выносливость рыбы + QTE + события + Ультиматум!)
    reeling: false,
    tension: 0.25,
    overheatTimer: 0,
    fishStamina: 100, // 100 -> 0 (когда устала — идёт в 2.6× легче!)
    fishStunTimer: 0, // Оглушение от «НАДО БЫЛО ВЧЕРА!» или БПЛА-сетки
    fishSurge: false,
    surgeTimer: 0,
    fishStartDist: 100,
    fishDist: 100,
    reelSpin: 0,
    ultCharge: 100, // На старте заряжен на 100%, чтобы Дмитрий сразу оценил прикол!
    // Активный QTE / рабочее событие во время боя
    activeQte: null, // { type: 'pump'|'left'|'right'|'event', title, sub, btnText, key, maxTime, remTime, eventObj }
    qteCooldown: 1.8,
    eventTriggeredThisFight: false,
    dealMult: 1.0,
    // Баффы от коллег
    buffLucky: false,
    buffStrongLine: false,
    buffTiredFish: false
  };

  // === DOM ===
  const el = {
    zoneOverlay: document.getElementById('zoneOverlay'),
    ultFlash: document.getElementById('ultFlash'),
    hudTitle: document.getElementById('hudTitle'),
    hudBossSub: document.getElementById('hudBossSub'),
    statCount: document.getElementById('statCount'),
    statKg: document.getElementById('statKg'),
    statBudget: document.getElementById('statBudget'),
    btnShop: document.getElementById('btnShop'),
    btnCam: document.getElementById('btnCam'),
    btnFlood: document.getElementById('btnFlood'),
    btnTime: document.getElementById('btnTime'),
    btnLog: document.getElementById('btnLog'),
    btnGift: document.getElementById('btnGift'),
    btnMute: document.getElementById('btnMute'),
    sonarDist: document.getElementById('sonarDist'),
    sonarDepth: document.getElementById('sonarDepth'),
    sonarRisk: document.getElementById('sonarRisk'),
    buffBanner: document.getElementById('buffBanner'),
    toast: document.getElementById('toast'),
    biteAlert: document.getElementById('biteAlert'),
    snagHud: document.getElementById('snagHud'),
    snagTitle: document.getElementById('snagTitle'),
    snagProgPct: document.getElementById('snagProgPct'),
    snagProgFill: document.getElementById('snagProgFill'),
    snagTensionPct: document.getElementById('snagTensionPct'),
    snagTensionFill: document.getElementById('snagTensionFill'),
    btnCutLine: document.getElementById('btnCutLine'),
    fightHud: document.getElementById('fightHud'),
    fightStatus: document.getElementById('fightStatus'),
    fightDist: document.getElementById('fightDist'),
    staminaLabel: document.getElementById('staminaLabel'),
    staminaPct: document.getElementById('staminaPct'),
    staminaFill: document.getElementById('staminaFill'),
    tensionPct: document.getElementById('tensionPct'),
    tensionFill: document.getElementById('tensionFill'),
    progressPct: document.getElementById('progressPct'),
    progressFill: document.getElementById('progressFill'),
    qteBox: document.getElementById('qteBox'),
    qteTitle: document.getElementById('qteTitle'),
    qteSub: document.getElementById('qteSub'),
    btnQte: document.getElementById('btnQte'),
    qteTimerFill: document.getElementById('qteTimerFill'),
    btnUltimatum: document.getElementById('btnUltimatum'),
    ultPct: document.getElementById('ultPct'),
    zonePill: document.getElementById('zonePill'),
    zoneName: document.getElementById('zoneName'),
    gearSummary: document.getElementById('gearSummary'),
    baitBar: document.getElementById('baitBar'),
    btnAction: document.getElementById('btnAction'),
    welcomeModal: document.getElementById('welcomeModal'),
    welcomeTitle: document.getElementById('welcomeTitle'),
    welcomeBoss: document.getElementById('welcomeBoss'),
    welcomeDesc: document.getElementById('welcomeDesc'),
    btnStart: document.getElementById('btnStart'),
    btnOpenGiftFromWelcome: document.getElementById('btnOpenGiftFromWelcome'),
    shopModal: document.getElementById('shopModal'),
    shopBudget: document.getElementById('shopBudget'),
    shopRods: document.getElementById('shopRods'),
    shopLines: document.getElementById('shopLines'),
    shopBaits: document.getElementById('shopBaits'),
    catchModal: document.getElementById('catchModal'),
    catchRarity: document.getElementById('catchRarity'),
    catchRecord: document.getElementById('catchRecord'),
    catchArt: document.getElementById('catchArt'),
    catchName: document.getElementById('catchName'),
    catchMeta: document.getElementById('catchMeta'),
    catchKg: document.getElementById('catchKg'),
    catchDeal: document.getElementById('catchDeal'),
    catchQuote: document.getElementById('catchQuote'),
    catchBonus: document.getElementById('catchBonus'),
    btnKeep: document.getElementById('btnKeep'),
    btnRelease: document.getElementById('btnRelease'),
    logModal: document.getElementById('logModal'),
    logSubtitle: document.getElementById('logSubtitle'),
    recordsStrip: document.getElementById('recordsStrip'),
    collectionGrid: document.getElementById('collectionGrid'),
    giftModal: document.getElementById('giftModal'),
    giftForm: document.getElementById('giftForm'),
    btnCopyLink: document.getElementById('btnCopyLink'),
    btnResetProgress: document.getElementById('btnResetProgress')
  };

  const zoneTagEls = window.FISHING_ZONES.map((z) => {
    const div = document.createElement('div');
    div.className = 'zone-tag';
    div.textContent = z.shortName;
    el.zoneOverlay.appendChild(div);
    return { zone: z, el: div };
  });

  let toastTimer = null;
  function showToast(msg, duration = 2700) {
    el.toast.textContent = msg;
    el.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add('hidden'), duration);
  }

  function applyConfigToUI() {
    el.hudTitle.textContent = config.greetingTitle || 'Рыбалка с крыши Лыжного, 2';
    el.hudBossSub.textContent = `${config.bossName} • ${config.companyName}`;
    el.welcomeTitle.textContent = config.greetingTitle;
    el.welcomeBoss.textContent = config.bossName;
    el.welcomeDesc.textContent = config.greetingText;
  }

  function updateStatsUI() {
    const rod = getEquippedRod();
    const line = getEquippedLine();
    renderer.setRodAppearance(rod);

    el.statCount.textContent = String(save.totalCaught);
    el.statKg.textContent = `${save.totalKg.toFixed(1)} кг`;
    el.statBudget.textContent = `${save.budgetMln.toFixed(1)} млн ₽`;
    el.gearSummary.textContent = `${rod.icon} ${rod.name.split(' ')[0]} • ${line.icon} ${line.name.split(' ')[0]} (нажми для смены)`;
    renderBaitBar();
    updateBuffBanner();
  }

  function updateBuffBanner() {
    const msgs = [];
    if (state.buffLucky) msgs.push('🍀 ×2 шанс трофея');
    if (state.buffStrongLine) msgs.push('💪 +35% к силе снасти');
    if (state.buffTiredFish) msgs.push('🧔 Мудрость Антона: рыба устаёт быстрее');
    if (msgs.length) {
      el.buffBanner.textContent = msgs.join('  •  ');
      el.buffBanner.classList.remove('hidden');
    } else {
      el.buffBanner.classList.add('hidden');
    }
  }

  function renderBaitBar() {
    const curBaitObj = window.BAITS.find((b) => b.id === state.selectedBait);
    if (curBaitObj && !curBaitObj.infinite && (save.baits[curBaitObj.id] || 0) <= 0) {
      state.selectedBait = 'kp';
    }
    el.baitBar.innerHTML = '';
    for (const b of window.BAITS) {
      const count = b.infinite ? '∞' : save.baits[b.id] || 0;
      const btn = document.createElement('button');
      btn.className = 'bait-btn' + (state.selectedBait === b.id ? ' active' : '');
      btn.title = b.desc;
      btn.disabled = !b.infinite && count <= 0;
      btn.innerHTML = `<span>${b.icon}</span><span>${b.name}</span><span class="bait-count">${count}</span>`;
      btn.addEventListener('click', () => {
        state.selectedBait = b.id;
        renderBaitBar();
        showToast(`${b.icon} ${b.name}: ${b.desc}`, 2200);
      });
      el.baitBar.appendChild(btn);
    }
  }

  // === МАГАЗИН / АРСЕНАЛ СНАСТЕЙ «ВТОРОЙ СМЕНЫ» ===
  function renderShop() {
    el.shopBudget.textContent = `${save.budgetMln.toFixed(1)} млн ₽`;

    // Удилища
    el.shopRods.innerHTML = '';
    for (const r of window.RODS) {
      const owned = save.ownedRods.includes(r.id);
      const eq = save.equippedRod === r.id;
      const card = document.createElement('div');
      card.className = 'shop-item' + (eq ? ' equipped' : '');
      const btnHtml = eq
        ? `<button class="shop-item-btn active-tag">✓ В руках</button>`
        : owned
        ? `<button class="shop-item-btn equip">Выбрать</button>`
        : `<button class="shop-item-btn buy" ${save.budgetMln < r.priceMln ? 'disabled' : ''}>Купить за ${r.priceMln} млн ₽</button>`;
      card.innerHTML = `
        <div class="shop-item-head"><span>${r.icon}</span><span>${r.name}</span></div>
        <div class="shop-item-desc">${r.desc}</div>
        ${btnHtml}
      `;
      const btn = card.querySelector('button');
      btn.addEventListener('click', () => {
        if (eq) return;
        if (!owned) {
          if (save.budgetMln < r.priceMln) return;
          save.budgetMln = +(save.budgetMln - r.priceMln).toFixed(2);
          save.ownedRods.push(r.id);
        }
        save.equippedRod = r.id;
        persistSave();
        window.fishingAudio.playEquip();
        updateStatsUI();
        renderShop();
        showToast(`${r.icon} Установлено удилище: ${r.name}!`, 2200);
      });
      el.shopRods.appendChild(card);
    }

    // Лески и Сетки
    el.shopLines.innerHTML = '';
    for (const l of window.LINES) {
      const owned = save.ownedLines.includes(l.id);
      const eq = save.equippedLine === l.id;
      const card = document.createElement('div');
      card.className = 'shop-item' + (eq ? ' equipped' : '');
      const btnHtml = eq
        ? `<button class="shop-item-btn active-tag">✓ Намотана</button>`
        : owned
        ? `<button class="shop-item-btn equip">Выбрать</button>`
        : `<button class="shop-item-btn buy" ${save.budgetMln < l.priceMln ? 'disabled' : ''}>Купить за ${l.priceMln} млн ₽</button>`;
      card.innerHTML = `
        <div class="shop-item-head"><span>${l.icon}</span><span>${l.name}</span></div>
        <div class="shop-item-desc">${l.desc}</div>
        ${btnHtml}
      `;
      const btn = card.querySelector('button');
      btn.addEventListener('click', () => {
        if (eq) return;
        if (!owned) {
          if (save.budgetMln < l.priceMln) return;
          save.budgetMln = +(save.budgetMln - l.priceMln).toFixed(2);
          save.ownedLines.push(l.id);
        }
        save.equippedLine = l.id;
        persistSave();
        window.fishingAudio.playEquip();
        updateStatsUI();
        renderShop();
        showToast(`${l.icon} Установлена: ${l.name}!`, 2200);
      });
      el.shopLines.appendChild(card);
    }

    // Докупка наживок
    el.shopBaits.innerHTML = '';
    for (const b of window.BAITS) {
      if (b.infinite) continue;
      const cur = save.baits[b.id] || 0;
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div class="shop-item-head"><span>${b.icon}</span><span>${b.name} (${cur} шт.)</span></div>
        <div class="shop-item-desc">${b.desc}</div>
        <button class="shop-item-btn buy" ${save.budgetMln < b.packPriceMln ? 'disabled' : ''}>
          +${b.packSize} шт. за ${b.packPriceMln} млн ₽
        </button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        if (save.budgetMln < b.packPriceMln) return;
        save.budgetMln = +(save.budgetMln - b.packPriceMln).toFixed(2);
        save.baits[b.id] = (save.baits[b.id] || 0) + b.packSize;
        state.selectedBait = b.id;
        persistSave();
        window.fishingAudio.playEquip();
        updateStatsUI();
        renderShop();
      });
      el.shopBaits.appendChild(card);
    }
  }

  function findZoneAt(u, v) {
    for (const z of window.FISHING_ZONES) {
      if (u >= z.uMin && u <= z.uMax && v >= z.vMin && v <= z.vMax) return z;
    }
    let best = window.FISHING_ZONES[1];
    let bestD = Infinity;
    for (const z of window.FISHING_ZONES) {
      const d = Math.hypot(u - z.center[0], v - z.center[1]);
      if (d < bestD) { bestD = d; best = z; }
    }
    return best;
  }

  function pickCatch(zone, baitId, forceSnagTrash = false) {
    if (forceSnagTrash) {
      const trash = window.CATCH_CATALOG.filter((c) => c.category === 'trash');
      return trash[Math.floor(Math.random() * trash.length)];
    }
    const bait = window.BAITS.find((b) => b.id === baitId) || window.BAITS[0];
    const trophyMult = bait.trophyBoost * (state.buffLucky ? 2.0 : 1.0);
    const weighted = window.CATCH_CATALOG.map((item) => {
      const zw = (zone.weights && zone.weights[item.category]) || 1;
      const bw = (bait.bonus && bait.bonus[item.category]) || 1;
      let rw = 1.0;
      if (item.rarity === 'common') rw = 1.45;
      else if (item.rarity === 'rare') rw = 1.15 * Math.pow(trophyMult, 0.35);
      else if (item.rarity === 'trophy') rw = 0.62 * Math.pow(trophyMult, 0.72);
      else if (item.rarity === 'legend') rw = 0.24 * trophyMult;
      else if (item.rarity === 'snag') rw = 0.75 / Math.pow(trophyMult, 0.45);
      return { item, w: Math.max(0.02, zw * bw * rw) };
    });
    const totalW = weighted.reduce((s, x) => s + x.w, 0);
    let r = Math.random() * totalW;
    for (const entry of weighted) {
      r -= entry.w;
      if (r <= 0) return entry.item;
    }
    return weighted[0].item;
  }

  function updateActionButton() {
    el.btnAction.classList.remove('danger', 'reeling', 'snag-btn');
    if (state.phase === 'idle') {
      el.btnAction.textContent = '🎣 Забросить';
    } else if (state.phase === 'casting' || state.phase === 'bouncing') {
      el.btnAction.textContent = '✈️ Летит...';
    } else if (state.phase === 'waiting') {
      el.btnAction.textContent = '↩️ Вымотать';
    } else if (state.phase === 'biting') {
      el.btnAction.textContent = '⚡ ПОДСЕЧЬ!';
      el.btnAction.classList.add('danger');
    } else if (state.phase === 'snagged') {
      el.btnAction.textContent = '🪝 ДЁРНУТЬ УДОЧКУ!';
      el.btnAction.classList.add('snag-btn');
    } else if (state.phase === 'fighting') {
      el.btnAction.textContent = state.reeling ? '💪 ТЯНУ!' : '✊ ДЕРЖИ — ТЯНУТЬ!';
      el.btnAction.classList.add('reeling');
    }
  }

  // === ЗАЦЕП И ПОДЁРГИВАНИЕ УДОЧКИ ===
  function enterSnag(obstacle, u, v, y) {
    // Защита лески / Анти-БПЛА сетки от зацепов за ветки и камыши!
    const line = getEquippedLine();
    if ((obstacle.kind === 'tree' || obstacle.kind === 'reeds' || obstacle.kind === 'fence') && Math.random() < line.snagDodge) {
      renderer.addSplash(u, v, 10, 'leaves', y);
      showToast(`${line.icon} «${line.name}» проскочила сквозь «${obstacle.name}» без зацепа!`, 2400);
      landOnWater();
      return;
    }

    state.phase = 'snagged';
    state.snagObstacle = obstacle;
    state.snagProgress = 0;
    state.tension = 0.28;
    state.bobber.u = u;
    state.bobber.v = v;
    state.bobber.y = y;

    const isFoliage = obstacle.kind === 'tree' || obstacle.kind === 'reeds';
    renderer.addSplash(u, v, 14, isFoliage ? 'leaves' : 'sparks', y);
    renderer.triggerShake(0.65);
    renderer.shakeObstacle(obstacle.id, 0.9);
    window.fishingAudio.playSnag(isFoliage ? 'foliage' : 'building');

    el.snagTitle.textContent = `🪝 ЗАЦЕП! ${obstacle.name}`;
    el.toast.classList.add('hidden');
    el.snagHud.classList.remove('hidden');
    el.zoneName.textContent = `🪝 Зацеп: ${obstacle.name}`;
    updateActionButton();
  }

  function performSnagJerk() {
    if (state.phase !== 'snagged') return;
    const ob = state.snagObstacle;
    const rod = getEquippedRod();
    const line = getEquippedLine();
    state.jerkAnim = 1.0;
    state.jerkDir = -state.jerkDir;

    const tensionAdd = (0.21 + Math.random() * 0.08) / line.strength * (state.buffStrongLine ? 0.72 : 1.0);
    state.tension = Math.min(1, state.tension + tensionAdd);
    const gain = (state.tension > 0.86 ? 10 : 19 + Math.random() * 7) * rod.jerkPower;
    state.snagProgress = Math.min(100, state.snagProgress + gain);

    const isFoliage = ob && (ob.kind === 'tree' || ob.kind === 'reeds');
    if (ob) renderer.shakeObstacle(ob.id, 0.55);
    renderer.triggerShake(0.45);
    renderer.addSplash(state.bobber.u, state.bobber.v, 8, isFoliage ? 'leaves' : 'sparks', state.bobber.y);
    window.fishingAudio.playJerk(state.tension);

    if (state.tension >= 0.97) {
      failFight(`💥 ОБРЫВ! Крючок остался на объекте «${ob ? ob.name : 'препятствие'}»! Совет: поставь Анти-БПЛА сетку в 🧰 Снастях!`);
      return;
    }

    if (state.snagProgress >= 100) {
      el.snagHud.classList.add('hidden');
      window.fishingAudio.playFree();
      const obName = ob ? ob.name : 'препятствие';
      state.snagObstacle = null;

      if (Math.random() < 0.35) {
        const snagItem = pickCatch(state.activeZone, state.selectedBait, true);
        state.currentCatch = snagItem;
        state.currentKg = +(snagItem.minKg + Math.random() * (snagItem.maxKg - snagItem.minKg)).toFixed(2);
        state.currentDeal = snagItem.dealMln[1] > 0 ? +(snagItem.dealMln[0] + Math.random() * (snagItem.dealMln[1] - snagItem.dealMln[0])).toFixed(1) : 0;
        finishCatch();
      } else {
        state.phase = 'idle';
        state.bobber = null;
        showToast(`✨ Свободно! Ловко выдернул удочку (${obName})!`, 2300);
        updateActionButton();
      }
    }
  }

  // === ЗАБРОС ===
  function startCast(targetU, targetV) {
    if (state.phase !== 'idle') return;
    const u = Math.max(-165, Math.min(155, targetU));
    const v = Math.max(16, Math.min(218, targetV));
    const zone = findZoneAt(u, v);

    const bait = window.BAITS.find((b) => b.id === state.selectedBait);
    if (bait && !bait.infinite) {
      if ((save.baits[bait.id] || 0) <= 0) state.selectedBait = 'kp';
      else { save.baits[bait.id] -= 1; persistSave(); }
      renderBaitBar();
    }

    const tip = renderer.getRodTipWorldUVY();
    state.activeZone = zone;
    state.phase = 'casting';
    state.castTimer = 0;
    state.castAnim = 1;
    state.bobber = {
      startU: tip.u, startV: Math.max(4, tip.v), startY: Math.max(18, tip.y),
      targetU: u, targetV: v,
      u: tip.u, v: Math.max(4, tip.v), y: Math.max(18, tip.y),
      vu: 0, vv: 0, vy: 0, dip: 0, tilt: 0
    };

    el.zoneName.textContent = `📍 ${zone.name}`;
    window.fishingAudio.playCast();
    updateActionButton();
  }

  function landOnWater() {
    const b = state.bobber;
    b.y = renderer.flooded ? 1.65 : 0.35;
    state.phase = 'waiting';
    state.waitTimer = 1.4 + Math.random() * 2.2;
    state.nibbleTimer = 0.65 + Math.random() * 0.85;
    state.activeZone = findZoneAt(b.u, b.v);
    el.zoneName.textContent = `📍 ${state.activeZone.name}`;
    renderer.addRipple(b.u, b.v, 18, 1.15);
    renderer.addSplash(b.u, b.v, 13, renderer.flooded ? 'water' : 'dry', b.y);
    window.fishingAudio.playSplash(!renderer.flooded);
    updateActionButton();
  }

  // === ПОДСЕЧКА И СТАРТ ДИНАМИЧНОГО БОЯ ===
  function triggerStrike() {
    if (state.phase !== 'biting') return;
    const item = pickCatch(state.activeZone, state.selectedBait);
    const kg = +(item.minKg + Math.random() * (item.maxKg - item.minKg)).toFixed(2);
    const deal =
      item.dealMln[1] > 0
        ? +(item.dealMln[0] + Math.random() * (item.dealMln[1] - item.dealMln[0])).toFixed(1)
        : 0;

    state.currentCatch = item;
    state.currentKg = kg;
    state.currentDeal = deal;
    state.dealMult = 1.0;
    state.phase = 'fighting';
    state.tension = 0.30;
    state.overheatTimer = 0;
    state.fishStamina = item.rarity === 'snag' ? 35 : 100;
    state.fishStunTimer = 0;
    state.fishSurge = false;
    state.surgeTimer = 1.0 + Math.random() * 0.9;
    state.fishStartDist = Math.max(38, Math.hypot(state.bobber.u, state.bobber.v));
    state.fishDist = state.fishStartDist;
    state.reeling = false;
    state.activeQte = null;
    state.qteCooldown = 1.6 + Math.random() * 1.0;
    state.eventTriggeredThisFight = false;
    state.rodLeanX = 0;

    el.biteAlert.classList.add('hidden');
    el.qteBox.classList.add('hidden');
    el.toast.classList.add('hidden');
    el.fightHud.classList.remove('hidden');
    renderer.addRipple(state.bobber.u, state.bobber.v, 22, 1.3);
    renderer.addSplash(state.bobber.u, state.bobber.v, 16, renderer.flooded ? 'water' : 'dry');
    window.fishingAudio.playSplash(!renderer.flooded);
    updateUltButton();
    updateActionButton();
  }

  // === ГЕНЕРАЦИЯ QTE И ВНЕЗАПНЫХ РАБОЧИХ СОБЫТИЙ В БОЮ ===
  function spawnCombatQte() {
    const item = state.currentCatch;
    if (!item || state.fishStamina < 12) return;

    // 42% шанс на весёлое внезапное событие от коллектива (1 раз за бой, если рыба не мелкий зацеп)
    if (!state.eventTriggeredThisFight && item.rarity !== 'snag' && Math.random() < 0.45) {
      state.eventTriggeredThisFight = true;
      const ev = window.FIGHT_EVENTS[Math.floor(Math.random() * window.FIGHT_EVENTS.length)];
      state.activeQte = {
        type: 'event',
        title: `${ev.icon} ${ev.title}`,
        sub: ev.sub,
        btnText: `${ev.btnText} [E]`,
        key: 'KeyE',
        maxTime: 3.4,
        remTime: 3.4,
        eventObj: ev
      };
      el.qteBox.classList.add('event-type');
      window.fishingAudio.playEventAlert();
    } else {
      // Классический рыбацкий QTE: Выкачивание удилищем или Контр-увод влево/вправо!
      const roll = Math.random();
      el.qteBox.classList.remove('event-type');
      if (roll < 0.46) {
        state.activeQte = {
          type: 'pump',
          title: '⚡ МОМЕНТ ДЛЯ ВЫКАЧИВАНИЯ!',
          sub: 'Рвани удочку вверх — собьёшь -26% сил и подтянешь рыбу!',
          btnText: '⚡ ВЫКАЧАТЬ! [E]',
          key: 'KeyE',
          maxTime: 2.5,
          remTime: 2.5
        };
      } else if (roll < 0.73) {
        state.activeQte = {
          type: 'left',
          title: '➡️ РЫБА УВОДИТ ВПРАВО К СТАДИОНУ!',
          sub: 'Наклони удочку ВЛЕВО, чтобы погасить рывок!',
          btnText: '⬅️ КОНТР-УВОД ВЛЕВО [A]',
          key: 'KeyA',
          altKey: 'ArrowLeft',
          maxTime: 2.6,
          remTime: 2.6
        };
      } else {
        state.activeQte = {
          type: 'right',
          title: '⬅️ РЫБА УВОДИТ ВЛЕВО В КАМЫШИ!',
          sub: 'Наклони удочку ВПРАВО, чтобы не дать ей зацепиться!',
          btnText: '➡️ КОНТР-УВОД ВПРАВО [D]',
          key: 'KeyD',
          altKey: 'ArrowRight',
          maxTime: 2.6,
          remTime: 2.6
        };
      }
      window.fishingAudio.playNibble();
    }

    el.qteTitle.textContent = state.activeQte.title;
    el.qteSub.textContent = state.activeQte.sub;
    el.btnQte.textContent = state.activeQte.btnText;
    el.qteTimerFill.style.width = '100%';
    el.qteBox.classList.remove('hidden');
  }

  function triggerQteSuccess() {
    if (state.phase !== 'fighting' || !state.activeQte) return;
    const q = state.activeQte;
    const rod = getEquippedRod();
    state.activeQte = null;
    state.qteCooldown = 2.4 + Math.random() * 1.4;
    el.qteBox.classList.add('hidden');
    window.fishingAudio.playQteSuccess();
    state.jerkAnim = 0.9;
    renderer.triggerShake(0.45);

    if (q.type === 'pump') {
      state.fishStamina = Math.max(0, state.fishStamina - 26 * rod.staminaDrain);
      state.fishDist = Math.max(2, state.fishDist - state.fishStartDist * 0.14 * rod.reelPower);
      state.tension = Math.max(0.15, state.tension - 0.12);
      state.ultCharge = Math.min(100, state.ultCharge + 14 * (rod.ultChargeMult || 1));
      renderer.addSplash(state.bobber.u, state.bobber.v, 14, 'sparks');
    } else if (q.type === 'left' || q.type === 'right') {
      state.rodLeanX = q.type === 'left' ? -1.4 : 1.4;
      state.fishStamina = Math.max(0, state.fishStamina - 22 * rod.staminaDrain);
      state.fishSurge = false;
      state.tension = Math.max(0.15, state.tension - 0.22);
      state.fishDist = Math.max(2, state.fishDist - 10);
      state.ultCharge = Math.min(100, state.ultCharge + 14 * (rod.ultChargeMult || 1));
    } else if (q.type === 'event' && q.eventObj) {
      const ev = q.eventObj;
      state.ultCharge = Math.min(100, state.ultCharge + 18 * (rod.ultChargeMult || 1));
      if (ev.effect === 'stamina_burst') {
        state.fishStamina = Math.max(0, state.fishStamina - 26);
      } else if (ev.effect === 'pull_burst') {
        state.fishDist = Math.max(2, state.fishDist - 14);
      } else if (ev.effect === 'bonus_bait') {
        save.baits.ozon_roman = (save.baits.ozon_roman || 0) + 1;
        state.fishStunTimer = Math.max(state.fishStunTimer, 1.8);
        persistSave();
        renderBaitBar();
      } else if (ev.effect === 'cool_tension') {
        state.tension = Math.max(0.08, state.tension - 0.45);
      } else if (ev.effect === 'deal_boost') {
        state.dealMult = 1.3;
      }
      showToast(ev.successToast, 2400);
    }
    updateUltButton();
  }

  // === УЛЬТИМАТУМ ШЕФА: «НАДО БЫЛО ВЧЕРА!» ===
  function updateUltButton() {
    const pct = Math.floor(state.ultCharge);
    el.ultPct.textContent = pct >= 100 ? 'ГОТОВ! [Q]' : `${pct}%`;
    el.btnUltimatum.classList.toggle('ready', pct >= 100);
  }

  function triggerBossUltimatum() {
    if (state.phase !== 'fighting' || state.ultCharge < 100) return;
    state.ultCharge = 0;
    state.fishStunTimer = 2.8;
    state.fishSurge = false;
    state.fishStamina = Math.max(0, state.fishStamina - 38);
    state.tension = Math.max(0.12, state.tension - 0.35);
    state.fishDist = Math.max(2, state.fishDist - state.fishStartDist * 0.22);
    state.jerkAnim = 1.0;

    window.fishingAudio.playUltimatum();
    renderer.triggerShake(1.0);
    renderer.addSplash(state.bobber.u, state.bobber.v, 22, 'sparks');
    renderer.addRipple(state.bobber.u, state.bobber.v, 28, 1.5);

    el.ultFlash.classList.remove('hidden');
    setTimeout(() => el.ultFlash.classList.add('hidden'), 850);
    updateUltButton();
  }

  function finishCatch() {
    state.phase = 'caught';
    state.reeling = false;
    state.activeQte = null;
    el.fightHud.classList.add('hidden');
    el.snagHud.classList.add('hidden');
    el.qteBox.classList.add('hidden');

    const item = state.currentCatch;
    const kg = state.currentKg;
    const deal = +(state.currentDeal * (state.dealMult || 1.0)).toFixed(1);
    state.currentDeal = deal;
    const name = displayName(item);

    state.buffLucky = false;
    state.buffStrongLine = false;
    state.buffTiredFish = false;
    state.ultCharge = Math.min(100, state.ultCharge + 28 * (getEquippedRod().ultChargeMult || 1));
    window.fishingAudio.playCatch(item.rarity);

    const prevRec = save.collection[item.id];
    const isRecord = !prevRec || kg > prevRec.maxKg;

    const rar = window.RARITY_META[item.rarity] || window.RARITY_META.common;
    const cat = window.CATEGORY_META[item.category] || { label: 'Улов', icon: '🐟' };
    el.catchRarity.textContent = rar.label;
    el.catchRarity.style.color = rar.color;
    el.catchRarity.style.background = rar.bg;
    el.catchRarity.style.border = `1px solid ${rar.color}`;
    el.catchRecord.classList.toggle('hidden', !isRecord);

    el.catchArt.innerHTML = window.renderCatchArtSVG(item, 196);
    el.catchName.textContent = name;
    el.catchMeta.textContent = `${cat.icon} ${cat.label} • ${state.activeZone.name}`;
    el.catchKg.textContent = `${kg.toFixed(1)} кг`;
    el.catchDeal.textContent = deal > 0 ? `+${deal.toFixed(1)} млн ₽` : '0 ₽ (бесценно!)';
    el.catchQuote.textContent = `«${item.quote}»`;

    const bonusParts = [];
    if (state.dealMult > 1.05) bonusParts.push('🧮 Премия Нины: +30% к сумме контракта!');
    if (item.buff) bonusParts.push(item.buff.text);
    if (item.rewardBait && (!item.buff || item.buff.type !== 'ult_ready')) {
      const rb = window.BAITS.find((b) => b.id === item.rewardBait.id);
      if (rb) bonusParts.push(`🎁 Бонус: +${item.rewardBait.amount} «${rb.name}»`);
    }
    if (bonusParts.length) {
      el.catchBonus.textContent = bonusParts.join(' • ');
      el.catchBonus.classList.remove('hidden');
    } else {
      el.catchBonus.classList.add('hidden');
    }

    el.catchModal.classList.remove('hidden');
    updateBuffBanner();
    updateActionButton();
  }

  function applyCatchOutcome(keep) {
    const item = state.currentCatch;
    const kg = state.currentKg;
    const deal = state.currentDeal;
    const name = displayName(item);

    if (item) {
      const entry = save.collection[item.id] || { count: 0, maxKg: 0, maxDeal: 0 };
      entry.count += 1;
      entry.maxKg = Math.max(entry.maxKg, kg);
      entry.maxDeal = Math.max(entry.maxDeal, deal);
      save.collection[item.id] = entry;

      if (keep) {
        save.totalCaught += 1;
        save.totalKg = +(save.totalKg + kg).toFixed(2);
        save.totalMln = +(save.totalMln + deal).toFixed(2);
        save.budgetMln = +(save.budgetMln + deal).toFixed(2);
        if (!save.bestKg || kg > save.bestKg.kg) save.bestKg = { name, kg };
        if (deal > 0 && (!save.bestDeal || deal > save.bestDeal.mln)) save.bestDeal = { name, mln: deal };
      } else {
        const pool = ['coffee_pavel', 'ozon_roman', 'insider_777'];
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        save.baits[chosen] = (save.baits[chosen] || 0) + 1;
        const bObj = window.BAITS.find((b) => b.id === chosen);
        showToast(`🌊 Отпущен с миром! +1 «${bObj.name}»`, 2400);
      }

      if (item.rewardBait) {
        save.baits[item.rewardBait.id] = (save.baits[item.rewardBait.id] || 0) + item.rewardBait.amount;
      }
      if (item.buff) {
        if (item.buff.type === 'lucky_cast') state.buffLucky = true;
        if (item.buff.type === 'strong_line') state.buffStrongLine = true;
        if (item.buff.type === 'tired_fish') state.buffTiredFish = true;
        if (item.buff.type === 'ult_ready') state.ultCharge = 100;
      }
      persistSave();
    }

    el.catchModal.classList.add('hidden');
    state.phase = 'idle';
    state.bobber = null;
    state.currentCatch = null;
    updateStatsUI();
    updateActionButton();
  }

  function failFight(reason) {
    window.fishingAudio.playSnap();
    el.fightHud.classList.add('hidden');
    el.snagHud.classList.add('hidden');
    el.biteAlert.classList.add('hidden');
    el.qteBox.classList.add('hidden');
    state.phase = 'idle';
    state.reeling = false;
    state.activeQte = null;
    state.bobber = null;
    state.snagObstacle = null;
    state.currentCatch = null;
    showToast(reason, 3000);
    updateActionButton();
  }

  // === ГЛАВНЫЙ ТИК СИМУЛЯЦИИ ===
  function updateGame(dt, timeSec) {
    if (state.castAnim > 0) state.castAnim = Math.max(0, state.castAnim - dt * 2.4);
    if (state.jerkAnim > 0) state.jerkAnim = Math.max(0, state.jerkAnim - dt * 4.2);
    state.rodLeanX += (0 - state.rodLeanX) * Math.min(1, dt * 4.5);

    const surfY = renderer.flooded ? 1.65 : 0.35;

    if (state.phase === 'casting') {
      state.castTimer += dt;
      const t = Math.min(1, state.castTimer / 0.7);
      const b = state.bobber;
      const prevU = b.u, prevV = b.v;
      b.u = b.startU + (b.targetU - b.startU) * t;
      b.v = b.startV + (b.targetV - b.startV) * t;
      b.y = b.startY * (1 - t) + surfY * t + Math.sin(t * Math.PI) * 26;

      if (t > 0.18) {
        const hit = renderer.checkObstacleAt(b.u, b.v, b.y);
        if (hit) {
          const ob = hit.obstacle;
          if (hit.surface === 'wall') {
            window.fishingAudio.playBounce(ob.kind === 'hoop' || ob.kind === 'car');
            renderer.addSplash(b.u, b.v, 14, 'sparks', b.y);
            renderer.triggerShake(0.72);
            if (Math.random() < 0.65) {
              state.phase = 'bouncing';
              const du = b.u - prevU, dv = b.v - prevV;
              const spd = Math.hypot(du, dv) || 1;
              b.vu = -(du / spd) * 16 + (Math.random() - 0.5) * 10;
              b.vv = -(dv / spd) * 18 - 6;
              b.vy = 6 + Math.random() * 5;
              showToast(`💥 БОНК! Отскочило от «${ob.name}» прямо в бухту!`, 2400);
              return;
            } else {
              enterSnag(ob, b.u, b.v, b.y);
              return;
            }
          } else {
            enterSnag(ob, b.u, b.v, Math.max(surfY + 0.5, b.y));
            return;
          }
        }
      }
      if (t >= 1) landOnWater();
    } else if (state.phase === 'bouncing') {
      const b = state.bobber;
      b.u += b.vu * dt;
      b.v = Math.max(14, b.v + b.vv * dt);
      b.y += b.vy * dt;
      b.vy -= 30 * dt;
      if (b.y <= surfY) {
        const landHit = renderer.checkObstacleAt(b.u, b.v, surfY + 0.3);
        if (landHit && (landHit.obstacle.kind === 'reeds' || landHit.obstacle.kind === 'tree')) {
          enterSnag(landHit.obstacle, b.u, b.v, surfY + 0.8);
        } else {
          landOnWater();
        }
      }
    } else if (state.phase === 'snagged') {
      state.tension = Math.max(0.14, state.tension - dt * 0.42);
      const pctP = Math.round(state.snagProgress);
      const pctT = Math.round(state.tension * 100);
      el.snagProgPct.textContent = `${pctP}%`;
      el.snagProgFill.style.width = `${pctP}%`;
      el.snagTensionPct.textContent = `${pctT}%`;
      el.snagTensionFill.style.width = `${pctT}%`;
    } else if (state.phase === 'waiting') {
      const b = state.bobber;
      b.y = surfY;
      b.dip = Math.sin(timeSec * 3.1) * 0.14;
      b.tilt = Math.sin(timeSec * 2.2) * 0.1;

      state.nibbleTimer -= dt;
      if (state.nibbleTimer <= 0) {
        state.nibbleTimer = 0.75 + Math.random() * 1.0;
        b.dip = 0.55;
        b.tilt = (Math.random() - 0.5) * 0.4;
        renderer.addRipple(b.u, b.v, 11, 0.7);
        window.fishingAudio.playNibble();
      }

      state.waitTimer -= dt;
      if (state.waitTimer <= 0) {
        state.phase = 'biting';
        state.biteWindow = 2.6;
        el.biteAlert.classList.remove('hidden');
        renderer.addRipple(b.u, b.v, 19, 1.25);
        window.fishingAudio.playBiteBell();
        updateActionButton();
      }
    } else if (state.phase === 'biting') {
      const b = state.bobber;
      b.dip = 0.85 + Math.sin(timeSec * 26) * 0.35;
      b.tilt = Math.sin(timeSec * 22) * 0.48;
      b.u += Math.sin(timeSec * 14) * dt * 2.6;
      if (Math.random() < dt * 5) renderer.addRipple(b.u, b.v, 14, 0.9);
      state.biteWindow -= dt;
      if (state.biteWindow <= 0) {
        failFight('😅 Прозевал поклёвку! Видимо, заказчик ушёл думать до понедельника...');
      }
    } else if (state.phase === 'fighting') {
      const item = state.currentCatch;
      const rod = getEquippedRod();
      const line = getEquippedLine();
      const b = state.bobber;
      const strength = item.fight || 0.5;
      const lineResist = (state.buffStrongLine ? 0.72 : 1.0) / line.strength;
      const tiredFactor = state.fishStamina < 25 ? 0.28 : 0.4 + (state.fishStamina / 100) * 0.6;
      const isStunned = state.fishStunTimer > 0;

      if (state.fishStunTimer > 0) state.fishStunTimer = Math.max(0, state.fishStunTimer - dt);

      // Заряд Ультиматума шефа прямо в бою
      state.ultCharge = Math.min(100, state.ultCharge + dt * 6.5 * (rod.ultChargeMult || 1));
      updateUltButton();

      // Таймер QTE и внезапных событий
      if (state.activeQte) {
        state.activeQte.remTime -= dt;
        const pctLeft = Math.max(0, (state.activeQte.remTime / state.activeQte.maxTime) * 100);
        el.qteTimerFill.style.width = `${pctLeft}%`;
        if (state.activeQte.remTime <= 0) {
          // Пропустил QTE — рыба делает рывок!
          const missedType = state.activeQte.type;
          state.activeQte = null;
          state.qteCooldown = 2.2;
          el.qteBox.classList.add('hidden');
          if (missedType === 'left' || missedType === 'right' || missedType === 'event') {
            state.fishSurge = true;
            state.surgeTimer = 1.1;
            state.fishDist = Math.min(state.fishStartDist + 10, state.fishDist + 8);
          }
        }
      } else if (!isStunned && state.fishStamina > 18) {
        state.qteCooldown -= dt;
        if (state.qteCooldown <= 0) spawnCombatQte();
      }

      // Рывки рыбы (прекращаются, когда рыба выдохлась или оглушена!)
      if (isStunned || state.fishStamina < 20) {
        state.fishSurge = false;
      } else {
        state.surgeTimer -= dt;
        if (state.surgeTimer <= 0) {
          state.fishSurge = !state.fishSurge;
          state.surgeTimer = state.fishSurge
            ? (0.65 + strength * 0.85) * tiredFactor
            : 1.0 + (1 - strength) * 0.9;
          if (state.fishSurge) {
            renderer.addSplash(b.u, b.v, 11, renderer.flooded ? 'water' : 'dry');
            renderer.addRipple(b.u, b.v, 18, 1.15);
          }
        }
      }

      // Утомление рыбы + подмотка дистанции!
      const staminaDrainMult = rod.staminaDrain * (state.buffTiredFish ? 1.4 : 1.0);
      if (state.reeling) {
        state.reelSpin += dt * 18;
        // Рыба активно теряет силы, пока вы её держите под нагрузкой!
        state.fishStamina = Math.max(0, state.fishStamina - (13 + (1 - strength) * 9) * staminaDrainMult * dt);

        const baseGain = state.fishSurge ? (0.48 + strength * 0.52) * tiredFactor : (0.11 + strength * 0.14) * tiredFactor;
        state.tension = Math.min(1, state.tension + (isStunned ? 0.04 : baseGain) * lineResist * dt);

        // Когда рыба устала или оглушена — тянется в 2.4–2.8× быстрее!
        const exhaustedBoost = isStunned ? 2.8 : state.fishStamina < 25 ? 2.5 : (1.0 + (1 - state.fishStamina / 100) * 0.9);
        const basePull = state.fishSurge ? 11 * (1.15 - strength * 0.5) : (26 - strength * 8);
        state.fishDist = Math.max(0, state.fishDist - basePull * exhaustedBoost * rod.reelPower * dt);
        window.fishingAudio.playReelTick(state.tension);
      } else {
        // Даже когда стравливаете на рывке, рыба тратит силы на сам рывок!
        if (state.fishSurge) {
          state.fishStamina = Math.max(0, state.fishStamina - 9 * staminaDrainMult * dt);
          state.fishDist = Math.min(state.fishStartDist + 14, state.fishDist + (8 + strength * 12) * tiredFactor * dt);
        }
        state.tension = Math.max(0.04, state.tension - (state.fishSurge ? 0.30 : 0.56) * dt);
      }

      const ratio = Math.max(0, Math.min(1, state.fishDist / state.fishStartDist));
      const swayU = Math.sin(timeSec * (state.fishSurge ? 8 : 3.2)) * (5 + strength * 14) * tiredFactor * ratio;
      b.u = -4 + (b.targetU + 4) * ratio + swayU;
      b.v = 12 + (b.targetV - 12) * ratio;
      b.y = surfY + 0.1;
      if (Math.random() < dt * (state.fishSurge ? 9 : 4)) {
        renderer.addRipple(b.u, b.v, 14, state.fishSurge ? 1.1 : 0.65);
      }

      if (state.tension >= 0.95) {
        state.overheatTimer += dt;
        if (state.overheatTimer > 0.78) {
          failFight('💥 ОБРЫВ ЛЕСКИ! Прокачай «Анти-БПЛА сетку» в 🧰 Снастях или отпускай кнопку в красной зоне!');
          return;
        }
      } else {
        state.overheatTimer = Math.max(0, state.overheatTimer - dt * 1.5);
      }

      // Обновление полосок боя
      const pctS = Math.round(state.fishStamina);
      const pctT = Math.round(state.tension * 100);
      const prog = Math.round((1 - Math.min(1, state.fishDist / state.fishStartDist)) * 100);
      el.staminaPct.textContent = pctS < 25 ? `${pctS}% (ВЫДОХЛАСЬ!)` : `${pctS}%`;
      el.staminaFill.style.width = `${pctS}%`;
      el.tensionPct.textContent = `${pctT}%`;
      el.tensionFill.style.width = `${pctT}%`;
      el.progressPct.textContent = `${prog}%`;
      el.progressFill.style.width = `${prog}%`;
      el.fightDist.textContent = `${Math.max(1, Math.round(state.fishDist))} м`;

      if (isStunned) {
        el.fightStatus.textContent = '👑 ОГЛУШЕНА УЛЬТИМАТУМОМ — МОТАЙ НА ПОЛНУЮ!';
        el.fightStatus.style.color = '#fde047';
      } else if (state.tension > 0.82) {
        el.fightStatus.textContent = '⚠️ ОПАСНО! ОТПУСТИ КНОПКУ — СТРАВИ ЛЕСКУ!';
        el.fightStatus.style.color = '#f87171';
      } else if (pctS < 25) {
        el.fightStatus.textContent = '😵 РЫБА ВЫДОХЛАСЬ! ТЯНИ НА 25-Й ЭТАЖ!';
        el.fightStatus.style.color = '#4ade80';
      } else if (state.fishSurge) {
        el.fightStatus.textContent = '🌊 РЫВОК! Выматывай её и жми QTE!';
        el.fightStatus.style.color = '#fbbf24';
      } else {
        el.fightStatus.textContent = '💪 Тяни катушкой — силы рыбы тают!';
        el.fightStatus.style.color = '#38bdf8';
      }

      if (state.fishDist <= 3) finishCatch();
    }

    renderer.update(dt, timeSec, state);
    if (sonar) sonar.render(state, renderer, timeSec);
    updateZoneTags();
  }

  function updateZoneTags() {
    const show = state.phase === 'idle';
    const ySurf = renderer.flooded ? 2.1 : 0.6;
    for (const item of zoneTagEls) {
      if (!show) { item.el.classList.add('hidden'); continue; }
      const pt = renderer.projectToScreen(item.zone.center[0], item.zone.center[1], ySurf);
      if (!pt || pt.x < 35 || pt.x > window.innerWidth - 35 || pt.y < 90 || pt.y > window.innerHeight - 115) {
        item.el.classList.add('hidden');
      } else {
        item.el.classList.remove('hidden');
        item.el.style.left = `${pt.x}px`;
        item.el.style.top = `${pt.y}px`;
        item.el.classList.toggle('active', Boolean(state.hoverZone && state.hoverZone.id === item.zone.id));
      }
    }
  }

  // === ВВОД (MacBook Trackpad/Клавиатура + iPhone Touch) ===
  function updateHover(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const nx = (x / rect.width) * 2 - 1;
    const ny = (y / rect.height) * 2 - 1;
    state.hoverNormX = nx;
    renderer.setMouseParallax(nx, ny);

    if (state.phase === 'snagged') {
      if (state.lastMouseX !== null) {
        const dx = Math.abs(clientX - state.lastMouseX);
        const now = performance.now();
        if (dx > 48 && now - state.lastFlickTime > 200) {
          state.lastFlickTime = now;
          performSnagJerk();
        }
      }
      state.lastMouseX = clientX;
      return;
    }
    state.lastMouseX = clientX;

    const w = renderer.unproject(x, y);
    if (w && w.u > -170 && w.u < 165 && w.v > 14 && w.v < 225) {
      state.hoverWorld = w;
      state.hoverZone = findZoneAt(w.u, w.v);
      state.hoverInspect = renderer.inspectTarget(w.u, w.v);

      const distM = Math.round(Math.hypot(w.u, w.v));
      el.sonarDist.textContent = `🎯 ${distM} м`;
      el.sonarDepth.textContent = `🌊 ${state.hoverZone.depthM} м`;
      el.sonarRisk.textContent = state.hoverInspect.label;
      el.sonarRisk.className = `sonar-risk ${state.hoverInspect.status}`;

      if (state.phase === 'idle') {
        el.zoneName.textContent =
          state.hoverInspect.status === 'clear'
            ? `📍 ${state.hoverZone.name}`
            : state.hoverInspect.label;
      }
    } else {
      state.hoverWorld = null;
      state.hoverZone = null;
      state.hoverInspect = null;
    }
  }

  function isModalOpen() {
    return (
      !el.welcomeModal.classList.contains('hidden') ||
      !el.shopModal.classList.contains('hidden') ||
      !el.catchModal.classList.contains('hidden') ||
      !el.logModal.classList.contains('hidden') ||
      !el.giftModal.classList.contains('hidden')
    );
  }

  canvas.addEventListener('pointermove', (e) => updateHover(e.clientX, e.clientY));

  canvas.addEventListener('pointerdown', (e) => {
    if (isModalOpen()) return;
    window.fishingAudio.ensure();
    updateHover(e.clientX, e.clientY);
    if (state.phase === 'idle') {
      if (state.hoverWorld) startCast(state.hoverWorld.u, state.hoverWorld.v);
      else startCast(17 + (Math.random() - 0.5) * 14, 74 + (Math.random() - 0.5) * 14);
    } else if (state.phase === 'waiting') {
      failFight('↩️ Рановато вымотал! Дождись поклёвки поплавка.');
    } else if (state.phase === 'biting') {
      triggerStrike();
    } else if (state.phase === 'snagged') {
      performSnagJerk();
    } else if (state.phase === 'fighting') {
      state.reeling = true;
      updateActionButton();
    }
  });

  window.addEventListener('pointerup', () => {
    if (state.reeling) { state.reeling = false; updateActionButton(); }
  });
  window.addEventListener('pointercancel', () => {
    if (state.reeling) { state.reeling = false; updateActionButton(); }
  });

  el.btnAction.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    window.fishingAudio.ensure();
    if (state.phase === 'idle') {
      const z = state.hoverZone || state.activeZone || window.FISHING_ZONES[1];
      startCast(z.center[0] + (Math.random() - 0.5) * 14, z.center[1] + (Math.random() - 0.5) * 14);
    } else if (state.phase === 'waiting') {
      failFight('↩️ Снасть вымотана — выбирай новую точку!');
    } else if (state.phase === 'biting') {
      triggerStrike();
    } else if (state.phase === 'snagged') {
      performSnagJerk();
    } else if (state.phase === 'fighting') {
      state.reeling = true;
      updateActionButton();
    }
  });

  el.btnQte.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    triggerQteSuccess();
  });

  el.btnUltimatum.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    triggerBossUltimatum();
  });

  el.btnCutLine.addEventListener('click', () => {
    failFight('✂️ Поводок обрезан — вяжем новую снасть и забрасываем снова!');
  });

  window.addEventListener('keydown', (e) => {
    if (isModalOpen()) {
      if (e.code === 'Escape') {
        el.shopModal.classList.add('hidden');
        el.logModal.classList.add('hidden');
        el.giftModal.classList.add('hidden');
      }
      return;
    }
    if (e.code === 'Space') {
      e.preventDefault();
      if (state.phase === 'idle') {
        const z = state.hoverZone || state.activeZone || window.FISHING_ZONES[1];
        startCast(z.center[0] + (Math.random() - 0.5) * 14, z.center[1] + (Math.random() - 0.5) * 14);
      } else if (state.phase === 'biting') triggerStrike();
      else if (state.phase === 'snagged') { if (!e.repeat) performSnagJerk(); }
      else if (state.phase === 'fighting') { state.reeling = true; updateActionButton(); }
    } else if (state.phase === 'fighting' && state.activeQte) {
      if (e.code === state.activeQte.key || (state.activeQte.altKey && e.code === state.activeQte.altKey) || e.code === 'KeyE') {
        e.preventDefault();
        triggerQteSuccess();
      }
    } else if (e.code === 'KeyQ' && state.phase === 'fighting') {
      e.preventDefault();
      triggerBossUltimatum();
    } else if (e.key >= '1' && e.key <= '5') {
      const b = window.BAITS[Number(e.key) - 1];
      if (b && (b.infinite || (save.baits[b.id] || 0) > 0)) {
        state.selectedBait = b.id;
        renderBaitBar();
        showToast(`${b.icon} Наживка: ${b.name}`, 1500);
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space' && state.reeling) { state.reeling = false; updateActionButton(); }
  });

  // === Верхние кнопки HUD ===
  el.btnShop.addEventListener('click', () => { renderShop(); el.shopModal.classList.remove('hidden'); });
  el.zonePill.addEventListener('click', () => { renderShop(); el.shopModal.classList.remove('hidden'); });

  const camModes = [
    { id: 'roof', label: '🏢 25 эт.' },
    { id: 'balcony', label: '🪟 15 эт.' },
    { id: 'drone', label: '🦅 Сверху' }
  ];
  let camIdx = 0;
  el.btnCam.addEventListener('click', () => {
    camIdx = (camIdx + 1) % camModes.length;
    renderer.setCameraMode(camModes[camIdx].id);
    el.btnCam.textContent = camModes[camIdx].label;
  });

  el.btnFlood.addEventListener('click', () => {
    renderer.setFlooded(!renderer.flooded);
    el.btnFlood.textContent = renderer.flooded ? '🌊 Разлив' : '🏙️ Сухой';
  });

  const timeModes = [
    { id: 'dawn', label: '🌅 Зорька' },
    { id: 'day', label: '☀️ День' },
    { id: 'sunset', label: '🌇 Закат' }
  ];
  let timeIdx = 0;
  el.btnTime.addEventListener('click', () => {
    timeIdx = (timeIdx + 1) % timeModes.length;
    renderer.setTimeOfDay(timeModes[timeIdx].id);
    el.btnTime.textContent = timeModes[timeIdx].label;
  });

  el.btnMute.addEventListener('click', () => {
    el.btnMute.textContent = window.fishingAudio.toggleMute() ? '🔇' : '🔊';
  });

  // === Модалки ===
  el.btnStart.addEventListener('click', () => {
    el.welcomeModal.classList.add('hidden');
    window.fishingAudio.ensure();
    showToast('🎯 Забрось в Бухту 777! Ультиматум «НАДО БЫЛО ВЧЕРА!» уже заряжен!', 3200);
  });

  el.btnOpenGiftFromWelcome.addEventListener('click', () => openGiftModal());
  el.btnGift.addEventListener('click', () => openGiftModal());
  el.btnKeep.addEventListener('click', () => applyCatchOutcome(true));
  el.btnRelease.addEventListener('click', () => applyCatchOutcome(false));

  el.btnLog.addEventListener('click', () => {
    const totalSpecies = window.CATCH_CATALOG.length;
    const unlocked = Object.keys(save.collection).length;
    el.logSubtitle.textContent = `Открыто ${unlocked} из ${totalSpecies} персонажей • Выловлено всего: ${save.totalCaught}`;
    el.recordsStrip.innerHTML = `
      <div class="rec-box"><small>Самый тяжёлый трофей</small><strong>${
        save.bestKg ? `${save.bestKg.name} (${save.bestKg.kg.toFixed(1)} кг)` : 'Пока нет'
      }</strong></div>
      <div class="rec-box"><small>Крупнейший контракт</small><strong>${
        save.bestDeal ? `${save.bestDeal.name} (${save.bestDeal.mln.toFixed(1)} млн ₽)` : 'Пока нет'
      }</strong></div>
      <div class="rec-box"><small>Итого выловлено</small><strong>${save.totalKg.toFixed(1)} кг • ${save.totalMln.toFixed(1)} млн ₽</strong></div>
    `;
    el.collectionGrid.innerHTML = '';
    for (const item of window.CATCH_CATALOG) {
      const rec = save.collection[item.id];
      const div = document.createElement('div');
      div.className = 'col-item' + (rec ? '' : ' locked');
      const rar = window.RARITY_META[item.rarity];
      div.innerHTML = `
        <div>${window.renderCatchArtSVG(item, 126)}</div>
        <div class="col-item-name">${rec ? displayName(item) : '???'}</div>
        <div class="col-item-meta" style="color:${rec ? rar.color : ''}">${
          rec
            ? `Поймано: ${rec.count} • Макс: ${rec.maxKg.toFixed(1)} кг`
            : `${window.CATEGORY_META[item.category].icon} ${rar.label}`
        }</div>
      `;
      el.collectionGrid.appendChild(div);
    }
    el.logModal.classList.remove('hidden');
  });

  function openGiftModal() {
    document.getElementById('cfgBossName').value = config.bossName || '';
    document.getElementById('cfgCompany').value = config.companyName || '';
    document.getElementById('cfgTitle').value = config.greetingTitle || '';
    document.getElementById('cfgText').value = config.greetingText || '';
    el.giftModal.classList.remove('hidden');
  }

  el.giftForm.addEventListener('submit', (e) => {
    e.preventDefault();
    config.bossName = document.getElementById('cfgBossName').value.trim() || window.DEFAULT_CONFIG.bossName;
    config.companyName = document.getElementById('cfgCompany').value.trim() || window.DEFAULT_CONFIG.companyName;
    config.greetingTitle = document.getElementById('cfgTitle').value.trim() || window.DEFAULT_CONFIG.greetingTitle;
    config.greetingText = document.getElementById('cfgText').value.trim() || window.DEFAULT_CONFIG.greetingText;
    saveConfig(config);
    applyConfigToUI();
    el.giftModal.classList.add('hidden');
    showToast('✅ Персонализация сохранена!');
  });

  el.btnCopyLink.addEventListener('click', () => {
    const json = JSON.stringify(config);
    const b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const shareUrl = `${location.origin}${location.pathname}#gift=${b64}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareUrl).then(
        () => showToast('🔗 Ссылка-подарок скопирована! Отправьте Дмитрию!'),
        () => { location.hash = `gift=${b64}`; showToast('🔗 Ссылка обновлена в адресной строке!'); }
      );
    } else {
      location.hash = `gift=${b64}`;
      showToast('🔗 Ссылка обновлена в адресной строке!');
    }
  });

  el.btnResetProgress.addEventListener('click', () => {
    save = defaultSave();
    persistSave();
    updateStatsUI();
    showToast('🧹 Прогресс, снасти и садок сброшены.');
  });

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => document.getElementById(btn.dataset.close).classList.add('hidden'));
  });

  function handleResize() {
    renderer.resize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener('resize', handleResize);
  window.addEventListener('orientationchange', () => setTimeout(handleResize, 120));
  handleResize();

  applyConfigToUI();
  updateStatsUI();
  updateActionButton();

  window.__GAME_DEBUG__ = {
    state, renderer, startCast, triggerStrike, finishCatch, enterSnag, performSnagJerk,
    spawnCombatQte, triggerQteSuccess, triggerBossUltimatum, renderShop
  };

  let lastTs = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    const timeSec = now / 1000;
    updateGame(dt, timeSec);
    renderer.render(state, timeSec);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
