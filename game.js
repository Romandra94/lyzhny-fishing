// Главный игровой цикл и механика «Русской рыбалки с крыши Лыжного пер., 2»

(function () {
  const STORAGE_KEY_SAVE = 'lyzhny_fishing_save_v1';
  const STORAGE_KEY_CFG = 'lyzhny_fishing_cfg_v1';

  const canvas = document.getElementById('scene');
  const renderer = new window.CourtyardRenderer(canvas);

  // === Загрузка персонализации (приоритет: URL hash #gift=... -> localStorage -> DEFAULT_CONFIG) ===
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
    try {
      localStorage.setItem(STORAGE_KEY_CFG, JSON.stringify(cfg));
    } catch (_) {}
  }

  function defaultSave() {
    const baits = {};
    for (const b of window.BAITS) {
      baits[b.id] = b.infinite ? 999 : b.startCount;
    }
    return {
      totalCaught: 0,
      totalKg: 0,
      totalMln: 0,
      bestKg: null, // { name, kg }
      bestDeal: null, // { name, mln }
      collection: {}, // id -> { count, maxKg, maxDeal }
      baits
    };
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
    try {
      localStorage.setItem(STORAGE_KEY_SAVE, JSON.stringify(save));
    } catch (_) {}
  }

  let config = loadConfig();
  let save = loadSave();

  // Имя предмета с учётом кастомизации коллег/партнёров
  function displayName(item) {
    if (item.customKey && config.customNames && config.customNames[item.customKey]) {
      return config.customNames[item.customKey];
    }
    return item.name;
  }

  // === Состояние игры ===
  const state = {
    phase: 'idle', // 'idle' | 'casting' | 'waiting' | 'biting' | 'fighting' | 'caught'
    selectedBait: 'kp',
    hoverScreenX: null,
    hoverScreenY: null,
    hoverWorld: null,
    hoverZone: null,
    activeZone: window.FISHING_ZONES[1], // По умолчанию «Крыльцо 777»
    bobber: null, // { u, v, startU, startV, targetU, targetV, zOffset, dip, tilt, screenX, screenY }
    castAnim: 0,
    castTimer: 0,
    waitTimer: 0,
    nibbleTimer: 0,
    biteWindow: 0,
    currentCatch: null,
    currentKg: 0,
    currentDeal: 0,
    // Бой / вываживание
    reeling: false,
    tension: 0.25,
    overheatTimer: 0,
    slackTimer: 0,
    fishSurge: false,
    surgeTimer: 0,
    fishStartDist: 100,
    fishDist: 100,
    reelSpin: 0,
    // Баффы от пойманных коллег
    buffLucky: false,
    buffStrongLine: false
  };

  // === Элементы DOM ===
  const el = {
    hudTitle: document.getElementById('hudTitle'),
    hudBossSub: document.getElementById('hudBossSub'),
    statCount: document.getElementById('statCount'),
    statKg: document.getElementById('statKg'),
    statMln: document.getElementById('statMln'),
    btnFlood: document.getElementById('btnFlood'),
    btnTime: document.getElementById('btnTime'),
    btnLog: document.getElementById('btnLog'),
    btnGift: document.getElementById('btnGift'),
    btnMute: document.getElementById('btnMute'),
    buffBanner: document.getElementById('buffBanner'),
    toast: document.getElementById('toast'),
    biteAlert: document.getElementById('biteAlert'),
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

  let toastTimer = null;
  function showToast(msg, duration = 2600) {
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
    // Если выбранная наживка закончилась — переключаем на базовое «Срочное КП»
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
    // Ближайшая зона по центру
    let best = window.FISHING_ZONES[1];
    let bestD = Infinity;
    for (const z of window.FISHING_ZONES) {
      const d = Math.hypot(u - z.center[0], v - z.center[1]);
      if (d < bestD) {
        bestD = d;
        best = z;
      }
    }
    return best;
  }

  function pickCatch(zone, baitId) {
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
      else if (item.rarity === 'snag') rw = 0.9 / Math.pow(trophyMult, 0.45);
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
    el.btnAction.classList.remove('danger', 'reeling');
    if (state.phase === 'idle') {
      el.btnAction.textContent = '🎣 Забросить';
    } else if (state.phase === 'casting') {
      el.btnAction.textContent = '✈️ Летит...';
    } else if (state.phase === 'waiting') {
      el.btnAction.textContent = '↩️ Вымотать';
    } else if (state.phase === 'biting') {
      el.btnAction.textContent = '⚡ ПОДСЕЧЬ!';
      el.btnAction.classList.add('danger');
    } else if (state.phase === 'fighting') {
      el.btnAction.textContent = state.reeling ? '💪 ТЯНУ!' : '✊ ДЕРЖИ — ТЯНУТЬ!';
      el.btnAction.classList.add('reeling');
    }
  }

  // === Действия игрока ===
  function startCast(targetU, targetV) {
    if (state.phase !== 'idle') return;
    // Ограничиваем цель в пределах видимого двора/школы/стадиона
    const u = Math.max(-155, Math.min(142, targetU));
    const v = Math.max(18, Math.min(205, targetV));
    const zone = findZoneAt(u, v);

    // Списываем 1 ед. не-бесконечной наживки при забросе
    const bait = window.BAITS.find((b) => b.id === state.selectedBait);
    if (bait && !bait.infinite) {
      if ((save.baits[bait.id] || 0) <= 0) {
        state.selectedBait = 'kp';
      } else {
        save.baits[bait.id] -= 1;
        persistSave();
      }
      renderBaitBar();
    }

    state.activeZone = zone;
    state.phase = 'casting';
    state.castTimer = 0;
    state.castAnim = 1;
    state.bobber = {
      startU: -4,
      startV: 4,
      targetU: u,
      targetV: v,
      u: -4,
      v: 4,
      zOffset: 62,
      dip: 0,
      tilt: 0
    };

    el.zoneName.textContent = `📍 ${zone.name}`;
    el.zoneHint.textContent = `Глубина: ${zone.depthM} м • Ждём поклёвку...`;
    window.fishingAudio.playCast();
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
    state.slackTimer = 0;
    state.fishSurge = false;
    state.surgeTimer = 0.9 + Math.random() * 1.1;
    state.fishStartDist = Math.max(36, Math.hypot(state.bobber.u, state.bobber.v));
    state.fishDist = state.fishStartDist;
    state.reeling = false;

    el.biteAlert.classList.add('hidden');
    el.fightHud.classList.remove('hidden');
    renderer.addRipple(state.bobber.u, state.bobber.v, 22, 1.3);
    renderer.addSplash(state.bobber.u, state.bobber.v, 16, !renderer.flooded);
    window.fishingAudio.playSplash(!renderer.flooded);

    const hintSize =
      item.rarity === 'legend'
        ? '🚨 ГИГАНТ НА КРЮЧКЕ! Держи аккуратно!'
        : item.rarity === 'trophy'
        ? '🔥 Увесистый экземпляр! Не перетяни леску!'
        : '🎣 Есть контакт! Тащи на 25-й этаж!';
    el.fightStatus.textContent = hintSize;
    updateActionButton();
  }

  function finishCatch() {
    state.phase = 'caught';
    state.reeling = false;
    el.fightHud.classList.add('hidden');
    const item = state.currentCatch;
    const kg = state.currentKg;
    const deal = state.currentDeal;
    const name = displayName(item);

    // Сбрасываем одноразовые баффы, которые уже сработали в этом бою
    state.buffLucky = false;
    state.buffStrongLine = false;

    window.fishingAudio.playCatch(item.rarity);

    // Проверяем рекорд
    const prevRec = save.collection[item.id];
    const isRecord = !prevRec || kg > prevRec.maxKg;

    // Заполняем карточку улова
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
      // Обновляем статистику и садок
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
        // Отпустил — подарим случайную наживку!
        const pool = ['gost', 'montage', 'coffee'];
        const chosen = pool[Math.floor(Math.random() * pool.length)];
        save.baits[chosen] = (save.baits[chosen] || 0) + 1;
        const bObj = window.BAITS.find((b) => b.id === chosen);
        showToast(`🌊 Отпущен с миром! За добрую карму +1 «${bObj.name}»`, 2600);
      }

      // Награды и баффы от трофеев и коллег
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
    el.biteAlert.classList.add('hidden');
    state.phase = 'idle';
    state.reeling = false;
    state.bobber = null;
    state.currentCatch = null;
    showToast(reason, 2800);
    updateActionButton();
  }

  // === Главный тик симуляции ===
  function updateGame(dt, timeSec) {
    renderer.update(dt, timeSec);
    if (state.castAnim > 0) state.castAnim = Math.max(0, state.castAnim - dt * 2.4);

    if (state.phase === 'casting') {
      state.castTimer += dt;
      const t = Math.min(1, state.castTimer / 0.62);
      const b = state.bobber;
      b.u = b.startU + (b.targetU - b.startU) * t;
      b.v = b.startV + (b.targetV - b.startV) * t;
      // Красивая парабола полёта с 25-го этажа!
      b.zOffset = (1 - t) * 58 + Math.sin(t * Math.PI) * 34;

      if (t >= 1) {
        b.zOffset = 0;
        state.phase = 'waiting';
        state.waitTimer = 1.6 + Math.random() * 2.6;
        state.nibbleTimer = 0.7 + Math.random() * 0.9;
        renderer.addRipple(b.u, b.v, 18, 1.1);
        renderer.addSplash(b.u, b.v, 12, !renderer.flooded);
        window.fishingAudio.playSplash(!renderer.flooded);
        updateActionButton();
      }
    } else if (state.phase === 'waiting') {
      const b = state.bobber;
      b.dip = Math.sin(timeSec * 3.1) * 0.12;
      b.tilt = Math.sin(timeSec * 2.2) * 0.08;

      state.nibbleTimer -= dt;
      if (state.nibbleTimer <= 0) {
        state.nibbleTimer = 0.8 + Math.random() * 1.1;
        b.dip = 0.48;
        b.tilt = (Math.random() - 0.5) * 0.35;
        renderer.addRipple(b.u, b.v, 11, 0.65);
        window.fishingAudio.playNibble();
      }

      state.waitTimer -= dt;
      if (state.waitTimer <= 0) {
        // ПОКЛЁВКА!
        state.phase = 'biting';
        state.biteWindow = 2.45;
        el.biteAlert.classList.remove('hidden');
        renderer.addRipple(b.u, b.v, 19, 1.2);
        window.fishingAudio.playBiteBell();
        updateActionButton();
      }
    } else if (state.phase === 'biting') {
      const b = state.bobber;
      b.dip = 0.75 + Math.sin(timeSec * 26) * 0.35;
      b.tilt = Math.sin(timeSec * 22) * 0.42;
      b.u += Math.sin(timeSec * 14) * dt * 2.5;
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

      // Циклы рывков рыбы (как в Русской рыбалке!)
      state.surgeTimer -= dt;
      if (state.surgeTimer <= 0) {
        state.fishSurge = !state.fishSurge;
        state.surgeTimer = state.fishSurge
          ? 0.75 + strength * 0.95
          : 1.1 + (1 - strength) * 0.9;
        if (state.fishSurge) {
          renderer.addSplash(b.u, b.v, 10, !renderer.flooded);
          renderer.addRipple(b.u, b.v, 18, 1.1);
        }
      }

      // Натяжение лески и подмотка дистанции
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

      // Двигаем поплавок/рыбу по двору ближе к дому Лыжный пер., 2!
      const ratio = Math.max(0, Math.min(1, state.fishDist / state.fishStartDist));
      const swayU = Math.sin(timeSec * (state.fishSurge ? 7.5 : 3.2)) * (6 + strength * 14) * ratio;
      b.u = -4 + (b.targetU + 4) * ratio + swayU;
      b.v = 10 + (b.targetV - 10) * ratio;
      if (Math.random() < dt * (state.fishSurge ? 9 : 4)) {
        renderer.addRipple(b.u, b.v, 14, state.fishSurge ? 1.1 : 0.65);
      }

      // Проверка обрыва лески в красной зоне
      if (state.tension >= 0.94) {
        state.overheatTimer += dt;
        if (state.overheatTimer > 0.75) {
          failFight('💥 ОБРЫВ ЛЕСКИ! Слишком крупный заказчик — отпускай кнопку в красной зоне!');
          return;
        }
      } else {
        state.overheatTimer = Math.max(0, state.overheatTimer - dt * 1.4);
      }

      // Обновляем HUD боя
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

      if (state.fishDist <= 3) {
        finishCatch();
      }
    }
  }

  // === Обработчики ввода (Мышь / Тач / Клавиатура) ===
  function updateHover(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    state.hoverScreenX = x;
    state.hoverScreenY = y;
    const w = renderer.unproject(x, y, renderer.flooded ? 1.5 : 0.2);
    if (w && w.u > -170 && w.u < 165 && w.v > 12 && w.v < 225) {
      state.hoverWorld = w;
      state.hoverZone = findZoneAt(w.u, w.v);
      if (state.phase === 'idle') {
        el.zoneName.textContent = `📍 ${state.hoverZone.name}`;
        el.zoneHint.textContent = state.hoverZone.hint;
      }
    } else {
      state.hoverWorld = null;
      state.hoverZone = null;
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
        // Если кликнули по небу/парапету — бросаем прямо в бухту у крыльца Школы № 777
        startCast(17 + (Math.random() - 0.5) * 18, 74 + (Math.random() - 0.5) * 16);
      }
    } else if (state.phase === 'waiting') {
      failFight('↩️ Рановато вымотал! Дождись поклёвки поплавка.');
    } else if (state.phase === 'biting') {
      triggerStrike();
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

  // Нижняя главная кнопка действия (удобно на телефоне!)
  el.btnAction.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (state.phase === 'idle') {
      const z = state.hoverZone || state.activeZone || window.FISHING_ZONES[1];
      startCast(z.center[0] + (Math.random() - 0.5) * 26, z.center[1] + (Math.random() - 0.5) * 22);
    } else if (state.phase === 'waiting') {
      failFight('↩️ Снасть вымотана — выбирай новую точку во дворе!');
    } else if (state.phase === 'biting') {
      triggerStrike();
    } else if (state.phase === 'fighting') {
      state.reeling = true;
      updateActionButton();
    }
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
        startCast(z.center[0] + (Math.random() - 0.5) * 26, z.center[1] + (Math.random() - 0.5) * 22);
      } else if (state.phase === 'biting') {
        triggerStrike();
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
  el.btnFlood.addEventListener('click', () => {
    renderer.flooded = !renderer.flooded;
    el.btnFlood.textContent = renderer.flooded ? '🌊 Разлив' : '🏙️ Сухой двор';
    showToast(
      renderer.flooded
        ? '🌊 Режим «Лахтинский разлив»: двор Лыжного, 2 и Школа № 777 под водой!'
        : '🏙️ Режим «Сухой двор»: абсурдная рыбалка прямо по асфальту и школьному стадиону!',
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
    renderer.timeOfDay = timeModes[timeIdx].id;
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
    showToast('🎯 Кликни на крыльцо Школы № 777 или стадион, чтобы забросить!', 3000);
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
        () => {
          location.hash = `gift=${b64}`;
          showToast('🔗 Ссылка обновлена в адресной строке — скопируйте её!');
        }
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
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.close).classList.add('hidden');
    });
  });

  // === Ресайз и игровой цикл ===
  function handleResize() {
    renderer.resize(window.innerWidth, window.innerHeight);
  }
  window.addEventListener('resize', handleResize);
  handleResize();

  applyConfigToUI();
  updateStatsUI();
  updateActionButton();

  // Экспорт отладочного хука для автотестов
  window.__GAME_DEBUG__ = { state, renderer, startCast, triggerStrike, finishCatch };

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
