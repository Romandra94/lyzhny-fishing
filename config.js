// Подарок для Дмитрия Киндера от команды «Второй смены» (Санкт-Петербург)
// Трофеи — это рыбы и находки с лёгкими дружескими отсылками к нашей жизни, а не «ловля людей».

window.DEFAULT_CONFIG = {
  bossName: 'Дмитрия Киндера',
  companyName: '«Вторая смена» • СПб',
  greetingTitle: 'Рыбалка с крыши',
  greetingText: 'Шеф, сегодня у тебя одна задача — поймать рыбу. Срок, как обычно, вчера. Всё остальное мы взяли на себя. Хорошего клёва!'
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
    center: [-1, 30],
    weights: { fish: 2.6, trash: 1.6, school: 0.6, tender: 0.4, special: 0.7 }
  },
  {
    id: 'school_gate',
    name: 'Бухта «Вторая смена»',
    shortName: 'Бухта смены',
    depthM: 5.5,
    hint: 'Здесь всплывают истории из офиса',
    uMin: -72, uMax: 58, vMin: 44, vMax: 122,
    center: [8, 83],
    weights: { school: 2.8, fish: 1.4, tender: 1.5, special: 0.8, trash: 0.6 }
  },
  {
    id: 'stadium',
    name: 'У стадиона',
    shortName: 'Стадион',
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
    center: [-65, 211],
    weights: { tender: 2.8, special: 2.4, school: 1.6, fish: 1.0, trash: 0.4 }
  },
  {
    id: 'towers_yard',
    name: 'Камыши у башен на Мебельной',
    shortName: 'У башен',
    depthM: 3.8,
    hint: 'Коряги и камыши — осторожно, зацепы',
    uMin: -165, uMax: -72, vMin: 44, vMax: 175,
    center: [-101, 110],
    weights: { trash: 2.0, fish: 2.0, special: 1.2, school: 0.7, tender: 0.6 }
  }
];

// === Удилища ===
window.RODS = [
  {
    id: 'rod_start', name: 'Спиннинг «Из наличия»', short: 'Старт', icon: '🪵',
    color: 0x2a3542, tipColor: 0xff4d4f, staminaDrain: 1.0, reelPower: 1.0, jerkPower: 1.0,
    desc: 'Нашёлся на складе. По накладной числится как удлинитель.'
  },
  {
    id: 'rod_smena', name: 'Спиннинг «Вторая смена»', short: 'Спиннинг', icon: '🎣',
    color: 0x164e63, tipColor: 0x38bdf8, staminaDrain: 1.2, reelPower: 1.15, jerkPower: 1.2,
    desc: 'Фирменный. Рыба устаёт быстрее, катушка резвее.'
  },
  {
    id: 'rod_prolab', name: 'Карбон «ProLab»', short: 'Карбон', icon: '⚙️',
    color: 0x7f1d1d, tipColor: 0xfbbf24, staminaDrain: 1.4, reelPower: 1.3, jerkPower: 1.6,
    desc: 'Костя из ProLab дал на испытания. Вернуть с отзывом и парой килограммов судака.'
  },
  {
    id: 'rod_vchera', name: 'Удилище «Вчера»', short: '«Вчера»', icon: '👑',
    color: 0x422006, tipColor: 0xfde047, staminaDrain: 1.65, reelPower: 1.45, jerkPower: 1.9,
    desc: 'Для тех, кому результат нужен был ещё вчера. Рыба это чувствует.'
  }
];

// === Лески и сетки ===
window.LINES = [
  {
    id: 'line_start', name: 'Леска «Скрепка»', short: 'Скрепка', icon: '🧵',
    strength: 1.0, snagDodge: 0.0,
    desc: 'Держится на энтузиазме и честном слове.'
  },
  {
    id: 'line_budget', name: 'Плетёнка «До копейки»', short: 'Плетёнка', icon: '📊',
    strength: 1.25, snagDodge: 0.15,
    desc: 'Прочность рассчитана на десять лет вперёд и сходится до копейки.'
  },
  {
    id: 'line_med', name: 'Шнур «Медтекстиль»', short: 'Медшнур', icon: '🩺',
    strength: 1.5, snagDodge: 0.35,
    desc: 'Из того же материала, что хорошая спецодежда. Реже цепляется за ветки.'
  },
  {
    id: 'line_net', name: 'Сетка «Анти-БПЛА»', short: 'Сетка', icon: '🕸️',
    strength: 1.85, snagDodge: 0.55,
    desc: 'Промышленного класса. Если дрон не уйдёт, то и рыба тоже.'
  }
];

// === Наживки ===
window.BAITS = [
  {
    id: 'kp', name: 'КП', icon: '📄', infinite: true,
    desc: 'Коммерческое предложение. Клюют все понемногу.',
    bonus: { fish: 1.2, school: 1.0, tender: 0.9, special: 0.8, trash: 1.0 },
    trophyBoost: 1.0
  },
  {
    id: 'coffee', name: 'Кофе навынос', short: 'Кофе', icon: '☕', infinite: true,
    desc: 'Аромат разносится по двору. Местная рыба обожает перерывы.',
    bonus: { fish: 2.4, school: 0.7, tender: 0.6, special: 0.8, trash: 0.8 },
    trophyBoost: 1.2
  },
  {
    id: 'ozon', name: 'Посылка Ozon', short: 'Ozon', icon: '📦', infinite: true,
    desc: 'Рома выбрал по отзывам. Приманивает спецпроекты.',
    bonus: { special: 2.6, fish: 1.2, tender: 1.1, school: 0.8, trash: 0.9 },
    trophyBoost: 1.35
  },
  {
    id: 'insider', name: 'Свой чат', short: 'Чат', icon: '💬', startCount: 4,
    desc: 'Чат сопровождения. Здесь о крупных контрактах узнают раньше рыбы.',
    bonus: { school: 3.0, tender: 2.4, fish: 0.7, special: 0.9, trash: 0.3 },
    trophyBoost: 1.6
  },
  {
    id: 'vchera', name: '«Надо вчера»', short: 'Вчера', icon: '🔥', startCount: 2,
    desc: 'Самая мотивирующая наживка в компании. Крупная рыба не может отказать.',
    bonus: { tender: 3.2, school: 2.6, special: 2.4, fish: 1.0, trash: 0.1 },
    trophyBoost: 2.4
  }
];

// === Помехи во время вываживания (мешают, кнопок «упростить» нет) ===
window.FIGHT_HAZARDS = [
  { id: 'wind', title: '🌬️ Сквозняк из отдела продаж', sub: 'Прикрой окно, пока леску не натянуло.', btnText: 'Закрыть [E]' },
  { id: 'gull', title: '🐦 Чайка тащит Пашин круассан', sub: 'Спаси завтрак, пока чайка не села на леску.', btnText: 'Отогнать [E]' },
  { id: 'call', title: '📞 Рома звонит. «Смотри, что на Ozon!»', sub: 'Если ответить, подмотка замедлится.', btnText: 'Перезвоню [E]' },
  { id: 'bell', title: '🔔 Дима записывает голосовое…', sub: 'Рыба услышит «есть задачка» и рванёт!', btnText: 'Без звука [E]' },
  { id: 'left', title: '➡️ Рыба уходит к стадиону', sub: 'Наклони удочку влево, иначе уйдёт!', btnText: '⬅️ Влево [A]', key: 'KeyA', altKey: 'ArrowLeft' },
  { id: 'right', title: '⬅️ Рыба уходит в камыши', sub: 'Наклони удочку вправо!', btnText: '➡️ Вправо [D]', key: 'KeyD', altKey: 'ArrowRight' }
];

// === Редкие бонусы: появляются только в тяжёлом бою с трофеем/легендой ===
window.FIGHT_BONUSES = [
  {
    id: 'veteran', title: '🧔 Антон узнал рыбу по почерку', sub: 'Опыт не пропьёшь — рыба быстрее выдохнется.',
    btnText: '👂 Послушать [E]', toast: '🧔 Совет сработал — рыба заметно устала.'
  },
  {
    id: 'espresso', title: '☕ Паша поделился кофе. Отметь дату!', sub: 'На 6 секунд катушка крутится заметно бодрее.',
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
  school: { label: 'Из жизни офиса', icon: '📎' },
  tender: { label: 'Контракт', icon: '💼' },
  special: { label: 'Спецпроект', icon: '🕸️' },
  trash: { label: 'Находка', icon: '🪝' }
};

// === Каталог: рыбы и находки с лёгкими отсылками ===
window.CATCH_CATALOG = [
  // --- Обитатели бухты ---
  {
    id: 'fish_som', name: 'Сом со стажем', category: 'fish', rarity: 'trophy',
    minKg: 11, maxKg: 18, dealMln: [4, 8], fight: 0.78,
    palette: ['#3d2c2e', '#a07850', '#f5ebe0'], art: 'som_beard',
    quote: '— Антон, а как раньше ловили без эхолота? — Да так же. Звонили мне.',
    stories: ['Сом узнал Антона и сам полез в садок. Они ещё первый прайс вместе согласовывали.'],
    buff: { type: 'tired_fish', text: '🧔 Опыт передаётся: следующий соперник устанет быстрее.' }
  },
  {
    id: 'fish_korushka', name: 'Корюшка «Сопровождение»', category: 'fish', rarity: 'common',
    minKg: 1.2, maxKg: 2.8, dealMln: [0.6, 1.4], fight: 0.32,
    palette: ['#7aa3b8', '#d7e7ef', '#ffffff'], art: 'korushka',
    quote: 'Пока ты выбирал наживку, Вика сделала КП, Лена — договор, Катя нашла машину, а Коля спросил, кто примет рыбу в 15:00.',
    stories: ['У этой стайки четыре хвоста и один общий вопрос. Как мы ухитрились вчера отгрузить то, что нам прислали сегодня?']
  },
  {
    id: 'fish_clean', name: 'Зеркальный карп «До блеска»', category: 'fish', rarity: 'rare', featured: true,
    minKg: 3, maxKg: 6, dealMln: [1.5, 3], fight: 0.57,
    palette: ['#007f91', '#69e4cd', '#f0fdfa'], art: 'clean_carp',
    quote: 'Дима провёл пальцем по столу. Карп молча вылез из аквариума, взял тряпку и пошёл показывать, как надо.',
    stories: ['Дима сказал, что хочет видеть своё отражение в каждом столе. Рома положил на свой зеркального карпа.']
  },
  {
    id: 'fish_janina', name: 'Судак по-польски «Пани Янина»', category: 'fish', rarity: 'common', featured: true,
    minKg: 1.5, maxKg: 4, dealMln: [1, 2.5], fight: 0.36,
    palette: ['#8e4071', '#ffb2a1', '#fff0d9'], art: 'janina',
    quote: 'Судак выучил для Яны две фразы по-польски. «Dzień dobry, pani Janino!» и «Это вам цветы». Вторую от волнения сказал по-русски.',
    stories: ['Яна пожелала Диме хорошего клёва. Судак приплыл сам, привёл друзей и уточнил, куда потом отправить фото для Яны.']
  },
  {
    id: 'fish_tsars', name: 'Царские осетры «Николай I и Николай II»', category: 'fish', rarity: 'trophy', featured: true,
    minKg: 12, maxKg: 24, dealMln: [9, 18], fight: 0.76,
    palette: ['#503684', '#ba91ea', '#fff4bf'], art: 'tsars',
    quote: '«Коля, подстрахуй!» — крикнул Дима с крыши. На берег вышли сразу два государя. Один держал удочку, второй издал указ, чтобы клевало.',
    stories: ['На вопрос «Кто у нас сегодня за главного?» Николай Первый кивнул на Николая Второго. Николай Второй молча показал на крышу.']
  },
  {
    id: 'fish_surprise', name: 'Щука «Сейчас я вас…»', category: 'fish', rarity: 'rare', featured: true,
    minKg: 5, maxKg: 9, dealMln: [3, 6], fight: 0.63,
    palette: ['#175050', '#85bb56', '#f5fbbd'], art: 'surprise',
    quote: '— Так, коллеги, сейчас я вас… обрадую. Есть задачка! Пока Дима держал паузу, Паша успел сварить кофе, а Рома — закрыть Ozon.',
    stories: ['Щука пообещала исполнить три Диминых желания. К концу планёрки у неё было семнадцать задач и свой пропуск во «Вторую смену».']
  },
  {
    id: 'fish_spy', name: 'Рыба-шпион «Агент 007 чатов»', category: 'fish', rarity: 'rare', featured: true,
    minKg: 2, maxKg: 5, dealMln: [2, 4], fight: 0.55,
    palette: ['#102038', '#527695', '#beeeff'], art: 'spy',
    quote: 'У нас с секретностью строго. Файл отправили в один мессенджер, пароль — в другой. В третьем уже неделю выясняют, где первые два.',
    stories: ['Агент внедрился во все семь рабочих чатов. «Ребят, а где мы в итоге общаемся?» — спросил он через месяц во всех семи.']
  },
  {
    id: 'fish_karas_coffee', name: 'Карась на двойном эспрессо', category: 'fish', rarity: 'common',
    minKg: 2, maxKg: 4, dealMln: [0.8, 1.6], fight: 0.4,
    palette: ['#0369a1', '#d6a35c', '#e0f2fe'], art: 'karas_coffee',
    quote: 'Паша сказал, что без кофе с места не сдвинется. Дима написал «В зал?». Кофе до сих пор стоит на столе.',
    stories: ['Рома с Пашей поспорили, сколько весит карась. Взвесили. Теперь спорят, с кружкой или без.'],
    buff: { type: 'strong_line', text: '☕ В следующем бою катушка закрутится быстрее.' }
  },
  {
    id: 'fish_ersh', name: 'Ёрш «Опытный образец»', category: 'fish', rarity: 'rare',
    minKg: 2.5, maxKg: 5, dealMln: [1.5, 3.5], fight: 0.72,
    palette: ['#7f1d1d', '#3b3b3b', '#fef2f2'], art: 'ersh_prolab',
    quote: 'Костя из ProLab попросил не выпускать ерша. Это пока единственный экземпляр, у которого все размеры по чертежу.',
    stories: ['В ProLab спросили, зачем ершу столько иголок. Костя открыл переписку. На каждую нашлось отдельное «а можно ещё вот тут?».']
  },
  {
    id: 'fish_gold_budget', name: 'Карась «Бюджет-2036»', category: 'fish', rarity: 'trophy',
    minKg: 4, maxKg: 8, dealMln: [5, 9], fight: 0.58,
    palette: ['#b45309', '#fde047', '#fffbeb'], art: 'gold_budget',
    quote: 'Нина попросила отпустить карася. По её расчётам, в 2036-м он нам нужен на два килограмма тяжелее.',
    stories: ['Нашли на дне копейку. Нина выдохнула. Теперь сходится даже ноябрь 2034-го.']
  },
  {
    id: 'fish_pixel', name: 'Окунь из Блокселя', category: 'fish', rarity: 'common',
    minKg: 0.8, maxKg: 2.5, dealMln: [0.5, 1.2], fight: 0.3,
    palette: ['#06b6d4', '#f472b6', '#ecfeff'], art: 'pixel_fish',
    quote: 'Кристина показала, как собрать рыбку из кубиков. Через час рыбка собрала удочку и сидела на другом берегу.',
    stories: ['В Блокселе добавили окуню один пиксель. В отделе продаж уже спрашивают, с какого числа доступна версия PRO.']
  },
  {
    id: 'fish_karp_startup', name: 'Карп «Есть идея»', category: 'fish', rarity: 'rare',
    minKg: 4, maxKg: 9, dealMln: [1.5, 4], fight: 0.52,
    palette: ['#1d4ed8', '#ec4899', '#eff6ff'], art: 'karp_startup',
    quote: 'Рома закинул удочку насчёт лаборатории косметики. Вытащил карпа. Через минуту у карпа был свой крем для сухой чешуи.',
    stories: ['Паша спросил Рому, кто будет покупать крем для рыб. Рома молча развернул ноутбук. На Ozon уже три отзыва.']
  },
  {
    id: 'fish_nalim', name: 'Налим «На складе есть»', category: 'fish', rarity: 'common',
    minKg: 3, maxKg: 6, dealMln: [1, 2.2], fight: 0.44,
    palette: ['#4b7a5a', '#d8c27a', '#eef5ea'], art: 'zavhoz',
    quote: 'Нашёл на дне коробку с надписью «Оставить здесь, чтобы не потерять».',
    stories: ['Пока налима искали на складе, он сам провёл инвентаризацию. Не хватает одного налима.']
  },
  {
    id: 'fish_shchuka', name: 'Щука «В режиме правок»', category: 'fish', rarity: 'rare',
    minKg: 5, maxKg: 10, dealMln: [2, 4.5], fight: 0.62,
    palette: ['#3f6212', '#a3e635', '#f7fee7'], art: 'shchuka_pointer',
    quote: 'Из Москвы пришла последняя версия ТЗ. Щука сравнила с первой. В первой ей больше нравилась запятая.',
    stories: ['Попросили уточнить длину щуки. Москва прислала два варианта. С хвостом и с приложением на 46 листах.']
  },
  {
    id: 'fish_lesh', name: 'Лещ «Ромин стол»', category: 'fish', rarity: 'common',
    minKg: 3, maxKg: 7, dealMln: [1, 2.5], fight: 0.46,
    palette: ['#8d6346', '#d8a47f', '#f7efe8'], art: 'desk_carp',
    quote: 'Рома уверяет, что на столе всё по порядку. Лещ из нижнего слоя подтвердил. Там сейчас среда.',
    stories: ['На столе у Ромы нашли свободное место. Паша поставил туда кофе. Теперь ищут кофе.']
  },

  // --- Офисные находки ---
  {
    id: 'school_key', name: 'Ключ от офиса', category: 'school', rarity: 'legend',
    minKg: 6, maxKg: 9, dealMln: [16, 30], fight: 0.9,
    palette: ['#b45309', '#fde047', '#fffbeb'], art: 'golden_key',
    quote: 'Открывает офис в субботу. Дима, давай просто посмотрим на него и отпустим?',
    stories: ['Наконец-то нашёлся ключ от офиса. Осталось узнать, кто вчера закрыл его изнутри и до сих пор делает КП.']
  },
  {
    id: 'school_pass', name: 'Пропуск «Свой человек»', category: 'school', rarity: 'trophy',
    minKg: 0.5, maxKg: 1.5, dealMln: [5, 10], fight: 0.56,
    palette: ['#0f766e', '#38bdf8', '#e6fffa'], art: 'office_pass',
    quote: 'Для входа во «Вторую смену» приложи пропуск. Для выхода после шести приложи усилие.',
    stories: ['Охрана спросила, из какой вы смены. Ответили честно. Велели приходить после обеда.'],
    buff: { type: 'lucky_cast', text: '💬 Дружеская наводка: следующий заброс — двойной шанс на трофей.' }
  },
  {
    id: 'school_diary', name: 'Ежедневник «На вчера»', category: 'school', rarity: 'common',
    minKg: 0.3, maxKg: 0.6, dealMln: [0.3, 0.8], fight: 0.22,
    palette: ['#52796f', '#cad2c5', '#eef4f0'], art: 'snag_diary',
    quote: 'В ежедневнике Марины между вторником и средой появился ещё один день. Дима уже занял его до обеда.',
    stories: ['У Димы в календаре всего два срока. «Вчера» и «А что, ещё не сделали?»']
  },

  // --- Контракты ---
  {
    id: 'tender_beluga', name: 'Белуга «Вторая смена»', category: 'tender', rarity: 'legend',
    minKg: 25, maxKg: 40, dealMln: [38, 68], fight: 0.96,
    palette: ['#be123c', '#ffd24c', '#fff4cc'], art: 'whale_team',
    quote: 'Тянули всем офисом. Даже Рома с Пашей впервые за день тянули в одну сторону.',
    stories: ['Дима попросил вытащить что-нибудь крупное. Ребята из сопровождения на всякий случай подогнали фуру.']
  },
  {
    id: 'tender_osetr', name: 'Осётр «ТЗ без правок»', category: 'tender', rarity: 'legend',
    minKg: 15, maxKg: 25, dealMln: [15, 28], fight: 0.88,
    palette: ['#b57b14', '#ffe169', '#fffbe0'], art: 'golden_seal',
    quote: 'Увидев первое в истории ТЗ без правок, в офисе минуту молчали. Потом из Москвы пришло «Коллеги, прошлое письмо удалите».',
    stories: ['ТЗ согласовано с первого раза. Сопровождение сделало скриншот. Для внуков.']
  },
  {
    id: 'tender_skat', name: 'Скат «На весь экран»', category: 'tender', rarity: 'trophy',
    minKg: 10, maxKg: 17, dealMln: [7, 13], fight: 0.7,
    palette: ['#1d3557', '#4cc9f0', '#e0f7ff'], art: 'panel_ray',
    quote: 'На панели в 86 дюймов наконец поместился весь список дел Марины. По ширине.',
    stories: ['Скат умеет показывать презентации. Паша уже включил футбол, а Рома пытается подключить к нему Ozon.']
  },
  {
    id: 'tender_sazan', name: 'Сазан «Лаборатория красоты»', category: 'tender', rarity: 'rare',
    minKg: 6, maxKg: 11, dealMln: [4, 8], fight: 0.58,
    palette: ['#2a9d8f', '#e9c46a', '#e8fbf8'], art: 'lab_fish',
    quote: 'По документам приехал набор для опытов. Рома первым делом проверил, можно ли в нём варить бальзам для губ.',
    stories: ['У сазана чешуя блестит так, что Рома попросил пока не жарить. Нужна фотография «после».']
  },

  // --- Спецпроекты ---
  {
    id: 'special_drone', name: 'Дрон в сетке', category: 'special', rarity: 'legend',
    minKg: 8, maxKg: 14, dealMln: [22, 42], fight: 0.86,
    palette: ['#1e3a5f', '#22c55e', '#dcfce7'], art: 'bpla_drone_net',
    quote: 'Дима попросил взять на рыбалку сеточку. Привезли на двух фурах. Спрашивают, куда выгружать вторую.',
    stories: ['Сетка прошла испытания. Поймали дрон, два мяча и пакет с обедом, который Паша заказал на крышу.']
  },
  {
    id: 'special_amur', name: 'Белый амур в халате', category: 'special', rarity: 'trophy',
    minKg: 8, maxKg: 15, dealMln: [6, 12], fight: 0.62,
    palette: ['#0284c7', '#f8fafc', '#e0f2fe'], art: 'med_coat_fish',
    quote: 'Дима попросил снять мерки с амура. Теперь в каталоге медодежды есть размер XL с прорезями для плавников.',
    stories: ['В кармане халата нашли визитку с корпоратива. Так вот кто весь вечер говорил, что тоже работает у Димы!']
  },
  {
    id: 'special_corp', name: 'Осётр с корпоратива', category: 'special', rarity: 'rare',
    minKg: 7, maxKg: 12, dealMln: [4, 9], fight: 0.64,
    palette: ['#312e81', '#f59e0b', '#eef2ff'], art: 'corp_vip',
    quote: 'Весь вечер болтали как старые друзья. Утром выяснилось, что оба ждали, когда второй первым назовёт своё имя.',
    stories: ['По халату — медик. По сетке — рыбак. По тому, как обнял Диму, — точно наш.']
  },

  // --- Находки со дна ---
  {
    id: 'trash_tz', name: 'Письмо из Москвы', category: 'trash', rarity: 'snag',
    minKg: 0.4, maxKg: 0.8, dealMln: [0, 0], fight: 0.2,
    palette: ['#7d6b5d', '#86c5a4', '#f4ece6'], art: 'snag_bottle',
    quote: 'Бутылка с ТЗ доплыла из Москвы раньше письма с тем же ТЗ.',
    stories: ['Внутри файл «Финал_точно_этот_19». Вдалеке показался целый плот из бутылок.']
  },
  {
    id: 'trash_ozon', name: 'Коробка с Ozon', category: 'trash', rarity: 'snag',
    minKg: 0.5, maxKg: 1.2, dealMln: [0.2, 0.6], fight: 0.24,
    palette: ['#005bff', '#93c5fd', '#eff6ff'], art: 'snag_box',
    quote: 'Паша спросил, зачем нам сто поплавков. Рома показал, сколько мы сэкономили на доставке.',
    stories: ['В коробке ещё одна коробка. Рома просит не выбрасывать. Это две разные позиции.']
  },
  {
    id: 'trash_desk', name: 'Раскопки на столе', category: 'trash', rarity: 'snag',
    minKg: 1.5, maxKg: 3, dealMln: [0, 0], fight: 0.3,
    palette: ['#78350f', '#fef3c7', '#fffbeb'], art: 'snag_desk',
    quote: 'Под тремя прайсами обнаружен Ромин блокнот. На первой странице написано «Купить блокнот».',
    stories: ['Паша с Ромой договорились провести на столе границу. Искали линейку. Нашли три образца крема и договорились на глаз.']
  },
  {
    id: 'trash_cup', name: 'Стаканчик «Ещё один»', category: 'trash', rarity: 'snag',
    minKg: 0.1, maxKg: 0.3, dealMln: [0, 0], fight: 0.16,
    palette: ['#78350f', '#fbbf24', '#fef3c7'], art: 'snag_coffee',
    quote: 'На стакане написано «Павел». На дне — «Павел, мы закрываемся».',
    stories: ['У кофемашины закончилась вода. Паша смотрит на разлив. Дима, останови его.']
  }
];
