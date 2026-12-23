export const profiles = {
  self: { name: 'Я', full: 'Александра', subtitle: 'Мой профиль', avatar: 'alexandra.svg' },
  child: { name: 'Миша', full: 'Михаил', subtitle: 'Ребёнок', avatar: 'child-boy.png' },
};

export const appointments = [
  {
    id: 'clinic-request', patient: 'self', group: 'requests', type: 'doctor', title: 'Консультация врача', place: 'Клиника «Север»', date: '2026-12-08', time: '18:30', status: 'Отправлена в клинику', method: 'По телефону',
    doctor: 'Марина Владимировна Соколова', specialty: 'Терапевт', portrait: true, price: 2500, address: 'Примерный проспект, 8', landmark: 'Северная · 250 м', phone: '+7 (000) 000-00-00',
  },
  {
    id: 'checkup', patient: 'self', group: 'upcoming', type: 'lab', title: 'Заказ анализов', place: 'Лаборатория «Город»', date: '2026-12-06', time: '09:10', status: 'Подтверждена', method: 'РТЗ', pending: true,
    address: 'Примерный проспект, 12', landmark: 'Северная · 1,3 км', collectionUntil: '19:30', tests: ['Общий анализ крови', 'ТТГ', 'Свободный Т4'],
  },
  {
    id: 'telemed', patient: 'self', group: 'upcoming', type: 'online', title: 'Онлайн-консультация', specialty: 'Дерматолог', place: 'НаПоправку', date: '2026-12-04', time: '23:30', status: 'Подтверждена', method: 'Онлайн',
    listTitle: 'Консультация дерматолога', unread: 2, photo: 'doctor-tartina.png',
    doctor: 'Анна Анатольевна Тартина', portrait: true, price: 1290, created: '3 декабря 2026, 15:30',
  },
  {
    id: 'nov-lab', patient: 'self', group: 'history', type: 'lab', title: 'Заказ анализов', place: 'Лаборатория «Город»', date: '2026-11-28', time: '08:40', status: 'Результаты готовы', doc: 'nov',
    address: 'Примерный проспект, 12', landmark: 'Северная · 1,3 км', collectionUntil: '19:30', price: 4585, originalPrice: 5085, pointsUsed: 500, reward: 200,
    tests: ['Клинический анализ крови с лейкоформулой', 'Ферритин', 'Тиреотропный гормон (ТТГ)'], created: '26 ноября 2026, 09:12', reference: 'ДЕМО-62044',
  },
  { id: 'partial-lab', patient: 'self', group: 'history', type: 'lab', title: 'Заказ анализов', place: 'Лаборатория «Город»', date: '2026-12-01', time: '08:30', status: 'Часть результатов готова', doc: 'partial', labState: 'partial' },
  { id: 'no-doc-lab', patient: 'self', group: 'history', type: 'lab', title: 'Заказ анализов', place: 'Лаборатория «Город»', date: '2026-11-08', time: '10:15', status: 'Бланк не передан', labState: 'withheld' },
  {
    id: 'oct-doctor', patient: 'self', group: 'history', type: 'doctor', title: 'Приём у терапевта', place: 'Клиника «Север»', date: '2026-10-16', time: '17:45', status: 'Завершена', conclusion: true,
    doctor: 'Марина Владимировна Соколова', specialty: 'Терапевт', portrait: true, price: 2500, address: 'Примерный проспект, 8', landmark: 'Северная · 250 м', phone: '+7 (000) 000-00-00', reward: 100, created: '14 октября 2026, 09:12',
  },
  {
    id: 'telemed-past', patient: 'self', group: 'history', type: 'online', title: 'Онлайн-консультация', specialty: 'Терапевт', place: 'НаПоправку', date: '2026-11-18', time: '20:00', status: 'Завершена', method: 'Онлайн',
    listTitle: 'Консультация терапевта', doctor: 'Марина Владимировна Соколова', portrait: true, conclusion: 'conclusion-telemed', price: 1290, created: '17 ноября 2026, 12:05',
  },
  // A visit the patient made outside НаПоправку, to a clinic we cannot book: gives «Через НаПоправку» and «С онлайн-записью» something to hide.
  { id: 'external-eye', external: true, bookable: false, patient: 'self', group: 'history', type: 'doctor', title: 'Приём у офтальмолога', place: 'Городская поликлиника', date: '2026-11-24', time: '11:00', status: 'Вне НаПоправку', specialty: 'Офтальмолог' },
  { id: 'cancelled', listHidden: true, patient: 'self', group: 'history', type: 'doctor', title: 'Приём у эндокринолога', place: 'Клиника «Север»', date: '2026-09-08', time: '16:00', status: 'Отменена' },
  { id: 'child-lab', listHidden: true, patient: 'child', group: 'history', type: 'lab', title: 'Заказ анализов', place: 'Лаборатория «Город»', date: '2026-11-24', time: '09:00', status: 'Результаты готовы', doc: 'child-test' },
  { id: 'child-doctor', patient: 'child', group: 'upcoming', type: 'doctor', title: 'Приём у педиатра', place: 'Клиника «Север»', date: '2026-12-07', time: '15:30', status: 'Подтверждена', method: 'По телефону', specialty: 'Педиатр', landmark: 'Северная · 250 м' },
];

export const markers = {
  tsh: { name: 'Тиреотропный гормон', short: 'ТТГ', unit: 'мМЕ/л', range: [0.4, 4], group: 'Гормоны', about: 'ТТГ регулирует работу щитовидной железы. Результат обычно оценивают вместе с другими биомаркерами и симптомами.' },
  ferritin: { name: 'Ферритин', short: 'Ферритин', unit: 'мкг/л', range: [15, 150], group: 'Биохимия крови', about: 'Ферритин отражает запасы железа. На его уровень также может влиять воспаление.' },
  hb: { name: 'Гемоглобин', short: 'Гемоглобин', unit: 'г/л', range: [120, 150], group: 'Общий анализ крови', about: 'Гемоглобин — белок эритроцитов, который переносит кислород.' },
  wbc: { name: 'Лейкоциты', short: 'Лейкоциты', unit: '×10⁹/л', range: [4, 10], group: 'Общий анализ крови', about: 'Лейкоциты — клетки иммунной системы.' },
  rbc: { name: 'Эритроциты', short: 'Эритроциты', unit: '×10¹²/л', range: [3.8, 5.2], group: 'Общий анализ крови', about: 'Эритроциты переносят кислород с помощью гемоглобина.' },
};

// ТЗ, «Референсные значения»: shown next to the lab norm when clinical guidelines differ from it noticeably.
// DRAFT: the wording is to be approved by the medical editor.
export const clinicalNotes = {
  ferritin: { min: 30, text: 'При лечении железодефицитной анемии запасы железа считают восстановленными, когда ферритин выше 30 мкг/л.', source: ['Железодефицитная анемия, 2024', 'https://pravo.ppt.ru/klinicheskie-rekomendatsii/304562'] },
};
// ТЗ, «Справочная информация». DRAFT texts compiled from the listed sources, to be approved by the medical editor.
// The articles are published ones from blog.napopravku.ru.
const article = {
  thyroid: ['Проверить щитовидную железу: как, когда, а главное — зачем?', 'https://blog.napopravku.ru/proverit-shhitovidnuju-zhelezu-kak-kogda-a-glavnoe-zachem/'],
  iron: ['Как и зачем принимать железо?', 'https://blog.napopravku.ru/kak-i-zachem-prinimat-zhelezo/'],
  blood: ['Что можно определить по анализу крови?', 'https://blog.napopravku.ru/kakie-bolezni-mozhno-opredelit-po-analizu-krovi/'],
};
export const markerGuide = {
  tsh: {
    high: 'Чаще всего щитовидная железа вырабатывает мало гормонов. Временно ТТГ повышается после тяжёлой болезни и из-за некоторых лекарств, например амиодарона и препаратов лития.',
    low: 'Чаще всего щитовидная железа вырабатывает слишком много гормонов. ТТГ снижается и при беременности, особенно в первые три месяца, и при тяжёлых болезнях.',
    articles: [article.thyroid],
    sources: [['Клинические рекомендации «Гипотиреоз», 2024', 'https://endoinfo.ru/guidelines/gipotireoz_0.pdf'], ['MedlinePlus', 'https://medlineplus.gov/lab-tests/tsh-thyroid-stimulating-hormone-test/']],
  },
  ferritin: {
    high: 'Воспаление, болезни печени, ожирение, злоупотребление алкоголем, избыток железа в организме.',
    low: 'Не хватает железа. Риск выше при обильных менструациях, беременности, низком весе и плохом всасывании пищи.',
    articles: [article.iron],
    sources: [['MedlinePlus', 'https://medlineplus.gov/lab-tests/ferritin-blood-test/']],
  },
  hb: {
    high: 'Обезвоживание, курение, жизнь в горах, болезни лёгких и сердца, апноэ сна. Реже болезни крови.',
    low: 'Анемия: например, не хватает железа или витамина B12 либо была потеря крови. Ещё гемоглобин снижается при болезнях печени и других болезнях.',
    articles: [article.blood, article.iron],
    sources: [['MedlinePlus', 'https://medlineplus.gov/lab-tests/hemoglobin-test/']],
  },
  wbc: {
    high: 'Инфекция, воспаление, аллергия, стресс, курение, беременность, некоторые лекарства. Реже болезни крови.',
    low: 'Аутоиммунные болезни, некоторые инфекции, болезни костного мозга, печени и селезёнки, химиотерапия.',
    articles: [article.blood],
    sources: [['MedlinePlus', 'https://medlineplus.gov/lab-tests/white-blood-count-wbc/']],
  },
  rbc: {
    high: 'Обезвоживание, жизнь в горах, болезни лёгких и сердца, апноэ сна. Реже болезни крови.',
    low: 'Анемия, потеря крови, беременность, недостаточное питание, болезни почек.',
    articles: [article.blood],
    sources: [['MedlinePlus', 'https://medlineplus.gov/lab-tests/red-blood-cell-rbc-count/']],
  },
};

const row = (key, value, extra = {}) => ({ key, value, ...extra });
export const reports = [
  { id: 'nov', patient: 'self', date: '2026-11-28', source: 'Лаборатория «Город»', title: 'Анализы от 28 ноября', appointment: 'nov-lab', status: 'ready', rows: [row('tsh', 4.62), row('hb', 131), row('rbc', 4.3), row('wbc', 6.1, { doubt: true }), row('ferritin', 38)] },
  { id: 'partial', patient: 'self', date: '2026-12-01', source: 'Лаборатория «Город»', title: 'Ферритин', appointment: 'partial-lab', status: 'processing', rows: [row('ferritin', 40)] },
  { id: 'manual-dec', patient: 'self', date: '2026-12-02', source: 'Ручная загрузка', title: 'Биохимия крови', status: 'processing', rows: [row('ferritin', 41)] },
  { id: 'oct', patient: 'self', date: '2026-10-16', source: 'Ручная загрузка', title: 'ТТГ и ферритин', status: 'ready', rows: [row('tsh', 3.24), row('ferritin', 31)] },
  { id: 'aug', patient: 'self', date: '2026-08-12', source: 'Лаборатория «Город»', title: 'Тиреотропный гормон (ТТГ)', status: 'ready', rows: [row('tsh', 2.71)] },
  { id: 'jul', patient: 'self', date: '2026-07-07', source: 'Ручная загрузка', title: 'Тиреотропный гормон (ТТГ)', status: 'ready', rows: [row('tsh', 2.28)] },
  { id: 'may', patient: 'self', date: '2026-05-22', source: 'Лаборатория «Город»', title: 'Тиреотропный гормон (ТТГ)', status: 'ready', rows: [row('tsh', 3.38)] },
  { id: 'feb', patient: 'self', date: '2026-02-10', source: 'Лаборатория «Город»', title: 'Тиреотропный гормон (ТТГ)', status: 'ready', rows: [row('tsh', 2.52)] },
  { id: 'old', patient: 'self', date: '2025-10-19', source: 'Лаборатория «Город»', title: 'Тиреотропный гормон (ТТГ)', status: 'ready', rows: [row('tsh', 2.11)] },
  { id: 'unknown', patient: 'self', date: '', source: 'Ручная загрузка', title: 'ТТГ · дата не указана', status: 'ready', rows: [row('tsh', 3.09)] },
  { id: 'different', patient: 'self', date: '2026-07-20', source: 'Ручная загрузка', title: 'ТТГ · другой метод', status: 'ready', rows: [row('tsh', 0.32, { unit: 'нг/мл', incomparable: true })] },
  { id: 'chat-cbc', patient: 'self', date: '2026-11-18', source: 'Чат с терапевтом', title: 'Общий анализ крови', appointment: 'telemed-past', status: 'ready', rows: [row('hb', 129), row('rbc', 4.4), row('wbc', 5.8)] },
  { id: 'child-test', patient: 'child', date: '2026-11-24', source: 'Лаборатория «Город»', title: 'Общий анализ крови', appointment: 'child-lab', status: 'ready', rows: [row('hb', 128, { range: [110, 145] }), row('wbc', 7.2, { range: [5, 14.5] })] },
];

export const documents = {
  // Three conclusions, one for each priority of the main button (ТЗ 4530864129): basket, in-person doctor, procedures.
  'conclusion-telemed': {
    category: 'conclusion', title: 'Заключение терапевта', date: '2026-11-18', source: 'Онлайн-консультация', type: 'Заключение', appointment: 'telemed-past', patient: 'self', doctor: 'Марина Владимировна Соколова',
    complaints: 'Слабость и боль в горле.',
    advice: ['Сдать назначенные анализы.', 'Показаться ЛОРу на очном приёме.', 'Если станет хуже, обратиться к врачу раньше.'],
    // [название, цена, есть ли в городе]
    tests: [['Общий анализ крови', 690, true], ['Ферритин', 600, true], ['Антитела к коронавирусу, IgG', 1000, false]],
    visit: { title: 'Приём ЛОРа', to: 'ЛОРу' },
  },
  conclusion: {
    category: 'conclusion', title: 'Заключение терапевта', date: '2026-10-16', source: 'Клиника «Север»', type: 'Заключение', appointment: 'oct-doctor', patient: 'self', doctor: 'Марина Владимировна Соколова',
    complaints: 'Плановый осмотр.',
    advice: ['Проконсультироваться у эндокринолога.', 'Повторный осмотр через год.'],
    visit: { title: 'Приём эндокринолога', to: 'эндокринологу' },
  },
  'conclusion-neuro': {
    category: 'conclusion', title: 'Заключение невролога', date: '2026-08-20', source: 'Клиника «Север»', type: 'Заключение', patient: 'self', doctor: 'Павел Сергеевич Орлов',
    complaints: 'Напряжение в шее после работы за компьютером.',
    advice: ['Пройти курс массажа.', 'Делать перерывы в работе за компьютером.'],
    procedures: [['Массаж шейно-воротниковой зоны', '10 сеансов']],
  },
  document: { title: 'Выписка из медицинской карты', date: '2026-10-10', source: 'Добавлено вручную', type: 'Документ', patient: 'self' },
  exam: { title: 'ЭКГ в покое', date: '2026-09-17', source: 'Клиника «Север»', type: 'Результат обследования', patient: 'self' },
};

// «Дневники» (Artem 2026-12-23): the patient's own measurements, newest first.
export const diaryTypes = {
  pressure: { title: 'Давление', unit: 'мм рт. ст.', placeholder: '120/80', pattern: '[0-9]{2,3}/[0-9]{2,3}', hint: 'Верхнее и нижнее через дробь' },
  weight: { title: 'Вес', unit: 'кг', placeholder: '62,5', pattern: '[0-9]{1,3}([.,][0-9])?', hint: 'Лучше утром, до еды' },
  sugar: { title: 'Сахар', unit: 'ммоль/л', placeholder: '5,1', pattern: '[0-9]{1,2}([.,][0-9])?', hint: 'По глюкометру' },
};
export const diaries = {
  self: { pressure: [['2026-12-03', '118/76'], ['2026-12-01', '122/80'], ['2026-11-28', '119/78']], weight: [['2026-12-01', '62,4'], ['2026-11-15', '62,9']] },
};
