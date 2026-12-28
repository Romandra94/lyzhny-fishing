// Персонализация подарка и каталог «улова» для рыбалки с крыши Лыжного пер., 2
// Можно редактировать прямо здесь ИЛИ внутри игры через кнопку «⚙️ Подарок»!

window.DEFAULT_CONFIG = {
  bossName: 'Шеф',
  companyName: 'Отдел школьных побед',
  greetingTitle: 'Рыбалка с крыши Лыжного, 2',
  greetingText:
    'Говорят, настоящий рыбак поймает трофей даже из собственного окна. ' +
    'Выходи на крышу 25-го этажа, забрасывай прямо во двор к Школе № 777 — ' +
    'сегодня на клёве увесистые заказчики, жирные тендеры и коллеги!',
  // Кастомные имена коллег/партнёров (можно быстро поменять в «⚙️ Подарок»)
  customNames: {
    colleague_sales: 'Менеджер Отдела Продаж',
    colleague_tender: 'Тендерный Специалист',
    colleague_accountant: 'Главбух с Премией',
    colleague_engineer: 'Инженер-Монтажник',
    partner_logist: 'Ускользающий Логист',
    partner_supplier: 'Поставщик-в-Срок'
  }
};

// Реальные точки заброса на карте двора Лыжного пер., 2 и Школы № 777
// Координаты (u, v) в метрах от крыши Лыжного пер., 2 (v — вперёд к школе, u — влево/вправо)
window.FISHING_ZONES = [
  {
    id: 'courtyard',
    name: 'Дворовый проезд Лыжного, 2',
    shortName: 'Под домом',
    depthM: 2.5,
    hint: 'У подъездов и парковки — отлично клюют коллеги, логисты и зацепы',
    uMin: -125, uMax: 65, vMin: 8, vMax: 44,
    center: [-34, 30],
    weights: { colleague: 2.6, partner: 1.9, trash: 1.5, client: 0.7, tender: 0.4 }
  },
  {
    id: 'school_gate',
    name: 'Бухта у крыльца Школы № 777',
    shortName: 'Бухта 777',
    depthM: 5.5,
    hint: 'Самое клёвое место между крыльями школы: директора, завхозы и контракты',
    uMin: -72, uMax: 58, vMin: 44, vMax: 122,
    center: [17, 74],
    weights: { client: 2.8, tender: 1.8, partner: 1.1, colleague: 0.9, trash: 0.7 }
  },
  {
    id: 'stadium',
    name: 'Школьный стадион (поле и баскет)',
    shortName: '⚽ Стадион',
    depthM: 6.2,
    hint: 'Просторы для крупных поставок: панели, парты, комплексные закупки',
    uMin: 58, uMax: 148, vMin: 64, vMax: 158,
    center: [97, 108],
    weights: { tender: 2.6, client: 1.9, partner: 1.4, colleague: 0.8, trash: 0.6 }
  },
  {
    id: 'school_deep',
    name: 'Дальняя бровка (на Лахта-Центр)',
    shortName: 'На Лахту',
    depthM: 8.5,
    hint: 'Глубокая яма за дальним крылом Школы № 777 — ходят мега-тендеры!',
    uMin: -95, uMax: 80, vMin: 168, vMax: 235,
    center: [8, 206],
    weights: { tender: 3.1, client: 2.0, partner: 1.0, colleague: 0.5, trash: 0.5 }
  },
  {
    id: 'towers_yard',
    name: 'Площадки у башен Мебельной 35к2',
    shortName: 'У башен 35к2',
    depthM: 3.8,
    hint: 'Коварные коряги, пятничные правки ТЗ и шальные поставщики',
    uMin: -165, uMax: -72, vMin: 44, vMax: 175,
    center: [-102, 86],
    weights: { trash: 2.4, partner: 1.8, colleague: 1.4, client: 0.9, tender: 0.6 }
  }
];

// Наживки (в духе «Русской рыбалки», адаптированные под продажи в школы)
window.BAITS = [
  {
    id: 'kp',
    name: 'Срочное КП',
    icon: '📄',
    infinite: true,
    desc: 'Базовая приманка — клюёт всё, что шевелится во дворе',
    bonus: { client: 1.1, tender: 1.0, partner: 1.1, colleague: 1.1, trash: 1.1 },
    trophyBoost: 1.0
  },
  {
    id: 'gost',
    name: 'ГОСТ и Сертификаты',
    icon: '📋',
    startCount: 8,
    desc: 'Магнит на директоров, завхозов и чистые тендеры 44-ФЗ',
    bonus: { client: 2.3, tender: 2.1, partner: 0.9, colleague: 0.6, trash: 0.35 },
    trophyBoost: 1.35
  },
  {
    id: 'montage',
    name: 'Бесплатный монтаж',
    icon: '🔧',
    startCount: 6,
    desc: 'Обожают крупные школы и комплексные поставки под ключ',
    bonus: { tender: 2.7, client: 1.9, partner: 1.4, colleague: 0.7, trash: 0.3 },
    trophyBoost: 1.5
  },
  {
    id: 'coffee',
    name: 'Кофе и планёрка',
    icon: '☕',
    startCount: 7,
    desc: 'Притягивает коллег (дают баффы!) и надёжных партнёров',
    bonus: { colleague: 3.2, partner: 2.4, client: 0.8, tender: 0.6, trash: 0.45 },
    trophyBoost: 1.2
  },
  {
    id: 'vip',
    name: 'Спеццена от шефа',
    icon: '🏆',
    startCount: 3,
    desc: 'Элитная наживка на легендарных гигантов! Пополняется за трофеи',
    bonus: { tender: 3.8, client: 3.0, partner: 1.2, colleague: 0.5, trash: 0.1 },
    trophyBoost: 2.4
  }
];

window.RARITY_META = {
  common: { label: 'Обычный улов', color: '#6b8e78', bg: 'rgba(107,142,120,0.16)' },
  rare: { label: 'Редкий экземпляр', color: '#2b7de9', bg: 'rgba(43,125,233,0.16)' },
  trophy: { label: 'Трофей!', color: '#e08a1e', bg: 'rgba(224,138,30,0.18)' },
  legend: { label: 'ЛЕГЕНДА КВАРТАЛА', color: '#d93870', bg: 'rgba(217,56,112,0.18)' },
  snag: { label: 'Рабочий зацеп', color: '#8a7a6a', bg: 'rgba(138,122,106,0.18)' }
};

window.CATEGORY_META = {
  client: { label: 'Заказчик', icon: '🏛️' },
  tender: { label: 'Тендер / Контракт', icon: '💼' },
  partner: { label: 'Партнёр', icon: '🚚' },
  colleague: { label: 'Коллега', icon: '🤝' },
  trash: { label: 'Зацеп', icon: '🪝' }
};

// Каталог улова (22 уникальных персонажа/предмета)
window.CATCH_CATALOG = [
  // === ЗАКАЗЧИКИ ===
  {
    id: 'client_director_gym',
    name: 'Увесистый Директор Гимназии',
    category: 'client',
    rarity: 'trophy',
    minKg: 9.2, maxKg: 16.8,
    dealMln: [4.5, 9.2],
    fight: 0.72,
    palette: ['#1e4d7b', '#f2b84b', '#e6eff8'],
    art: 'director',
    quote: 'Принял акты с первого раза и спросил: «А интерактивные панели на второй корпус ещё есть?»',
    rewardBait: { id: 'vip', amount: 1 }
  },
  {
    id: 'client_director_777',
    name: 'Директор-Новатор из 777-й',
    category: 'client',
    rarity: 'legend',
    minKg: 14.0, maxKg: 23.5,
    dealMln: [11.0, 21.5],
    fight: 0.88,
    palette: ['#0f6e8c', '#ff7b39', '#ffffff'],
    art: 'innovator',
    quote: 'Заказал инженерный класс, 3D-принтеры и купол для планетария — прямо через двор от балкона!',
    rewardBait: { id: 'vip', amount: 1 }
  },
  {
    id: 'client_zavhoz',
    name: 'Зеркальный Завхоз',
    category: 'client',
    rarity: 'common',
    minKg: 3.8, maxKg: 8.6,
    dealMln: [1.1, 2.8],
    fight: 0.42,
    palette: ['#4b7a5a', '#d8c27a', '#eef5ea'],
    art: 'zavhoz',
    quote: 'Проверяет толщину ЛДСП на зуб, но если парты крепкие — становится постоянным клиентом.'
  },
  {
    id: 'client_komitet',
    name: 'Главбух Комитета Образования',
    category: 'client',
    rarity: 'rare',
    minKg: 6.4, maxKg: 12.9,
    dealMln: [5.0, 10.5],
    fight: 0.64,
    palette: ['#5b3f8c', '#e6a83c', '#f5eefc'],
    art: 'buh_fish',
    quote: 'Осторожная рыба глубинных кабинетов. Берёт исключительно на безупречные документы и ГОСТ.'
  },
  {
    id: 'client_robotics',
    name: 'Методист по Робототехнике',
    category: 'client',
    rarity: 'common',
    minKg: 2.4, maxKg: 5.8,
    dealMln: [1.6, 3.4],
    fight: 0.36,
    palette: ['#228b9c', '#45e0c6', '#e8faf7'],
    art: 'robo_fish',
    quote: 'Сверкает светодиодами и мечтает о полигоне для дронов в школьном спортзале.'
  },
  {
    id: 'client_kindergarten',
    name: 'Заведующая Соседнего Садика',
    category: 'client',
    rarity: 'common',
    minKg: 2.1, maxKg: 4.9,
    dealMln: [0.8, 1.9],
    fight: 0.28,
    palette: ['#d96b8a', '#ffd166', '#fff2f6'],
    art: 'kindergarten',
    quote: 'Проплывала мимо с Туристской — забрала интерактивную песочницу и 30 шкафчиков!'
  },

  // === ТЕНДЕРЫ И КОНТРАКТЫ ===
  {
    id: 'tender_new_school',
    name: 'Школа «Под Ключ» на 1200 мест',
    category: 'tender',
    rarity: 'legend',
    minKg: 24.0, maxKg: 39.5,
    dealMln: [38.0, 68.0],
    fight: 0.96,
    palette: ['#c9245b', '#ffd24c', '#fff4cc'],
    art: 'whale_school',
    quote: 'МОНСТР ЛАХТИНСКОГО РАЗЛИВА! Вываживается двумя руками с 25-го этажа под аплодисменты всего офиса!',
    rewardBait: { id: 'vip', amount: 2 }
  },
  {
    id: 'tender_44fz',
    name: 'Тендер 44-ФЗ без правок',
    category: 'tender',
    rarity: 'legend',
    minKg: 15.5, maxKg: 26.0,
    dealMln: [15.0, 29.0],
    fight: 0.86,
    palette: ['#b57b14', '#ffe169', '#fffbe0'],
    art: 'golden_seal',
    quote: 'Краснокнижный трофей! Ни одного запроса разъяснений, аванс 30% и ноль демпингующих конкурентов.',
    rewardBait: { id: 'vip', amount: 1 }
  },
  {
    id: 'tender_panels',
    name: 'Партия 4K Интерактивных Панелей',
    category: 'tender',
    rarity: 'trophy',
    minKg: 9.8, maxKg: 17.2,
    dealMln: [6.8, 13.5],
    fight: 0.70,
    palette: ['#1d3557', '#4cc9f0', '#e0f7ff'],
    art: 'panel_ray',
    quote: 'Широкая, как скат, и яркая, как 86-дюймовый экран. Тянет ко дну с солидной маржой!'
  },
  {
    id: 'tender_labs',
    name: 'Кабинеты Физики и Химии',
    category: 'tender',
    rarity: 'rare',
    minKg: 6.2, maxKg: 11.4,
    dealMln: [4.2, 8.1],
    fight: 0.56,
    palette: ['#2a9d8f', '#e9c46a', '#e8fbf8'],
    art: 'lab_fish',
    quote: 'В комплекте цифровые датчики, вытяжные шкафы и ни одной разбитой колбы.'
  },
  {
    id: 'tender_september',
    name: 'Срочная Дозакупка к 1 Сентября',
    category: 'tender',
    rarity: 'rare',
    minKg: 4.5, maxKg: 9.2,
    dealMln: [2.4, 5.2],
    fight: 0.62,
    palette: ['#e76f51', '#f4a261', '#fff0eb'],
    art: 'urgent_pike',
    quote: 'Атакует как щука! В техзадании коротко написано: «Нужно было ещё вчера».'
  },
  {
    id: 'tender_desks',
    name: 'Караван Школьных Парт (120 шт.)',
    category: 'tender',
    rarity: 'common',
    minKg: 5.0, maxKg: 8.8,
    dealMln: [1.5, 3.2],
    fight: 0.45,
    palette: ['#8d6346', '#d8a47f', '#f7efe8'],
    art: 'desk_carp',
    quote: 'Идут плотным косяком через школьный стадион. Стабильный хлеб компании!'
  },

  // === ПАРТНЁРЫ И ПОСТАВЩИКИ ===
  {
    id: 'partner_supplier',
    customKey: 'partner_supplier',
    name: 'Поставщик-в-Срок',
    category: 'partner',
    rarity: 'trophy',
    minKg: 5.5, maxKg: 10.4,
    dealMln: [3.0, 5.5],
    fight: 0.58,
    palette: ['#2e8b57', '#7ae582', '#e9fce9'],
    art: 'supplier_gold',
    quote: 'Привёз фуру на день раньше графика и без пересорта. Учёные спорят, существует ли он в природе.',
    rewardBait: { id: 'montage', amount: 2 }
  },
  {
    id: 'partner_logist',
    customKey: 'partner_logist',
    name: 'Ускользающий Логист',
    category: 'partner',
    rarity: 'common',
    minKg: 2.2, maxKg: 5.1,
    dealMln: [0.5, 1.4],
    fight: 0.50,
    palette: ['#3d5a80', '#98c1d9', '#eef5fa'],
    art: 'logist_eel',
    quote: 'Клянётся, что газель «уже съезжает с ЗСД у Беговой», хотя по трекеру она ещё под Тверью.'
  },
  {
    id: 'partner_distributor',
    name: 'Дистрибьютор со Скидкой +15%',
    category: 'partner',
    rarity: 'rare',
    minKg: 4.8, maxKg: 9.5,
    dealMln: [2.8, 6.0],
    fight: 0.55,
    palette: ['#6d597a', '#eaac8b', '#faf0eb'],
    art: 'distrib_perch',
    quote: 'Сначала делает вид, что цены выросли, но после одного звонка шефа даёт спецколонку!',
    rewardBait: { id: 'gost', amount: 2 }
  },

  // === КОЛЛЕГИ (дают полезные баффы!) ===
  {
    id: 'colleague_sales',
    customKey: 'colleague_sales',
    name: 'Менеджер Отдела Продаж',
    category: 'colleague',
    rarity: 'rare',
    minKg: 3.4, maxKg: 6.5,
    dealMln: [1.8, 4.0],
    fight: 0.40,
    palette: ['#264653', '#2a9d8f', '#e9f7f5'],
    art: 'colleague_tie',
    quote: 'Выловлен у подъезда с горячим кофе — зато принёс тёплый лид на три гимназии!',
    buff: { type: 'lucky_cast', text: '🍀 Бонус коллеги: следующий заброс ×2 к шансу трофея!' },
    rewardBait: { id: 'coffee', amount: 1 }
  },
  {
    id: 'colleague_tender',
    customKey: 'colleague_tender',
    name: 'Тендерный Специалист',
    category: 'colleague',
    rarity: 'rare',
    minKg: 3.8, maxKg: 7.1,
    dealMln: [2.2, 4.8],
    fight: 0.46,
    palette: ['#3a506b', '#5bc0be', '#eaf7f7'],
    art: 'colleague_glasses',
    quote: 'Подал заявку за 9 секунд до окончания торгов и не пролил ни капли чая.',
    rewardBait: { id: 'gost', amount: 3 },
    buff: { type: 'bait_gift', text: '📋 Бонус коллеги: +3 наживки «ГОСТ и Сертификаты»!' }
  },
  {
    id: 'colleague_accountant',
    customKey: 'colleague_accountant',
    name: 'Главбух с Премией',
    category: 'colleague',
    rarity: 'trophy',
    minKg: 4.5, maxKg: 8.2,
    dealMln: [3.5, 6.2],
    fight: 0.52,
    palette: ['#7b2cbf', '#ff9e00', '#f7ebff'],
    art: 'colleague_crown',
    quote: 'Самый желанный улов пятницы! Баланс сошёлся до копейки, премия в пути!',
    rewardBait: { id: 'vip', amount: 1 },
    buff: { type: 'vip_gift', text: '🏆 Бонус коллеги: +1 элитная наживка «Спеццена от шефа»!' }
  },
  {
    id: 'colleague_engineer',
    customKey: 'colleague_engineer',
    name: 'Инженер-Монтажник',
    category: 'colleague',
    rarity: 'common',
    minKg: 4.1, maxKg: 7.9,
    dealMln: [1.0, 2.5],
    fight: 0.44,
    palette: ['#d66824', '#f2cc8f', '#fdf5e6'],
    art: 'colleague_hardhat',
    quote: 'Установит интерактивную панель даже в невесомости между 25-м этажом и стадионом.',
    rewardBait: { id: 'montage', amount: 2 },
    buff: { type: 'strong_line', text: '🔧 Бонус коллеги: +2 «Бесплатного монтажа» и крепче леска на следующий бой!' }
  },

  // === ЗАЦЕПЫ И РАБОЧИЕ ПРИКОЛЫ ===
  {
    id: 'trash_friday_tz',
    name: 'Правки к ТЗ в пятницу в 17:55',
    category: 'trash',
    rarity: 'snag',
    minKg: 0.3, maxKg: 0.7,
    dealMln: [0, 0],
    fight: 0.25,
    palette: ['#7d6b5d', '#d9534f', '#f4ece6'],
    art: 'snag_paper',
    quote: 'Классический зацеп! «А поменяйте, пожалуйста, цвет стульев с небесного на лазурно-васильковый».'
  },
  {
    id: 'trash_cheaper',
    name: 'Вопрос «А можно подешевле?»',
    category: 'trash',
    rarity: 'snag',
    minKg: 0.1, maxKg: 0.4,
    dealMln: [0, 0],
    fight: 0.18,
    palette: ['#8a817c', '#bcb8b1', '#f4f3ee'],
    art: 'snag_tag',
    quote: 'Весит сто граммов, зато клюёт каждые пять минут на любую приманку!'
  },
  {
    id: 'trash_upd',
    name: 'Потерянная накладная УПД',
    category: 'trash',
    rarity: 'snag',
    minKg: 0.1, maxKg: 0.3,
    dealMln: [0, 0],
    fight: 0.15,
    palette: ['#9c89b8', '#f0a6ca', '#f8f0fb'],
    art: 'snag_upd',
    quote: 'Вот она где! Плавала у забора Школы № 777 с третьего квартала, даже печать не размыло.'
  },
  {
    id: 'trash_diary',
    name: 'Школьный дневник с двойкой',
    category: 'trash',
    rarity: 'snag',
    minKg: 0.2, maxKg: 0.4,
    dealMln: [0, 0],
    fight: 0.16,
    palette: ['#52796f', '#cad2c5', '#eef4f0'],
    art: 'snag_diary',
    quote: 'Прибило течением от крыльца 777-й. Запись красной ручкой: «Сорвал урок робототехники».'
  }
];
