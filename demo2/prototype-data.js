export const profiles = {
  self: { name: 'Я', full: 'Александра', subtitle: 'Мой профиль', avatar: 'alexandra.svg' },
  child: { name: 'Миша', full: 'Михаил', subtitle: 'Ребёнок', avatar: 'child-boy.png' },
};

export const appointments = [
  {
    id: 'clinic-request', bookable: false, patient: 'self', group: 'requests', type: 'doctor', title: 'Консультация врача', place: 'Клиника «Север»', date: '2026-12-08', time: '18:30', status: 'Отправлена в клинику', method: 'По телефону',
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
  { id: 'partial-lab', tests: ['Ферритин', 'ТТГ'], patient: 'self', group: 'history', type: 'lab', title: 'Заказ анализов', place: 'Лаборатория «Город»', date: '2026-12-01', time: '08:30', status: 'Часть результатов готова', doc: 'partial', labState: 'partial' },
  { id: 'no-doc-lab', bookable: false, patient: 'self', group: 'history', type: 'lab', title: 'Заказ анализов', place: 'Лаборатория «Город»', date: '2026-11-08', time: '10:15', status: 'Бланк не передан', labState: 'withheld' },
  {
    id: 'oct-doctor', patient: 'self', group: 'history', type: 'doctor', title: 'Приём у терапевта', place: 'Клиника «Север»', date: '2026-10-16', time: '17:45', status: 'Завершена', conclusion: true,
    doctor: 'Марина Владимировна Соколова', specialty: 'Терапевт', portrait: true, price: 2500, address: 'Примерный проспект, 8', landmark: 'Северная · 250 м', phone: '+7 (000) 000-00-00', reward: 100, created: '14 октября 2026, 09:12',
  },
  {
    id: 'telemed-past', patient: 'self', group: 'history', type: 'online', title: 'Онлайн-консультация', specialty: 'Терапевт', place: 'НаПоправку', date: '2026-11-18', time: '20:00', status: 'Завершена', method: 'Онлайн',
    listTitle: 'Консультация терапевта', doctor: 'Марина Владимировна Соколова', portrait: true, price: 1290, created: '17 ноября 2026, 12:05',
  },
  {
    id: 'outside-visit', external: true, bookable: true, patient: 'self', group: 'history', type: 'doctor',
    title: 'Приём у терапевта', place: 'Клиника «Север»', date: '2026-12-03', time: '12:00', status: 'Завершена',
    doctor: 'Марина Владимировна Соколова', specialty: 'Терапевт', portrait: true, source: 'Из чата с ИИ-врачом',
    address: 'Примерный проспект, 8', landmark: 'Северная · 250 м',
  },
  { id: 'external-eye', external: true, bookable: false, patient: 'self', group: 'history', type: 'doctor', title: 'Приём у офтальмолога', place: 'Городская поликлиника', date: '2026-11-24', time: '11:00', status: 'Завершена', source: 'Добавлено вручную', specialty: 'Офтальмолог' },
  { id: 'cancelled', patient: 'self', group: 'history', type: 'doctor', title: 'Приём у эндокринолога', place: 'Клиника «Север»', date: '2026-09-08', time: '16:00', status: 'Отменена' },
  { id: 'child-lab', patient: 'child', group: 'history', type: 'lab', title: 'Заказ анализов', place: 'Лаборатория «Город»', date: '2026-11-24', time: '09:00', status: 'Результаты готовы', doc: 'child-test' },
  { id: 'child-doctor', patient: 'child', group: 'upcoming', type: 'doctor', title: 'Приём у педиатра', place: 'Клиника «Север»', date: '2026-12-07', time: '15:30', status: 'Подтверждена', method: 'По телефону', specialty: 'Педиатр', landmark: 'Северная · 250 м' },
];

export const markers = {
  tsh: { name: 'Тиреотропный гормон', short: 'ТТГ', unit: 'мМЕ/л', range: [0.4, 4], group: 'Гормоны', about: 'ТТГ регулирует работу щитовидной железы. Результат обычно оценивают вместе с другими биомаркерами и симптомами.' },
  ferritin: { name: 'Ферритин', short: 'Ферритин', unit: 'мкг/л', range: [15, 150], group: 'Биохимия крови', about: 'Ферритин отражает запасы железа. На его уровень также может влиять воспаление.' },
  hb: { name: 'Гемоглобин', short: 'Гемоглобин', unit: 'г/л', range: [120, 150], group: 'Общий анализ крови', about: 'Гемоглобин — белок эритроцитов, который переносит кислород.' },
  wbc: { name: 'Лейкоциты', short: 'Лейкоциты', unit: '×10⁹/л', range: [4, 10], group: 'Общий анализ крови', about: 'Лейкоциты — клетки иммунной системы.' },
  rbc: { name: 'Эритроциты', short: 'Эритроциты', unit: '×10¹²/л', range: [3.8, 5.2], group: 'Общий анализ крови', about: 'Эритроциты переносят кислород с помощью гемоглобина.' },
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
  outside: { title: 'Заключение терапевта', date: '2026-12-03', source: 'Чат с ИИ-врачом', type: 'Заключение', appointment: 'outside-visit', category: 'conclusion', patient: 'self' },
  telemed: { title: 'Заключение терапевта', date: '2026-11-18', source: 'Онлайн-консультация', type: 'Заключение', appointment: 'telemed-past', category: 'conclusion', patient: 'self' },
  conclusion: { title: 'Заключение терапевта', date: '2026-10-16', source: 'Клиника «Север»', type: 'Заключение', appointment: 'oct-doctor', patient: 'self' },
  document: { title: 'Выписка из медицинской карты', date: '2026-10-10', source: 'Добавлено вручную', type: 'Документ', patient: 'self' },
  exam: { title: 'ЭКГ в покое', date: '2026-09-17', source: 'Клиника «Север»', type: 'Результат обследования', patient: 'self' },
};

export const diaryTypes = {
  pressure: { title: 'Давление', unit: 'мм рт. ст.', placeholder: '120/80', pattern: '[0-9]{2,3}/[0-9]{2,3}', hint: 'Верхнее и нижнее через дробь' },
  weight: { title: 'Вес', unit: 'кг', placeholder: '62,5', pattern: '[0-9]{1,3}([.,][0-9])?', hint: 'Лучше утром, до еды' },
  sugar: { title: 'Сахар', unit: 'ммоль/л', placeholder: '5,1', pattern: '[0-9]{1,2}([.,][0-9])?', hint: 'По глюкометру' },
};
export const diaries = {
  self: { pressure: [['2026-12-03', '118/76'], ['2026-12-01', '122/80'], ['2026-11-28', '119/78']], weight: [['2026-12-01', '62,4'], ['2026-11-15', '62,9']] },
};
