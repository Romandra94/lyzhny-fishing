// Главный игровой цикл 3D-рыбалки с крыши Лыжного пер., д. 2
// Баланс: усталость рыбы, реальные помехи (ветер, чайка, звонок, уводы),
// редкие бонусы-выручалки ТОЛЬКО в тяжёлом бою со сложной рыбой, и снасти, влияющие на клёв.

(function () {
  const STORAGE_KEY_SAVE = 'lyzhny_fishing_save_v3';
  const STORAGE_KEY_CFG = 'lyzhny_fishing_cfg_v3';

  const canvas = document.getElementById('scene');
  const renderer = new window.CourtyardRenderer(canvas);
  const sonarCanvas = document.getElementById('sonarCanvas');
  const sonar = sonarCanvas ? new window.CourtyardSonar(sonarCanvas) : null;

  // === Персонализация открытки ===
  function loadConfig() {
    let cfg = JSON.parse(JSON.stringify(window.DEFAULT_CONFIG));
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CFG);
      if (saved) cfg = { ...cfg, ...JSON.parse(saved) };
    } catch (_) {}
    try {
      if (location.hash && location.hash.startsWith('#gift=')) {
        const b64 = location.hash.slice(6).replace(/-/g, '+').replace(/_/g, '/');
        const jsonStr = decodeURIComponent(escape(atob(b64)));
        cfg = { ...cfg, ...JSON.parse(jsonStr) };
      }
    } catch (_) {}
    return cfg;
  }

  function saveConfig(cfg) {
    try { localStorage.setItem(STORAGE_KEY_CFG, JSON.stringify(cfg)); } catch (_) {}
  }

  const catchHistorySize = 8;

  function defaultSave() {
    const baits = {};
    for (const b of window.BAITS) if (!b.infinite) baits[b.id] = b.startCount;
    return {
      totalCaught: 0,
      totalKg: 0,
      totalMln: 0,
      equippedRod: 'rod_start',
      equippedLine: 'line_start',
      bestKg: null,
      bestDeal: null,
      collection: {},
      recentCatches: [],
      baits
    };
  }

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SAVE);
      if (raw) {
        const d = JSON.parse(raw);
        const def = defaultSave();
        const result = {...def};
        for (const key of Object.keys(def)) result[key] = d[key] ?? def[key];
        result.recentCatches = Array.isArray(d.recentCatches) ? d.recentCatches.slice(-catchHistorySize) : [];
        result.baits = {...def.baits};
        for (const id of Object.keys(def.baits)) {
          if (Number.isInteger(d.baits?.[id])) result.baits[id] = Math.max(0, d.baits[id]);
        }
        // Keep the retired fish's catch history and records in the replacement slot.
        const old = result.collection.fish_flying;
        if (old) {
          result.collection.fish_clean = {...old, storyCount: 0};
          delete result.collection.fish_flying;
        }
        for (const record of [result.bestKg, result.bestDeal]) {
          if (record && (record.id === 'fish_flying' || record.name?.startsWith('Летучая рыба'))) {
            record.id = 'fish_clean';
          }
        }
        return result;
      }
    } catch (_) {}
    return defaultSave();
  }

  function persistSave() {
    try { localStorage.setItem(STORAGE_KEY_SAVE, JSON.stringify(save)); } catch (_) {}
  }

  let config = loadConfig();
  let save = loadSave();
  // Legacy records contain only the old display name and the winning value.
  for (const record of [save.bestKg, save.bestDeal]) {
    if (!record) continue;
    const matches = window.CATCH_CATALOG.filter(c => {
      const entry = save.collection[c.id];
      return entry && (record.kg ? entry.maxKg === record.kg : entry.maxDeal === record.mln);
    });
    const item = window.CATCH_CATALOG.find(c => c.id === record.id) ||
      matches.find(c => c.name === record.name) ||
      matches.find(c => c.name.split(' ')[0] === record.name.split(/[ -]/)[0]) ||
      (matches.length === 1 ? matches[0] : null);
    if (item) { record.id = item.id; record.name = item.name; }
  }

  function getEquippedRod() {
    return window.RODS.find((r) => r.id === save.equippedRod) || window.RODS[0];
  }
  function getEquippedLine() {
    return window.LINES.find((l) => l.id === save.equippedLine) || window.LINES[0];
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
    // Вываживание (сбалансированный бой с усталостью, помехами и редкими бонусами!)
    reeling: false,
    tension: 0.25,
    overheatTimer: 0,
    fishStamina: 100,
    fishStunTimer: 0,
    espressoTimer: 0,
    gullTimer: 0,
    callTimer: 0,
    fishSurge: false,
    surgeTimer: 0,
    fishStartDist: 100,
    fishDist: 100,
    reelSpin: 0,
    fightElapsed: 0,
    highTensionCount: 0,
    wasHighTension: false,
    // Слот для помех и редких бонусов (обычно скрыт!)
    combatEvent: null, // { kind: 'hazard'|'hazard_steer'|'bonus', id, title, sub, btnText, key, altKey, maxTime, remTime }
    eventAt: Infinity,
    quietNextFight: false,
    // Одноразовые баффы от пойманных трофеев
    buffLucky: false,
    buffStrongLine: false,
    buffTiredFish: false
  };

  // === DOM ===
  const el = {
    zoneOverlay: document.getElementById('zoneOverlay'),
    hudTitle: document.getElementById('hudTitle'),
    hudBossSub: document.getElementById('hudBossSub'),
    statCount: document.getElementById('statCount'),
    statKg: document.getElementById('statKg'),
    statValue: document.getElementById('statValue'),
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
    staminaPct: document.getElementById('staminaPct'),
    staminaFill: document.getElementById('staminaFill'),
    tensionPct: document.getElementById('tensionPct'),
    tensionFill: document.getElementById('tensionFill'),
    progressPct: document.getElementById('progressPct'),
    progressFill: document.getElementById('progressFill'),
    combatEventBox: document.getElementById('combatEventBox'),
    combatEventTitle: document.getElementById('combatEventTitle'),
    combatEventSub: document.getElementById('combatEventSub'),
    btnCombatEvent: document.getElementById('btnCombatEvent'),
    combatEventTimer: document.getElementById('combatEventTimer'),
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
    gearHelp: document.getElementById('gearHelp'),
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
  function showToast(msg, duration = 2600) {
    el.toast.textContent = msg;
    el.toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.toast.classList.add('hidden'), duration);
  }

  function applyConfigToUI() {
    el.hudTitle.textContent = config.greetingTitle || 'Рыбалка с крыши';
    el.hudBossSub.textContent = `Лыжный пер., 2 • ${config.companyName}`;
    el.welcomeTitle.textContent = config.greetingTitle;
    el.welcomeBoss.textContent = config.bossName;
    document.getElementById('welcomeTeam').textContent = config.companyName === window.DEFAULT_CONFIG.companyName
      ? '«Второй смены»' : config.companyName;
    el.welcomeDesc.textContent = config.greetingText;
  }

  function updateStatsUI() {
    const rod = getEquippedRod();
    const line = getEquippedLine();
    renderer.setRodAppearance(rod);

    el.statCount.textContent = String(save.totalCaught);
    el.statKg.textContent = `${save.totalKg.toFixed(1)} кг`;
    el.statValue.textContent = `${save.totalMln.toFixed(1)} млн ₽`;
    el.gearSummary.textContent = `${rod.icon} ${rod.short} • ${line.icon} ${line.short}`;
    renderBaitBar();
    updateBuffBanner();
  }

  function updateBuffBanner() {
    const msgs = [];
    if (state.buffLucky) msgs.push('💬 Наводка: ×2 шанс на трофей');
    if (state.buffStrongLine) msgs.push('☕ Бодрость: катушка крутится резвее');
    if (state.buffTiredFish) msgs.push('🧔 Опыт: соперник устанет быстрее');
    if (msgs.length && state.phase === 'idle') {
      el.buffBanner.textContent = msgs.join('  •  ');
      el.buffBanner.classList.remove('hidden');
    } else {
      el.buffBanner.classList.add('hidden');
    }
  }

  // Rare baits are consumables. A tap on an empty slot takes a free refill.
  function chooseBait(bait) {
    const refill = !bait.infinite && !save.baits[bait.id];
    if (refill) {
      save.baits[bait.id] = 1;
      persistSave();
    }
    state.selectedBait = bait.id;
    renderBaitBar();
    return refill;
  }

  function renderBaitBar() {
    el.baitBar.innerHTML = '';
    for (const b of window.BAITS) {
      const count = b.infinite ? '∞' : save.baits[b.id] || '+';
      const btn = document.createElement('button');
      btn.className = 'bait-btn' + (state.selectedBait === b.id ? ' active' : '');
      btn.title = count === '+' ? 'Взять бесплатно' : b.desc;
      btn.setAttribute('aria-label', b.name + ', ' + (count === '+' ? btn.title : count));
      btn.setAttribute('aria-pressed', String(state.selectedBait === b.id));
      btn.innerHTML = `<span>${b.icon}</span><span class="bait-name">${b.name}</span><span class="phone bait-short">${b.short || b.name}</span><span class="bait-count">${count}</span>`;
      btn.addEventListener('click', () => {
        const refill = chooseBait(b);
        showToast(`${b.icon} ${b.name} · ${refill ? 'Взяли ещё одну наживку' : b.desc}`, 2400);
      });
      el.baitBar.appendChild(btn);
    }
  }

  const gearGroups = {
    rods: {items: window.RODS, list: el.shopRods, slot: 'equippedRod'},
    lines: {items: window.LINES, list: el.shopLines, slot: 'equippedLine'},
    baits: {items: window.BAITS, list: el.shopBaits}
  };
  const gearTabs = el.shopModal.querySelectorAll('[data-gear]');
  let gearGroup = 'rods';
  for (const tab of gearTabs) tab.addEventListener('click', () => renderShop(tab.dataset.gear));

  function renderShop(group = gearGroup) {
    if (group !== gearGroup) el.shopModal.querySelector('.gear-options').scrollTop = 0;
    gearGroup = group;
    for (const tab of gearTabs) tab.setAttribute('aria-pressed', String(tab.dataset.gear === group));
    for (const [id, {list}] of Object.entries(gearGroups)) list.classList.toggle('hidden', id !== group);
    const {items, list, slot} = gearGroups[group];
    el.gearHelp.textContent = slot ? 'Выбирайте любую снасть. Она сразу в деле.' :
      'Редкие наживки можно взять бесплатно или получить за отпускание рыбы.';
    list.replaceChildren();
    for (const item of items) {
      const active = item.id === (slot ? save[slot] : state.selectedBait);
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'shop-item' + (active ? ' equipped' : '');
      card.setAttribute('aria-pressed', String(active));
      let detail;
      if (group === 'rods') detail = `Подмотка ×${item.reelPower} · Рывок ×${item.jerkPower}`;
      else if (group === 'lines') detail = `Прочность ×${item.strength} · Обход зацепов ${Math.round(item.snagDodge * 100)}%`;
      else detail = item.infinite ? 'Без ограничений' : `Редкая · В запасе ${save.baits[item.id]} шт.`;
      const take = group === 'baits' && !item.infinite && !save.baits[item.id];
      card.innerHTML = `
        <span class="shop-item-head"><span>${item.icon}</span>${item.name}</span>
        <span class="shop-item-desc">${item.desc}</span>
        <span class="gear-detail">${detail}</span>
        <span class="gear-action">${active ? '✓ Выбрано' : take ? 'Взять бесплатно' : 'Выбрать'}</span>`;
      card.addEventListener('click', () => {
        if (active) return;
        if (slot) {
          save[slot] = item.id;
          persistSave();
          updateStatsUI();
        } else chooseBait(item);
        window.fishingAudio.playEquip();
        renderShop();
        list.children[items.indexOf(item)].focus({preventScroll:true});
      });
      list.appendChild(card);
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

  // The full catalogue uses the same zone, bait and rarity weights from cast one.
  function pickCatch(zone, baitId, forceSnagTrash = false) {
    const eligible = window.CATCH_CATALOG.filter(c => !forceSnagTrash || c.category === 'trash');
    // Snags have just four possible finds. Keep at least one available.
    const history = save.recentCatches.slice(1 - eligible.length);
    const pool = eligible.filter(c => !history.includes(c.id));
    if (forceSnagTrash) return pool[Math.floor(Math.random() * pool.length)];
    const bait = window.BAITS.find((b) => b.id === baitId) || window.BAITS[0];
    const trophyMult = bait.trophyBoost * (state.buffLucky ? 2.0 : 1.0);
    const weighted = pool.map((item) => {
      const zw = (zone.weights && zone.weights[item.category]) || 1;
      const bw = (bait.bonus && bait.bonus[item.category]) || 1;
      let rw = 1.0;
      if (item.rarity === 'common') rw = 1.5;
      else if (item.rarity === 'rare') rw = 1.1 * Math.pow(trophyMult, 0.35);
      else if (item.rarity === 'trophy') rw = 0.52 * Math.pow(trophyMult, 0.72);
      else if (item.rarity === 'legend') rw = 0.2 * trophyMult;
      else if (item.rarity === 'snag') rw = 0.72 / Math.pow(trophyMult, 0.45);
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
    app.dataset.phase = state.phase;
    if (state.phase === 'idle' && mobile.matches) {
      const w = state.hoverWorld;
      if (w) selectTarget(w.u, w.v);
      else selectTarget(...spots[2].center);
    }
    el.btnAction.classList.remove('danger', 'reeling', 'snag-btn');
    if (state.phase === 'idle') el.btnAction.textContent = '🎣 Забросить';
    else if (state.phase === 'casting' || state.phase === 'bouncing') el.btnAction.textContent = '✈️ Летит...';
    else if (state.phase === 'waiting') el.btnAction.textContent = '↩️ Вымотать';
    else if (state.phase === 'biting') {
      el.btnAction.textContent = '⚡ ПОДСЕЧЬ!';
      el.btnAction.classList.add('danger');
    } else if (state.phase === 'snagged') {
      el.btnAction.textContent = '🪝 ДЁРНУТЬ УДОЧКУ!';
      el.btnAction.classList.add('snag-btn');
    } else if (state.phase === 'fighting') {
      el.btnAction.textContent = state.combatEvent ? el.btnCombatEvent.textContent : state.reeling ? '💪 ТЯНУ!' : '✊ ДЕРЖИ — ТЯНУТЬ!';
      if (!state.combatEvent) el.btnAction.classList.add('reeling');
    }
  }

  // === ЗАЦЕПЫ ===
  function enterSnag(obstacle, u, v, y) {
    const line = getEquippedLine();
    if ((obstacle.kind === 'tree' || obstacle.kind === 'reeds' || obstacle.kind === 'fence') && Math.random() < line.snagDodge) {
      renderer.addSplash(u, v, 10, 'leaves', y);
      showToast(`${line.icon} «${line.short}» проскочила сквозь «${obstacle.name}» без зацепа!`, 2200);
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

    el.snagTitle.textContent = `🪝 Зацеп: ${obstacle.name}`;
    el.toast.classList.add('hidden');
    el.buffBanner.classList.add('hidden');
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

    const tensionAdd = (0.21 + Math.random() * 0.08) / line.strength;
    state.tension = Math.min(1, state.tension + tensionAdd);
    const gain = (state.tension > 0.86 ? 9 : 18 + Math.random() * 7) * rod.jerkPower;
    state.snagProgress = Math.min(100, state.snagProgress + gain);

    const isFoliage = ob && (ob.kind === 'tree' || ob.kind === 'reeds');
    if (ob) renderer.shakeObstacle(ob.id, 0.55);
    renderer.triggerShake(0.42);
    renderer.addSplash(state.bobber.u, state.bobber.v, 8, isFoliage ? 'leaves' : 'sparks', state.bobber.y);
    window.fishingAudio.playJerk(state.tension);

    if (state.tension >= 0.97) {
      failFight(`💥 Обрыв! Крючок остался на объекте «${ob ? ob.name : 'препятствие'}».`);
      return;
    }

    if (state.snagProgress >= 100) {
      el.snagHud.classList.add('hidden');
      window.fishingAudio.playFree();
      const obName = ob ? ob.name : 'препятствие';
      state.snagObstacle = null;

      if (Math.random() < 0.32) {
        const snagItem = pickCatch(state.activeZone, state.castBait, true);
        state.currentCatch = snagItem;
        state.currentKg = +(snagItem.minKg + Math.random() * (snagItem.maxKg - snagItem.minKg)).toFixed(2);
        state.currentDeal = snagItem.dealMln[1] > 0 ? +(snagItem.dealMln[0] + Math.random() * (snagItem.dealMln[1] - snagItem.dealMln[0])).toFixed(1) : 0;
        finishCatch();
      } else {
        state.phase = 'idle';
        state.bobber = null;
        showToast(`✨ Снасть свободна (${obName})!`, 2100);
        updateBuffBanner();
        updateActionButton();
      }
    }
  }

  // === ЗАБРОС ===
  function startCast(targetU, targetV) {
    if (state.phase !== 'idle') return;
    el.toast.classList.add('hidden');
    const u = Math.max(-165, Math.min(155, targetU));
    const v = Math.max(16, Math.min(218, targetV));
    const zone = findZoneAt(u, v);

    const bait = window.BAITS.find((b) => b.id === state.selectedBait);
    if (bait && !bait.infinite) {
      if ((save.baits[bait.id] || 0) <= 0) state.selectedBait = 'kp';
      else { save.baits[bait.id] -= 1; persistSave(); }
    }
    state.castBait = state.selectedBait;
    if (bait && !bait.infinite) {
      if (!save.baits[bait.id]) state.selectedBait = 'kp';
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

    el.buffBanner.classList.add('hidden');
    el.zoneName.textContent = `📍 ${zone.name}`;
    window.fishingAudio.playCast();
    updateActionButton();
  }

  function landOnWater() {
    const b = state.bobber;
    b.y = renderer.flooded ? 1.65 : 0.35;
    state.phase = 'waiting';
    state.waitTimer = 1.5 + Math.random() * 2.3;
    state.nibbleTimer = 0.65 + Math.random() * 0.9;
    state.activeZone = findZoneAt(b.u, b.v);
    el.zoneName.textContent = `📍 ${state.activeZone.name}`;
    renderer.addRipple(b.u, b.v, 18, 1.15);
    renderer.addSplash(b.u, b.v, 13, renderer.flooded ? 'water' : 'dry', b.y);
    window.fishingAudio.playSplash(!renderer.flooded);
    updateActionButton();
  }

  // === ПОДСЕЧКА И НАЧАЛО СБАЛАНСИРОВАННОГО БОЯ ===
  function triggerStrike() {
    if (state.phase !== 'biting') return;
    const item = pickCatch(state.activeZone, state.castBait);
    const kg = +(item.minKg + Math.random() * (item.maxKg - item.minKg)).toFixed(2);
    const deal =
      item.dealMln[1] > 0
        ? +(item.dealMln[0] + Math.random() * (item.dealMln[1] - item.dealMln[0])).toFixed(1)
        : 0;

    state.currentCatch = item;
    state.currentKg = kg;
    state.currentDeal = deal;
    state.phase = 'fighting';
    state.tension = 0.28;
    state.overheatTimer = 0;
    state.fishStamina = item.rarity === 'snag' ? 32 : 100;
    state.fishStunTimer = 0;
    state.espressoTimer = 0;
    state.gullTimer = 0;
    state.callTimer = 0;
    state.fishSurge = false;
    state.surgeTimer = 0.8 + Math.random() * 0.9;
    state.fishStartDist = Math.max(44, Math.hypot(state.bobber.u, state.bobber.v));
    state.fishDist = state.fishStartDist;
    state.reeling = false;
    state.fightElapsed = 0;
    state.highTensionCount = 0;
    state.wasHighTension = false;
    state.combatEvent = null;
    // Roll only once per fight, with a guaranteed quiet fight after an event.
    state.eventAt = !state.quietNextFight && item.fight >= 0.45 && Math.random() < 0.35
      ? (item.fight >= 0.66 ? 8.5 : 6) + Math.random() * 2.5
      : Infinity;
    state.quietNextFight = false;
    state.rodLeanX = 0;

    el.biteAlert.classList.add('hidden');
    el.combatEventBox.classList.add('hidden');
    el.toast.classList.add('hidden');
    el.fightHud.classList.remove('hidden');
    renderer.addRipple(state.bobber.u, state.bobber.v, 22, 1.3);
    renderer.addSplash(state.bobber.u, state.bobber.v, 16, renderer.flooded ? 'water' : 'dry');
    window.fishingAudio.playSplash(!renderer.flooded);
    updateActionButton();
  }

  // === ПОМЕХИ И РЕДКИЕ БОНУСЫ В БОЮ ===
  // Give the player the full reading window, even while the reel is held.
  // Only the event timer runs. Missed hazards take effect when the card closes.
  const eventSeconds = 5;
  const recentHazards = [];
  const recentBonuses = [];

  function variedEvent(options, history, limit) {
    // Both steering directions count as the same interruption.
    const theme = e => e.altKey ? 'steer' : e.id;
    const available = options.filter(e => !history.includes(theme(e)));
    const pool = available.length ? available : options;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    history.push(theme(chosen));
    if (history.length > limit) history.shift();
    return chosen;
  }

  function showCombatEventBox(ev) {
    state.eventAt = Infinity;
    state.quietNextFight = true;
    state.combatEvent = {...ev, maxTime: eventSeconds, remTime: eventSeconds,
      deadline: performance.now() + eventSeconds * 1000};
    state.fishSurge = false;
    state.overheatTimer = 0;
    state.surgeTimer = Math.max(0.9, state.surgeTimer);
    el.toast.classList.add('hidden');
    el.combatEventBox.classList.remove('hidden', 'hazard-type', 'bonus-type');
    el.combatEventBox.classList.add(ev.kind === 'bonus' ? 'bonus-type' : 'hazard-type');
    el.combatEventTitle.textContent = ev.title;
    el.combatEventSub.textContent = ev.sub;
    el.combatEventTimer.style.width = '100%';
    el.btnCombatEvent.textContent = mobile.matches ? ev.btnText.replace(/ \[.\]$/, '') : ev.btnText;
    el.btnCombatEvent.classList.remove('hidden');
    el.fightStatus.style.color = '#bae6fd';
    el.fightStatus.textContent = 'Рыба ждёт · 5 с';
    updateActionButton();
  }

  function clearCombatEvent() {
    state.combatEvent = null;
    el.combatEventBox.classList.add('hidden');
    if (state.phase === 'fighting') updateActionButton();
  }

  function spawnFightHazard() {
    const item = state.currentCatch;
    if (!item || item.fight < 0.45 || state.fishStamina < 20) return;
    const h = variedEvent(window.FIGHT_HAZARDS, recentHazards, 4);
    showCombatEventBox({...h, kind: h.altKey ? 'hazard_steer' : 'hazard', key: h.key || 'KeyE'});
    window.fishingAudio.playEventAlert();
  }

  function tickCombatEvent() {
    const ev = state.combatEvent;
    ev.remTime = Math.max(0, (ev.deadline - performance.now()) / 1000);
    el.combatEventTimer.style.width = (100 * ev.remTime / ev.maxTime) + '%';
    const label = 'Рыба ждёт · ' + Math.ceil(ev.remTime) + ' с';
    if (el.fightStatus.textContent !== label) el.fightStatus.textContent = label;
    if (ev.remTime > 0) return;

    clearCombatEvent();
    if (ev.kind === 'hazard_steer') {
      state.fishDist = Math.min(state.fishStartDist + 14, state.fishDist + 11);
      state.tension = Math.min(0.92, state.tension + 0.14);
    } else if (ev.id === 'wind') {
      state.tension = Math.min(0.92, state.tension + 0.19);
      renderer.triggerShake(0.45);
    } else if (ev.id === 'gull') {
      state.gullTimer = 3;
    } else if (ev.id === 'call') {
      state.callTimer = 2.4;
    } else if (ev.id === 'chats') {
      state.fishStamina = Math.min(100, state.fishStamina + 12);
    } else if (ev.id === 'tsars') {
      state.fishDist = Math.min(state.fishStartDist + 16, state.fishDist + 8);
    } else if (ev.id === 'bell') {
      state.fishSurge = true;
      state.surgeTimer = 1.6;
      renderer.addSplash(state.bobber.u, state.bobber.v, 14, renderer.flooded ? 'water' : 'dry');
    }
  }

  // Редкий бонус — ТОЛЬКО на сложной рыбе (fight >= 0.66), ТОЛЬКО когда реально тяжело вытянуть, максимум 1 раз за бой!
  function maybeSpawnRareBonus() {
    const item = state.currentCatch;
    if (!item || item.fight < 0.66) return false;
    const distRatio = state.fishDist / state.fishStartDist;
    const isStruggling =
      state.fightElapsed >= 8.5 &&
      (distRatio > 0.45 || state.highTensionCount >= 2 || state.fishStamina > 42);
    if (!isStruggling) return false;
    if (Math.random() > 0.50) return false; // действительно редкий шанс выручалки

    const candidates = window.FIGHT_BONUSES.filter((b) => !b.legendOnly || item.rarity === 'legend');
    const picked = variedEvent(candidates, recentBonuses, 2);

    showCombatEventBox({
      kind: 'bonus',
      id: picked.id,
      title: picked.title,
      sub: picked.sub,
      btnText: picked.btnText,
      key: 'KeyE',
      toast: picked.toast
    });
    window.fishingAudio.playQteSuccess();
    return true;
  }

  function activateCombatEventButton() {
    const ev = state.combatEvent;
    if (state.phase !== 'fighting' || !ev || !ev.btnText) return;
    if (performance.now() >= ev.deadline) { tickCombatEvent(); return; }
    clearCombatEvent();
    if (ev.kind === 'hazard') {
      window.fishingAudio.playQteSuccess();
    } else if (ev.kind === 'hazard_steer') {
      state.rodLeanX = ev.id === 'left' ? -1.45 : 1.45;
      state.fishSurge = false;
      state.tension = Math.max(0.14, state.tension - 0.16);
      state.fishStamina = Math.max(0, state.fishStamina - 15 * getEquippedRod().staminaDrain);
      state.jerkAnim = 0.75;
      renderer.triggerShake(0.35);
      window.fishingAudio.playQteSuccess();
    } else if (ev.kind === 'bonus') {
      state.jerkAnim = 0.9;
      renderer.triggerShake(0.5);
      if (ev.id === 'veteran') {
        state.fishStamina = Math.max(0, state.fishStamina - 28);
        state.tension = Math.max(0.12, state.tension - 0.2);
      } else if (ev.id === 'espresso') {
        state.espressoTimer = 6;
      } else if (ev.id === 'net') {
        state.fishStunTimer = 2.6;
        state.fishSurge = false;
        state.tension = Math.max(0.12, state.tension - 0.22);
      } else if (ev.id === 'vchera') {
        state.fishStunTimer = 2.5;
        state.fishSurge = false;
        state.fishStamina = Math.max(0, state.fishStamina - 32);
        state.fishDist = Math.max(3, state.fishDist - state.fishStartDist * 0.15);
        state.tension = Math.max(0.12, state.tension - 0.25);
        window.fishingAudio.playUltimatum();
      }
      if (ev.id !== 'vchera') window.fishingAudio.playQteSuccess();
      if (ev.toast) showToast(ev.toast, 2400);
    }
  }

  function finishCatch() {
    state.phase = 'caught';
    state.reeling = false;
    clearCombatEvent();
    el.fightHud.classList.add('hidden');
    el.snagHud.classList.add('hidden');

    const item = state.currentCatch;
    const kg = state.currentKg;
    const deal = state.currentDeal;

    state.buffLucky = false;
    state.buffStrongLine = false;
    state.buffTiredFish = false;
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

    el.catchArt.innerHTML = window.renderCatchArtSVG(item, 194);
    el.catchName.textContent = item.name;
    el.catchMeta.textContent = `${cat.icon} ${cat.label} • ${state.activeZone.name}`;
    el.catchKg.textContent = `${kg.toFixed(1)} кг`;
    el.catchDeal.textContent = deal > 0 ? `+${deal.toFixed(1)} млн ₽` : '0 ₽ (на память)';
    const stories = [item.quote, ...(item.stories || [])];
    el.catchQuote.textContent = stories[(prevRec?.storyCount ?? prevRec?.count ?? 0) % stories.length];

    if (item.buff) {
      el.catchBonus.textContent = item.buff.text;
      el.catchBonus.classList.remove('hidden');
    } else {
      el.catchBonus.classList.add('hidden');
    }

    el.catchModal.classList.remove('hidden');
    updateActionButton();
  }

  function applyCatchOutcome(keep) {
    const item = state.currentCatch;
    const kg = state.currentKg;
    const deal = state.currentDeal;

    if (item) {
      const entry = save.collection[item.id] || { count: 0, maxKg: 0, maxDeal: 0 };
      save.recentCatches.push(item.id);
      if (save.recentCatches.length > catchHistorySize) save.recentCatches.shift();
      entry.storyCount = (entry.storyCount ?? entry.count) + 1;
      entry.count += 1;
      entry.maxKg = Math.max(entry.maxKg, kg);
      entry.maxDeal = Math.max(entry.maxDeal, deal);
      save.collection[item.id] = entry;

      if (keep) {
        save.totalCaught += 1;
        save.totalKg = +(save.totalKg + kg).toFixed(2);
        save.totalMln = +(save.totalMln + deal).toFixed(2);
        if (!save.bestKg || kg > save.bestKg.kg) save.bestKg = { id: item.id, name: item.name, kg };
        if (deal > 0 && (!save.bestDeal || deal > save.bestDeal.mln)) save.bestDeal = { id: item.id, name: item.name, mln: deal };
      }
      if (!keep || Math.random() < 0.3) {
        const pool = window.BAITS.filter(b => !b.infinite);
        const drop = pool[Math.floor(Math.random() * pool.length)];
        save.baits[drop.id] += 1;
        showToast(`${drop.icon} ${keep ? 'С уловом' : 'За отпускание'} +1 · ${drop.name}`, 3200);
      }

      if (item.buff) {
        if (item.buff.type === 'lucky_cast') state.buffLucky = true;
        if (item.buff.type === 'strong_line') state.buffStrongLine = true;
        if (item.buff.type === 'tired_fish') state.buffTiredFish = true;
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
    clearCombatEvent();
    el.fightHud.classList.add('hidden');
    el.snagHud.classList.add('hidden');
    el.biteAlert.classList.add('hidden');
    state.phase = 'idle';
    state.reeling = false;
    state.bobber = null;
    state.snagObstacle = null;
    state.currentCatch = null;
    showToast(reason, 2900);
    updateBuffBanner();
    updateActionButton();
  }

  // === Главный тик симуляции ===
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
              showToast(`💥 Отскочило от «${ob.name}» вниз в бухту!`, 2200);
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
        state.biteWindow = 2.4;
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
        failFight('😅 Сход! Прозевал поклёвку.');
      }
    } else if (state.phase === 'fighting') {
      if (state.combatEvent) tickCombatEvent();
      else updateFight(dt, timeSec, surfY);
    }

    renderer.update(dt, timeSec, state);
    if (mobile.matches) updateMarker();
    else {
      if (sonar && renderer.width > 960) sonar.render(state, renderer, timeSec);
      updateZoneTags();
    }
  }

  function updateFight(dt, timeSec, surfY) {
    const item = state.currentCatch;
    const rod = getEquippedRod();
    const line = getEquippedLine();
    const b = state.bobber;
    const s = item.fight || 0.5;
    state.fightElapsed += dt;

    if (state.fishStunTimer > 0) state.fishStunTimer = Math.max(0, state.fishStunTimer - dt);
    if (state.espressoTimer > 0) state.espressoTimer = Math.max(0, state.espressoTimer - dt);
    if (state.gullTimer > 0) state.gullTimer = Math.max(0, state.gullTimer - dt);
    if (state.callTimer > 0) state.callTimer = Math.max(0, state.callTimer - dt);

    const isStunned = state.fishStunTimer > 0;
    const tiredFactor = state.fishStamina < 25 ? 0.30 : 0.45 + (state.fishStamina / 100) * 0.55;

    // Считаем сколько раз натяжение подходило к критическому (маркер тяжёлого боя для редкого бонуса)
    if (state.tension > 0.78 && !state.wasHighTension) {
      state.highTensionCount += 1;
      state.wasHighTension = true;
    } else if (state.tension < 0.55) {
      state.wasHighTension = false;
    }

    if (state.fightElapsed >= state.eventAt) {
      state.eventAt = Infinity;
      if (!isStunned && state.fishStamina >= 20 && state.fishDist > 8) {
        if (!maybeSpawnRareBonus()) spawnFightHazard();
        if (state.combatEvent) return;
      }
    }

    // Циклы рывков (сильные у трофеев/легенд, угасают при усталости!)
    if (isStunned || state.fishStamina < 22) {
      state.fishSurge = false;
    } else {
      state.surgeTimer -= dt;
      if (state.surgeTimer <= 0) {
        state.fishSurge = !state.fishSurge;
        state.surgeTimer = state.fishSurge
          ? (0.7 + s * 1.1) * tiredFactor
          : 0.9 + (1 - s) * 0.9;
        if (state.fishSurge) {
          renderer.addSplash(b.u, b.v, 11, renderer.flooded ? 'water' : 'dry');
          renderer.addRipple(b.u, b.v, 18, 1.15);
        }
      }
    }

    // Физика вываживания: сложные рыбы ощутимо сопротивляются, но устают и сдаются!
    const staminaDrainMult = rod.staminaDrain * (state.buffTiredFish ? 1.35 : 1.0);
    const gullMult = state.gullTimer > 0 ? 1.45 : 1.0;
    const callMult = state.callTimer > 0 ? 0.35 : 1.0;
    const espressoMult = (state.espressoTimer > 0 ? 1.45 : 1.0) * (state.buffStrongLine ? 1.25 : 1.0);

    if (state.reeling) {
      state.reelSpin += dt * 18;
      // Рыба теряет выносливость, когда держишь нагрузку (легенды держатся заметно дольше мелочи!)
      const staminaDrain = (11.5 - s * 4.8) * staminaDrainMult;
      state.fishStamina = Math.max(0, state.fishStamina - staminaDrain * dt);

      // Рост натяжения: на рывке сильной рыбы с базовой леской быстро летит в красную зону!
      const baseTensionGain = state.fishSurge
        ? (0.42 + s * 0.68) * tiredFactor
        : (0.10 + s * 0.24) * tiredFactor;
      state.tension = Math.min(1, state.tension + (isStunned ? 0.04 : baseTensionGain * gullMult / line.strength) * dt);

      // Скорость подмотки: пока рыба свежая и сильная — идёт туго; когда выдохлась (<25%) — идёт в 2.2× быстрее!
      const exhaustedBoost = isStunned ? 2.4 : state.fishStamina < 25 ? 2.25 : (0.88 + (1 - state.fishStamina / 100) * 0.62);
      const basePull = state.fishSurge ? Math.max(1.2, 7.2 - s * 6.0) : (25.0 - s * 14.5);
      state.fishDist = Math.max(0, state.fishDist - basePull * exhaustedBoost * rod.reelPower * espressoMult * callMult * dt);
      window.fishingAudio.playReelTick(state.tension);
    } else {
      // Во время стравливания на рывке рыба тоже устаёт, но отплывает обратно
      if (state.fishSurge) {
        state.fishStamina = Math.max(0, state.fishStamina - (5.5 - s * 1.5) * staminaDrainMult * dt);
        state.fishDist = Math.min(state.fishStartDist + 16, state.fishDist + (6 + s * 14) * tiredFactor * dt);
      }
      state.tension = Math.max(0.05, state.tension - (state.fishSurge ? 0.26 : 0.52) * dt);
    }

    const ratio = Math.max(0, Math.min(1, state.fishDist / state.fishStartDist));
    const swayU = Math.sin(timeSec * (state.fishSurge ? 8.2 : 3.2)) * (5 + s * 15) * tiredFactor * ratio;
    b.u = -4 + (b.targetU + 4) * ratio + swayU;
    b.v = 12 + (b.targetV - 12) * ratio;
    b.y = surfY + 0.1;
    if (Math.random() < dt * (state.fishSurge ? 9 : 4)) {
      renderer.addRipple(b.u, b.v, 14, state.fishSurge ? 1.1 : 0.65);
    }

    if (state.tension >= 0.94) {
      state.overheatTimer += dt;
      if (state.overheatTimer > 0.65) {
        failFight('💥 Обрыв лески! Слишком резко тянул — стравливай на рывках или обнови леску в 🧰 Снастях.');
        return;
      }
    } else {
      state.overheatTimer = Math.max(0, state.overheatTimer - dt * 1.3);
    }

    const pctS = Math.round(state.fishStamina);
    const pctT = Math.round(state.tension * 100);
    const prog = Math.round((1 - Math.min(1, state.fishDist / state.fishStartDist)) * 100);
    el.staminaPct.textContent = pctS < 25 ? `${pctS}% (выдохлась!)` : `${pctS}%`;
    el.staminaFill.style.width = `${pctS}%`;
    el.tensionPct.textContent = `${pctT}%`;
    el.tensionFill.style.width = `${pctT}%`;
    el.progressPct.textContent = `${prog}%`;
    el.progressFill.style.width = `${prog}%`;
    el.fightDist.textContent = `${Math.max(1, Math.round(state.fishDist))} м`;

    if (isStunned) {
      el.fightStatus.textContent = '✨ Оглушена — мотай на полную!';
      el.fightStatus.style.color = '#fde047';
    } else if (state.tension > 0.80) {
      el.fightStatus.textContent = '⚠️ Красная зона — отпусти кнопку!';
      el.fightStatus.style.color = '#f87171';
    } else if (pctS < 25) {
      el.fightStatus.textContent = '😮‍💨 Соперник выдохся — подводи к крыше!';
      el.fightStatus.style.color = '#4ade80';
    } else if (state.fishSurge) {
      el.fightStatus.textContent = '🌊 Сильный рывок — береги леску!';
      el.fightStatus.style.color = '#fbbf24';
    } else {
      el.fightStatus.textContent = '🎣 Подматывай — силы рыбы постепенно тают';
      el.fightStatus.style.color = '#38bdf8';
    }

    if (state.fishDist <= 3) finishCatch();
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

  // === Ввод (MacBook + iPhone) ===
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

    if (state.phase !== 'idle') return;
    const w = renderer.unproject(x, y);
    if (w && w.u > -170 && w.u < 165 && w.v > 14 && w.v < 225) {
      selectTarget(w.u, w.v);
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

  // On touch screens a gesture only moves the target. Cast is a separate action.
  const app = document.getElementById('app');
  const menu = document.getElementById('btnMenu');
  const marker = document.getElementById('aimMark');
  const mobile = renderer.compact;
  const spots = ['towers_yard', 'school_deep', 'courtyard', 'school_gate', 'stadium']
    .map(id => window.FISHING_ZONES.find(z => z.id === id));
  let drag = null;
  let reelPointer = null;

  function setMenu(open) {
    app.classList.toggle('menu-open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.textContent = open ? '×' : '☰';
  }
  menu.addEventListener('click', () => setMenu(!app.classList.contains('menu-open')));
  document.getElementById('controls').addEventListener('click', e => {
    if (e.target.closest('button')) setMenu(false);
  });

  function selectTarget(u, v) {
    const w = { u: Math.max(-165, Math.min(155, u)), v: Math.max(16, Math.min(218, v)) };
    state.hoverWorld = w;
    state.hoverZone = findZoneAt(w.u, w.v);
    state.hoverInspect = renderer.inspectTarget(w.u, w.v);
    const dist = Math.round(Math.hypot(w.u, w.v));
    const risk = state.hoverInspect;
    el.sonarDist.textContent = '🎯 ' + dist + ' м';
    el.sonarDepth.textContent = '🌊 ' + state.hoverZone.depthM + ' м';
    el.sonarRisk.textContent = risk.label;
    el.sonarRisk.className = 'sonar-risk ' + risk.status;
    if (mobile.matches) {
      const warning = {building: 'На пути здание', snag: 'Риск зацепа', near: 'Рядом помеха'};
      app.dataset.risk = risk.status;
      el.zoneName.textContent = [state.hoverZone.shortName, dist + ' м',
        warning[risk.status] || (renderer.flooded ? 'глубина ' + state.hoverZone.depthM + ' м' : 'сухой двор')].join(' · ');
    } else {
      el.zoneName.textContent = risk.status === 'clear' ? '📍 ' + state.hoverZone.name : risk.label;
    }
  }

  function stepZone(dir) {
    if (state.phase !== 'idle' || isModalOpen()) return;
    const i = spots.indexOf(state.hoverZone);
    selectTarget(...spots[(i + dir + spots.length) % spots.length].center);
  }
  document.getElementById('aimLeft').addEventListener('click', () => stepZone(-1));
  document.getElementById('aimRight').addEventListener('click', () => stepZone(1));

  function castSelected() {
    if (state.hoverWorld) startCast(state.hoverWorld.u, state.hoverWorld.v);
    else startCast(...state.activeZone.center);
  }

  function updateMarker() {
    const w = state.hoverWorld;
    const pt = state.phase === 'idle' && w && renderer.projectToScreen(w.u, w.v, -renderer.groundPlane.constant);
    marker.hidden = !pt;
    if (pt) marker.style.transform = 'translate3d(' + pt.x + 'px,' + pt.y + 'px,0) translate(-50%,-50%)';
  }

  function moveAim(e) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!state.dragging && Math.hypot(dx, dy) < 6) return;
    state.dragging = true;
    selectTarget(drag.u + dx * 145 / Math.min(renderer.width, 520),
      drag.v - dy * 300 / renderer.height);
  }

  canvas.addEventListener('pointermove', e => {
    if (isModalOpen()) return;
    if (drag && drag.id === e.pointerId && state.phase === 'idle') moveAim(e);
    else if (!mobile.matches && e.pointerType === 'mouse') updateHover(e.clientX, e.clientY);
  });

  function useTackle(e) {
    if (state.phase === 'waiting') failFight('↩️ Снасть вымотана.');
    else if (state.phase === 'biting') triggerStrike();
    else if (state.phase === 'snagged') performSnagJerk();
    else if (state.phase === 'fighting' && reelPointer === null) {
      reelPointer = e.pointerId;
      state.reeling = true;
      updateActionButton();
    }
  }

  canvas.addEventListener('pointerdown', e => {
    if (isModalOpen() || !e.isPrimary || e.button !== 0) return;
    if (app.classList.contains('menu-open')) { setMenu(false); return; }
    window.fishingAudio.ensure();
    if (state.phase !== 'idle') { useTackle(e); return; }
    if (mobile.matches || e.pointerType !== 'mouse') {
      const w = state.hoverWorld || {u: spots[2].center[0], v: spots[2].center[1]};
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, u: w.u, v: w.v };
      canvas.setPointerCapture(e.pointerId);
    } else {
      updateHover(e.clientX, e.clientY);
      if (state.hoverWorld) castSelected();
      else showToast('Выбери точку на воде', 1400);
    }
  });

  function stopGesture(e) {
    if (drag && (!e || e.pointerId === drag.id)) {
      if (e?.type === 'pointerup' && state.phase === 'idle') {
        moveAim(e);
        if (!state.dragging) {
          const w = renderer.unproject(e.clientX, e.clientY);
          if (w) selectTarget(w.u, w.v);
          else showToast('Коснись воды ближе к прицелу', 1500);
        }
      }
      drag = null;
      state.dragging = false;
    }
    if (reelPointer !== null && (!e || e.pointerId === reelPointer)) {
      reelPointer = null;
      state.reeling = false;
      updateActionButton();
    }
  }
  window.addEventListener('pointerup', stopGesture);
  window.addEventListener('pointercancel', stopGesture);
  window.addEventListener('blur', () => stopGesture());

  el.btnAction.addEventListener('pointerdown', e => {
    if (isModalOpen() || e.button !== 0 || drag) return;
    if (state.combatEvent) {
      e.preventDefault();
      activateCombatEventButton();
      return;
    }
    if (!e.isPrimary) return;
    e.preventDefault();
    setMenu(false);
    window.fishingAudio.ensure();
    if (state.phase === 'idle') castSelected();
    else useTackle(e);
  });

  el.btnCombatEvent.addEventListener('pointerdown', (e) => {
    e.stopPropagation();
    e.preventDefault();
    activateCombatEventButton();
  });

  el.btnCutLine.addEventListener('click', () => {
    failFight('✂️ Поводок обрезан — можно забрасывать снова.');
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
    if (state.phase === 'idle' && mobile.matches && ['ArrowLeft', 'ArrowRight'].includes(e.code)) {
      e.preventDefault();
      stepZone(e.code === 'ArrowLeft' ? -1 : 1);
      return;
    }
    if (e.code === 'Space') {
      e.preventDefault();
      if (state.phase === 'idle') {
        castSelected();
      } else if (state.phase === 'biting') triggerStrike();
      else if (state.phase === 'snagged') { if (!e.repeat) performSnagJerk(); }
      else if (state.phase === 'fighting') { state.reeling = true; updateActionButton(); }
    } else if (state.phase === 'fighting' && state.combatEvent) {
      const ev = state.combatEvent;
      if (e.code === ev.key || (ev.altKey && e.code === ev.altKey)) {
        e.preventDefault();
        activateCombatEventButton();
      }
    } else if (e.key >= '1' && e.key <= '5') {
      const b = window.BAITS[Number(e.key) - 1];
      if (b) {
        chooseBait(b);
        showToast(`${b.icon} Наживка: ${b.name}`, 1500);
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space' && state.reeling) { state.reeling = false; updateActionButton(); }
  });

  // === Верхние кнопки ===
  function openGear() {
    renderShop();
    el.shopModal.querySelector('.gear-options').scrollTop = 0;
    el.shopModal.classList.remove('hidden');
  }
  el.btnShop.addEventListener('click', openGear);
  el.zonePill.addEventListener('click', openGear);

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
    if (state.phase === 'idle' && state.hoverWorld) selectTarget(state.hoverWorld.u, state.hoverWorld.v);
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
  });

  el.btnOpenGiftFromWelcome.addEventListener('click', () => openGiftModal());
  el.btnGift.addEventListener('click', () => openGiftModal());
  el.btnKeep.addEventListener('click', () => applyCatchOutcome(true));
  el.btnRelease.addEventListener('click', () => applyCatchOutcome(false));

  document.getElementById('quickLog').addEventListener('click', () => el.btnLog.click());
  el.btnLog.addEventListener('click', () => {
    const totalSpecies = window.CATCH_CATALOG.length;
    const unlocked = Object.keys(save.collection).length;
    el.logSubtitle.textContent = `Открыто ${unlocked} из ${totalSpecies} • Поймано всего: ${save.totalCaught}`;
    el.recordsStrip.innerHTML = `
      <div class="rec-box"><small>Самый тяжёлый улов</small><strong>${
        save.bestKg ? `${save.bestKg.name} (${save.bestKg.kg.toFixed(1)} кг)` : 'Пока нет'
      }</strong></div>
      <div class="rec-box"><small>Крупнейший трофей</small><strong>${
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
        <div>${window.renderCatchArtSVG(item, 124)}</div>
        <div class="col-item-name">${rec ? item.name : '???'}</div>
        <div class="col-item-meta" style="color:${rec ? rar.color : ''}">${
          rec
            ? `Поймано: ${rec.count} • Макс: ${rec.maxKg.toFixed(1)} кг`
            : `${window.CATEGORY_META[item.category].icon} ${rar.label}`
        }</div>
      `;
      if (rec) {
        const notes = document.createElement('details');
        notes.className = 'catch-notes';
        notes.innerHTML = '<summary>Байки со смены</summary>';
        for (const line of [item.quote, ...(item.stories || [])]) {
          const story = document.createElement('p');
          story.textContent = line;
          notes.appendChild(story);
        }
        div.appendChild(notes);
      }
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
    showToast('✅ Подпись открытки сохранена!');
  });

  el.btnCopyLink.addEventListener('click', () => {
    const json = JSON.stringify(config);
    const b64 = btoa(unescape(encodeURIComponent(json))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const shareUrl = `${location.origin}${location.pathname}#gift=${b64}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareUrl).then(
        () => showToast('🔗 Ссылка скопирована!'),
        () => { location.hash = `gift=${b64}`; showToast('🔗 Ссылка обновлена в адресной строке!'); }
      );
    } else {
      location.hash = `gift=${b64}`;
      showToast('🔗 Ссылка обновлена в адресной строке!');
    }
  });

  el.btnResetProgress.addEventListener('click', () => {
    save = defaultSave();
    recentHazards.length = recentBonuses.length = 0;
    state.quietNextFight = false;
    state.selectedBait = 'kp';
    persistSave();
    updateStatsUI();
    showToast('🧹 Прогресс сброшен.');
  });

  document.querySelectorAll('[data-close]').forEach((btn) => {
    btn.addEventListener('click', () => document.getElementById(btn.dataset.close).classList.add('hidden'));
  });

  function handleResize() {
    stopGesture();
    setMenu(false);
    renderer.resize(canvas.clientWidth, canvas.clientHeight);
    if (mobile.matches) {
      renderer.setMouseParallax(0, 0);
      if (!state.hoverWorld && state.bobber) selectTarget(state.bobber.targetU, state.bobber.targetV);
    }
    updateActionButton();
  }
  mobile.addEventListener?.('change', handleResize);
  window.addEventListener('resize', handleResize);
  window.addEventListener('orientationchange', () => setTimeout(handleResize, 120));
  handleResize();

  applyConfigToUI();
  updateStatsUI();
  updateActionButton();

  window.__GAME_DEBUG__ = {
    state, renderer, startCast, triggerStrike, finishCatch, enterSnag, performSnagJerk,
    spawnFightHazard, maybeSpawnRareBonus, activateCombatEventButton, renderShop, showCombatEventBox
  };

  let lastTs = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTs) / 1000);
    lastTs = now;
    const timeSec = now / 1000;
    if (!isModalOpen() || !['fighting', 'biting', 'waiting'].includes(state.phase)) updateGame(dt, timeSec);
    renderer.render(state, timeSec);
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
