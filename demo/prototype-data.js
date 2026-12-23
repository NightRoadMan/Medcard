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
    id: 'checkup', bookable: true, patient: 'self', group: 'upcoming', type: 'lab', title: 'Заказ анализов', place: 'Лаборатория «Город»', date: '2026-12-06', time: '09:10', status: 'Подтверждена', method: 'РТЗ', pending: true,
    address: 'Примерный проспект, 12', landmark: 'Северная · 1,3 км', collectionUntil: '19:30', tests: ['Глюкоза', 'Витамин D (25-OH)'],
  },
  {
    id: 'telemed', bookable: true, patient: 'self', group: 'upcoming', type: 'online', title: 'Онлайн-консультация', specialty: 'Дерматолог', place: 'НаПоправку', date: '2026-12-04', time: '23:30', status: 'Подтверждена', method: 'Онлайн',
    listTitle: 'Консультация дерматолога', unread: 2, photo: 'doctor-tartina.png',
    doctor: 'Анна Анатольевна Тартина', portrait: true, price: 1290, created: '3 декабря 2026, 15:30',
  },
  {
    id: 'nov-lab', bookable: true, patient: 'self', group: 'history', type: 'lab', title: 'Заказ анализов', place: 'Лаборатория «Город»', date: '2026-11-28', time: '08:40', status: 'Результаты готовы', doc: 'nov', readyAt: '2026-11-29',
    address: 'Примерный проспект, 12', landmark: 'Северная · 1,3 км', collectionUntil: '19:30', price: 4585, originalPrice: 5085, pointsUsed: 500, reward: 200,
    tests: ['Клинический анализ крови с лейкоформулой', 'Ферритин', 'Тиреотропный гормон (ТТГ)'], created: '26 ноября 2026, 09:12', reference: 'ДЕМО-62044',
  },
  { id: 'partial-lab', listHidden: true, patient: 'self', group: 'history', type: 'lab', title: 'Заказ анализов', place: 'Лаборатория «Город»', date: '2026-12-01', time: '08:30', status: 'Часть результатов готова', doc: 'partial', labState: 'partial' },
  { id: 'no-doc-lab', bookable: true, tests: ['Липидный профиль'], patient: 'self', group: 'history', type: 'lab', title: 'Заказ анализов', place: 'Лаборатория «Город»', date: '2026-11-08', time: '10:15', status: 'Бланк не передан', labState: 'withheld' },
  {
    id: 'oct-doctor', bookable: true, patient: 'self', group: 'history', type: 'doctor', title: 'Приём у терапевта', place: 'Клиника «Север»', date: '2026-10-16', time: '17:45', status: 'Завершена', conclusion: 'conclusion',
    doctor: 'Марина Владимировна Соколова', specialty: 'Терапевт', portrait: true, price: 2500, address: 'Примерный проспект, 8', landmark: 'Северная · 250 м', phone: '+7 (000) 000-00-00', reward: 100, created: '14 октября 2026, 09:12',
  },
  {
    id: 'telemed-past', bookable: true, patient: 'self', group: 'history', type: 'online', title: 'Онлайн-консультация', specialty: 'Терапевт', place: 'НаПоправку', date: '2026-12-02', time: '20:00', status: 'Завершена', method: 'Онлайн',
    listTitle: 'Консультация терапевта', doctor: 'Марина Владимировна Соколова', portrait: true, conclusion: 'conclusion-telemed', price: 1290, created: '2 декабря 2026, 19:20',
  },
  { id: 'cancelled', specialty: 'Эндокринолог', patient: 'self', group: 'history', type: 'doctor', title: 'Приём у эндокринолога', place: 'Клиника «Север»', date: '2026-09-08', time: '16:00', status: 'Отменена' },
  { id: 'child-lab', bookable: true, readyAt: '2026-11-25', tests: ['Общий анализ крови'], patient: 'child', group: 'history', type: 'lab', title: 'Заказ анализов', place: 'Лаборатория «Город»', date: '2026-11-24', time: '09:00', status: 'Результаты готовы', doc: 'child-test' },
  { id: 'child-doctor', patient: 'child', group: 'upcoming', type: 'doctor', title: 'Приём у педиатра', place: 'Клиника «Север»', date: '2026-12-07', time: '15:30', status: 'Подтверждена', method: 'По телефону', specialty: 'Педиатр', landmark: 'Северная · 250 м', address: 'Примерный проспект, 8' },
  // ТЗ «Мои записи + Медкарта»: в ленте есть и обращения вне НаПоправку, добавленные вручную.
  { id: 'external-eye', external: true, patient: 'self', group: 'history', type: 'doctor', title: 'Приём у офтальмолога', place: 'Городская поликлиника', date: '2026-09-21', time: '11:00', status: 'Добавлена вручную', specialty: 'Офтальмолог' },
  // Чат команды, 9 декабря: заключение из чата само создаёт визит. Клиника есть на НаПоправку, поэтому к врачу можно записаться.
  { id: 'external-cardio', external: true, bookable: true, patient: 'self', group: 'history', type: 'doctor', title: 'Приём у кардиолога', doctor: 'Игорь Петрович Лавров', specialty: 'Кардиолог', place: 'Клиника «Юг»', date: '2026-11-12', time: '', status: 'Добавлена из заключения в чате', conclusion: 'conclusion-cardio' },
  // Анализы и обследования, загруженные пациентом, тоже события ленты.
  { id: 'external-oct', external: true, bookable: true, patient: 'self', group: 'history', type: 'lab', title: 'ТТГ и ферритин', tests: ['ТТГ', 'ферритин'], source: 'загружены вручную', place: 'Лаборатория «Город»', date: '2026-10-16', time: '', status: 'Добавлена вручную', doc: 'oct', opens: 'report/oct' },
  { id: 'external-ecg', external: true, bookable: true, patient: 'self', group: 'history', type: 'doctor', title: 'ЭКГ в покое', source: 'загружено вручную', place: 'Клиника «Север»', date: '2026-09-17', time: '', status: 'Добавлена вручную', opens: 'document/exam' },
];

export const markers = {
  tsh: { name: 'Тиреотропный гормон', short: 'ТТГ', unit: 'мМЕ/л', range: [0.4, 4], group: 'Гормоны', about: 'ТТГ регулирует работу щитовидной железы. Результат обычно оценивают вместе с другими биомаркерами и симптомами.' },
  ferritin: { name: 'Ферритин', short: 'Ферритин', unit: 'мкг/л', range: [15, 150], group: 'Биохимия крови', about: 'Ферритин отражает запасы железа. На его уровень также может влиять воспаление.' },
  hb: { name: 'Гемоглобин', short: 'Гемоглобин', unit: 'г/л', range: [120, 150], group: 'Общий анализ крови', about: 'Гемоглобин — белок эритроцитов, который переносит кислород.' },
  wbc: { name: 'Лейкоциты', short: 'Лейкоциты', unit: '×10⁹/л', range: [4, 10], group: 'Общий анализ крови', about: 'Лейкоциты — клетки иммунной системы.' },
  rbc: { name: 'Эритроциты', short: 'Эритроциты', unit: '×10¹²/л', range: [3.8, 5.2], group: 'Общий анализ крови', about: 'Эритроциты переносят кислород с помощью гемоглобина.' },
  glucose: { name: 'Глюкоза', short: 'Глюкоза', unit: 'ммоль/л', range: [3.9, 6.1], group: 'Биохимия крови', about: 'Глюкоза показывает, как организм справляется с сахаром. Важно, сдавали ли кровь натощак.' },
  vitd: { name: 'Витамин D (25-OH)', short: 'Витамин D', unit: 'нг/мл', range: [30, 100], group: 'Витамины', about: 'Анализ показывает запас витамина D. Он нужен костям, мышцам и иммунитету.' },
};

// Справка к биомаркерам (ТЗ, «Справочная информация»). Тексты для прототипа, перед запуском их проверяет медицинский редактор.
export const markerFaq = {
  tsh: { high: 'Щитовидная железа работает слабее, чем нужно. Ещё ТТГ временно растёт после болезни и из-за некоторых лекарств.', low: 'Щитовидная железа работает слишком активно. Ещё так бывает в начале беременности и при высокой дозе гормонов.', when: 'При усталости, изменении веса, планировании беременности и для контроля лечения.', doctor: 'эндокринологу' },
  ferritin: { high: 'Воспаление, болезни печени или избыток железа.', low: 'Запасы железа истощаются: из-за питания, обильных менструаций или скрытой потери крови.', when: 'При слабости, выпадении волос и низком гемоглобине.', doctor: 'терапевту' },
  hb: { high: 'Обезвоживание, курение, жизнь в горах, реже болезни крови.', low: 'Чаще всего не хватает железа. Другие причины врач проверит по остальным показателям крови.', when: 'На плановом осмотре, при слабости и одышке, во время беременности.', doctor: 'терапевту' },
  wbc: { high: 'Чаще всего инфекция или воспаление. Ещё лейкоциты растут после нагрузки и стресса.', low: 'Вирусная инфекция, некоторые лекарства, реже болезни крови.', when: 'На плановом осмотре и при признаках инфекции.', doctor: 'терапевту' },
  rbc: { high: 'Обезвоживание, курение, болезни лёгких.', low: 'Анемия или потеря крови.', when: 'На плановом осмотре вместе с гемоглобином.', doctor: 'терапевту' },
  glucose: { high: 'Еда перед сдачей, стресс, преддиабет или диабет.', low: 'Долгий перерыв в еде, нагрузка, действие лекарств.', when: 'На плановом осмотре, при жажде и лишнем весе.', doctor: 'терапевту' },
  vitd: { high: 'Слишком большая доза препаратов витамина D.', low: 'Мало солнца, особенно зимой, и мало витамина D в питании.', when: 'При риске остеопороза и перед началом приёма витамина D.', doctor: 'терапевту' },
};
// ТЗ, «Референсные значения»: рядом с нормой лаборатории показываем ориентир из клинических рекомендаций, если они заметно расходятся.
export const clinicalNotes = {
  ferritin: 'Лаборатория считает нормой от 15 мкг/л. Врачи при лечении дефицита железа ориентируются на уровень выше 30 мкг/л.',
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
  'conclusion-telemed': {
    category: 'conclusion', title: 'Заключение терапевта', date: '2026-12-02', source: 'Онлайн-консультация', type: 'Заключение', appointment: 'telemed-past', patient: 'self', doctor: 'Марина Владимировна Соколова',
    complaints: 'Боль в горле и слабость четвёртый день, температуры нет.',
    advice: ['Больше тёплого питья, полоскать горло 4–5 раз в день.', 'Сдать анализы и показать результат врачу.', 'Если температура выше 38,5 °C или трудно глотать, обратиться к врачу в тот же день.'],
    // [название, цена, есть ли в городе]
    tests: [['Общий анализ крови', 690, true], ['С-реактивный белок', 600, true], ['Антитела к коронавирусу, IgG', 1000, false]],
    visit: { title: 'Приём ЛОРа', to: 'ЛОРу', price: 3000 },
  },
  conclusion: {
    category: 'conclusion', title: 'Заключение терапевта', date: '2026-10-16', source: 'Клиника «Север»', type: 'Заключение', appointment: 'oct-doctor', patient: 'self', doctor: 'Марина Владимировна Соколова',
    complaints: 'Плановый осмотр, жалоб нет.',
    advice: ['Сдать общий анализ крови, ферритин и ТТГ в течение двух месяцев.', 'Повторный осмотр через год.'],
  },
  'conclusion-cardio': {
    category: 'conclusion', title: 'Заключение кардиолога', date: '2026-11-12', source: 'Клиника «Юг», прислали в чат с терапевтом', type: 'Заключение', appointment: 'external-cardio', patient: 'self', doctor: 'Игорь Петрович Лавров',
    complaints: 'Иногда сердцебиение при нагрузке.',
    advice: ['Измерять давление утром и вечером две недели и записывать в дневник.', 'Повторный приём с дневником давления через месяц.'],
  },
  document: { category: 'document', title: 'Выписка из медицинской карты', date: '2026-10-10', source: 'Добавлено вручную', type: 'Документ', patient: 'self' },
  exam: { category: 'exam', title: 'ЭКГ в покое', date: '2026-09-17', source: 'Клиника «Север»', type: 'Результат обследования', patient: 'self' },
  media: { category: 'media', title: 'Фото для дерматолога', date: '2026-12-03', source: 'Чат с дерматологом', type: 'Фото или снимок', patient: 'self' },
};

// Дневники (ТЗ: «потерялись Дневники»). Набор по описанию дашборда «Медкарты, Дневники»: давление, вес, сахар.
export const diaryTypes = {
  pressure: { title: 'Давление', unit: 'мм рт. ст.', placeholder: '120/80', pattern: '[0-9]{2,3}/[0-9]{2,3}', hint: 'Верхнее и нижнее через дробь' },
  weight: { title: 'Вес', unit: 'кг', placeholder: '62,5', pattern: '[0-9]{1,3}([.,][0-9])?', hint: 'Лучше утром, до еды' },
  sugar: { title: 'Сахар', unit: 'ммоль/л', placeholder: '5,1', pattern: '[0-9]{1,2}([.,][0-9])?', hint: 'По глюкометру' },
};
export const diaries = {
  self: { pressure: [['2026-12-03', '118/76'], ['2026-12-01', '122/80'], ['2026-11-28', '119/78']], weight: [['2026-12-01', '62,4'], ['2026-11-15', '62,9']] },
};
