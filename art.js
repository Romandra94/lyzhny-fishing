// Процедурные векторные иллюстрации (SVG) для каждого персонажа и трофея «Второй смены»!

window.renderCatchArtSVG = function renderCatchArtSVG(item, size = 160) {
  const [c1, c2, c3] = item.palette || ['#2b7de9', '#f2b84b', '#eef6ff'];
  const art = item.art || 'vera_director';
  const uid = `${item.id}_${Math.floor(Math.random() * 10000)}`;

  const baseFish = (extraSvg = '', bodyScaleX = 1, bodyScaleY = 1) => `
    <svg viewBox="0 0 210 135" width="${size}" height="${Math.round(size * 0.64)}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="g_${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
        <radialGradient id="halo_${uid}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${c2}" stop-opacity="0.35"/>
          <stop offset="100%" stop-color="${c2}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="105" cy="70" rx="92" ry="56" fill="url(#halo_${uid})"/>
      <g transform="translate(105,70) scale(${bodyScaleX},${bodyScaleY}) translate(-105,-70)">
        <path d="M48 68 L14 38 Q26 68 14 98 Z" fill="${c1}" stroke="#122230" stroke-width="2.6" stroke-linejoin="round"/>
        <path d="M76 38 Q106 12 136 40 Z" fill="${c2}" stroke="#122230" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M86 96 Q105 116 122 95 Z" fill="${c2}" stroke="#122230" stroke-width="2.2"/>
        <path d="M44 68 Q70 25 132 34 Q172 40 184 68 Q172 96 132 102 Q70 110 44 68 Z"
              fill="url(#g_${uid})" stroke="#122230" stroke-width="2.8"/>
        <path d="M66 84 Q118 100 168 76 Q146 98 108 98 Q78 97 66 84 Z" fill="${c3}" opacity="0.6"/>
        <path d="M84 56 Q90 64 84 72 M98 52 Q104 62 98 72 M112 54 Q118 64 112 74"
              fill="none" stroke="${c3}" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
        <path d="M118 76 Q102 90 94 80 Q106 70 118 76 Z" fill="${c2}" stroke="#122230" stroke-width="2"/>
        <circle cx="154" cy="58" r="8.5" fill="#fff" stroke="#122230" stroke-width="2.2"/>
        <circle cx="156" cy="57" r="4.2" fill="#122230"/>
        <circle cx="158" cy="55" r="1.5" fill="#fff"/>
        <path d="M168 74 Q174 78 179 72" fill="none" stroke="#122230" stroke-width="2.2" stroke-linecap="round"/>
        ${extraSvg}
      </g>
    </svg>`;

  // === Спец-предметы (зацепы и Блоксел) ===
  if (art === 'kristina_bloxels') {
    // Очаровательная 8-битная пиксельная рыбка из кубиков Bloxels!
    const px = [
      [3,3,'#06b6d4'],[3,4,'#06b6d4'],[3,5,'#06b6d4'],[4,4,'#22d3ee'],
      [5,3,'#38bdf8'],[5,4,'#06b6d4'],[5,5,'#38bdf8'],
      [6,2,'#f472b6'],[6,3,'#06b6d4'],[6,4,'#22d3ee'],[6,5,'#06b6d4'],[6,6,'#f472b6'],
      [7,2,'#facc15'],[7,3,'#22d3ee'],[7,4,'#a855f7'],[7,5,'#22d3ee'],[7,6,'#facc15'],
      [8,2,'#4ade80'],[8,3,'#06b6d4'],[8,4,'#f472b6'],[8,5,'#06b6d4'],[8,6,'#4ade80'],
      [9,3,'#22d3ee'],[9,4,'#06b6d4'],[9,5,'#22d3ee'],
      [10,3,'#ffffff'],[10,4,'#06b6d4'],[10,5,'#38bdf8'],
      [11,4,'#f472b6']
    ];
    const rects = px.map(([x,y,col]) =>
      `<rect x="${x*13+10}" y="${y*13+10}" width="12" height="12" rx="2" fill="${col}" stroke="#0f172a" stroke-width="1.5"/>`
    ).join('');
    return `<svg viewBox="0 0 210 135" width="${size}" height="${Math.round(size * 0.64)}" xmlns="http://www.w3.org/2000/svg">
      <rect x="20" y="14" width="170" height="108" rx="14" fill="rgba(6,182,212,0.14)" stroke="#22d3ee" stroke-dasharray="6 4" stroke-width="2"/>
      ${rects}
      <rect x="145" y="53" width="5" height="5" fill="#0f172a"/>
      <text x="105" y="114" font-family="monospace" font-size="11" font-weight="900" text-anchor="middle" fill="#67e8f9">BLOXELS 8-BIT</text>
    </svg>`;
  }

  if (art === 'snag_cosmetics') {
    return `<svg viewBox="0 0 210 135" width="${size}" height="${Math.round(size * 0.64)}" xmlns="http://www.w3.org/2000/svg">
      <g transform="rotate(-6 105 68)">
        <rect x="64" y="34" width="82" height="74" rx="12" fill="#f9a8d4" stroke="#500724" stroke-width="3"/>
        <rect x="76" y="18" width="58" height="18" rx="5" fill="#1d4ed8" stroke="#0f172a" stroke-width="2.5"/>
        <rect x="74" y="50" width="62" height="44" rx="6" fill="#fff"/>
        <text x="105" y="68" font-family="sans-serif" font-size="11" font-weight="900" text-anchor="middle" fill="#be185d">ROMAN LAB</text>
        <text x="105" y="84" font-family="sans-serif" font-size="10" font-weight="800" text-anchor="middle" fill="#1d4ed8">OZON ХИТ!</text>
      </g>
    </svg>`;
  }

  if (art === 'snag_coffee') {
    return `<svg viewBox="0 0 210 135" width="${size}" height="${Math.round(size * 0.64)}" xmlns="http://www.w3.org/2000/svg">
      <g transform="rotate(6 105 68)">
        <polygon points="72,34 138,34 128,112 82,112" fill="#fef3c7" stroke="#451a03" stroke-width="3" stroke-linejoin="round"/>
        <rect x="66" y="24" width="78" height="13" rx="5" fill="#78350f" stroke="#451a03" stroke-width="2.5"/>
        <rect x="76" y="54" width="58" height="34" fill="#d97706"/>
        <text x="105" y="75" font-family="sans-serif" font-size="13" font-weight="900" text-anchor="middle" fill="#fff">КОФЕ №7</text>
      </g>
    </svg>`;
  }

  if (art === 'snag_paper') {
    return `<svg viewBox="0 0 210 135" width="${size}" height="${Math.round(size * 0.64)}" xmlns="http://www.w3.org/2000/svg">
      <g transform="rotate(-7 105 68)">
        <rect x="48" y="18" width="114" height="96" rx="6" fill="#fffdf7" stroke="#3c3530" stroke-width="2.8"/>
        <line x1="62" y1="38" x2="146" y2="38" stroke="#999" stroke-width="3" stroke-linecap="round"/>
        <line x1="62" y1="52" x2="136" y2="52" stroke="#bbb" stroke-width="3" stroke-linecap="round"/>
        <line x1="62" y1="66" x2="128" y2="66" stroke="#bbb" stroke-width="3" stroke-linecap="round"/>
        <rect x="64" y="76" width="84" height="24" rx="4" fill="none" stroke="#dc2626" stroke-width="2.6"/>
        <text x="106" y="92" font-family="sans-serif" font-size="12" font-weight="900" text-anchor="middle" fill="#dc2626">ТЗ v19 МСК</text>
      </g>
    </svg>`;
  }

  if (art === 'snag_diary') {
    return `<svg viewBox="0 0 210 135" width="${size}" height="${Math.round(size * 0.64)}" xmlns="http://www.w3.org/2000/svg">
      <g transform="rotate(-6 105 68)">
        <rect x="48" y="18" width="114" height="96" rx="7" fill="#2d5a4c" stroke="#182e27" stroke-width="3"/>
        <rect x="56" y="24" width="98" height="84" rx="4" fill="#f7f4ea"/>
        <text x="105" y="45" font-family="sans-serif" font-size="11" font-weight="800" text-anchor="middle" fill="#334">ДНЕВНИК 777</text>
        <text x="105" y="94" font-family="serif" font-size="48" font-weight="900" text-anchor="middle" fill="#d62828">2!</text>
      </g>
    </svg>`;
  }

  // === Уникальные аксессуары на персонажах-рыбах ===
  const extras = {
    // Вера Владимировна — грозные брови, золотая корона директора, значок 777!
    vera_director: `
      <path d="M128 32 L135 12 L146 25 L157 10 L164 32 Z" fill="#ffd23f" stroke="#122230" stroke-width="2.4"/>
      <line x1="143" y1="46" x2="165" y2="51" stroke="#122230" stroke-width="3.6" stroke-linecap="round"/>
      <rect x="78" y="54" width="46" height="24" rx="6" fill="#f59e0b" stroke="#122230" stroke-width="2.2"/>
      <text x="101" y="71" font-family="sans-serif" font-size="14" font-weight="900" text-anchor="middle" fill="#122230">777 👑</text>`,

    // Сергей Сидоркин — добродушная улыбка, значок 777, галстук друга!
    sidorkin_777: `
      <polygon points="138,84 146,91 139,110 132,91" fill="#38bdf8" stroke="#122230" stroke-width="1.8"/>
      <rect x="76" y="54" width="50" height="24" rx="12" fill="#0ea5e9" stroke="#122230" stroke-width="2"/>
      <text x="101" y="70" font-family="sans-serif" font-size="12" font-weight="900" text-anchor="middle" fill="#fff">777 🤝</text>`,

    // Антон — РОСКОШНАЯ ГУСТАЯ БОРОДА + очки мудреца!
    anton_beard: `
      <path d="M138 78 Q154 118 176 92 Q186 78 176 70 Q162 84 138 78 Z" fill="#5c4033" stroke="#1f1410" stroke-width="2.5"/>
      <path d="M148 84 Q158 104 170 86" fill="none" stroke="#9ca3af" stroke-width="2.4" stroke-linecap="round"/>
      <path d="M156 86 Q162 100 172 90" fill="none" stroke="#d1d5db" stroke-width="2" stroke-linecap="round"/>
      <circle cx="154" cy="58" r="11.5" fill="none" stroke="#fde047" stroke-width="2.6"/>
      <text x="98" y="72" font-family="sans-serif" font-size="12" font-weight="900" text-anchor="middle" fill="#fef3c7">МЭТР 50+</text>`,

    // Константин ProLab — КРАСНАЯ КУРТКА САМБО, тёмные очки и СТИЛЬНЫЙ ПИСТОЛЕТ в плавнике!
    konstantin_prolab: `
      <!-- Тёмные очки (понты!) -->
      <rect x="142" y="49" width="24" height="13" rx="3" fill="#09090b" stroke="#facc15" stroke-width="2"/>
      <line x1="146" y1="53" x2="154" y2="53" stroke="#ffffff" stroke-width="1.5" opacity="0.6"/>
      <!-- Пояс самбо -->
      <rect x="92" y="34" width="12" height="66" fill="#dc2626" stroke="#122230" stroke-width="2"/>
      <rect x="72" y="58" width="52" height="12" fill="#1d4ed8" stroke="#122230" stroke-width="2"/>
      <!-- Мультяшный пистолет в плавнике -->
      <g transform="translate(110,74) rotate(-14)">
        <rect x="0" y="0" width="26" height="8" rx="2" fill="#374151" stroke="#09090b" stroke-width="2"/>
        <rect x="2" y="7" width="9" height="13" rx="2" fill="#1f2937" stroke="#09090b" stroke-width="2"/>
        <circle cx="29" cy="4" r="2.2" fill="#fbbf24"/>
      </g>
      <text x="100" y="52" font-family="sans-serif" font-size="10.5" font-weight="900" text-anchor="middle" fill="#fef08a">PROLAB</text>`,

    // Марина — крылья «подлетает от задач», горящий список 47 дел!
    marina_turbo: `
      <path d="M98 36 Q84 6 64 20 Q78 32 82 40 Z" fill="#fed7aa" stroke="#122230" stroke-width="2"/>
      <path d="M116 36 Q110 4 92 14 Q102 28 106 38 Z" fill="#fdba74" stroke="#122230" stroke-width="2"/>
      <circle cx="154" cy="58" r="10.5" fill="#fff" stroke="#122230" stroke-width="2.2"/>
      <circle cx="156" cy="58" r="3" fill="#122230"/>
      <rect x="74" y="54" width="52" height="22" rx="5" fill="#fff" stroke="#122230" stroke-width="2"/>
      <text x="100" y="69" font-family="sans-serif" font-size="11" font-weight="900" text-anchor="middle" fill="#dc2626">47 ДЕЛ!</text>`,

    // Павел — стакан кофе, гантеля для спортзала и облачко дымка!
    pavel_coffee: `
      <!-- Повязка спортзала -->
      <path d="M136 40 Q154 34 168 46" fill="none" stroke="#ef4444" stroke-width="6" stroke-linecap="round"/>
      <!-- Гантеля -->
      <line x1="78" y1="66" x2="112" y2="66" stroke="#111827" stroke-width="5"/>
      <rect x="72" y="56" width="8" height="20" rx="2" fill="#1f2937"/>
      <rect x="110" y="56" width="8" height="20" rx="2" fill="#1f2937"/>
      <!-- Кофе + дымок -->
      <circle cx="176" cy="40" r="5" fill="#e2e8f0" opacity="0.8"/>
      <circle cx="186" cy="30" r="7" fill="#e2e8f0" opacity="0.6"/>
      <text x="95" y="90" font-family="sans-serif" font-size="10.5" font-weight="900" text-anchor="middle" fill="#fef08a">☕ В ЗАЛ!</text>`,

    // Роман — коробки Ozon + флакон косметики + завал бумаг!
    roman_ozon: `
      <rect x="72" y="48" width="44" height="32" rx="5" fill="#005bff" stroke="#fff" stroke-width="2"/>
      <text x="94" y="68" font-family="sans-serif" font-size="12" font-weight="900" text-anchor="middle" fill="#fff">OZON</text>
      <rect x="118" y="46" width="14" height="26" rx="4" fill="#f472b6" stroke="#122230" stroke-width="1.8"/>
      <rect x="121" y="40" width="8" height="7" fill="#fde047" stroke="#122230" stroke-width="1.5"/>`,

    // Отдел сопровождения — 4 стопки папок «КП / ДОГОВОР / ВЧЕРА!»
    support_squad: `
      <rect x="72" y="46" width="54" height="36" rx="5" fill="#fff" stroke="#122230" stroke-width="2.2"/>
      <text x="99" y="61" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#0f766e">КП • ОТГРУЗКА</text>
      <text x="99" y="75" font-family="sans-serif" font-size="9.5" font-weight="900" text-anchor="middle" fill="#dc2626">ПОЗАВЧЕРА!</text>`,

    // Нина — очки, знак ₽ и таблица 2026–2036!
    nina_finance: `
      <circle cx="154" cy="58" r="11" fill="none" stroke="#fde047" stroke-width="2.5"/>
      <rect x="70" y="50" width="58" height="30" rx="6" fill="#fef08a" stroke="#122230" stroke-width="2"/>
      <text x="99" y="63" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#4c1d95">2026–2036</text>
      <text x="99" y="75" font-family="sans-serif" font-size="9.5" font-weight="900" text-anchor="middle" fill="#15803d">0,00 ₽ ✓</text>`,

    // Московские писатели ТЗ — улитка/песочные часы
    moscow_snail: `
      <circle cx="98" cy="64" r="18" fill="#fef3c7" stroke="#122230" stroke-width="2.2"/>
      <line x1="98" y1="64" x2="98" y2="52" stroke="#dc2626" stroke-width="2.5" stroke-linecap="round"/>
      <line x1="98" y1="64" x2="108" y2="68" stroke="#122230" stroke-width="2.5" stroke-linecap="round"/>
      <text x="98" y="96" font-family="sans-serif" font-size="9.5" font-weight="900" text-anchor="middle" fill="#fff">ТЗ МСК...</text>`,

    // Анти-БПЛА Сетка с пойманным дроном!
    bpla_drone_net: `
      <path d="M56 42 L152 94 M72 34 L164 84 M56 94 L152 42 M72 102 L164 52"
            stroke="#86efac" stroke-width="1.8" opacity="0.72"/>
      <rect x="82" y="54" width="44" height="24" rx="6" fill="#052e16" stroke="#4ade80" stroke-width="2.2"/>
      <text x="104" y="70" font-family="sans-serif" font-size="11" font-weight="900" text-anchor="middle" fill="#4ade80">Анти-БПЛА</text>`,

    // Медицинская спецодежда — белый халат и красный крест!
    med_coat_fish: `
      <rect x="74" y="46" width="54" height="42" rx="8" fill="#ffffff" stroke="#0284c7" stroke-width="2.2"/>
      <rect x="97" y="54" width="8" height="24" fill="#ef4444"/>
      <rect x="89" y="62" width="24" height="8" fill="#ef4444"/>`,

    // Секретный VIP с корпоратива — чёрные очки и галстук-бабочка!
    corp_vip: `
      <rect x="142" y="50" width="24" height="12" rx="3" fill="#09090b" stroke="#fbbf24" stroke-width="2"/>
      <polygon points="128,84 140,90 128,96" fill="#f59e0b" stroke="#122230" stroke-width="1.5"/>
      <polygon points="152,84 140,90 152,96" fill="#f59e0b" stroke="#122230" stroke-width="1.5"/>
      <text x="98" y="70" font-family="sans-serif" font-size="11" font-weight="900" text-anchor="middle" fill="#fde047">VIP КОРП</text>`,

    zavhoz: `
      <circle cx="138" cy="86" r="7" fill="none" stroke="#ffd166" stroke-width="3"/>
      <line x1="138" y1="93" x2="138" y2="110" stroke="#ffd166" stroke-width="3"/>`,
    buh_fish: `
      <circle cx="154" cy="58" r="11.5" fill="none" stroke="#122230" stroke-width="2.4"/>
      <circle cx="98" cy="68" r="15" fill="#ffd166" stroke="#122230" stroke-width="2"/>
      <text x="98" y="74" font-family="sans-serif" font-size="18" font-weight="900" text-anchor="middle" fill="#122230">₽</text>`,
    whale_school: `
      <polygon points="84,36 110,16 136,36" fill="#ffd24c" stroke="#122230" stroke-width="2.4"/>
      <rect x="92" y="34" width="36" height="16" fill="#fff" stroke="#122230" stroke-width="2"/>
      <text x="110" y="46" font-family="sans-serif" font-size="9.5" font-weight="900" text-anchor="middle" fill="#be123c">1200</text>
      <text x="106" y="78" font-family="sans-serif" font-size="13" font-weight="900" text-anchor="middle" fill="#fff4cc">ПОД КЛЮЧ</text>`,
    golden_seal: `
      <circle cx="104" cy="67" r="21" fill="#fff8cc" stroke="#b57b14" stroke-width="2.8" stroke-dasharray="4 2"/>
      <text x="104" y="65" font-family="sans-serif" font-size="12" font-weight="900" text-anchor="middle" fill="#8f5800">44-ФЗ</text>
      <text x="104" y="77" font-family="sans-serif" font-size="8.5" font-weight="800" text-anchor="middle" fill="#2b8a3e">OK ✓</text>`,
    panel_ray: `
      <rect x="76" y="48" width="54" height="34" rx="4" fill="#0d1b2a" stroke="#4cc9f0" stroke-width="2.6"/>
      <text x="103" y="70" font-family="sans-serif" font-size="14" font-weight="900" text-anchor="middle" fill="#4cc9f0">4K 86"</text>`,
    lab_fish: `
      <path d="M100 46 L108 46 L114 80 Q104 86 94 80 Z" fill="#45e0c6" stroke="#122230" stroke-width="2"/>
      <circle cx="104" cy="68" r="3" fill="#fff"/>`
  };

  const scale = item.rarity === 'legend' ? 1.07 : item.rarity === 'trophy' ? 1.03 : 0.96;
  return baseFish(extras[art] || '', scale, scale);
};
