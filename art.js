// Процедурные векторные иллюстрации (SVG) — рыбы и трофеи с тонкими дружескими отсылками

window.renderCatchArtSVG = function renderCatchArtSVG(item, size = 160) {
  const [c1, c2, c3] = item.palette || ['#2b7de9', '#f2b84b', '#eef6ff'];
  const art = item.art || 'korushka';
  const uid = `${item.id}_${Math.floor(Math.random() * 100000)}`;

  const baseFish = (extraSvg = '', sx = 1, sy = 1) => `
    <svg viewBox="0 0 210 135" width="${size}" height="${Math.round(size * 0.64)}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="g_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
        <radialGradient id="h_${uid}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${c2}" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="${c2}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="105" cy="70" rx="92" ry="55" fill="url(#h_${uid})"/>
      <g transform="translate(105,70) scale(${sx},${sy}) translate(-105,-70)">
        <path d="M48 68 L14 38 Q26 68 14 98 Z" fill="${c1}" stroke="#122230" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M76 38 Q106 12 136 40 Z" fill="${c2}" stroke="#122230" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M86 96 Q105 116 122 95 Z" fill="${c2}" stroke="#122230" stroke-width="2.2"/>
        <path d="M44 68 Q70 25 132 34 Q172 40 184 68 Q172 96 132 102 Q70 110 44 68 Z"
              fill="url(#g_${uid})" stroke="#122230" stroke-width="2.8"/>
        <path d="M66 84 Q118 100 168 76 Q146 98 108 98 Q78 97 66 84 Z" fill="${c3}" opacity="0.58"/>
        <path d="M84 56 Q90 64 84 72 M98 52 Q104 62 98 72 M112 54 Q118 64 112 74"
              fill="none" stroke="${c3}" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
        <path d="M118 76 Q102 90 94 80 Q106 70 118 76 Z" fill="${c2}" stroke="#122230" stroke-width="2"/>
        <circle cx="154" cy="58" r="8.2" fill="#fff" stroke="#122230" stroke-width="2.2"/>
        <circle cx="156" cy="57" r="4" fill="#122230"/>
        <circle cx="158" cy="55" r="1.4" fill="#fff"/>
        <path d="M168 74 Q174 78 179 72" fill="none" stroke="#122230" stroke-width="2.1" stroke-linecap="round"/>
        ${extraSvg}
      </g>
    </svg>`;

  if (art === 'tsars') {
    // Two small crowned sturgeons share a single catch card.
    const sturgeon = (x, y, numeral, color) => `
      <g transform="translate(${x} ${y})">
        <path d="M26 26L2 7l7 19-7 18ZM23 26Q54-10 115 18L146 30l-32 1Q63 57 23 26Z"
              fill="${color}" stroke="#0b1930" stroke-width="2.6"/>
        <path d="M42 25q23 14 67 5Q64 51 42 25" fill="#f3e5c4"/>
        <path d="M42 18l7-6 7 6 7-7 7 6 7-6" fill="none" stroke="#ffe08a" stroke-width="3"/>
        <path d="M115 31l-2 7m7-7-2 6" stroke="#c9aa61" stroke-width="2"/>
        <circle cx="105" cy="23" r="4" fill="#131c2c" stroke="white" stroke-width="2"/>
        <path d="M79 12L74-9l12 6 7-11 7 11 12-6-5 21Z" fill="#ffd154" stroke="#5d3515" stroke-width="2"/>
        <text x="93" y="9" text-anchor="middle" font-family="serif" font-size="13" font-weight="bold" fill="#60210c">${numeral}</text>
      </g>`;
    return `<svg viewBox="0 0 210 135" width="${size}" height="${Math.round(size * .64)}" xmlns="http://www.w3.org/2000/svg">
      ${sturgeon(13,20,'I','#9c7ce1')}${sturgeon(53,78,'II','#4eb0bc')}</svg>`;
  }

  // === Предметы, трофеи и находки ===
  if (art === 'pixel_fish') {
    const px = [
      [3,3,'#06b6d4'],[3,4,'#06b6d4'],[3,5,'#06b6d4'],[4,4,'#22d3ee'],
      [5,3,'#38bdf8'],[5,4,'#06b6d4'],[5,5,'#38bdf8'],
      [6,2,'#f472b6'],[6,3,'#06b6d4'],[6,4,'#22d3ee'],[6,5,'#06b6d4'],[6,6,'#f472b6'],
      [7,2,'#facc15'],[7,3,'#22d3ee'],[7,4,'#a855f7'],[7,5,'#22d3ee'],[7,6,'#facc15'],
      [8,2,'#4ade80'],[8,3,'#06b6d4'],[8,4,'#f472b6'],[8,5,'#06b6d4'],[8,6,'#4ade80'],
      [9,3,'#22d3ee'],[9,4,'#06b6d4'],[9,5,'#22d3ee'],
      [10,3,'#ffffff'],[10,4,'#06b6d4'],[10,5,'#38bdf8'],[11,4,'#f472b6']
    ];
    const rects = px.map(([x,y,col]) =>
      `<rect x="${x*13+10}" y="${y*13+10}" width="12" height="12" rx="2" fill="${col}" stroke="#0f172a" stroke-width="1.5"/>`
    ).join('');
    return `<svg viewBox="0 0 210 135" width="${size}" height="${Math.round(size * 0.64)}" xmlns="http://www.w3.org/2000/svg">
      <rect x="20" y="14" width="170" height="108" rx="14" fill="rgba(6,182,212,0.12)" stroke="#22d3ee" stroke-dasharray="6 4" stroke-width="2"/>
      ${rects}
      <rect x="145" y="53" width="5" height="5" fill="#0f172a"/>
    </svg>`;
  }

  if (art === 'golden_key') {
    return `<svg viewBox="0 0 210 135" width="${size}" height="${Math.round(size * 0.64)}" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="105" cy="68" rx="88" ry="50" fill="rgba(253,224,71,0.16)"/>
      <g transform="rotate(-14 105 68)">
        <circle cx="58" cy="68" r="24" fill="#fbbf24" stroke="#78350f" stroke-width="3.5"/>
        <circle cx="58" cy="68" r="11" fill="#162a40" stroke="#78350f" stroke-width="2.5"/>
        <rect x="80" y="61" width="90" height="14" rx="5" fill="#fde047" stroke="#78350f" stroke-width="3"/>
        <rect x="134" y="75" width="11" height="18" rx="2" fill="#fbbf24" stroke="#78350f" stroke-width="2.5"/>
        <rect x="152" y="75" width="11" height="24" rx="2" fill="#fbbf24" stroke="#78350f" stroke-width="2.5"/>
        <rect x="88" y="42" width="44" height="18" rx="6" fill="#0f2d4d" stroke="#fde047" stroke-width="2"/>
        <text x="110" y="55" font-family="sans-serif" font-size="11" font-weight="900" text-anchor="middle" fill="#fde047">ОФИС</text>
      </g>
    </svg>`;
  }

  if (art === 'office_pass') {
    return `<svg viewBox="0 0 210 135" width="${size}" height="${Math.round(size * 0.64)}" xmlns="http://www.w3.org/2000/svg">
      <g transform="rotate(-5 105 70)">
        <path d="M90 12 L105 32 L120 12" fill="none" stroke="#38bdf8" stroke-width="5" stroke-linecap="round"/>
        <rect x="44" y="30" width="122" height="84" rx="10" fill="#f8fafc" stroke="#0f4c5c" stroke-width="3"/>
        <rect x="44" y="30" width="122" height="24" rx="8" fill="#0f766e"/>
        <text x="105" y="46" font-family="sans-serif" font-size="11" font-weight="900" text-anchor="middle" fill="#fff">ВТОРАЯ СМЕНА</text>
        <circle cx="72" cy="82" r="14" fill="#bae6fd" stroke="#0f766e" stroke-width="2"/>
        <text x="72" y="87" font-family="sans-serif" font-size="15" text-anchor="middle">🤝</text>
        <text x="127" y="78" font-family="sans-serif" font-size="8" font-weight="900" text-anchor="middle" fill="#0f172a">СВОЙ ЧЕЛОВЕК</text>
        <text x="124" y="94" font-family="sans-serif" font-size="10" font-weight="700" text-anchor="middle" fill="#0f766e">ДОСТУП ОТКРЫТ ✓</text>
      </g>
    </svg>`;
  }

  if (art === 'snag_diary') {
    return `<svg viewBox="0 0 210 135" width="${size}" height="${Math.round(size * 0.64)}" xmlns="http://www.w3.org/2000/svg">
      <g transform="rotate(-6 105 68)">
        <rect x="48" y="18" width="114" height="96" rx="7" fill="#2d5a4c" stroke="#182e27" stroke-width="3"/>
        <rect x="56" y="24" width="98" height="84" rx="4" fill="#f7f4ea"/>
        <text x="105" y="45" font-family="sans-serif" font-size="11" font-weight="800" text-anchor="middle" fill="#334">СРОК СДАЧИ</text>
        <text x="105" y="94" font-family="serif" font-size="28" font-weight="900" text-anchor="middle" fill="#16a34a">Вчера</text>
      </g>
    </svg>`;
  }

  if (art === 'snag_bottle') {
    return `<svg viewBox="0 0 210 135" width="${size}" height="${Math.round(size * 0.64)}" xmlns="http://www.w3.org/2000/svg">
      <g transform="rotate(-22 105 68)">
        <rect x="34" y="44" width="112" height="50" rx="18" fill="rgba(134,197,164,0.45)" stroke="#1e4637" stroke-width="3"/>
        <rect x="142" y="57" width="32" height="24" rx="5" fill="rgba(134,197,164,0.55)" stroke="#1e4637" stroke-width="3"/>
        <rect x="168" y="59" width="12" height="20" rx="3" fill="#92400e" stroke="#451a03" stroke-width="2"/>
        <rect x="52" y="54" width="76" height="30" rx="4" fill="#fffbeb" stroke="#78350f" stroke-width="1.8"/>
        <text x="90" y="72" font-family="sans-serif" font-size="11" font-weight="900" text-anchor="middle" fill="#92400e">ТЗ v19 МСК</text>
      </g>
    </svg>`;
  }

  if (art === 'snag_box') {
    return `<svg viewBox="0 0 210 135" width="${size}" height="${Math.round(size * 0.64)}" xmlns="http://www.w3.org/2000/svg">
      <g transform="rotate(-6 105 68)">
        <rect x="52" y="28" width="106" height="80" rx="10" fill="#005bff" stroke="#1e3a8a" stroke-width="3"/>
        <line x1="52" y1="54" x2="158" y2="54" stroke="#93c5fd" stroke-width="3"/>
        <rect x="86" y="44" width="38" height="20" rx="4" fill="#fef08a" stroke="#1e3a8a" stroke-width="2"/>
        <text x="105" y="58" font-family="sans-serif" font-size="11" font-weight="900" text-anchor="middle" fill="#1e3a8a">OZON</text>
        <text x="105" y="90" font-family="sans-serif" font-size="11" font-weight="800" text-anchor="middle" fill="#e0f2fe">ХИТ (ПОЧТИ)</text>
      </g>
    </svg>`;
  }

  if (art === 'snag_desk') {
    return `<svg viewBox="0 0 210 135" width="${size}" height="${Math.round(size * 0.64)}" xmlns="http://www.w3.org/2000/svg">
      <rect x="34" y="76" width="142" height="12" rx="4" fill="#92400e" stroke="#451a03" stroke-width="2.5"/>
      <line x1="48" y1="88" x2="48" y2="116" stroke="#451a03" stroke-width="5" stroke-linecap="round"/>
      <line x1="162" y1="88" x2="162" y2="116" stroke="#451a03" stroke-width="5" stroke-linecap="round"/>
      <rect x="52" y="44" width="44" height="32" rx="3" fill="#fff" stroke="#64748b" stroke-width="2" transform="rotate(-8 74 60)"/>
      <rect x="92" y="34" width="48" height="42" rx="3" fill="#fef9c3" stroke="#64748b" stroke-width="2" transform="rotate(6 116 55)"/>
      <rect x="128" y="46" width="32" height="30" rx="5" fill="#f9a8d4" stroke="#831843" stroke-width="2"/>
      <text x="115" y="60" font-family="sans-serif" font-size="9.5" font-weight="900" text-anchor="middle" fill="#475569">СИСТЕМА!</text>
    </svg>`;
  }

  if (art === 'snag_coffee') {
    return `<svg viewBox="0 0 210 135" width="${size}" height="${Math.round(size * 0.64)}" xmlns="http://www.w3.org/2000/svg">
      <g transform="rotate(6 105 68)">
        <polygon points="72,34 138,34 128,112 82,112" fill="#fef3c7" stroke="#451a03" stroke-width="3" stroke-linejoin="round"/>
        <rect x="66" y="24" width="78" height="13" rx="5" fill="#78350f" stroke="#451a03" stroke-width="2.5"/>
        <rect x="76" y="54" width="58" height="34" fill="#d97706"/>
        <text x="105" y="75" font-family="sans-serif" font-size="13" font-weight="900" text-anchor="middle" fill="#fff">КОФЕ</text>
      </g>
    </svg>`;
  }

  // === Рыбы с тонкими деталями ===
  const extras = {
    som_beard: `
      <!-- Роскошная борода и усы сома-аксакала -->
      <path d="M138 78 Q154 118 176 92 Q186 78 176 70 Q162 84 138 78 Z" fill="#5c4033" stroke="#1f1410" stroke-width="2.5"/>
      <path d="M148 84 Q158 104 170 86 M156 86 Q162 100 172 90" fill="none" stroke="#d1d5db" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M174 74 Q194 82 198 96 M172 78 Q190 92 188 108" fill="none" stroke="#5c4033" stroke-width="2.4" stroke-linecap="round"/>
      <circle cx="154" cy="58" r="11" fill="none" stroke="#fde047" stroke-width="2.4"/>`,

    korushka: `
      <!-- Стайка из 3 маленьких корюшек рядом (всего 4!) -->
      <ellipse cx="62" cy="24" rx="11" ry="4" fill="#a8d0e6" stroke="#122230" stroke-width="1.4"/>
      <ellipse cx="90" cy="18" rx="10" ry="3.8" fill="#a8d0e6" stroke="#122230" stroke-width="1.4"/>
      <ellipse cx="66" cy="112" rx="10" ry="3.8" fill="#a8d0e6" stroke="#122230" stroke-width="1.4"/>`,

    clean_carp: `
      <g fill="#eaffff" fill-opacity=".72" stroke="#fff" stroke-width="1.5">
        <circle cx="64" cy="43" r="7"/><circle cx="74" cy="33" r="4"/>
        <circle cx="87" cy="43" r="10"/><circle cx="110" cy="35" r="6"/>
      </g>
      <g transform="rotate(-16 96 65)" stroke="#153040" stroke-width="2">
        <rect x="69" y="52" width="57" height="27" rx="8" fill="#ffe279"/>
        <path d="M70 69h55v4q0 7-7 7H77q-7 0-7-7Z" fill="#038576"/>
        <path d="M82 61h3m8 2h2m12-3h4" stroke="#db9520" stroke-width="4" stroke-linecap="round"/>
      </g>
      <path d="M140 10l3 11 11 3-11 3-3 11-3-11-11-3 11-3ZM46 75l3 9 9 3-9 3-3 9-3-9-9-3 9-3Z" fill="white"/>`,

    janina: `
      <path d="M78 52Q92 82 116 84M93 40Q94 69 116 84M110 54L116 84" stroke="#254b3b" fill="none" stroke-width="3"/>
      <path d="M101 76Q82 86 83 70Q96 65 101 76M110 70Q113 57 128 60Q125 76 110 70" fill="#7ed89b" stroke="#254b3b" stroke-width="2"/>
      ${[[75,50],[94,38],[111,51]].map(([x,y])=>`<g transform="translate(${x} ${y})">
        ${[0,60,120].map(a=>`<ellipse rx="5" ry="12" transform="rotate(${a})" fill="#fffaf4"/>`).join('')}
        <circle r="5" fill="#ffbc27" stroke="#be6414"/></g>`).join('')}
      <circle cx="150" cy="72" r="5" fill="#fd677d" opacity=".8"/>
      <path d="M117 84q-17-12-15 2t15-2q11-16 13-4t-13 4" fill="#dc2857" stroke="#841641" stroke-width="1.6"/>`,

    surprise: `
      <path d="M62 15h64q11 0 11 11v17q0 10-10 10h-8l3 13-19-13H62q-10 0-10-10V26q0-11 10-11" fill="white" stroke="#102033" stroke-width="3"/>
      <g fill="#133650"><circle cx="77" cy="34" r="5"/><circle cx="94" cy="34" r="5"/><circle cx="111" cy="34" r="5"/></g>
      <path d="M144 44q9-8 17-3" stroke="#122230" stroke-width="4" stroke-linecap="round" fill="none"/>
      <path d="M124 78l-7 10 5 17 12-15-1-12Z" fill="#e54842" stroke="#122230" stroke-width="2"/>`,

    spy: `
      <path d="M120 43l9-23 27 3 6 22Z" fill="#101825" stroke="#091324" stroke-width="2"/>
      <path d="M124 35l35 2" stroke="#4dd8d8" stroke-width="5"/>
      <path d="M107 43l70 3" stroke="#0a1121" stroke-width="7" stroke-linecap="round"/>
      <rect x="136" y="50" width="35" height="15" rx="6" fill="#080d19" stroke="#9cd8f7" stroke-width="2"/>
      <path d="M145 60l6-6m3 6 6-6" stroke="white" opacity=".7" stroke-width="2"/>
      <rect x="77" y="45" width="29" height="45" rx="5" fill="#192d46" stroke="#aacfe2" stroke-width="2"/>
      <path d="M84 55h15m-15 7h10m-9 9h12" stroke="#78e0d1" stroke-width="3"/>
      <circle cx="106" cy="45" r="11" fill="#eb384c" stroke="white" stroke-width="1.7"/>
      <text x="106" y="50" text-anchor="middle" fill="white" font-size="14" font-weight="bold">7</text>`,

    karas_coffee: `
      <!-- Спортивная повязка и лёгкий пар кофе -->
      <path d="M136 40 Q154 34 168 46" fill="none" stroke="#ef4444" stroke-width="5.5" stroke-linecap="round"/>
      <rect x="86" y="54" width="26" height="24" rx="4" fill="#fef3c7" stroke="#451a03" stroke-width="2"/>
      <rect x="84" y="50" width="30" height="6" rx="2" fill="#78350f"/>
      <path d="M94 45 Q96 38 93 33 M102 45 Q105 38 102 33" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity="0.75"/>`,

    ersh_prolab: `
      <path d="M75 41 L72 24 L86 34 L94 18 L105 34 L118 22 L119 39" fill="#ffb238" stroke="#122230" stroke-width="2"/>
      <rect x="141" y="48" width="26" height="13" rx="4" fill="#ffe395" fill-opacity=".72" stroke="#172033" stroke-width="2"/>
      <rect x="73" y="52" width="56" height="24" rx="5" fill="#122230" stroke="#ffc557" stroke-width="2"/>
      <text x="101" y="68" font-size="12" font-weight="bold" text-anchor="middle" fill="#ffc557">ProLab</text>`,

    gold_budget: `
      <circle cx="154" cy="58" r="10.5" fill="none" stroke="#78350f" stroke-width="2.2"/>
      <rect x="72" y="50" width="56" height="30" rx="6" fill="#fffbeb" stroke="#92400e" stroke-width="2"/>
      <text x="100" y="63" font-family="sans-serif" font-size="9.5" font-weight="900" text-anchor="middle" fill="#78350f">2026–2036</text>
      <text x="100" y="75" font-family="sans-serif" font-size="9.5" font-weight="900" text-anchor="middle" fill="#15803d">0,00 ₽ ✓</text>`,

    karp_startup: `
      <rect x="74" y="50" width="38" height="28" rx="5" fill="#005bff" stroke="#fff" stroke-width="1.8"/>
      <text x="93" y="68" font-family="sans-serif" font-size="10.5" font-weight="900" text-anchor="middle" fill="#fff">OZON</text>
      <rect x="116" y="48" width="13" height="24" rx="4" fill="#f472b6" stroke="#122230" stroke-width="1.6"/>
      <rect x="119" y="42" width="7" height="6" fill="#fde047" stroke="#122230" stroke-width="1.4"/>`,

    shchuka_pointer: `
      <line x1="76" y1="68" x2="128" y2="56" stroke="#fef08a" stroke-width="4" stroke-linecap="round"/>
      <polygon points="128,51 138,54 130,61" fill="#ef4444"/>`,

    desk_carp: `
      <rect x="82" y="54" width="38" height="7" rx="2" fill="#f2d0a4" stroke="#122230" stroke-width="2"/>
      <line x1="88" y1="61" x2="88" y2="78" stroke="#122230" stroke-width="2.4"/>
      <line x1="114" y1="61" x2="114" y2="78" stroke="#122230" stroke-width="2.4"/>`,

    zavhoz: `
      <circle cx="136" cy="86" r="7" fill="none" stroke="#ffd166" stroke-width="3"/>
      <line x1="136" y1="93" x2="136" y2="110" stroke="#ffd166" stroke-width="3"/>`,

    whale_team: `
      <polygon points="84,36 110,16 136,36" fill="#ffd24c" stroke="#122230" stroke-width="2.4"/>
      <rect x="92" y="34" width="36" height="16" fill="#fff" stroke="#122230" stroke-width="2"/>
      <text x="110" y="46" font-family="sans-serif" font-size="9.5" font-weight="900" text-anchor="middle" fill="#be123c">№ 2</text>
      <text x="106" y="78" font-family="sans-serif" font-size="13" font-weight="900" text-anchor="middle" fill="#fff4cc">ВСЯ СМЕНА</text>`,

    golden_seal: `
      <circle cx="104" cy="67" r="21" fill="#fff8cc" stroke="#b57b14" stroke-width="2.8" stroke-dasharray="4 2"/>
      <text x="104" y="65" font-family="sans-serif" font-size="12" font-weight="900" text-anchor="middle" fill="#8f5800">44-ФЗ</text>
      <text x="104" y="77" font-family="sans-serif" font-size="8.5" font-weight="800" text-anchor="middle" fill="#2b8a3e">OK ✓</text>`,

    panel_ray: `
      <rect x="76" y="48" width="54" height="34" rx="4" fill="#0d1b2a" stroke="#4cc9f0" stroke-width="2.6"/>
      <text x="103" y="70" font-family="sans-serif" font-size="14" font-weight="900" text-anchor="middle" fill="#4cc9f0">4K 86"</text>`,

    lab_fish: `
      <path d="M100 46 L108 46 L114 80 Q104 86 94 80 Z" fill="#45e0c6" stroke="#122230" stroke-width="2"/>
      <circle cx="104" cy="68" r="3" fill="#fff"/>`,

    bpla_drone_net: `
      <path d="M56 42 L152 94 M72 34 L164 84 M56 94 L152 42 M72 102 L164 52"
            stroke="#86efac" stroke-width="1.8" opacity="0.72"/>
      <rect x="82" y="54" width="46" height="24" rx="6" fill="#052e16" stroke="#4ade80" stroke-width="2.2"/>
      <text x="105" y="70" font-family="sans-serif" font-size="11" font-weight="900" text-anchor="middle" fill="#4ade80">Анти-БПЛА</text>`,

    med_coat_fish: `
      <rect x="74" y="46" width="54" height="42" rx="8" fill="#ffffff" stroke="#0284c7" stroke-width="2.2"/>
      <rect x="97" y="54" width="8" height="24" fill="#ef4444"/>
      <rect x="89" y="62" width="24" height="8" fill="#ef4444"/>`,

    corp_vip: `
      <rect x="142" y="50" width="24" height="12" rx="3" fill="#09090b" stroke="#fbbf24" stroke-width="2"/>
      <polygon points="128,84 140,90 128,96" fill="#f59e0b" stroke="#122230" stroke-width="1.5"/>
      <polygon points="152,84 140,90 152,96" fill="#f59e0b" stroke="#122230" stroke-width="1.5"/>`
  };

  const sc = item.rarity === 'legend' ? 1.06 : item.rarity === 'trophy' ? 1.02 : 0.96;
  return baseFish(extras[art] || '', sc, sc);
};
