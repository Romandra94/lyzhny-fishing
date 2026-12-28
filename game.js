// Главный игровой цикл 3D-рыбалки с крыши Лыжного пер., д. 2
// Включает 3D-коллизии со Школой № 777, отскок от фасада, зацепы (деревья, камыши, крыша, забор) и подёргивание удочки!

(function () {
  const STORAGE_KEY_SAVE = 'lyzhny_fishing_save_v1';
  const STORAGE_KEY_CFG = 'lyzhny_fishing_cfg_v1';

  const canvas = document.getElementById('scene');
  const renderer = new window.CourtyardRenderer(canvas);
  const sonarCanvas = document.getElementById('sonarCanvas');
  const sonar = sonarCanvas ? new window.CourtyardSonar(sonarCanvas) : null;

  // === Загрузка персонализации ===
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
    return { totalCaught: 0, totalKg: 0, totalMln: 0, bestKg: null, bestDeal: null, collection: {}, baits };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SAVE);
      if (raw) {
        const d = JSON.parse(raw);
        return { ...defaultSave(), ...d, baits: { ...defaultSave().baits, ...(d.baits || {}) } };
      }
    } catch (_) {}
    return defaultSave();
  }

  function persistSave() {
    try { localStorage.setItem(STORAGE_KEY_SAVE, JSON.stringify(save)); } catch (_) {}
  }

  let config = loadConfig();
  let save = loadSave();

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
    bobber: null, // { u, v, y, startU, startV, startY, targetU, targetV, vu, vv, vy, dip, tilt }
    castAnim: 0,
    castTimer: 0,
    jerkAnim: 0,
    jerkDir: 1,
    waitTimer: 0,
    nibbleTimer: 0,
    biteWindow: 0,
    currentCatch: null,
    currentKg: 0,
    currentDeal: 0,
    // Зацеп (подёргивание удочки!)
    snagObstacle: null,
    snagProgress: 0, // 0..100
    snagOverheat: 0,
    lastMouseX: null,
    lastFlickTime: 0,
    // Бой / вываживание
    reeling: false,
    tension: 0.25,
    overheatTimer: 0,
    fishSurge: false,
    surgeTimer: 0,
    fishStartDist: 100,
    fishDist: 100,
    reelSpin: 0,
    // Баффы от коллег
    buffLucky: false,
    buffStrongLine: false
  };

  // === DOM-элементы ===
  const el = {
    zoneOverlay: document.getElementById('zoneOverlay'),
    hudTitle: document.getElementById('hudTitle'),
    hudBossSub: document.getElementById('hudBossSub'),
    statCount: document.getElementById('statCount'),
    statKg: document.getElementById('statKg'),
    statMln: document.getElementById('statMln'),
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
    tensionPct: document.getElementById('tensionPct'),
    tensionFill: document.getElementById('tensionFill'),
    progressPct: document.getElementById('progressPct'),
    progressFill: document.getElementById('progressFill'),
    zoneName: document.getElementById('zoneName'),
    zoneHint: document.getElementById('zoneHint'),
    baitBar: document.getElementById('baitBar'),
    btnAction: document.getElementById('btnAction'),
    welcomeModal: document.getElementById('welcomeModal'),
    welcomeTitle: document.getElementById('welcomeTitle'),
    welcomeBoss: document.getElementById('welcomeBoss'),
    welcomeDesc: document.getElementById('welcomeDesc'),
    btnStart: document.getElementById('btnStart'),
    btnOpenGiftFromWelcome: document.getElementById('btnOpenGiftFromWelcome'),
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

  // Создаём плавающие DOM-метки для 5 рыбных зон (синхронизируются с 3D-камерой)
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
    el.hudTitle.textContent = config.greetingTitle || 'Рыбалка с крыши • Лыжный, 2';
    el.hudBossSub.textContent = `Рыбак: ${config.bossName} • ${config.companyName}`;
    el.welcomeTitle.textContent = config.greetingTitle;
    el.welcomeBoss.textContent = config.bossName;
    el.welcomeDesc.textContent = config.greetingText;
  }

  function updateStatsUI() {
    el.statCount.textContent = String(save.totalCaught);
    el.statKg.textContent = `${save.totalKg.toFixed(1)} кг`;
    el.statMln.textContent = `${save.totalMln.toFixed(1)} млн ₽`;
    renderBaitBar();
    updateBuffBanner();
  }

  function updateBuffBanner() {
    const msgs = [];
    if (state.buffLucky) msgs.push('🍀 Бонус коллеги: ×2 шанс трофея на этот заброс');
    if (state.buffStrongLine) msgs.push('🔧 Крепкая леска от инженера (+30% прочности)');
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
        showToast(`${b.icon} Наживка: ${b.name} — ${b.desc}`, 2100);
      });
      el.baitBar.appendChild(btn);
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
      if (item.rarity === 'common') rw = 1.55;
      else if (item.rarity === 'rare') rw = 1.05 * Math.pow(trophyMult, 0.35);
      else if (item.rarity === 'trophy') rw = 0.52 * Math.pow(trophyMult, 0.75);
      else if (item.rarity === 'legend') rw = 0.19 * trophyMult;
      else if (item.rarity === 'snag') rw = 0.85 / Math.pow(trophyMult, 0.45);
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

  // === Вход в состояние ЗАЦЕПА (крыша/фасад Школы № 777, дерево, камыши, забор, ворота, столб) ===
  function enterSnag(obstacle, u, v, y) {
    state.phase = 'snagged';
    state.snagObstacle = obstacle;
    state.snagProgress = 0;
    state.snagOverheat = 0;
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
    el.zoneHint.textContent = 'Подёргай удочку (клики / Пробел / мышка влево-вправо), чтобы освободить крючок!';
    updateActionButton();
  }

  // === Рывок удочкой при зацепе! ===
  function performSnagJerk() {
    if (state.phase !== 'snagged') return;
    const ob = state.snagObstacle;
    state.jerkAnim = 1.0;
    state.jerkDir = -state.jerkDir;

    const resist = state.buffStrongLine ? 0.72 : 1.0;
    // Если леска уже перегрета — сильный рывок может её порвать!
    state.tension = Math.min(1, state.tension + (0.22 + Math.random() * 0.08) * resist);
    const gain = state.tension > 0.86 ? 9 : 18 + Math.random() * 8;
    state.snagProgress = Math.min(100, state.snagProgress + gain);

    const isFoliage = ob && (ob.kind === 'tree' || ob.kind === 'reeds');
    if (ob) renderer.shakeObstacle(ob.id, 0.55);
    renderer.triggerShake(0.45);
    renderer.addSplash(state.bobber.u, state.bobber.v, 8, isFoliage ? 'leaves' : 'sparks', state.bobber.y);
    window.fishingAudio.playJerk(state.tension);

    if (state.tension >= 0.96) {
      failFight(`💥 ОБРЫВ! Слишком резко дёргал — крючок остался на объекте «${ob ? ob.name : 'препятствие'}»!`);
      return;
    }

    if (state.snagProgress >= 100) {
      el.snagHud.classList.add('hidden');
      window.fishingAudio.playFree();
      const obName = ob ? ob.name : 'препятствие';
      state.snagObstacle = null;

      // 35% шанс выдернуть вместе с зацепом смешной «рабочий зацеп»-трофей!
      if (Math.random() < 0.35) {
        const snagItem = pickCatch(state.activeZone, state.selectedBait, true);
        state.currentCatch = snagItem;
        state.currentKg = +(snagItem.minKg + Math.random() * (snagItem.maxKg - snagItem.minKg)).toFixed(2);
        state.currentDeal = 0;
        showToast(`✨ Выдернул снасть («${obName}») — и прихватил сувенир!`, 2400);
        finishCatch();
      } else {
        state.phase = 'idle';
        state.bobber = null;
        showToast(`✨ Свободно! Ловко выдернул удочку (${obName})!`, 2400);
        updateActionButton();
      }
    }
  }

  // === Начало 3D-заброса ===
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
      startU: tip.u,
      startV: Math.max(4, tip.v),
      startY: Math.max(18, tip.y),
      targetU: u,
      targetV: v,
      u: tip.u,
      v: Math.max(4, tip.v),
      y: Math.max(18, tip.y),
      vu: 0, vv: 0, vy: 0,
      dip: 0, tilt: 0
    };

    el.zoneName.textContent = `📍 ${zone.name}`;
    el.zoneHint.textContent = `Глубина: ${zone.depthM} м • Полёт снасти...`;
    window.fishingAudio.playCast();
    updateActionButton();
  }

  function landOnWater() {
    const b = state.bobber;
    b.y = renderer.flooded ? 1.65 : 0.35;
    state.phase = 'waiting';
    state.waitTimer = 1.6 + Math.random() * 2.5;
    state.nibbleTimer = 0.7 + Math.random() * 0.9;
    state.activeZone = findZoneAt(b.u, b.v);
    el.zoneName.textContent = `📍 ${state.activeZone.name}`;
    el.zoneHint.textContent = `Глубина: ${state.activeZone.depthM} м • Ждём поклёвку...`;
    renderer.addRipple(b.u, b.v, 18, 1.15);
    renderer.addSplash(b.u, b.v, 13, renderer.flooded ? 'water' : 'dry', b.y);
    window.fishingAudio.playSplash(!renderer.flooded);
    updateActionButton();
  }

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
    state.phase = 'fighting';
    state.tension = 0.34;
    state.overheatTimer = 0;
    state.fishSurge = false;
    state.surgeTimer = 0.9 + Math.random() * 1.1;
    state.fishStartDist = Math.max(36, Math.hypot(state.bobber.u, state.bobber.v));
    state.fishDist = state.fishStartDist;
    state.reeling = false;

    el.biteAlert.classList.add('hidden');
    el.fightHud.classList.remove('hidden');
    renderer.addRipple(state.bobber.u, state.bobber.v, 22, 1.3);
    renderer.addSplash(state.bobber.u, state.bobber.v, 16, renderer.flooded ? 'water' : 'dry');
    window.fishingAudio.playSplash(!renderer.flooded);

    el.fightStatus.textContent =
      item.rarity === 'legend'
        ? '🚨 ГИГАНТ НА КРЮЧКЕ! Держи аккуратно!'
        : item.rarity === 'trophy'
        ? '🔥 Увесистый экземпляр! Не перетяни леску!'
        : '🎣 Есть контакт! Тащи на 25-й этаж!';
    updateActionButton();
  }

  function finishCatch() {
    state.phase = 'caught';
    state.reeling = false;
    el.fightHud.classList.add('hidden');
    el.snagHud.classList.add('hidden');
    const item = state.currentCatch;
    const kg = state.currentKg;
    const deal = state.currentDeal;
    const name = displayName(item);

    state.buffLucky = false;
    state.buffStrongLine = false;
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
    el.catchDeal.textContent = deal > 0 ? `${deal.toFixed(1)} млн ₽` : '0 ₽ (опыт!)';
    el.catchQuote.textContent = `«${item.quote}»`;

    const bonusParts = [];
    if (item.buff) bonusParts.push(item.buff.text);
    if (item.rewardBait && (!item.buff || item.buff.type === 'lucky_cast')) {
      const rb = window.BAITS.find((b) => b.id === item.rewardBait.id);
      if (rb) bonusParts.push(`🎁 Бонус: +${item.rewardBait.amount} наживки «${rb.name}»`);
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
        if (!save.bestKg || kg > save.bestKg.kg) save.bestKg = { name, kg };
        if (deal > 0 && (!save.bestDeal || deal > save.bestDeal.mln)) save.bestDeal = { name, mln: deal };
      } else {
        const pool = ['gost', 'montage', 'coffee'];
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        save.baits[chosen] = (save.baits[chosen] || 0) + 1;
        const bObj = window.BAITS.find((b) => b.id === chosen);
        showToast(`🌊 Отпущен с миром! За добрую карму +1 «${bObj.name}»`, 2600);
      }

      if (item.rewardBait) {
        save.baits[item.rewardBait.id] = (save.baits[item.rewardBait.id] || 0) + item.rewardBait.amount;
      }
      if (item.buff) {
        if (item.buff.type === 'lucky_cast') state.buffLucky = true;
        if (item.buff.type === 'strong_line') state.buffStrongLine = true;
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
    state.phase = 'idle';
    state.reeling = false;
    state.bobber = null;
    state.snagObstacle = null;
    state.currentCatch = null;
    showToast(reason, 2900);
    updateActionButton();
  }

  // === Главный тик симуляции ===
  function updateGame(dt, timeSec) {
    if (state.castAnim > 0) state.castAnim = Math.max(0, state.castAnim - dt * 2.4);
    if (state.jerkAnim > 0) state.jerkAnim = Math.max(0, state.jerkAnim - dt * 4.2);

    const surfY = renderer.flooded ? 1.65 : 0.35;

    if (state.phase === 'casting') {
      state.castTimer += dt;
      const dur = 0.72;
      const t = Math.min(1, state.castTimer / dur);
      const b = state.bobber;
      const prevU = b.u, prevV = b.v;
      b.u = b.startU + (b.targetU - b.startU) * t;
      b.v = b.startV + (b.targetV - b.startV) * t;
      b.y = b.startY * (1 - t) + surfY * t + Math.sin(t * Math.PI) * 26;

      // Проверяем реальные 3D-коллизии в полёте (после первых 18% пути от крыши)
      if (t > 0.18) {
        const hit = renderer.checkObstacleAt(b.u, b.v, b.y);
        if (hit) {
          const ob = hit.obstacle;
          if (hit.surface === 'wall') {
            // УДАР О ФАСАД ШКОЛЫ / БАШНИ / БАСКЕТБОЛЬНЫЙ ЩИТ!
            window.fishingAudio.playBounce(ob.kind === 'hoop' || ob.kind === 'car');
            renderer.addSplash(b.u, b.v, 14, 'sparks', b.y);
            renderer.triggerShake(0.75);

            // 65% — отскок от стены вниз в бухту! 35% — зацепился за карниз/щит!
            if (Math.random() < 0.65) {
              state.phase = 'bouncing';
              const du = b.u - prevU, dv = b.v - prevV;
              const spd = Math.hypot(du, dv) || 1;
              b.vu = -(du / spd) * 16 + (Math.random() - 0.5) * 10;
              b.vv = -(dv / spd) * 18 - 6;
              b.vy = 6 + Math.random() * 5;
              showToast(`💥 БОНК! Стукнулось о «${ob.name}» и отскочило в воду!`, 2500);
              return;
            } else {
              enterSnag(ob, b.u, b.v, b.y);
              return;
            }
          } else {
            // Прилетело на крышу школы / в ветки дерева / в камыши / в забор / в ворота -> ЗАЦЕП!
            enterSnag(ob, b.u, b.v, Math.max(surfY + 0.5, b.y));
            return;
          }
        }
      }

      if (t >= 1) {
        landOnWater();
      }
    } else if (state.phase === 'bouncing') {
      // Физический отскок поплавка после удара о стену школы вниз в бухту!
      const b = state.bobber;
      b.u += b.vu * dt;
      b.v = Math.max(14, b.v + b.vv * dt);
      b.y += b.vy * dt;
      b.vy -= 30 * dt;
      if (b.y <= surfY) {
        // Если после отскока свалилось в камыши/дерево — может там зацепиться, иначе чисто плюхнулось в воду!
        const landHit = renderer.checkObstacleAt(b.u, b.v, surfY + 0.3);
        if (landHit && (landHit.obstacle.kind === 'reeds' || landHit.obstacle.kind === 'tree')) {
          enterSnag(landHit.obstacle, b.u, b.v, surfY + 0.8);
        } else {
          landOnWater();
        }
      }
    } else if (state.phase === 'snagged') {
      // Остывание натяжения лески в паузах между рывками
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
        state.nibbleTimer = 0.8 + Math.random() * 1.1;
        b.dip = 0.55;
        b.tilt = (Math.random() - 0.5) * 0.4;
        renderer.addRipple(b.u, b.v, 11, 0.7);
        window.fishingAudio.playNibble();
      }

      state.waitTimer -= dt;
      if (state.waitTimer <= 0) {
        state.phase = 'biting';
        state.biteWindow = 2.55;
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
        failFight('😅 Прозевал поклёвку! Заказчик ушёл пить кофе к конкурентам...');
      }
    } else if (state.phase === 'fighting') {
      const item = state.currentCatch;
      const b = state.bobber;
      const strength = item.fight || 0.5;
      const lineResist = state.buffStrongLine ? 0.72 : 1.0;

      state.surgeTimer -= dt;
      if (state.surgeTimer <= 0) {
        state.fishSurge = !state.fishSurge;
        state.surgeTimer = state.fishSurge
          ? 0.75 + strength * 0.95
          : 1.1 + (1 - strength) * 0.9;
        if (state.fishSurge) {
          renderer.addSplash(b.u, b.v, 11, renderer.flooded ? 'water' : 'dry');
          renderer.addRipple(b.u, b.v, 18, 1.15);
        }
      }

      if (state.reeling) {
        state.reelSpin += dt * 16;
        const tensionGain = (state.fishSurge ? 0.52 + strength * 0.58 : 0.14 + strength * 0.16) * lineResist;
        state.tension = Math.min(1, state.tension + tensionGain * dt);
        const pullSpeed = state.fishSurge ? 11 * (1.15 - strength * 0.55) : 34 - strength * 12;
        state.fishDist = Math.max(0, state.fishDist - pullSpeed * dt);
        window.fishingAudio.playReelTick(state.tension);
      } else {
        const coolRate = state.fishSurge ? 0.24 : 0.48;
        state.tension = Math.max(0.04, state.tension - coolRate * dt);
        if (state.fishSurge) {
          state.fishDist = Math.min(state.fishStartDist + 18, state.fishDist + (10 + strength * 16) * dt);
        }
      }

      const ratio = Math.max(0, Math.min(1, state.fishDist / state.fishStartDist));
      const swayU = Math.sin(timeSec * (state.fishSurge ? 7.5 : 3.2)) * (6 + strength * 14) * ratio;
      b.u = -4 + (b.targetU + 4) * ratio + swayU;
      b.v = 12 + (b.targetV - 12) * ratio;
      b.y = surfY + 0.1;
      if (Math.random() < dt * (state.fishSurge ? 9 : 4)) {
        renderer.addRipple(b.u, b.v, 14, state.fishSurge ? 1.1 : 0.65);
      }

      if (state.tension >= 0.94) {
        state.overheatTimer += dt;
        if (state.overheatTimer > 0.75) {
          failFight('💥 ОБРЫВ ЛЕСКИ! Слишком крупный заказчик — отпускай кнопку в красной зоне!');
          return;
        }
      } else {
        state.overheatTimer = Math.max(0, state.overheatTimer - dt * 1.4);
      }

      const pctT = Math.round(state.tension * 100);
      const prog = Math.round((1 - Math.min(1, state.fishDist / state.fishStartDist)) * 100);
      el.tensionPct.textContent = `${pctT}%`;
      el.tensionFill.style.width = `${pctT}%`;
      el.progressPct.textContent = `${prog}%`;
      el.progressFill.style.width = `${prog}%`;
      el.fightDist.textContent = `${Math.max(1, Math.round(state.fishDist))} м до крыши`;

      if (state.tension > 0.82) {
        el.fightStatus.textContent = '⚠️ ОПАСНО! ОТПУСТИ КНОПКУ — СТРАВИ ЛЕСКУ!';
        el.fightStatus.style.color = '#f87171';
      } else if (state.fishSurge) {
        el.fightStatus.textContent = '🌊 РЫВОК! Уводит в сторону Школы № 777!';
        el.fightStatus.style.color = '#fbbf24';
      } else {
        el.fightStatus.textContent = '💪 Устал — ТЯНИ НА 25-Й ЭТАЖ!';
        el.fightStatus.style.color = '#4ade80';
      }

      if (state.fishDist <= 3) finishCatch();
    }

    // Обновляем 3D-сцену, эхолот и плавающие метки зон
    renderer.update(dt, timeSec, state);
    if (sonar) sonar.render(state, renderer, timeSec);
    updateZoneTags();
  }

  function updateZoneTags() {
    const show = state.phase === 'idle';
    const ySurf = renderer.flooded ? 2.1 : 0.6;
    for (const item of zoneTagEls) {
      if (!show) {
        item.el.classList.add('hidden');
        continue;
      }
      const pt = renderer.projectToScreen(item.zone.center[0], item.zone.center[1], ySurf);
      if (!pt || pt.x < 40 || pt.x > window.innerWidth - 40 || pt.y < 72 || pt.y > window.innerHeight - 90) {
        item.el.classList.add('hidden');
      } else {
        item.el.classList.remove('hidden');
        item.el.style.left = `${pt.x}px`;
        item.el.style.top = `${pt.y}px`;
        item.el.classList.toggle('active', Boolean(state.hoverZone && state.hoverZone.id === item.zone.id));
      }
    }
  }

  // === Обработчики ввода ===
  function updateHover(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const nx = (x / rect.width) * 2 - 1;
    const ny = (y / rect.height) * 2 - 1;
    state.hoverNormX = nx;
    renderer.setMouseParallax(nx, ny);

    // Быстрое дёрганье мышкой влево-вправо во время ЗАЦЕПА тоже засчитывается как рывок удочки!
    if (state.phase === 'snagged') {
      if (state.lastMouseX !== null) {
        const dx = Math.abs(clientX - state.lastMouseX);
        const now = performance.now();
        if (dx > 52 && now - state.lastFlickTime > 210) {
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
        el.zoneName.textContent = `📍 ${state.hoverZone.name}`;
        el.zoneHint.textContent =
          state.hoverInspect.status === 'clear'
            ? state.hoverZone.hint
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
      !el.catchModal.classList.contains('hidden') ||
      !el.logModal.classList.contains('hidden') ||
      !el.giftModal.classList.contains('hidden')
    );
  }

  canvas.addEventListener('pointermove', (e) => updateHover(e.clientX, e.clientY));

  canvas.addEventListener('pointerdown', (e) => {
    if (isModalOpen()) return;
    updateHover(e.clientX, e.clientY);
    if (state.phase === 'idle') {
      if (state.hoverWorld) {
        startCast(state.hoverWorld.u, state.hoverWorld.v);
      } else {
        startCast(17 + (Math.random() - 0.5) * 14, 74 + (Math.random() - 0.5) * 14);
      }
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
    if (state.reeling) {
      state.reeling = false;
      updateActionButton();
    }
  });

  el.btnAction.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (state.phase === 'idle') {
      const z = state.hoverZone || state.activeZone || window.FISHING_ZONES[1];
      startCast(z.center[0] + (Math.random() - 0.5) * 16, z.center[1] + (Math.random() - 0.5) * 14);
    } else if (state.phase === 'waiting') {
      failFight('↩️ Снасть вымотана — выбирай новую точку во дворе!');
    } else if (state.phase === 'biting') {
      triggerStrike();
    } else if (state.phase === 'snagged') {
      performSnagJerk();
    } else if (state.phase === 'fighting') {
      state.reeling = true;
      updateActionButton();
    }
  });

  el.btnCutLine.addEventListener('click', () => {
    failFight('✂️ Поводок обрезан — вяжем новую снасть и забрасываем снова!');
  });

  window.addEventListener('keydown', (e) => {
    if (isModalOpen()) {
      if (e.code === 'Escape') {
        el.logModal.classList.add('hidden');
        el.giftModal.classList.add('hidden');
      }
      return;
    }
    if (e.code === 'Space') {
      e.preventDefault();
      if (state.phase === 'idle') {
        const z = state.hoverZone || state.activeZone || window.FISHING_ZONES[1];
        startCast(z.center[0] + (Math.random() - 0.5) * 16, z.center[1] + (Math.random() - 0.5) * 14);
      } else if (state.phase === 'biting') {
        triggerStrike();
      } else if (state.phase === 'snagged') {
        if (!e.repeat) performSnagJerk();
      } else if (state.phase === 'fighting') {
        state.reeling = true;
        updateActionButton();
      }
    } else if (e.key >= '1' && e.key <= '5') {
      const idx = Number(e.key) - 1;
      const b = window.BAITS[idx];
      if (b && (b.infinite || (save.baits[b.id] || 0) > 0)) {
        state.selectedBait = b.id;
        renderBaitBar();
        showToast(`${b.icon} Наживка: ${b.name}`, 1500);
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space' && state.reeling) {
      state.reeling = false;
      updateActionButton();
    }
  });

  // === Верхние кнопки HUD ===
  const camModes = [
    { id: 'roof', label: '🏢 25 этаж' },
    { id: 'balcony', label: '🪟 15 этаж' },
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
    el.btnFlood.textContent = renderer.flooded ? '🌊 Разлив' : '🏙️ Сухой двор';
    showToast(
      renderer.flooded
        ? '🌊 Режим «Лахтинский разлив»: двор Лыжного, 2, камыши и Школа № 777 под водой!'
        : '🏙️ Режим «Сухой двор»: 3D-рыбалка прямо по асфальту, крыше и стадиону!',
      2600
    );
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
    const muted = window.fishingAudio.toggleMute();
    el.btnMute.textContent = muted ? '🔇' : '🔊';
  });

  // === Модалки ===
  el.btnStart.addEventListener('click', () => {
    el.welcomeModal.classList.add('hidden');
    window.fishingAudio.ensure();
    showToast('🎯 Забрось в бухту Школы № 777 — или попробуй попасть в саму школу!', 3200);
  });

  el.btnOpenGiftFromWelcome.addEventListener('click', () => openGiftModal());
  el.btnGift.addEventListener('click', () => openGiftModal());
  el.btnKeep.addEventListener('click', () => applyCatchOutcome(true));
  el.btnRelease.addEventListener('click', () => applyCatchOutcome(false));

  el.btnLog.addEventListener('click', () => {
    const totalSpecies = window.CATCH_CATALOG.length;
    const unlocked = Object.keys(save.collection).length;
    el.logSubtitle.textContent = `Открыто ${unlocked} из ${totalSpecies} экземпляров • Всего выловлено: ${save.totalCaught}`;
    el.recordsStrip.innerHTML = `
      <div class="rec-box"><small>Самый тяжёлый трофей</small><strong>${
        save.bestKg ? `${save.bestKg.name} (${save.bestKg.kg.toFixed(1)} кг)` : 'Пока нет'
      }</strong></div>
      <div class="rec-box"><small>Крупнейший контракт</small><strong>${
        save.bestDeal ? `${save.bestDeal.name} (${save.bestDeal.mln.toFixed(1)} млн ₽)` : 'Пока нет'
      }</strong></div>
      <div class="rec-box"><small>Итого в садке</small><strong>${save.totalKg.toFixed(1)} кг • ${save.totalMln.toFixed(1)} млн ₽</strong></div>
    `;
    el.collectionGrid.innerHTML = '';
    for (const item of window.CATCH_CATALOG) {
      const rec = save.collection[item.id];
      const div = document.createElement('div');
      div.className = 'col-item' + (rec ? '' : ' locked');
      const rar = window.RARITY_META[item.rarity];
      div.innerHTML = `
        <div>${window.renderCatchArtSVG(item, 128)}</div>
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
    document.getElementById('cfgColSales').value = config.customNames.colleague_sales || '';
    document.getElementById('cfgColTender').value = config.customNames.colleague_tender || '';
    document.getElementById('cfgColAcc').value = config.customNames.colleague_accountant || '';
    document.getElementById('cfgColEng').value = config.customNames.colleague_engineer || '';
    document.getElementById('cfgPartLogist').value = config.customNames.partner_logist || '';
    document.getElementById('cfgPartSupp').value = config.customNames.partner_supplier || '';
    el.giftModal.classList.remove('hidden');
  }

  function readGiftForm() {
    return {
      bossName: document.getElementById('cfgBossName').value.trim() || window.DEFAULT_CONFIG.bossName,
      companyName: document.getElementById('cfgCompany').value.trim() || window.DEFAULT_CONFIG.companyName,
      greetingTitle: document.getElementById('cfgTitle').value.trim() || window.DEFAULT_CONFIG.greetingTitle,
      greetingText: document.getElementById('cfgText').value.trim() || window.DEFAULT_CONFIG.greetingText,
      customNames: {
        colleague_sales: document.getElementById('cfgColSales').value.trim() || window.DEFAULT_CONFIG.customNames.colleague_sales,
        colleague_tender: document.getElementById('cfgColTender').value.trim() || window.DEFAULT_CONFIG.customNames.colleague_tender,
        colleague_accountant: document.getElementById('cfgColAcc').value.trim() || window.DEFAULT_CONFIG.customNames.colleague_accountant,
        colleague_engineer: document.getElementById('cfgColEng').value.trim() || window.DEFAULT_CONFIG.customNames.colleague_engineer,
        partner_logist: document.getElementById('cfgPartLogist').value.trim() || window.DEFAULT_CONFIG.customNames.partner_logist,
        partner_supplier: document.getElementById('cfgPartSupp').value.trim() || window.DEFAULT_CONFIG.customNames.partner_supplier
      }
    };
  }

  el.giftForm.addEventListener('submit', (e) => {
    e.preventDefault();
    config = readGiftForm();
    saveConfig(config);
    applyConfigToUI();
    el.giftModal.classList.add('hidden');
    showToast('✅ Персонализация подарка сохранена!');
  });

  el.btnCopyLink.addEventListener('click', () => {
    config = readGiftForm();
    saveConfig(config);
    applyConfigToUI();
    const json = JSON.stringify(config);
    const b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const shareUrl = `${location.origin}${location.pathname}#gift=${b64}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareUrl).then(
        () => showToast('🔗 Ссылка-подарок скопирована! Просто отправьте её руководителю.'),
        () => { location.hash = `gift=${b64}`; showToast('🔗 Ссылка обновлена в адресной строке — скопируйте её!'); }
      );
    } else {
      location.hash = `gift=${b64}`;
      showToast('🔗 Ссылка обновлена в адресной строке — скопируйте её!');
    }
  });

  el.btnResetProgress.addEventListener('click', () => {
    save = defaultSave();
    persistSave();
    updateStatsUI();
    showToast('🧹 Садок и рекорды очищены.');
  });

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => document.getElementById(btn.dataset.close).classList.add('hidden'));
  });

  function handleResize() {
    renderer.resize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener('resize', handleResize);
  handleResize();

  applyConfigToUI();
  updateStatsUI();
  updateActionButton();

  window.__GAME_DEBUG__ = { state, renderer, startCast, triggerStrike, finishCatch, enterSnag, performSnagJerk };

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
