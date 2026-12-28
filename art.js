// Процедурные векторные иллюстрации (SVG) для карточек улова и садка
// Каждая «рыба» стилизована под школьное оборудование, тендеры, заказчиков или коллег!

window.renderCatchArtSVG = function renderCatchArtSVG(item, size = 160) {
  const [c1, c2, c3] = item.palette || ['#2b7de9', '#f2b84b', '#eef6ff'];
  const art = item.art || 'director';

  const baseFish = (extraSvg = '', bodyScaleX = 1, bodyScaleY = 1) => `
    <svg viewBox="0 0 200 130" width="${size}" height="${Math.round(size * 0.65)}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="g_${item.id}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
        <radialGradient id="halo_${item.id}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${c2}" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="${c2}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <ellipse cx="100" cy="68" rx="88" ry="54" fill="url(#halo_${item.id})"/>
      <g transform="translate(100,68) scale(${bodyScaleX},${bodyScaleY}) translate(-100,-68)">
        <!-- Хвост -->
        <path d="M46 66 L14 38 Q24 66 14 94 Z" fill="${c1}" stroke="#122230" stroke-width="2.5" stroke-linejoin="round"/>
        <!-- Спинной плавник -->
        <path d="M74 36 Q102 12 132 38 Z" fill="${c2}" stroke="#122230" stroke-width="2.3" stroke-linejoin="round"/>
        <!-- Нижний плавник -->
        <path d="M84 94 Q102 114 118 93 Z" fill="${c2}" stroke="#122230" stroke-width="2.2"/>
        <!-- Тело -->
        <path d="M42 66 Q68 24 128 32 Q168 38 178 66 Q168 94 128 100 Q68 108 42 66 Z"
              fill="url(#g_${item.id})" stroke="#122230" stroke-width="2.8"/>
        <!-- Брюшко -->
        <path d="M64 82 Q114 98 164 74 Q142 96 104 96 Q76 95 64 82 Z" fill="${c3}" opacity="0.62"/>
        <!-- Чешуя -->
        <path d="M82 54 Q88 62 82 70 M96 50 Q102 60 96 70 M110 52 Q116 62 110 72 M90 66 Q96 74 90 82"
              fill="none" stroke="${c3}" stroke-width="2" stroke-linecap="round" opacity="0.55"/>
        <!-- Боковой плавник -->
        <path d="M116 74 Q100 88 92 78 Q104 68 116 74 Z" fill="${c2}" stroke="#122230" stroke-width="2"/>
        <!-- Глаз -->
        <circle cx="150" cy="56" r="8.5" fill="#fff" stroke="#122230" stroke-width="2.2"/>
        <circle cx="152" cy="55" r="4.2" fill="#122230"/>
        <circle cx="154" cy="53" r="1.5" fill="#fff"/>
        <!-- Улыбка -->
        <path d="M164 72 Q170 76 175 70" fill="none" stroke="#122230" stroke-width="2.2" stroke-linecap="round"/>
        ${extraSvg}
      </g>
    </svg>`;

  // Специальные предметы (зацепы)
  if (art === 'snag_paper' || art === 'snag_upd') {
    const stamp = art === 'snag_upd' ? 'УПД №42' : 'ПРАВКИ!';
    return `<svg viewBox="0 0 200 130" width="${size}" height="${Math.round(size * 0.65)}" xmlns="http://www.w3.org/2000/svg">
      <g transform="rotate(-7 100 65)">
        <rect x="46" y="18" width="108" height="94" rx="6" fill="#fffdf7" stroke="#3c3530" stroke-width="2.8"/>
        <line x1="60" y1="38" x2="140" y2="38" stroke="#999" stroke-width="3" stroke-linecap="round"/>
        <line x1="60" y1="52" x2="132" y2="52" stroke="#bbb" stroke-width="3" stroke-linecap="round"/>
        <line x1="60" y1="66" x2="124" y2="66" stroke="#bbb" stroke-width="3" stroke-linecap="round"/>
        <rect x="64" y="75" width="76" height="24" rx="4" fill="none" stroke="${c2}" stroke-width="2.6"/>
        <text x="102" y="92" font-family="sans-serif" font-size="13" font-weight="900" text-anchor="middle" fill="${c2}">${stamp}</text>
      </g>
      <path d="M142 26 Q160 12 166 28 Q170 42 156 44" fill="none" stroke="#455" stroke-width="3" stroke-linecap="round"/>
    </svg>`;
  }
  if (art === 'snag_tag') {
    return `<svg viewBox="0 0 200 130" width="${size}" height="${Math.round(size * 0.65)}" xmlns="http://www.w3.org/2000/svg">
      <g transform="rotate(6 100 65)">
        <path d="M36 46 L138 30 L166 64 L138 98 L36 82 Z" fill="#fff7dc" stroke="#3a332a" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="146" cy="64" r="7" fill="#3a332a"/>
        <text x="86" y="62" font-family="sans-serif" font-size="15" font-weight="900" text-anchor="middle" fill="#c93b2b">-50% ??</text>
        <text x="86" y="79" font-family="sans-serif" font-size="11" font-weight="700" text-anchor="middle" fill="#554">ПОДЕШЕВЛЕ</text>
      </g>
    </svg>`;
  }
  if (art === 'snag_diary') {
    return `<svg viewBox="0 0 200 130" width="${size}" height="${Math.round(size * 0.65)}" xmlns="http://www.w3.org/2000/svg">
      <g transform="rotate(-6 100 65)">
        <rect x="44" y="18" width="112" height="94" rx="7" fill="#2d5a4c" stroke="#182e27" stroke-width="3"/>
        <rect x="52" y="24" width="96" height="82" rx="4" fill="#f7f4ea"/>
        <text x="100" y="45" font-family="sans-serif" font-size="11" font-weight="800" text-anchor="middle" fill="#334">ДНЕВНИК 777</text>
        <text x="100" y="92" font-family="serif" font-size="48" font-weight="900" text-anchor="middle" fill="#d62828">2!</text>
      </g>
    </svg>`;
  }

  // Тематические аксессуары поверх рыбы
  const extras = {
    director: `
      <!-- Корона и галстук директора -->
      <path d="M126 30 L132 14 L142 24 L152 12 L158 30 Z" fill="#ffd23f" stroke="#122230" stroke-width="2.2"/>
      <polygon points="134,82 142,88 136,106 128,88" fill="#c92a2a" stroke="#122230" stroke-width="1.8"/>
      <circle cx="150" cy="56" r="12" fill="none" stroke="#ffd23f" stroke-width="2"/>`,
    innovator: `
      <!-- Очки VR / 777 badge -->
      <rect x="136" y="44" width="28" height="17" rx="5" fill="#111" stroke="#4cc9f0" stroke-width="2.4"/>
      <line x1="142" y1="52" x2="158" y2="52" stroke="#4cc9f0" stroke-width="3" stroke-linecap="round"/>
      <rect x="76" y="54" width="44" height="22" rx="5" fill="#ff7b39" stroke="#122230" stroke-width="2"/>
      <text x="98" y="70" font-family="sans-serif" font-size="13" font-weight="900" text-anchor="middle" fill="#fff">777</text>`,
    zavhoz: `
      <!-- Связка ключей и калькулятор -->
      <circle cx="136" cy="84" r="7" fill="none" stroke="#ffd166" stroke-width="3"/>
      <line x1="136" y1="91" x2="136" y2="108" stroke="#ffd166" stroke-width="3"/>
      <line x1="136" y1="102" x2="143" y2="102" stroke="#ffd166" stroke-width="3"/>`,
    buh_fish: `
      <!-- Очки и значок рубля -->
      <circle cx="150" cy="56" r="11.5" fill="none" stroke="#122230" stroke-width="2.4"/>
      <circle cx="96" cy="66" r="15" fill="#ffd166" stroke="#122230" stroke-width="2"/>
      <text x="96" y="72" font-family="sans-serif" font-size="18" font-weight="900" text-anchor="middle" fill="#122230">₽</text>`,
    robo_fish: `
      <!-- Антенна и шестерня -->
      <line x1="144" y1="36" x2="150" y2="14" stroke="#122230" stroke-width="2.5"/>
      <circle cx="150" cy="13" r="5" fill="#ff595e" stroke="#122230" stroke-width="2"/>
      <circle cx="102" cy="64" r="10" fill="none" stroke="#e8faf7" stroke-width="3" stroke-dasharray="4 3"/>`,
    whale_school: `
      <!-- Огромная корона и крыша школы на спине -->
      <polygon points="82,34 108,14 134,34" fill="#ffd24c" stroke="#122230" stroke-width="2.4"/>
      <rect x="90" y="32" width="36" height="16" fill="#fff" stroke="#122230" stroke-width="2"/>
      <text x="108" y="44" font-family="sans-serif" font-size="9.5" font-weight="900" text-anchor="middle" fill="#c9245b">1200</text>
      <text x="104" y="76" font-family="sans-serif" font-size="13" font-weight="900" text-anchor="middle" fill="#fff4cc">ПОД КЛЮЧ</text>`,
    golden_seal: `
      <!-- Печать 44-ФЗ -->
      <circle cx="102" cy="65" r="20" fill="#fff8cc" stroke="#b57b14" stroke-width="2.8" stroke-dasharray="4 2"/>
      <text x="102" y="63" font-family="sans-serif" font-size="12" font-weight="900" text-anchor="middle" fill="#8f5800">44-ФЗ</text>
      <text x="102" y="75" font-family="sans-serif" font-size="8.5" font-weight="800" text-anchor="middle" fill="#2b8a3e">OK ✓</text>`,
    panel_ray: `
      <!-- 4K экран на спине -->
      <rect x="74" y="46" width="54" height="34" rx="4" fill="#0d1b2a" stroke="#4cc9f0" stroke-width="2.6"/>
      <text x="101" y="68" font-family="sans-serif" font-size="14" font-weight="900" text-anchor="middle" fill="#4cc9f0">4K 86"</text>`,
    lab_fish: `
      <!-- Колба -->
      <path d="M98 44 L106 44 L112 78 Q102 84 92 78 Z" fill="#45e0c6" stroke="#122230" stroke-width="2"/>
      <circle cx="102" cy="66" r="3" fill="#fff"/>`,
    urgent_pike: `
      <!-- Молния дедлайна -->
      <polygon points="108,42 94,66 105,66 96,88 118,60 106,60" fill="#ffe66d" stroke="#122230" stroke-width="2"/>`,
    desk_carp: `
      <!-- Мини-парта -->
      <rect x="82" y="54" width="38" height="7" rx="2" fill="#f2d0a4" stroke="#122230" stroke-width="2"/>
      <line x1="88" y1="61" x2="88" y2="78" stroke="#122230" stroke-width="2.5"/>
      <line x1="114" y1="61" x2="114" y2="78" stroke="#122230" stroke-width="2.5"/>`,
    supplier_gold: `
      <!-- Значок «В СРОК» -->
      <circle cx="102" cy="65" r="18" fill="#fff" stroke="#1b6b3a" stroke-width="2.5"/>
      <path d="M93 65 L100 72 L113 57" fill="none" stroke="#1b6b3a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
    logist_eel: `
      <!-- Руль грузовика -->
      <circle cx="106" cy="66" r="13" fill="none" stroke="#fff" stroke-width="3"/>
      <line x1="106" y1="53" x2="106" y2="79" stroke="#fff" stroke-width="2.5"/>
      <line x1="93" y1="66" x2="119" y2="66" stroke="#fff" stroke-width="2.5"/>`,
    distrib_perch: `
      <rect x="78" y="52" width="46" height="24" rx="12" fill="#ffbe0b" stroke="#122230" stroke-width="2"/>
      <text x="101" y="69" font-family="sans-serif" font-size="13" font-weight="900" text-anchor="middle" fill="#122230">-15%</text>`,
    colleague_tie: `
      <polygon points="134,76 142,84 134,104 126,84" fill="#e63946" stroke="#122230" stroke-width="1.8"/>
      <rect x="84" y="56" width="26" height="20" rx="3" fill="#fff" stroke="#122230" stroke-width="2"/>
      <text x="97" y="70" font-family="sans-serif" font-size="10" font-weight="900" text-anchor="middle" fill="#264653">КП</text>`,
    colleague_glasses: `
      <rect x="139" y="48" width="22" height="14" rx="3" fill="none" stroke="#122230" stroke-width="2.5"/>
      <text x="98" y="70" font-family="sans-serif" font-size="12" font-weight="900" text-anchor="middle" fill="#fff">ЕИС</text>`,
    colleague_crown: `
      <path d="M128 30 L135 14 L144 25 L153 14 L158 30 Z" fill="#ffd23f" stroke="#122230" stroke-width="2"/>
      <text x="100" y="71" font-family="sans-serif" font-size="13" font-weight="900" text-anchor="middle" fill="#fff">ПРЕМИЯ</text>`,
    colleague_hardhat: `
      <!-- Каска строительная -->
      <path d="M126 42 Q144 16 164 40 Z" fill="#ffbe0b" stroke="#122230" stroke-width="2.2"/>
      <line x1="122" y1="42" x2="168" y2="41" stroke="#122230" stroke-width="3" stroke-linecap="round"/>`
  };

  const scale = item.rarity === 'legend' ? 1.07 : item.rarity === 'trophy' ? 1.03 : 0.96;
  return baseFish(extras[art] || '', scale, scale);
};
