// Объёмный мини-эхолот / радар двора Лыжного пер., д. 2 и Школы № 777
// Показывает реальную схему квартала, тени рыб, точку заброса, глубину, ветер и предупреждение о препятствиях

class CourtyardSonar {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.w = canvas.width;
    this.h = canvas.height;
    this.school = (window.MAP_DATA.buildings || []).find((b) => b.role === 'school');
    this.pitches = window.MAP_DATA.pitches || [];
    this.towers = (window.MAP_DATA.buildings || []).filter((b) => b.role === 'tower' || b.role === 'neighbor');
  }

  toXY(u, v) {
    // Отображаем двор u in [-175..165], v in [5..225]
    const x = ((u + 175) / 340) * this.w;
    const y = this.h - ((v - 5) / 220) * this.h;
    return [x, y];
  }

  drawPoly(pts, fill, stroke, lw = 1) {
    if (!pts || pts.length < 3) return;
    const ctx = this.ctx;
    ctx.beginPath();
    pts.forEach(([u, v], i) => {
      const [x, y] = this.toXY(u, v);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  }

  render(state, renderer, timeSec) {
    const ctx = this.ctx;
    const W = this.w, H = this.h;

    // Глубокий фон морского эхолота
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.95, 6, W * 0.5, H * 0.5, W * 0.85);
    bg.addColorStop(0, '#0c2c3d');
    bg.addColorStop(1, '#061521');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Сетка дистанций радара от крыши дома (снизу по центру)
    const [ox, oy] = this.toXY(-4, 5);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.lineWidth = 1;
    [35, 70, 105, 140].forEach((r) => {
      ctx.beginPath();
      ctx.arc(ox, oy, r, Math.PI, Math.PI * 2);
      ctx.stroke();
    });

    // Вращающийся луч эхолота
    const sweep = -Math.PI * 0.88 + ((timeSec * 0.55) % 1) * Math.PI * 0.76;
    const sx = ox + Math.cos(sweep) * 165;
    const sy = oy + Math.sin(sweep) * 165;
    const sg = ctx.createLinearGradient(ox, oy, sx, sy);
    sg.addColorStop(0, 'rgba(56, 189, 248, 0.42)');
    sg.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.strokeStyle = sg;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ox, oy);
    ctx.lineTo(sx, sy);
    ctx.stroke();

    // Стадион
    for (const pi of this.pitches) {
      this.drawPoly(
        pi.pts,
        pi.sport === 'soccer' ? 'rgba(52, 211, 153, 0.25)' : 'rgba(251, 146, 60, 0.28)',
        pi.sport === 'soccer' ? 'rgba(74, 222, 128, 0.55)' : 'rgba(251, 146, 60, 0.55)',
        1
      );
    }

    // Соседние башни
    for (const tw of this.towers) {
      this.drawPoly(tw.pts, 'rgba(148, 163, 184, 0.22)', 'rgba(148, 163, 184, 0.45)', 0.8);
    }

    // Реальный «Ш»-контур Школы № 777
    if (this.school) {
      this.drawPoly(this.school.pts, 'rgba(56, 189, 248, 0.24)', '#38bdf8', 1.4);
      const [lx, ly] = this.toXY(-8, 114);
      ctx.fillStyle = '#bae6fd';
      ctx.font = '800 8.5px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('777', lx, ly + 3);
    }

    // Точки камышей / деревьев (рыже-зелёные отметки)
    for (const ob of renderer.obstacles) {
      if (ob.onlyFlooded && !renderer.flooded) continue;
      if (ob.kind === 'reeds' || ob.kind === 'tree') {
        const [tx, ty] = this.toXY(ob.u, ob.v);
        ctx.fillStyle = ob.kind === 'reeds' ? 'rgba(250, 204, 21, 0.52)' : 'rgba(74, 222, 128, 0.42)';
        ctx.beginPath();
        ctx.arc(tx, ty, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Рыбные отметки на сонаре (зелёные мигающие точки!)
    for (const f of renderer.fishShadows) {
      const [fx, fy] = this.toXY(f.u, f.v);
      const pulse = 0.55 + 0.45 * Math.sin(timeSec * 4 + f.angle);
      ctx.fillStyle = `rgba(74, 222, 128, ${pulse})`;
      ctx.beginPath();
      ctx.arc(fx, fy, 2.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Текущая точка прицела или поплавка
    const target = state.phase === 'idle' ? state.hoverWorld : state.bobber;
    if (target) {
      const [px, py] = this.toXY(target.u, target.v);
      // Линия заброса от крыши дома
      ctx.strokeStyle = state.phase === 'snagged' ? 'rgba(251, 146, 60, 0.8)' : 'rgba(255, 224, 102, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 2]);
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(px, py);
      ctx.stroke();
      ctx.setLineDash([]);

      const dotCol =
        state.phase === 'snagged' ? '#fb923c'
        : state.phase === 'idle' && state.hoverInspect?.status === 'building' ? '#f87171'
        : state.phase === 'idle' && state.hoverInspect?.status === 'snag' ? '#fb923c'
        : '#fde047';
      ctx.fillStyle = dotCol;
      ctx.beginPath();
      ctx.arc(px, py, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Маркер дома Лыжный пер., 2 (позиция рыбака)
    ctx.fillStyle = '#f97316';
    ctx.fillRect(ox - 10, oy - 4, 20, 4);
  }
}

window.CourtyardSonar = CourtyardSonar;
