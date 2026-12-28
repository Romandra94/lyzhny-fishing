// Подарок для Дмитрия Киндера от команды «Второй смены» (Санкт-Петербург)
// Трофеи — это рыбы и находки с лёгкими дружескими отсылками к нашей жизни, а не «ловля людей».

window.DEFAULT_CONFIG = {
  bossName: 'Дмитрия Киндера',
  companyName: '«Вторая смена» • СПб',
  greetingTitle: 'Рыбалка с крыши',
  greetingText:
    'Небольшой подарок от команды: теперь рыбачить можно прямо с крыши на Лыжном, 2 — ' +
    'с видом на 777-ю. Хорошего клёва!'
};

// Точки заброса на реальной карте двора
window.FISHING_ZONES = [
  {
    id: 'courtyard',
    name: 'Мелководье у подъездов',
    shortName: 'Под домом',
    depthM: 2.5,
    hint: 'Много мелочи и офисных находок',
    uMin: -125, uMax: 65, vMin: 8, vMax: 44,
    center: [-34, 30],
    weights: { fish: 2.6, trash: 1.6, school: 0.6, tender: 0.4, special: 0.7 }
  },
  {
    id: 'school_gate',
    name: 'Бухта у крыльца 777-й',
    shortName: 'Бухта 777',
    depthM: 5.5,
    hint: 'Между крыльями школы водятся школьные трофеи',
    uMin: -72, uMax: 58, vMin: 44, vMax: 122,
    center: [17, 74],
    weights: { school: 2.8, fish: 1.4, tender: 1.5, special: 0.8, trash: 0.6 }
  },
  {
    id: 'stadium',
    name: 'Школьный стадион',
    shortName: '⚽ Стадион',
    depthM: 6.2,
    hint: 'Просторно и глубоко — гуляют крупные контракты',
    uMin: 58, uMax: 148, vMin: 64, vMax: 158,
    center: [97, 108],
    weights: { tender: 2.4, fish: 1.5, special: 1.3, school: 1.0, trash: 0.5 }
  },
  {
    id: 'school_deep',
    name: 'Яма в сторону Лахты',
    shortName: 'На Лахту',
    depthM: 8.5,
    hint: 'Самое глубокое место — здесь живут легенды',
    uMin: -95, uMax: 80, vMin: 168, vMax: 235,
    center: [8, 206],
    weights: { tender: 2.8, special: 2.4, school: 1.6, fish: 1.0, trash: 0.4 }
  },
  {
    id: 'towers_yard',
    name: 'Камыши у башен на Мебельной',
    shortName: 'У башен',
    depthM: 3.8,
    hint: 'Коряги и камыши — осторожно, зацепы',
    uMin: -165, uMax: -72, vMin: 44, vMax: 175,
    center: [-102, 86],
    weights: { trash: 2.0, fish: 2.0, special: 1.2, school: 0.7, tender: 0.6 }
  }
];

// === Удилища ===
window.RODS = [
  {
    id: 'rod_start', name: 'Телескопическая указка', short: 'Указка', priceMln: 0, icon: '🪵',
    color: 0x2a3542, tipColor: 0xff4d4f, staminaDrain: 1.0, reelPower: 1.0, jerkPower: 1.0,
    desc: 'Из кабинета географии. Скромно, но для начала хватит.'
  },
  {
    id: 'rod_smena', name: 'Спиннинг «Вторая смена»', short: 'Спиннинг', priceMln: 15, icon: '🎣',
    color: 0x164e63, tipColor: 0x38bdf8, staminaDrain: 1.2, reelPower: 1.15, jerkPower: 1.2,
    desc: 'Фирменный. Рыба устаёт быстрее, катушка резвее.'
  },
  {
    id: 'rod_prolab', name: 'Карбон «ProLab»', short: 'Карбон', priceMln: 40, icon: '🥋',
    color: 0x7f1d1d, tipColor: 0xfbbf24, staminaDrain: 1.4, reelPower: 1.3, jerkPower: 1.6,
    desc: 'Сделан на стороннем производстве. Хватка — как у человека, который знает самбо.'
  },
  {
    id: 'rod_vchera', name: 'Удилище «Вчера»', short: '«Вчера»', priceMln: 90, icon: '👑',
    color: 0x422006, tipColor: 0xfde047, staminaDrain: 1.65, reelPower: 1.45, jerkPower: 1.9,
    desc: 'Для тех, кому результат нужен был ещё вчера. Рыба это чувствует.'
  }
];

// === Лески и сетки ===
window.LINES = [
  {
    id: 'line_start', name: 'Леска «Скрепка»', short: 'Скрепка', priceMln: 0, icon: '🧵',
    strength: 1.0, snagDodge: 0.0,
    desc: 'Держится на энтузиазме и честном слове.'
  },
  {
    id: 'line_budget', name: 'Плетёнка «До копейки»', short: 'Плетёнка', priceMln: 12, icon: '📊',
    strength: 1.25, snagDodge: 0.15,
    desc: 'Прочность рассчитана на десять лет вперёд и сходится до копейки.'
  },
  {
    id: 'line_med', name: 'Шнур «Медтекстиль»', short: 'Медшнур', priceMln: 35, icon: '🩺',
    strength: 1.5, snagDodge: 0.35,
    desc: 'Из того же материала, что хорошая спецодежда. Реже цепляется за ветки.'
  },
  {
    id: 'line_net', name: 'Сетка «Анти-БПЛА»', short: 'Сетка', priceMln: 80, icon: '🕸️',
    strength: 1.85, snagDodge: 0.55,
    desc: 'Промышленного класса. Если дрон не уйдёт, то и рыба тоже.'
  }
];

// === Наживки ===
window.BAITS = [
  {
    id: 'kp', name: 'КП', icon: '📄', infinite: true, packPriceMln: 0, packSize: 0,
    desc: 'Коммерческое предложение. Клюют все понемногу.',
    bonus: { fish: 1.2, school: 1.0, tender: 0.9, special: 0.8, trash: 1.0 },
    trophyBoost: 1.0
  },
  {
    id: 'coffee', name: 'Кофе навынос', icon: '☕', startCount: 6, packPriceMln: 3, packSize: 5,
    desc: 'Аромат разносится по двору. Местная рыба обожает перерывы.',
    bonus: { fish: 2.4, school: 0.7, tender: 0.6, special: 0.8, trash: 0.8 },
    trophyBoost: 1.2
  },
  {
    id: 'ozon', name: 'Посылка Ozon', icon: '📦', startCount: 5, packPriceMln: 4, packSize: 5,
    desc: 'Кто-то в офисе в неё очень верит. Спецпроекты клюют охотно.',
    bonus: { special: 2.6, fish: 1.2, tender: 1.1, school: 0.8, trash: 0.9 },
    trophyBoost: 1.35
  },
  {
    id: 'insider', name: 'Инсайд 777', icon: '🏫', startCount: 4, packPriceMln: 6, packSize: 4,
    desc: 'Дружеская подсказка из соседней школы — где сегодня клюёт крупное.',
    bonus: { school: 3.0, tender: 2.4, fish: 0.7, special: 0.9, trash: 0.3 },
    trophyBoost: 1.6
  },
  {
    id: 'vchera', name: '«Надо вчера»', icon: '🔥', startCount: 2, packPriceMln: 12, packSize: 2,
    desc: 'Самая мотивирующая наживка в компании. Крупная рыба не может отказать.',
    bonus: { tender: 3.2, school: 2.6, special: 2.4, fish: 1.0, trash: 0.1 },
    trophyBoost: 2.4
  }
];

// === Помехи во время вываживания (мешают, кнопок «упростить» нет) ===
window.FIGHT_HAZARDS = [
  { id: 'wind', title: '🌬️ Порыв ветра с залива', sub: 'Леску резко натянуло — ослабь хватку.' },
  { id: 'gull', title: '🐦 Чайка присела на леску', sub: 'Пару секунд натяжение растёт быстрее.' },
  { id: 'call', title: '📞 «Есть минутка? Очень срочно!»', sub: 'Отвлёкся на звонок — катушка простаивает.' },
  { id: 'bell', title: '🔔 Звонок с урока в 777-й', sub: 'Рыба испугалась и рванула!' },
  { id: 'left', title: '➡️ Рыба уходит к стадиону', sub: 'Наклони удочку влево, иначе уйдёт!', btnText: '⬅️ Влево [A]', key: 'KeyA', altKey: 'ArrowLeft' },
  { id: 'right', title: '⬅️ Рыба уходит в камыши', sub: 'Наклони удочку вправо!', btnText: '➡️ Вправо [D]', key: 'KeyD', altKey: 'ArrowRight' }
];

// === Редкие бонусы: появляются только в тяжёлом бою с трофеем/легендой ===
window.FIGHT_BONUSES = [
  {
    id: 'veteran', title: '🧔 Бывалый коллега подсказывает, как подвести', sub: 'Опыт не пропьёшь — рыба быстрее выдохнется.',
    btnText: '👂 Послушать [E]', toast: '🧔 Совет сработал — рыба заметно устала.'
  },
  {
    id: 'espresso', title: '☕ Кто-то принёс двойной эспрессо', sub: 'На 6 секунд катушка крутится заметно бодрее.',
    btnText: '☕ Взбодриться [E]', toast: '☕ Бодрость на максимум!'
  },
  {
    id: 'net', title: '🕸️ Под рукой сетка промышленного класса', sub: 'Можно ненадолго обездвижить соперника.',
    btnText: '🕸️ Подвести сеткой [E]', toast: '🕸️ Попалась! Пара секунд, пока она в сетке.'
  },
  {
    id: 'vchera', legendOnly: true, title: '👑 Включается режим «Надо было вчера»', sub: 'Когда шеф торопит — даже легенды сдаются.',
    btnText: '👑 Ускориться [E]', toast: '👑 Темп «вчера» — тащи!'
  }
];

window.RARITY_META = {
  common: { label: 'Обычный улов', color: '#58b382', bg: 'rgba(88,179,130,0.16)' },
  rare: { label: 'Редкий экземпляр', color: '#38bdf8', bg: 'rgba(56,189,248,0.16)' },
  trophy: { label: 'Трофей', color: '#f59e0b', bg: 'rgba(245,158,11,0.18)' },
  legend: { label: 'Легенда разлива', color: '#f43f5e', bg: 'rgba(244,63,94,0.20)' },
  snag: { label: 'Находка со дна', color: '#a89a8c', bg: 'rgba(168,154,140,0.18)' }
};

window.CATEGORY_META = {
  fish: { label: 'Обитатель бухты', icon: '🐟' },
  school: { label: 'Школьный трофей', icon: '🏫' },
  tender: { label: 'Контракт', icon: '💼' },
  special: { label: 'Спецпроект', icon: '🕸️' },
  trash: { label: 'Находка', icon: '🪝' }
};

// === Каталог: рыбы и находки с лёгкими отсылками ===
window.CATCH_CATALOG = [
  // --- Обитатели бухты ---
  {
    id: 'fish_som', name: 'Сом-аксакал', category: 'fish', rarity: 'trophy',
    minKg: 11, maxKg: 18, dealMln: [4, 8], fight: 0.78,
    palette: ['#3d2c2e', '#a07850', '#f5ebe0'], art: 'som_beard',
    quote: 'Старейший житель бухты: борода до плавников, опыт до потолка. Говорят, в отделе продаж у него есть ровесник по стажу.',
    buff: { type: 'tired_fish', text: '🧔 Опыт передаётся: следующий соперник устанет быстрее.' }
  },
  {
    id: 'fish_korushka', name: 'Питерская корюшка', category: 'fish', rarity: 'common',
    minKg: 1.2, maxKg: 2.8, dealMln: [0.6, 1.4], fight: 0.32,
    palette: ['#7aa3b8', '#d7e7ef', '#ffffff'], art: 'korushka',
    quote: 'Ходит стайкой из четырёх и всё успевает. Кажется, она уже отгрузила то, что вы только собирались заказать.'
  },
  {
    id: 'fish_flying', name: 'Летучая рыба «Срочно»', category: 'fish', rarity: 'rare',
    minKg: 3, maxKg: 6, dealMln: [1.5, 3], fight: 0.64,
    palette: ['#9d174d', '#fb923c', '#fff1f2'], art: 'flying_fish',
    quote: 'Выпрыгивает из воды каждые пять минут — со свежим списком задач. Поймать трудно: она уже занята следующей.'
  },
  {
    id: 'fish_karas_coffee', name: 'Карась-кофеман', category: 'fish', rarity: 'common',
    minKg: 2, maxKg: 4, dealMln: [0.8, 1.6], fight: 0.4,
    palette: ['#0369a1', '#d6a35c', '#e0f2fe'], art: 'karas_coffee',
    quote: 'Клюёт только после третьей чашки. Если в бухте объявляют тренировку — исчезает первым.',
    buff: { type: 'strong_line', text: '☕ Бодрость: следующий бой катушка крутится бодрее.' }
  },
  {
    id: 'fish_ersh', name: 'Ёрш-самбист', category: 'fish', rarity: 'rare',
    minKg: 2.5, maxKg: 5, dealMln: [1.5, 3.5], fight: 0.72,
    palette: ['#7f1d1d', '#3b3b3b', '#fef2f2'], art: 'ersh_sambo',
    quote: 'Маленький, колючий и очень уверенный в себе. Тёмные очки, водяной пистолет и захват, как на стороннем производстве.'
  },
  {
    id: 'fish_gold_budget', name: 'Золотой карась «Бюджет-2036»', category: 'fish', rarity: 'trophy',
    minKg: 4, maxKg: 8, dealMln: [5, 9], fight: 0.58,
    palette: ['#b45309', '#fde047', '#fffbeb'], art: 'gold_budget',
    quote: 'Каждая чешуйка учтена, план нереста утверждён на десять лет вперёд. Сходится до копейки.'
  },
  {
    id: 'fish_pixel', name: 'Пиксельный окунёк', category: 'fish', rarity: 'common',
    minKg: 0.8, maxKg: 2.5, dealMln: [0.5, 1.2], fight: 0.3,
    palette: ['#06b6d4', '#f472b6', '#ecfeff'], art: 'pixel_fish',
    quote: 'Подозрительно квадратный. Похоже, его собрали на кружке из цветных кубиков и отпустили поплавать.'
  },
  {
    id: 'fish_karp_startup', name: 'Карп-стартапер', category: 'fish', rarity: 'rare',
    minKg: 4, maxKg: 9, dealMln: [1.5, 4], fight: 0.52,
    palette: ['#1d4ed8', '#ec4899', '#eff6ff'], art: 'karp_startup',
    quote: 'У него десяток идей и одна очень перспективная баночка крема. Окружающие сомневаются, карп — нет.'
  },
  {
    id: 'fish_nalim', name: 'Хозяйственный налим', category: 'fish', rarity: 'common',
    minKg: 3, maxKg: 6, dealMln: [1, 2.2], fight: 0.44,
    palette: ['#4b7a5a', '#d8c27a', '#eef5ea'], art: 'zavhoz',
    quote: 'Знает, где лежит каждая парта, и пересчитывает их по ночам.'
  },
  {
    id: 'fish_shchuka', name: 'Щука-указка', category: 'fish', rarity: 'rare',
    minKg: 5, maxKg: 10, dealMln: [2, 4.5], fight: 0.62,
    palette: ['#3f6212', '#a3e635', '#f7fee7'], art: 'shchuka_pointer',
    quote: 'Длинная, острая и всегда безошибочно указывает на опечатки в техзадании.'
  },
  {
    id: 'fish_lesh', name: 'Лещ-парта', category: 'fish', rarity: 'common',
    minKg: 3, maxKg: 7, dealMln: [1, 2.5], fight: 0.46,
    palette: ['#8d6346', '#d8a47f', '#f7efe8'], art: 'desk_carp',
    quote: 'Плоский, устойчивый, регулируется по высоте. Стандартный школьный размер.'
  },

  // --- Школьные трофеи ---
  {
    id: 'school_key', name: 'Золотой ключ от 777-й', category: 'school', rarity: 'legend',
    minKg: 6, maxKg: 9, dealMln: [16, 30], fight: 0.9,
    palette: ['#b45309', '#fde047', '#fffbeb'], art: 'golden_key',
    quote: 'Выдаётся только после очень строгой приёмки у директора. Зато если выдали — значит, сделано по-настоящему хорошо.'
  },
  {
    id: 'school_pass', name: 'Пропуск «Свой человек»', category: 'school', rarity: 'trophy',
    minKg: 0.5, maxKg: 1.5, dealMln: [5, 10], fight: 0.56,
    palette: ['#0f766e', '#38bdf8', '#e6fffa'], art: 'pass_777',
    quote: 'Подписан хорошим другом компании из 777-й. Открывает двери и подсказывает, где сегодня клюёт.',
    buff: { type: 'lucky_cast', text: '🏫 Дружеская наводка: следующий заброс — двойной шанс на трофей.' }
  },
  {
    id: 'school_diary', name: 'Дневник с пятёркой', category: 'school', rarity: 'common',
    minKg: 0.3, maxKg: 0.6, dealMln: [0.3, 0.8], fight: 0.22,
    palette: ['#52796f', '#cad2c5', '#eef4f0'], art: 'snag_diary',
    quote: 'Приплыл от крыльца 777-й. «Отлично» по робототехнике — значит, оборудование работает.'
  },

  // --- Контракты ---
  {
    id: 'tender_beluga', name: 'Белуга «Школа под ключ»', category: 'tender', rarity: 'legend',
    minKg: 25, maxKg: 40, dealMln: [38, 68], fight: 0.96,
    palette: ['#be123c', '#ffd24c', '#fff4cc'], art: 'whale_school',
    quote: 'Царь-рыба Лахтинского разлива. Вываживается долго, всей командой и с перерывом на кофе.'
  },
  {
    id: 'tender_osetr', name: 'Осётр «Тендер без правок»', category: 'tender', rarity: 'legend',
    minKg: 15, maxKg: 25, dealMln: [15, 28], fight: 0.88,
    palette: ['#b57b14', '#ffe169', '#fffbe0'], art: 'golden_seal',
    quote: 'Краснокнижный вид: ТЗ пришло вовремя, разъяснений не потребовалось. Учёные до сих пор не верят.'
  },
  {
    id: 'tender_skat', name: 'Скат «Панель 86″»', category: 'tender', rarity: 'trophy',
    minKg: 10, maxKg: 17, dealMln: [7, 13], fight: 0.7,
    palette: ['#1d3557', '#4cc9f0', '#e0f7ff'], art: 'panel_ray',
    quote: 'Широкий, плоский и светится в темноте. Особенно эффектно смотрится в актовом зале.'
  },
  {
    id: 'tender_sazan', name: 'Сазан «Кабинет физики»', category: 'tender', rarity: 'rare',
    minKg: 6, maxKg: 11, dealMln: [4, 8], fight: 0.58,
    palette: ['#2a9d8f', '#e9c46a', '#e8fbf8'], art: 'lab_fish',
    quote: 'В комплекте датчики, вытяжной шкаф и ни одной разбитой колбы.'
  },

  // --- Спецпроекты ---
  {
    id: 'special_drone', name: 'Дрон в промышленной сетке', category: 'special', rarity: 'legend',
    minKg: 8, maxKg: 14, dealMln: [22, 42], fight: 0.86,
    palette: ['#1e3a5f', '#22c55e', '#dcfce7'], art: 'bpla_drone_net',
    quote: 'Сетка оказалась очень серьёзного уровня. Дрон даже не успел возразить.'
  },
  {
    id: 'special_amur', name: 'Белый амур в медхалате', category: 'special', rarity: 'trophy',
    minKg: 8, maxKg: 15, dealMln: [6, 12], fight: 0.62,
    palette: ['#0284c7', '#f8fafc', '#e0f2fe'], art: 'med_coat_fish',
    quote: 'Стерильный, отглаженный, идеального кроя. Явно из хорошей коллекции спецодежды.'
  },
  {
    id: 'special_corp', name: 'Неразговорчивый осётр', category: 'special', rarity: 'rare',
    minKg: 7, maxKg: 12, dealMln: [4, 9], fight: 0.64,
    palette: ['#312e81', '#f59e0b', '#eef2ff'], art: 'corp_vip',
    quote: 'Говорит мало, решает много. Кажется, вы уже встречались — на том самом корпоративе.'
  },

  // --- Находки со дна ---
  {
    id: 'trash_tz', name: 'Бутылка с ТЗ из Москвы', category: 'trash', rarity: 'snag',
    minKg: 0.4, maxKg: 0.8, dealMln: [0, 0], fight: 0.2,
    palette: ['#7d6b5d', '#86c5a4', '#f4ece6'], art: 'snag_bottle',
    quote: 'Отправлено три недели назад с пометкой «срочно». Внутри — версия v19_final_final2.'
  },
  {
    id: 'trash_ozon', name: 'Посылка без описи', category: 'trash', rarity: 'snag',
    minKg: 0.5, maxKg: 1.2, dealMln: [0.2, 0.6], fight: 0.24,
    palette: ['#005bff', '#93c5fd', '#eff6ff'], art: 'snag_box',
    quote: 'Внутри что-то очень перспективное. Как минимум один человек в офисе в этом уверен.'
  },
  {
    id: 'trash_desk', name: 'Коряга «Рабочий стол»', category: 'trash', rarity: 'snag',
    minKg: 1.5, maxKg: 3, dealMln: [0, 0], fight: 0.3,
    palette: ['#78350f', '#fef3c7', '#fffbeb'], art: 'snag_desk',
    quote: 'Под слоем бумаг удалось разглядеть клавиатуру. Владелец уверяет, что у него всё по системе.'
  },
  {
    id: 'trash_cup', name: 'Стаканчик из-под кофе', category: 'trash', rarity: 'snag',
    minKg: 0.1, maxKg: 0.3, dealMln: [0, 0], fight: 0.16,
    palette: ['#78350f', '#fbbf24', '#fef3c7'], art: 'snag_coffee',
    quote: 'Ещё тёплый. Хозяин, видимо, только что ушёл на тренировку.'
  }
];
