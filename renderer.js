// 2.5D Перспективный рендерер крыши Лыжного пер., д. 2 и двора со Школой № 777
// Использует реальные полигоны зданий, площадок, дорожек и стадиона из OpenStreetMap (window.MAP_DATA)

class CourtyardRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.width = 1280;
    this.height = 760;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Режимы отображения
    this.flooded = true; // true = затопленный «Лахтинский разлив», false = сухой двор
    this.timeOfDay = 'dawn'; // 'dawn' | 'day' | 'sunset'

    // Параметры камеры на крыше 25-го этажа Лыжного пер., д. 2
    this.cam = {
      u: -4,
      v: -58,
      z: 84,
      pitch: 0.435 // ~25 deg вниз
    };

    // Декоративные объекты: облака, чайки, подводные тени рыб, брызги, рябь
    this.clouds = Array.from({ length: 7 }, (_, i) => ({
      x: (i * 0.17 + 0.04) % 1,
      y: 0.04 + (i % 3) * 0.048,
      scale: 0.7 + (i % 4) * 0.25,
      speed: 0.004 + (i % 3) * 0.0025
    }));
    this.gulls = Array.from({ length: 5 }, (_, i) => ({
      x: (i * 0.23 + 0.1) % 1,
      y: 0.08 + (i % 3) * 0.055,
      speed: 0.015 + (i % 3) * 0.007,
      phase: i * 1.4
    }));

    // Подводные тени рыб (в координатах двора u, v)
    this.fishShadows = [];
    this.initFishShadows();

    // Водные круги и частицы брызг
    this.ripples = [];
    this.particles = [];

    // Предрассчёт отсортированных зданий (исключая home и 4к1 позади камеры)
    this.buildings = (window.MAP_DATA.buildings || [])
      .filter((b) => {
        if (b.role === 'home') return false;
        const maxV = Math.max(...b.pts.map((p) => p[1]));
        const minV = Math.min(...b.pts.map((p) => p[1]));
        if (maxV < 10) return false;
        // Оставляем здания, попадающие в панораму двора
        const avgU = b.pts.reduce((s, p) => s + p[0], 0) / b.pts.length;
        return avgU > -200 && avgU < 210 && minV < 250;
      })
      .map((b) => {
        const cx = b.pts.reduce((s, p) => s + p[0], 0) / b.pts.length;
        const cy = b.pts.reduce((s, p) => s + p[1], 0) / b.pts.length;
        // Нормализуем обход полигона (убираем дублирующую конечную точку)
        const pts = b.pts.slice();
        if (pts.length > 2) {
          const a = pts[0], z = pts[pts.length - 1];
          if (Math.hypot(a[0] - z[0], a[1] - z[1]) < 0.2) pts.pop();
        }
        return { ...b, pts, cx, cy, heightM: Math.max(3.5, b.levels * 3.05) };
      });
  }

  initFishShadows() {
    const spots = [
      { u: -15, v: 64, r: 22, big: true },
      { u: 18, v: 86, r: 24, big: true },
      { u: 96, v: 112, r: 26, big: true },
      { u: -52, v: 98, r: 20, big: false },
      { u: -28, v: 28, r: 22, big: false },
      { u: 34, v: 36, r: 20, big: false },
      { u: 85, v: 92, r: 18, big: false },
      { u: -102, v: 95, r: 22, big: false },
      { u: -10, v: 155, r: 30, big: true },
      { u: 45, v: 138, r: 24, big: true },
      { u: -68, v: 40, r: 18, big: false }
    ];
    this.fishShadows = spots.map((s, i) => ({
      cu: s.u,
      cv: s.v,
      rad: s.r,
      angle: i * 1.1,
      speed: (s.big ? 0.28 : 0.48) * (i % 2 === 0 ? 1 : -1),
      size: s.big ? 4.4 : 2.8,
      u: s.u,
      v: s.v
    }));
  }

  resize(w, h) {
    this.width = w;
    this.height = h;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(w * this.dpr);
    this.canvas.height = Math.round(h * this.dpr);
    this.canvas.style.width = w + 'px';
    this.canvas.style.height = h + 'px';
  }

  getProjectionParams() {
    const W = this.width;
    const H = this.height;
    // Адаптивный фокус под портрет (телефон) и широкий экран (ПК)
    const isPortrait = H > W * 1.05;
    const focal = isPortrait ? W * 0.88 : Math.min(W * 0.63, H * 0.90);
    const horizonY = H * (isPortrait ? 0.21 : 0.22);
    const cp = Math.cos(this.cam.pitch);
    const sp = Math.sin(this.cam.pitch);
    const cy = horizonY + focal * (sp / cp);
    return { W, H, focal, cx: W * 0.5, cy, horizonY, cp, sp };
  }

  project(u, v, z = 0) {
    const p = this.getProjectionParams();
    const du = u - this.cam.u;
    const dv = v - this.cam.v;
    const dz = z - this.cam.z;
    const depth = dv * p.cp - dz * p.sp;
    if (depth <= 2) return null;
    const up = dv * p.sp + dz * p.cp;
    const sx = p.cx + (du / depth) * p.focal;
    const sy = p.cy - (up / depth) * p.focal;
    const scale = p.focal / depth;
    return { x: sx, y: sy, depth, scale };
  }

  // Обратная проекция клика (sx, sy) на плоскость двора/воды (z = waterZ)
  unproject(sx, sy, z = 0) {
    const p = this.getProjectionParams();
    const yn = (p.cy - sy) / p.focal;
    const xn = (sx - p.cx) / p.focal;
    const dz = z - this.cam.z;
    const denom = p.sp - yn * p.cp;
    if (Math.abs(denom) < 0.001) return null;
    const dv = (-dz * (p.cp + yn * p.sp)) / denom;
    if (dv <= 12 || dv > 340) return null;
    const depth = dv * p.cp - dz * p.sp;
    if (depth <= 2) return null;
    const du = xn * depth;
    return { u: this.cam.u + du, v: this.cam.v + dv, depth };
  }

  addRipple(u, v, maxR = 12, strength = 1) {
    this.ripples.push({ u, v, r: 0.6, maxR, alpha: 0.9 * strength, speed: 6.5 + strength * 4 });
  }

  addSplash(u, v, count = 12, dry = false) {
    const pt = this.project(u, v, this.flooded ? 1.4 : 0.2);
    if (!pt) return;
    for (let i = 0; i < count; i++) {
      const ang = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
      const spd = 45 + Math.random() * 110;
      this.particles.push({
        x: pt.x,
        y: pt.y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        r: dry ? 2.5 + Math.random() * 3.5 : 2 + Math.random() * 3,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        color: dry ? '#e8d7b7' : '#dff7ff'
      });
    }
  }

  getPalette() {
    if (this.timeOfDay === 'day') {
      return {
        skyTop: '#4a90d9',
        skyMid: '#8bc3f0',
        skyLow: '#d7ecfb',
        sunColor: '#fff7d6',
        sunX: 0.74, sunY: 0.10,
        haze: 'rgba(215, 236, 251, 0.45)',
        groundBase: '#d8d5cc',
        waterDeep: 'rgba(18, 92, 118, 0.72)',
        waterShallow: 'rgba(38, 146, 168, 0.56)',
        waterGlint: 'rgba(255, 255, 240, 0.55)',
        schoolRoof: '#dce3eb',
        schoolWallL: '#eef1f4',
        schoolWallR: '#cbd4de',
        schoolAccent: '#1f88c9',
        schoolAccent2: '#f27830',
        towerWallL: '#e5ddd2',
        towerWallR: '#bdb3a6',
        windowLit: 'rgba(120, 175, 215, 0.65)',
        parapetTop: '#c4bfb6',
        parapetFront: '#8c867c'
      };
    }
    if (this.timeOfDay === 'sunset') {
      return {
        skyTop: '#242959',
        skyMid: '#8a4a70',
        skyLow: '#f29a62',
        sunColor: '#ffcf70',
        sunX: 0.36, sunY: 0.17,
        haze: 'rgba(242, 154, 98, 0.36)',
        groundBase: '#9d938f',
        waterDeep: 'rgba(26, 46, 84, 0.76)',
        waterShallow: 'rgba(98, 78, 112, 0.62)',
        waterGlint: 'rgba(255, 198, 120, 0.62)',
        schoolRoof: '#b9b4c4',
        schoolWallL: '#e2c5ba',
        schoolWallR: '#9d8da3',
        schoolAccent: '#257bb5',
        schoolAccent2: '#f57c3a',
        towerWallL: '#d4b3a6',
        towerWallR: '#897485',
        windowLit: 'rgba(255, 216, 128, 0.85)',
        parapetTop: '#8e8086',
        parapetFront: '#5a5059'
      };
    }
    // 'dawn' — питерская утренняя зорька / белая ночь (по умолчанию!)
    return {
      skyTop: '#2b4f7c',
      skyMid: '#5e8eb8',
      skyLow: '#f4c79c',
      sunColor: '#ffe9b0',
      sunX: 0.24, sunY: 0.15,
      haze: 'rgba(235, 212, 195, 0.38)',
      groundBase: '#c8c5bc',
      waterDeep: 'rgba(20, 78, 104, 0.74)',
      waterShallow: 'rgba(42, 134, 148, 0.56)',
      waterGlint: 'rgba(255, 232, 178, 0.58)',
      schoolRoof: '#cfd9e3',
      schoolWallL: '#eae5de',
      schoolWallR: '#b8c3d1',
      schoolAccent: '#1c82bf',
      schoolAccent2: '#ee7532',
      towerWallL: '#dfd3c6',
      towerWallR: '#aba5a0',
      windowLit: 'rgba(255, 224, 152, 0.62)',
      parapetTop: '#b5afa6',
      parapetFront: '#7d776f'
    };
  }

  update(dt, timeSec) {
    // Облака и чайки
    for (const c of this.clouds) {
      c.x = (c.x + c.speed * dt) % 1.25;
    }
    for (const g of this.gulls) {
      g.x = (g.x + g.speed * dt) % 1.2;
      g.phase += dt * 4.5;
    }
    // Рыбные тени в воде
    for (const f of this.fishShadows) {
      f.angle += f.speed * dt;
      f.u = f.cu + Math.cos(f.angle) * f.rad;
      f.v = f.cv + Math.sin(f.angle * 0.85) * f.rad * 0.65;
    }
    // Круги на воде
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.r += rp.speed * dt;
      rp.alpha -= dt * 0.72;
      if (rp.alpha <= 0 || rp.r >= rp.maxR) this.ripples.splice(i, 1);
    }
    // Частицы брызг
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 320 * dt;
      pt.life -= dt;
      if (pt.life <= 0) this.particles.splice(i, 1);
    }
  }

  drawPolyUV(pts, z, fill, stroke, lineWidth = 1) {
    const ctx = this.ctx;
    ctx.beginPath();
    let started = false;
    for (const [u, v] of pts) {
      const p = this.project(u, v, z);
      if (!p) continue;
      if (!started) {
        ctx.moveTo(p.x, p.y);
        started = true;
      } else {
        ctx.lineTo(p.x, p.y);
      }
    }
    if (!started) return;
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }

  drawLineUV(pts, z, stroke, lineWidth = 2, dash = null) {
    const ctx = this.ctx;
    ctx.beginPath();
    let started = false;
    for (const [u, v] of pts) {
      const p = this.project(u, v, z);
      if (!p) {
        started = false;
        continue;
      }
      if (!started) {
        ctx.moveTo(p.x, p.y);
        started = true;
      } else {
        ctx.lineTo(p.x, p.y);
      }
    }
    if (dash) ctx.setLineDash(dash);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
    if (dash) ctx.setLineDash([]);
  }

  render(state, timeSec) {
    const ctx = this.ctx;
    const pal = this.getPalette();
    const { W, H, horizonY } = this.getProjectionParams();

    ctx.save();
    ctx.scale(this.dpr, this.dpr);

    // 1. Небо + солнце + облака + Лахта-Центр + далёкий горизонт Приморского района
    this.drawSkyAndHorizon(pal, W, H, horizonY, timeSec);

    // 2. Земля и реальные элементы двора (дороги, газоны, стадион, площадки, тротуары, забор)
    this.drawGroundLayer(pal, W, H, horizonY);

    // 3. Если «Затопленный двор» — полупрозрачная гладь воды, рябь и тени рыб ПОВЕРХ двора (контуры просвечивают!)
    if (this.flooded) {
      this.drawWaterLayer(pal, W, H, horizonY, timeSec);
    }

    // 4. 3D-экструдированные здания из реальных OSM-полигонов (от дальних к ближним)
    this.drawBuildings3D(pal, timeSec);

    // 5. Подсветка зон заброса / прицел под курсором
    this.drawZoneHintsAndReticle(state, timeSec);

    // 6. Поплавок, круги на воде, рыба при вываживании, всплески
    this.drawBobberAndSplashes(state, timeSec);

    // 7. Передний план: парапет крыши 25-го этажа Лыжного пер., 2 + удилище + леска!
    this.drawRooftopAndRod(state, pal, W, H, timeSec);

    // 8. Частицы брызг поверх всего
    for (const pt of this.particles) {
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.restore();
  }

  drawSkyAndHorizon(pal, W, H, horizonY, timeSec) {
    const ctx = this.ctx;
    const grad = ctx.createLinearGradient(0, 0, 0, horizonY + 35);
    grad.addColorStop(0, pal.skyTop);
    grad.addColorStop(0.6, pal.skyMid);
    grad.addColorStop(1, pal.skyLow);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, horizonY + 40);

    // Солнце / сияние
    const sx = W * pal.sunX;
    const sy = H * pal.sunY;
    const sunG = ctx.createRadialGradient(sx, sy, 4, sx, sy, 130);
    sunG.addColorStop(0, pal.sunColor);
    sunG.addColorStop(0.28, pal.sunColor + '88');
    sunG.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sunG;
    ctx.beginPath();
    ctx.arc(sx, sy, 130, 0, Math.PI * 2);
    ctx.fill();

    // Облака
    ctx.fillStyle = this.timeOfDay === 'sunset' ? 'rgba(255, 200, 175, 0.45)' : 'rgba(255, 255, 255, 0.55)';
    for (const c of this.clouds) {
      const cx = (c.x - 0.12) * W;
      const cy = c.y * H;
      const s = 32 * c.scale;
      ctx.beginPath();
      ctx.ellipse(cx, cy, s * 1.8, s * 0.48, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - s * 0.8, cy + 4, s * 1.1, s * 0.36, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + s * 0.9, cy + 5, s * 1.0, s * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Далёкая полоска Финского залива и силуэты Приморского района на горизонте
    ctx.fillStyle = this.timeOfDay === 'sunset' ? '#49426a' : '#7391ae';
    ctx.fillRect(0, horizonY - 4, W, 16);

    // Далёкие кварталы Северо-Приморской части вдоль горизонта
    ctx.fillStyle = this.timeOfDay === 'sunset' ? '#4d4166' : '#718ca6';
    const blocks = [0.01, 0.06, 0.11, 0.16, 0.22, 0.34, 0.41, 0.49, 0.56, 0.63, 0.71, 0.78, 0.85, 0.92];
    blocks.forEach((bx, idx) => {
      const bw = 24 + (idx % 4) * 18;
      const bh = 12 + (idx % 5) * 8;
      ctx.fillRect(bx * W, horizonY - bh + 5, bw, bh);
    });

    // ЛАХТА-ЦЕНТР на реальном азимуте (слева-впереди, ~1.7 км на юго-запад!)
    const [lu, lv] = window.MAP_DATA.meta.lakhtaUV || [-594, 1609];
    const base = this.project(lu, lv, 0);
    const tip = this.project(lu, lv, 462);
    if (base && tip) {
      const lx = base.x;
      const topY = Math.max(22, tip.y + 8);
      const botY = horizonY + 8;
      const h = botY - topY;
      const wBase = Math.max(10, h * 0.125);

      // Стеклянный силуэт «кукурузины» Лахта-Центра
      const lg = ctx.createLinearGradient(lx - wBase, topY, lx + wBase, botY);
      lg.addColorStop(0, this.timeOfDay === 'sunset' ? '#b8d4f0' : '#d6eaf8');
      lg.addColorStop(0.5, this.timeOfDay === 'sunset' ? '#6a7ba8' : '#7ea8cc');
      lg.addColorStop(1, '#4c6582');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(lx, topY);
      ctx.quadraticCurveTo(lx + wBase * 0.72, topY + h * 0.45, lx + wBase * 0.55, botY);
      ctx.lineTo(lx - wBase * 0.55, botY);
      ctx.quadraticCurveTo(lx - wBase * 0.72, topY + h * 0.45, lx, topY);
      ctx.closePath();
      ctx.fill();

      // Вертикальные рёбра и блик
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(lx, topY);
      ctx.lineTo(lx + wBase * 0.12, botY);
      ctx.stroke();

      // Маячок на шпиле
      const blink = 0.45 + 0.55 * Math.sin(timeSec * 3.2);
      ctx.fillStyle = `rgba(255, 80, 80, ${blink})`;
      ctx.beginPath();
      ctx.arc(lx, topY + 2, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Аккуратная подпись ниже верхней панели HUD
      ctx.font = '600 10px system-ui, sans-serif';
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      ctx.textAlign = 'left';
      ctx.fillText('Лахта-Центр', lx + wBase * 0.7 + 4, botY - 12);
    }

    // Чайки Приморского района
    ctx.strokeStyle = 'rgba(255,255,255,0.82)';
    ctx.lineWidth = 1.6;
    for (const g of this.gulls) {
      const gx = (g.x - 0.1) * W;
      const gy = g.y * H + Math.sin(g.phase * 0.5) * 4;
      const flap = Math.sin(g.phase) * 4;
      ctx.beginPath();
      ctx.moveTo(gx - 7, gy - flap);
      ctx.quadraticCurveTo(gx - 3, gy - 4, gx, gy);
      ctx.quadraticCurveTo(gx + 3, gy - 4, gx + 7, gy - flap);
      ctx.stroke();
    }
  }

  drawGroundLayer(pal, W, H, horizonY) {
    const ctx = this.ctx;
    const M = window.MAP_DATA;

    // Базовая плоскость квартала
    const gGrad = ctx.createLinearGradient(0, horizonY, 0, H);
    gGrad.addColorStop(0, this.timeOfDay === 'sunset' ? '#7b7382' : '#a9b5be');
    gGrad.addColorStop(0.18, pal.groundBase);
    gGrad.addColorStop(1, this.timeOfDay === 'sunset' ? '#7d7572' : '#bdb8ae');
    ctx.fillStyle = gGrad;
    ctx.fillRect(0, horizonY, W, H - horizonY);

    // Газоны
    const grassCol = this.timeOfDay === 'sunset' ? '#5e7a56' : '#80b06d';
    for (const g of M.grass) {
      this.drawPolyUV(g.pts, 0, grassCol, 'rgba(60,95,50,0.28)', 1);
    }

    // Детские площадки (жёлто-песочные, как на карте)
    const playCol = this.timeOfDay === 'sunset' ? '#b89464' : '#e6c580';
    for (const pl of M.playgrounds) {
      this.drawPolyUV(pl.pts, 0.05, playCol, '#b08b46', 1.4);
    }

    // Парковки
    for (const pk of M.parking) {
      this.drawPolyUV(pk.pts, 0.03, 'rgba(130, 136, 148, 0.72)', 'rgba(90,95,105,0.4)', 1);
    }

    // ШКОЛЬНЫЙ СТАДИОН (зелёное футбольное поле + оранжевая баскетбольная площадка — супер-узнаваемые!)
    for (const pi of M.pitches) {
      if (pi.sport === 'soccer') {
        this.drawPolyUV(pi.pts, 0.08, '#3f9c4e', '#e8f5e9', 2);
        // Белая разметка центра поля
        const us = pi.pts.map((p) => p[0]);
        const vs = pi.pts.map((p) => p[1]);
        const uMid = (Math.min(...us) + Math.max(...us)) / 2;
        const vMin = Math.min(...vs), vMax = Math.max(...vs);
        const vMid = (vMin + vMax) / 2;
        this.drawLineUV([[uMid, vMin + 2], [uMid, vMax - 2]], 0.12, 'rgba(255,255,255,0.75)', 1.5);
        const cPt = this.project(uMid, vMid, 0.12);
        if (cPt) {
          ctx.strokeStyle = 'rgba(255,255,255,0.75)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.ellipse(cPt.x, cPt.y, Math.max(4, cPt.scale * 5), Math.max(2, cPt.scale * 2.4), 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      } else {
        this.drawPolyUV(pi.pts, 0.08, '#d46b42', '#fae2d2', 1.8);
      }
    }

    // Дороги и дворовые проезды
    for (const rd of M.roads) {
      const w = rd.kind === 'service' ? 5.5 : 9;
      this.drawLineUV(rd.pts, 0.06, 'rgba(92, 96, 104, 0.75)', w);
      this.drawLineUV(rd.pts, 0.07, 'rgba(136, 140, 148, 0.72)', w * 0.68);
    }

    // Пешеходные дорожки двора и школьной территории
    for (const fw of M.footways) {
      this.drawLineUV(fw.pts, 0.09, 'rgba(222, 206, 180, 0.85)', 2.4);
    }

    // Забор вокруг Школы № 777
    for (const fc of M.fences) {
      this.drawLineUV(fc.pts, 0.9, 'rgba(55, 68, 82, 0.78)', 1.8, [5, 4]);
    }

    // Дворовые деревца и кусты вдоль забора школы и дорожек (оживляют панораму!)
    const trees = [
      [-86, 46], [-78, 66], [-82, 128], [-92, 152], [-44, 186], [22, 192],
      [68, 58], [72, 74], [126, 86], [134, 120], [118, 152], [60, 168],
      [-55, 28], [-12, 30], [42, 34]
    ];
    for (const [tu, tv] of trees) {
      const tp = this.project(tu, tv, 1.8);
      if (!tp) continue;
      const r = Math.max(3, tp.scale * 2.4);
      ctx.fillStyle = this.timeOfDay === 'sunset' ? '#365242' : '#3d7a47';
      ctx.beginPath();
      ctx.arc(tp.x, tp.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = this.timeOfDay === 'sunset' ? '#4f7358' : '#63a65f';
      ctx.beginPath();
      ctx.arc(tp.x - r * 0.25, tp.y - r * 0.25, r * 0.65, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  drawWaterLayer(pal, W, H, horizonY, timeSec) {
    const ctx = this.ctx;
    // Полупрозрачная вода: нижние контуры двора, стадион, дорожки и забор чётко просвечивают!
    const wGrad = ctx.createLinearGradient(0, horizonY, 0, H);
    wGrad.addColorStop(0, pal.waterDeep);
    wGrad.addColorStop(0.42, pal.waterShallow);
    wGrad.addColorStop(1, 'rgba(18, 82, 102, 0.68)');
    ctx.fillStyle = wGrad;
    ctx.fillRect(0, horizonY, W, H - horizonY);

    // Подводные силуэты плавающих рыб
    for (const f of this.fishShadows) {
      const pt = this.project(f.u, f.v, 0.9);
      if (!pt || pt.y < horizonY + 12) continue;
      const nextU = f.cu + Math.cos(f.angle + 0.12 * Math.sign(f.speed)) * f.rad;
      const nextV = f.cv + Math.sin((f.angle + 0.12 * Math.sign(f.speed)) * 0.85) * f.rad * 0.65;
      const pt2 = this.project(nextU, nextV, 0.9);
      const ang = pt2 ? Math.atan2(pt2.y - pt.y, pt2.x - pt.x) : 0;
      const rx = Math.max(4, f.size * pt.scale * 1.25);
      const ry = Math.max(1.8, rx * 0.36);

      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(ang);
      ctx.fillStyle = 'rgba(5, 28, 42, 0.42)';
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      // Взмах хвоста
      const wag = Math.sin(timeSec * 6 + f.angle * 3) * ry * 0.8;
      ctx.beginPath();
      ctx.moveTo(-rx * 0.85, 0);
      ctx.lineTo(-rx * 1.45, -ry * 0.85 + wag);
      ctx.lineTo(-rx * 1.45, ry * 0.85 + wag);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Мерцающие волны и солнечная дорожка на воде
    ctx.strokeStyle = pal.waterGlint;
    ctx.lineCap = 'round';
    for (let i = 0; i < 42; i++) {
      const frac = (i + 0.5) / 42;
      const v = 16 + frac * frac * 225;
      const uWave = Math.sin(i * 2.13 + timeSec * 0.7) * 125 + Math.cos(i * 5.1) * 45;
      const p1 = this.project(uWave - 7, v, 1.4);
      const p2 = this.project(uWave + 7, v, 1.4);
      if (!p1 || !p2 || p1.y < horizonY + 8) continue;
      const alpha = (0.14 + 0.28 * Math.sin(timeSec * 2.2 + i * 1.7) ** 2) * (1 - frac * 0.45);
      ctx.globalAlpha = alpha;
      ctx.lineWidth = Math.max(1, 2.2 * (1 - frac * 0.6));
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    // Дымка у горизонта
    const hazeG = ctx.createLinearGradient(0, horizonY - 4, 0, horizonY + 65);
    hazeG.addColorStop(0, pal.haze);
    hazeG.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = hazeG;
    ctx.fillRect(0, horizonY - 4, W, 68);
  }

  drawBuildings3D(pal, timeSec) {
    const ctx = this.ctx;
    const baseZ = this.flooded ? 1.2 : 0;

    // Сортируем здания по глубине (дальние рисуются первыми — painter's algorithm)
    const sorted = [...this.buildings].sort((a, b) => b.cy - a.cy);

    for (const b of sorted) {
      const h = b.heightM;
      const isSchool = b.role === 'school';
      const isTower = b.role === 'tower' || b.role === 'neighbor';
      const pts = b.pts;

      // 1. Тень/отражение в воде у основания здания
      if (this.flooded) {
        this.drawPolyUV(pts, baseZ - 0.1, 'rgba(8, 32, 48, 0.34)', 'rgba(220, 248, 255, 0.38)', 2.0);
      }

      // 2. Боковые грани (сортируем рёбра здания от дальних к ближним)
      const faces = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i];
        const c = pts[(i + 1) % pts.length];
        const midU = (a[0] + c[0]) * 0.5;
        const midV = (a[1] + c[1]) * 0.5;
        const depth = Math.hypot(midU - this.cam.u, midV - this.cam.v);
        const du = c[0] - a[0];
        const dv = c[1] - a[1];
        const len = Math.hypot(du, dv);
        faces.push({ a, c, depth, du, dv, len });
      }
      faces.sort((f1, f2) => f2.depth - f1.depth);

      for (const f of faces) {
        const b1 = this.project(f.a[0], f.a[1], baseZ);
        const b2 = this.project(f.c[0], f.c[1], baseZ);
        const t1 = this.project(f.a[0], f.a[1], h);
        const t2 = this.project(f.c[0], f.c[1], h);
        if (!b1 || !b2 || !t1 || !t2) continue;

        // Простое направленное освещение стен по ориентации грани
        const facingSun = (f.du / (f.len || 1)) * 0.6 + (f.dv / (f.len || 1)) * 0.4;
        let wallColor;
        if (isSchool) {
          wallColor = facingSun > 0 ? pal.schoolWallL : pal.schoolWallR;
        } else if (isTower) {
          wallColor = facingSun > 0 ? pal.towerWallL : pal.towerWallR;
        } else {
          wallColor = facingSun > 0 ? '#cfc9c0' : '#9c968e';
        }

        ctx.beginPath();
        ctx.moveTo(b1.x, b1.y);
        ctx.lineTo(b2.x, b2.y);
        ctx.lineTo(t2.x, t2.y);
        ctx.lineTo(t1.x, t1.y);
        ctx.closePath();
        ctx.fillStyle = wallColor;
        ctx.fill();
        ctx.strokeStyle = 'rgba(30, 42, 55, 0.28)';
        ctx.lineWidth = 0.8;
        ctx.stroke();

        // Фирменные цветные вставки и окна на фасадах Школы № 777!
        if (isSchool && f.len > 6) {
          // Яркая синяя/оранжевая полоса верхнего этажа
          const stripeZ1 = h * 0.78;
          const stripeZ2 = h * 0.94;
          const s1 = this.project(f.a[0], f.a[1], stripeZ1);
          const s2 = this.project(f.c[0], f.c[1], stripeZ1);
          const s3 = this.project(f.c[0], f.c[1], stripeZ2);
          const s4 = this.project(f.a[0], f.a[1], stripeZ2);
          if (s1 && s2 && s3 && s4) {
            ctx.beginPath();
            ctx.moveTo(s1.x, s1.y);
            ctx.lineTo(s2.x, s2.y);
            ctx.lineTo(s3.x, s3.y);
            ctx.lineTo(s4.x, s4.y);
            ctx.closePath();
            ctx.fillStyle = facingSun > 0 ? pal.schoolAccent : pal.schoolAccent2;
            ctx.globalAlpha = 0.82;
            ctx.fill();
            ctx.globalAlpha = 1;
          }
          // Полосы панорамных окон
          for (const lvl of [0.28, 0.54]) {
            const w1 = this.project(f.a[0], f.a[1], h * lvl);
            const w2 = this.project(f.c[0], f.c[1], h * lvl);
            if (w1 && w2) {
              ctx.strokeStyle = pal.windowLit;
              ctx.lineWidth = Math.max(1.2, w1.scale * 1.15);
              ctx.beginPath();
              ctx.moveTo(w1.x, w1.y);
              ctx.lineTo(w2.x, w2.y);
              ctx.stroke();
            }
          }
        } else if (isTower && f.len > 9) {
          // Горизонтальные полосы этажей 25-этажек (Мебельная 35к2, Лыжный 4к3)
          const step = Math.max(3, Math.floor(b.levels / 6));
          for (let lv = 3; lv < b.levels; lv += step) {
            const zf = (lv / b.levels) * h;
            const w1 = this.project(f.a[0], f.a[1], zf);
            const w2 = this.project(f.c[0], f.c[1], zf);
            if (w1 && w2) {
              ctx.strokeStyle = pal.windowLit;
              ctx.lineWidth = Math.max(1, w1.scale * 0.9);
              ctx.setLineDash([Math.max(2, w1.scale * 2.2), Math.max(1.5, w1.scale * 1.5)]);
              ctx.beginPath();
              ctx.moveTo(w1.x, w1.y);
              ctx.lineTo(w2.x, w2.y);
              ctx.stroke();
              ctx.setLineDash([]);
            }
          }
        }
      }

      // 3. Крыша здания
      const roofCol = isSchool ? pal.schoolRoof : isTower ? '#8d9299' : '#9b9790';
      const roofEdge = isSchool ? pal.schoolAccent : 'rgba(40,48,58,0.45)';
      this.drawPolyUV(pts, h, roofCol, roofEdge, isSchool ? 2.2 : 1.1);

      // 4. Узнаваемые детали крыши Школы № 777: стеклянный купол планетария + вывеска «ШКОЛА № 777»!
      if (isSchool) {
        // Архитектурный стеклянный купол кабинета астрономии (у ротонды)
        const domePt = this.project(-40, 130, h + 0.6);
        if (domePt) {
          const r = Math.max(7, domePt.scale * 5.6);
          // Основание-барабан на крыше
          ctx.fillStyle = '#5c6b7a';
          ctx.beginPath();
          ctx.ellipse(domePt.x, domePt.y + r * 0.35, r * 1.15, r * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
          // Стеклянный полусферический купол
          const dg = ctx.createRadialGradient(domePt.x - r * 0.3, domePt.y - r * 0.35, 1, domePt.x, domePt.y, r);
          dg.addColorStop(0, '#eef9ff');
          dg.addColorStop(0.55, '#59a9db');
          dg.addColorStop(1, '#224f73');
          ctx.fillStyle = dg;
          ctx.beginPath();
          ctx.arc(domePt.x, domePt.y + r * 0.15, r, Math.PI, Math.PI * 2);
          ctx.ellipse(domePt.x, domePt.y + r * 0.15, r, r * 0.38, 0, 0, Math.PI);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.65)';
          ctx.lineWidth = 1.1;
          ctx.stroke();
          // Рёбра геодезического купола
          ctx.beginPath();
          ctx.moveTo(domePt.x, domePt.y - r * 0.85);
          ctx.lineTo(domePt.x, domePt.y + r * 0.5);
          ctx.moveTo(domePt.x - r * 0.65, domePt.y - r * 0.5);
          ctx.quadraticCurveTo(domePt.x - r * 0.25, domePt.y, domePt.x - r * 0.5, domePt.y + r * 0.42);
          ctx.moveTo(domePt.x + r * 0.65, domePt.y - r * 0.5);
          ctx.quadraticCurveTo(domePt.x + r * 0.25, domePt.y, domePt.x + r * 0.5, domePt.y + r * 0.42);
          ctx.stroke();
        }

        // Плашка «ШКОЛА № 777» прямо над центральным корпусом
        const lbl = this.project(-8, 122, h + 5);
        if (lbl) {
          ctx.save();
          ctx.font = '800 13px system-ui, -apple-system, sans-serif';
          const text = 'ШКОЛА № 777';
          const tw = ctx.measureText(text).width + 18;
          ctx.fillStyle = 'rgba(15, 42, 68, 0.88)';
          this.roundRect(ctx, lbl.x - tw / 2, lbl.y - 12, tw, 23, 7);
          ctx.fill();
          ctx.strokeStyle = '#4cc9f0';
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(text, lbl.x, lbl.y);
          ctx.restore();
        }
      } else if (b.role === 'tower' && b.cy < 70) {
        // Аккуратная подпись на ближней башне Мебельной 35к2
        const lbl = this.project(b.cx, b.cy, h + 3);
        if (lbl && lbl.x > 35) {
          ctx.font = '600 10px system-ui, sans-serif';
          ctx.fillStyle = 'rgba(255,255,255,0.72)';
          ctx.textAlign = 'center';
          ctx.fillText('Мебельная 35к2', lbl.x, lbl.y - 4);
        }
      } else if (b.role === 'neighbor' && b.label.includes('4 к3')) {
        const lbl = this.project(b.cx, b.cy, h + 3);
        if (lbl && lbl.x < this.width - 35) {
          ctx.font = '600 10px system-ui, sans-serif';
          ctx.fillStyle = 'rgba(255,255,255,0.72)';
          ctx.textAlign = 'center';
          ctx.fillText('Лыжный 4к3', lbl.x, lbl.y - 4);
        }
      }
    }
  }

  drawZoneHintsAndReticle(state, timeSec) {
    const ctx = this.ctx;
    const zSurf = this.flooded ? 1.5 : 0.2;

    // В режиме ожидания заброса показываем мягкие метки рыбных мест + прицел под курсором
    if (state.phase === 'idle') {
      for (const zone of window.FISHING_ZONES) {
        const pt = this.project(zone.center[0], zone.center[1], zSurf);
        if (!pt) continue;
        const isHovered = state.hoverZone && state.hoverZone.id === zone.id;
        const pulse = 1 + Math.sin(timeSec * 3.2 + zone.center[0]) * 0.12;

        ctx.save();
        ctx.beginPath();
        ctx.ellipse(pt.x, pt.y, (isHovered ? 24 : 15) * pulse, (isHovered ? 11 : 7) * pulse, 0, 0, Math.PI * 2);
        ctx.strokeStyle = isHovered ? 'rgba(255, 224, 102, 0.95)' : 'rgba(255, 255, 255, 0.42)';
        ctx.lineWidth = isHovered ? 2.4 : 1.3;
        ctx.stroke();

        // Метка зоны
        ctx.font = `${isHovered ? '700 12px' : '600 10.5px'} system-ui, sans-serif`;
        const txt = zone.shortName;
        const tw = ctx.measureText(txt).width + 12;
        ctx.fillStyle = isHovered ? 'rgba(18, 38, 58, 0.92)' : 'rgba(18, 38, 58, 0.56)';
        this.roundRect(ctx, pt.x - tw / 2, pt.y + 10, tw, 18, 9);
        ctx.fill();
        ctx.fillStyle = isHovered ? '#ffe066' : 'rgba(255,255,255,0.88)';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(txt, pt.x, pt.y + 19);
        ctx.restore();
      }

      // Прицел точного заброса в точке курсора
      if (state.hoverWorld) {
        const pt = this.project(state.hoverWorld.u, state.hoverWorld.v, zSurf);
        if (pt && pt.y > this.getProjectionParams().horizonY + 12 && pt.y < this.height - 80) {
          ctx.save();
          ctx.strokeStyle = '#ffe066';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.ellipse(pt.x, pt.y, 16, 7.5, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = '#ffe066';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
          ctx.fill();

          const distM = Math.round(Math.hypot(state.hoverWorld.u, state.hoverWorld.v));
          ctx.font = '700 11px system-ui, sans-serif';
          ctx.fillStyle = '#fff';
          ctx.textAlign = 'center';
          ctx.fillText(`🎯 ${distM} м`, pt.x, pt.y - 14);
          ctx.restore();
        }
      }
    }
  }

  drawBobberAndSplashes(state, timeSec) {
    const ctx = this.ctx;
    const zSurf = this.flooded ? 1.5 : 0.25;

    // Водные круги
    for (const rp of this.ripples) {
      const pt = this.project(rp.u, rp.v, zSurf);
      if (!pt) continue;
      const rx = rp.r * pt.scale * 1.1;
      const ry = rx * 0.45;
      ctx.save();
      ctx.strokeStyle = this.flooded
        ? `rgba(225, 250, 255, ${Math.max(0, rp.alpha)})`
        : `rgba(255, 224, 150, ${Math.max(0, rp.alpha * 0.85)})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Поплавок (если заброшен, летит или идёт бой!)
    if (!state.bobber || state.phase === 'idle') return;
    const b = state.bobber;
    const z = zSurf + (b.zOffset || 0);
    const pt = this.project(b.u, b.v, z);
    if (!pt) return;
    b.screenX = pt.x;
    b.screenY = pt.y;

    // Если идёт вываживание — рисуем бурун и силуэт пойманного «зверя» прямо на воде!
    if (state.phase === 'fighting') {
      const surge = Math.sin(timeSec * 18) * 3;
      ctx.save();
      ctx.fillStyle = this.flooded ? 'rgba(225, 252, 255, 0.72)' : 'rgba(255, 236, 185, 0.78)';
      ctx.beginPath();
      ctx.ellipse(pt.x + surge, pt.y + 2, 16, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Хвост/спина бьющегося трофея
      const fishColor = (state.currentCatch && state.currentCatch.palette && state.currentCatch.palette[0]) || '#e08a1e';
      ctx.fillStyle = fishColor;
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y - 2, 11, 5.5, Math.sin(timeSec * 14) * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    // Классический красно-белый поплавок «Русской рыбалки»!
    const dip = b.dip || 0; // погружение при поклёвке (0..1)
    const tilt = b.tilt || 0;
    const size = Math.max(0.85, Math.min(1.5, pt.scale * 0.24));

    ctx.save();
    ctx.translate(pt.x, pt.y + dip * 8 * size);
    ctx.rotate(tilt);

    // Тень поплавка
    ctx.fillStyle = 'rgba(0, 18, 30, 0.35)';
    ctx.beginPath();
    ctx.ellipse(0, 4 * size, 7 * size, 3 * size, 0, 0, Math.PI * 2);
    ctx.fill();

    // Антеннка (ярко-красная, видна даже на 150 метрах!)
    ctx.strokeStyle = '#ff3b30';
    ctx.lineWidth = 2.6 * size;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -15 * size);
    ctx.stroke();

    // Белый кончик
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -15 * size, 2.4 * size, 0, Math.PI * 2);
    ctx.fill();

    // Тело поплавка (красный верх + белый низ)
    ctx.fillStyle = '#e63946';
    ctx.beginPath();
    ctx.ellipse(0, -4 * size, 4.8 * size, 5.5 * size, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8f9fa';
    ctx.beginPath();
    ctx.ellipse(0, -4 * size, 4.8 * size, 5.5 * size, 0, 0, Math.PI);
    ctx.fill();
    ctx.strokeStyle = '#1d2d44';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, -4 * size, 4.8 * size, 5.5 * size, 0, 0, Math.PI * 2);
    ctx.stroke();

    // При активной ПОКЛЁВКЕ — золотой пульсирующий маркер!
    if (state.phase === 'biting') {
      const pulse = 1 + Math.sin(timeSec * 22) * 0.25;
      ctx.strokeStyle = '#ffd60a';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -8 * size, 16 * pulse, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawRooftopAndRod(state, pal, W, H, timeSec) {
    const ctx = this.ctx;
    const parapetH = Math.min(82, H * 0.115);
    const parapetY = H - parapetH;

    // 1. Бетонный парапет крыши 25-го этажа Лыжного пер., д. 2
    ctx.fillStyle = pal.parapetTop;
    ctx.fillRect(0, parapetY, W, 16);
    ctx.fillStyle = pal.parapetFront;
    ctx.fillRect(0, parapetY + 16, W, parapetH - 16);

    // Металлическое ограждение / перила крыши
    ctx.strokeStyle = '#333b45';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, parapetY + 2);
    ctx.lineTo(W, parapetY + 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, parapetY + 16);
    ctx.lineTo(W, parapetY + 16);
    ctx.stroke();

    // Эмалированная табличка на парапете слева
    if (W > 520) {
      ctx.save();
      ctx.fillStyle = '#18385c';
      this.roundRect(ctx, 18, parapetY + 22, 224, 34, 6);
      ctx.fill();
      ctx.strokeStyle = '#e5eef8';
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '800 11.5px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('ЛЫЖНЫЙ ПЕР., 2 • 25 ЭТАЖ', 30, parapetY + 37);
      ctx.fillStyle = '#8ecae6';
      ctx.font = '600 9.5px system-ui, sans-serif';
      ctx.fillText('Крыша с видом на Школу № 777', 30, parapetY + 50);
      ctx.restore();
    }

    // 2. Удилище (гибкий карбоновый спиннинг с изгибом от натяжения лески!)
    const baseX = W * 0.78;
    const baseY = H + 28;
    const sway = Math.sin(timeSec * 1.4) * 4;
    const castKick = state.castAnim > 0 ? Math.sin(state.castAnim * Math.PI) * 58 : 0;
    const bend = state.phase === 'fighting' ? state.tension * 92 + (state.reeling ? 22 : 0) : state.phase === 'biting' ? 28 : 4;

    // Кончик удочки целится в сторону поплавка или курсора
    const aimX =
      state.bobber && state.bobber.screenX && state.phase !== 'idle'
        ? W * 0.56 + (state.bobber.screenX - W * 0.5) * 0.28
        : state.hoverScreenX
        ? W * 0.56 + (state.hoverScreenX - W * 0.5) * 0.22
        : W * 0.58;

    const tipX = aimX + sway - bend * 0.35;
    const tipY = H * 0.54 - castKick + bend * 0.95;
    const ctrlX = (baseX + tipX) * 0.52 + 28;
    const ctrlY = (baseY + tipY) * 0.44 - castKick * 0.5 - bend * 0.25;

    // Тень удилища
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(baseX + 8, baseY + 8);
    ctx.quadraticCurveTo(ctrlX + 8, ctrlY + 12, tipX + 6, tipY + 10);
    ctx.stroke();

    // Пробковая рукоятка
    ctx.strokeStyle = '#c89b6e';
    ctx.lineWidth = 15;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.lineTo(baseX + (ctrlX - baseX) * 0.28, baseY + (ctrlY - baseY) * 0.28);
    ctx.stroke();

    // Карбоновый бланк
    const rodG = ctx.createLinearGradient(baseX, baseY, tipX, tipY);
    rodG.addColorStop(0, '#1e272e');
    rodG.addColorStop(0.7, '#2d3b46');
    rodG.addColorStop(1, '#ff595e');
    ctx.strokeStyle = rodG;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(baseX, baseY);
    ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
    ctx.stroke();

    // Катушка (вращается при вываживании!)
    const reelX = baseX + (ctrlX - baseX) * 0.23;
    const reelY = baseY + (ctrlY - baseY) * 0.23;
    ctx.fillStyle = '#3d4c59';
    ctx.beginPath();
    ctx.arc(reelX - 10, reelY + 6, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    // Ручка катушки
    const rAng = state.reelSpin || 0;
    ctx.strokeStyle = '#e5e5e5';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(reelX - 10, reelY + 6);
    ctx.lineTo(reelX - 10 + Math.cos(rAng) * 16, reelY + 6 + Math.sin(rAng) * 16);
    ctx.stroke();

    // 3. Леска от кончика удочки прямо к поплавку (реалистичное провисание вниз под гравитацией!)
    if (state.bobber && state.bobber.screenX && state.phase !== 'idle') {
      const bx = state.bobber.screenX;
      const by = state.bobber.screenY - (state.phase === 'fighting' ? 2 : 12);
      const slack = state.phase === 'fighting' ? Math.max(2, (1 - state.tension) * 26) : 28;
      ctx.strokeStyle =
        state.phase === 'fighting' && state.tension > 0.78
          ? 'rgba(255, 90, 75, 0.94)'
          : 'rgba(240, 250, 255, 0.80)';
      ctx.lineWidth = state.phase === 'fighting' ? 1.9 : 1.35;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.quadraticCurveTo((tipX + bx) * 0.5, (tipY + by) * 0.5 + slack, bx, by);
      ctx.stroke();
    }
    ctx.restore();
  }

  roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}

window.CourtyardRenderer = CourtyardRenderer;
