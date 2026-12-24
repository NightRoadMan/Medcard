export const profiles = {
  self: { name: 'Я', full: 'Александра', subtitle: 'Мой профиль', avatar: 'alexandra.svg' },
  child: { name: 'Миша', full: 'Михаил', subtitle: 'Ребёнок', avatar: 'child-boy.png' },
};

// Record statuses, ТЗ 4574445575 «Мои записи + Медкарта». stage says what the record still is:
// request = waiting for the clinic, record = confirmed or not answered, failed = never became a record, cancelled = was a record.
export const recordStatuses = {
  'Заявка отправлена': { stage: 'request', tone: 'progress', glyph: 'send', note: 'Клиника перезвонит, чтобы подтвердить время' },
  'Клиника дозванивается': { stage: 'request', tone: 'progress', glyph: 'phone', note: 'Ответьте на звонок, чтобы подтвердить запись' },
  'В процессе обработки': { stage: 'request', tone: 'progress', glyph: 'clock', note: 'Уточняем итог вашего разговора с клиникой' },
  'Подтверждена': { stage: 'record', label: 'Запись подтверждена', tone: 'good', glyph: 'check' },
  'Нет подтверждения': { stage: 'record', tone: 'pending', glyph: 'info', note: 'Клиника не ответила. Уточните запись по телефону' },
  'Недозвон': { stage: 'failed', tone: 'negative', glyph: 'close', note: 'Клиника не смогла до вас дозвониться' },
  'Запись не состоялась': { stage: 'failed', tone: 'negative', glyph: 'close', note: 'По телефону записаться не получилось' },
  'Ошибка записи': { stage: 'failed', tone: 'negative', glyph: 'close', note: 'Клиника не приняла запись. Выберите другое время' },
  'Отменена': { stage: 'cancelled', tone: 'negative', glyph: 'close', note: 'Вы отменили запись' },
  'Вне НаПоправку': { stage: 'outside', tone: 'neutral', glyph: 'info' },
  // Телемед
  'Чат не начат': { stage: 'online', tone: 'progress', glyph: 'clock', note: 'Ответьте на вопросы, чтобы врач подключился быстрее', cta: ['open-chat', 'Начать опрос'] },
  'Идёт опрос': { stage: 'online', tone: 'progress', glyph: 'clock', note: 'Ответьте на вопросы, чтобы врач подключился быстрее', cta: ['open-chat', 'Вернуться в чат'] },
  'Подбираем врача': { stage: 'online', tone: 'progress', glyph: 'search', cta: ['open-chat', 'Вернуться в чат'] },
  'Ждём врача': { stage: 'online', tone: 'good', glyph: 'clock', cta: ['open-chat', 'Вернуться в чат'] },
  'Идёт консультация': { stage: 'online', tone: 'good', glyph: 'check', cta: ['open-chat', 'Вернуться в чат'] },
  'Медзаключение готовится': { stage: 'online', tone: 'progress', glyph: 'clock', cta: ['open-chat', 'Открыть переписку'] },
  'Медзаключение готово': { stage: 'online', tone: 'good', glyph: 'check', cta: ['open-conclusion', 'Посмотреть медзаключение'] },
  'Консультация завершена': { stage: 'online', tone: 'neutral', glyph: 'check', cta: ['open-chat', 'Открыть переписку'] },
  // Заказы анализов
  'Оформляем заказ': { stage: 'lab', tone: 'progress', glyph: 'clock', note: 'Дождитесь подтверждения лаборатории перед визитом' },
  'Ожидает сдачи': { stage: 'lab', tone: 'good', glyph: 'check' },
  'Анализы в работе': { stage: 'lab', tone: 'progress', glyph: 'clock' },
  'Часть результатов готова': { stage: 'lab', tone: 'progress', glyph: 'clock', results: true },
  'Результаты готовы': { stage: 'lab', tone: 'good', glyph: 'check', results: true, again: true },
  'Заказ выполнен частично': { stage: 'lab', tone: 'pending', glyph: 'info', results: true, again: true },
  'Срок сдачи истёк': { stage: 'lab', tone: 'negative', glyph: 'close', again: true },
  'Отменяем заказ': { stage: 'lab', tone: 'progress', glyph: 'clock', note: 'Ждём подтверждения от лаборатории' },
  'Заказ отменён': { stage: 'lab', tone: 'negative', glyph: 'close', again: true },
  'Лаборатория не приняла заказ': { stage: 'lab', tone: 'negative', glyph: 'close', again: true },
  'Бланк не передан': { stage: 'lab', tone: 'neutral', glyph: 'info', again: true, note: 'Лаборатория не передала бланк. Его можно добавить вручную' },
};

// `date` is the visit day, for a lab order the last day to give samples. `changed` is the day of the last status change.
// `extra` records show the rarer statuses and appear only with «Все статусы» in the scenario panel.
const north = { place: 'Клиника «Север»', address: 'Примерный проспект, 8', landmark: 'Северная · 250 м', phone: '+7 (000) 000-00-00' };
const city = { place: 'Лаборатория «Город»', address: 'Примерный проспект, 12', landmark: 'Северная · 1,3 км', collectionUntil: '19:30' };
const sokolova = { doctor: 'Марина Владимировна Соколова', specialty: 'Терапевт', portrait: true, rating: '4,8', reviews: 164 };
const tartina = { doctor: 'Анна Анатольевна Тартина', specialty: 'Дерматолог', portrait: true, photo: 'doctor-tartina.png', rating: '4,9', reviews: 212 };
export const appointments = [
  { id: 'telemed', patient: 'self', type: 'online', title: 'Онлайн-консультация', place: 'НаПоправку', ...tartina, date: '2026-12-04', time: '23:30', status: 'Ждём врача', price: 1290, created: '3 декабря 2026, 15:30' },
  { id: 'checkup', patient: 'self', type: 'lab', title: 'Заказ анализов', ...city, date: '2026-12-06', ordered: '2026-12-03', status: 'Ожидает сдачи', price: 1870, tests: ['Общий анализ крови', 'ТТГ', 'Свободный Т4'], created: '3 декабря 2026, 18:20' },
  { id: 'child-doctor', patient: 'child', type: 'doctor', title: 'Приём у педиатра', ...north, specialty: 'Педиатр', date: '2026-12-07', time: '15:30', status: 'Подтверждена', method: 'По телефону', price: 2300, created: '2 декабря 2026, 11:05' },
  // The request this visit grew from: one appeal is one card, so the feed never shows both.
  { id: 'child-request', mergedInto: 'child-doctor', patient: 'child', type: 'doctor', title: 'Приём у педиатра', ...north, specialty: 'Педиатр', date: '2026-12-07', time: '15:30', status: 'Заявка отправлена' },
  { id: 'clinic-request', patient: 'self', type: 'doctor', title: 'Консультация врача', ...north, ...sokolova, date: '2026-12-08', time: '18:30', status: 'Заявка отправлена', price: 2500, created: '4 декабря 2026, 09:40' },

  { id: 'dec-doctor', patient: 'self', type: 'doctor', title: 'Приём у терапевта', ...north, ...sokolova, date: '2026-12-02', time: '17:45', status: 'Подтверждена', price: 2500, reward: 100, promo: true, created: '30 ноября 2026, 10:14' },
  { id: 'partial-lab', patient: 'self', type: 'lab', title: 'Заказ анализов', ...city, date: '2026-12-01', ordered: '2026-11-29', status: 'Часть результатов готова', doc: 'partial', ready: 1, price: 2140, tests: ['Ферритин', 'Витамин D', 'Витамин B12'], created: '29 ноября 2026, 13:30' },
  {
    id: 'nov-lab', patient: 'self', type: 'lab', title: 'Заказ анализов', ...city, date: '2026-11-28', ordered: '2026-11-26', status: 'Результаты готовы', doc: 'nov', price: 4585, originalPrice: 5085, pointsUsed: 500, reward: 200,
    tests: ['Клинический анализ крови с лейкоформулой', 'Ферритин', 'Тиреотропный гормон (ТТГ)'], created: '26 ноября 2026, 09:12', reference: 'ДЕМО-62044',
  },
  // Visits made outside НаПоправку: added by hand or found in a chat. The doctor or the clinic may stay unknown.
  { id: 'external-eye', external: 'Добавлено вручную', bookable: false, patient: 'self', type: 'doctor', title: 'Приём у офтальмолога', place: 'Городская поликлиника', date: '2026-11-24', time: '11:00', status: 'Вне НаПоправку', specialty: 'Офтальмолог' },
  { id: 'missed-request', patient: 'self', type: 'doctor', title: 'Приём у невролога', ...north, specialty: 'Невролог', date: '2026-11-21', time: '12:00', changed: '2026-11-19', status: 'Недозвон', created: '18 ноября 2026, 19:02' },
  { id: 'telemed-past', patient: 'self', type: 'online', title: 'Онлайн-консультация', place: 'НаПоправку', ...sokolova, date: '2026-11-18', time: '20:00', status: 'Медзаключение готово', conclusion: 'conclusion-telemed', price: 1290, created: '17 ноября 2026, 12:05' },
  { id: 'external-ultrasound', external: 'Из чата с врачом', bookable: true, patient: 'self', type: 'doctor', title: 'УЗИ щитовидной железы', place: 'Клиника «Север»', address: north.address, landmark: north.landmark, phone: north.phone, date: '2026-11-12', status: 'Вне НаПоправку', attachment: true },
  { id: 'no-doc-lab', patient: 'self', type: 'lab', title: 'Заказ анализов', ...city, date: '2026-11-08', ordered: '2026-11-06', status: 'Бланк не передан', price: 690, tests: ['Общий анализ крови'], created: '6 ноября 2026, 16:48' },
  // A failed request older than 30 days: kept here to show that the feed drops it.
  { id: 'old-request', patient: 'self', type: 'doctor', title: 'Приём у ЛОРа', ...north, specialty: 'ЛОР', date: '2026-10-28', time: '10:00', changed: '2026-10-27', status: 'Запись не состоялась', created: '26 октября 2026, 12:10' },
  { id: 'oct-doctor', patient: 'self', type: 'doctor', title: 'Приём у терапевта', ...north, ...sokolova, date: '2026-10-16', time: '17:45', status: 'Подтверждена', conclusion: true, price: 2500, reward: 100, created: '14 октября 2026, 09:12' },
  { id: 'cancelled', patient: 'self', type: 'doctor', title: 'Приём у эндокринолога', ...north, specialty: 'Эндокринолог', date: '2026-09-08', time: '16:00', changed: '2026-09-07', status: 'Отменена', created: '1 сентября 2026, 14:20' },

  { id: 'unknown-doctor', extra: true, patient: 'self', type: 'doctor', title: 'Приём у кардиолога', ...north, specialty: 'Кардиолог', date: '2026-12-09', time: '09:00', status: 'Нет подтверждения', price: 2700, created: '3 декабря 2026, 20:11' },
  { id: 'calling-request', extra: true, patient: 'self', type: 'doctor', title: 'Приём у гинеколога', ...north, specialty: 'Гинеколог', date: '2026-12-10', time: '13:00', status: 'Клиника дозванивается', created: '4 декабря 2026, 08:55' },
  { id: 'processing-request', extra: true, patient: 'child', type: 'doctor', title: 'Приём у аллерголога', ...north, specialty: 'Аллерголог', date: '2026-12-11', time: '10:30', status: 'В процессе обработки', created: '4 декабря 2026, 09:05' },
  { id: 'mis-error', extra: true, patient: 'self', type: 'doctor', title: 'Приём у стоматолога', ...north, specialty: 'Стоматолог', date: '2026-12-12', time: '19:00', changed: '2026-12-03', status: 'Ошибка записи', created: '3 декабря 2026, 21:30' },
  { id: 'telemed-new', extra: true, patient: 'self', type: 'online', title: 'Онлайн-консультация', place: 'НаПоправку', ...sokolova, date: '2026-12-04', time: '21:00', status: 'Чат не начат', price: 1290, created: '4 декабря 2026, 09:58' },
  { id: 'telemed-survey', extra: true, patient: 'self', type: 'online', title: 'Онлайн-консультация', place: 'НаПоправку', date: '2026-12-04', status: 'Идёт опрос', unread: 1, price: 1290, created: '4 декабря 2026, 10:01' },
  { id: 'telemed-match', extra: true, patient: 'self', type: 'online', title: 'Онлайн-консультация невролога', place: 'НаПоправку', forecast: 'Врач подключится в течение 15 минут', date: '2026-12-04', status: 'Подбираем врача', price: 1290, created: '4 декабря 2026, 10:05' },
  { id: 'telemed-active', extra: true, patient: 'child', type: 'online', title: 'Онлайн-консультация', place: 'НаПоправку', ...tartina, date: '2026-12-04', time: '10:00', status: 'Идёт консультация', unread: 2, price: 1290, created: '4 декабря 2026, 09:45' },
  { id: 'telemed-pending', extra: true, patient: 'self', type: 'online', title: 'Онлайн-консультация', place: 'НаПоправку', ...tartina, date: '2026-12-03', time: '19:00', status: 'Медзаключение готовится', price: 1290, created: '3 декабря 2026, 18:40' },
  { id: 'telemed-closed', extra: true, patient: 'self', type: 'online', title: 'Онлайн-консультация', place: 'НаПоправку', ...tartina, date: '2026-10-22', time: '18:15', status: 'Консультация завершена', price: 1290, created: '22 октября 2026, 17:50' },
  { id: 'lab-placing', extra: true, patient: 'self', type: 'lab', title: 'Заказ анализов', ...city, date: '2026-12-13', ordered: '2026-12-04', status: 'Оформляем заказ', price: 1540, tests: ['Глюкоза', 'Гликированный гемоглобин'] },
  { id: 'lab-working', extra: true, patient: 'self', type: 'lab', title: 'Заказ анализов', ...city, date: '2026-12-03', ordered: '2026-12-02', status: 'Анализы в работе', price: 980, tests: ['Общий анализ мочи'] },
  { id: 'lab-cancelling', extra: true, patient: 'self', type: 'lab', title: 'Заказ анализов', ...city, date: '2026-12-14', ordered: '2026-12-03', status: 'Отменяем заказ', price: 760, tests: ['Витамин D'] },
  { id: 'lab-partial-done', extra: true, patient: 'self', type: 'lab', title: 'Заказ анализов', ...city, date: '2026-08-12', ordered: '2026-08-10', status: 'Заказ выполнен частично', doc: 'aug', ready: 1, refund: 'Возврат 850 ₽ оформлен', price: 1490, tests: ['ТТГ', 'Инсулин'] },
  { id: 'lab-expired', extra: true, patient: 'self', type: 'lab', title: 'Заказ анализов', ...city, date: '2026-10-05', ordered: '2026-09-21', status: 'Срок сдачи истёк', price: 690, tests: ['Общий анализ крови'] },
  { id: 'lab-cancelled', extra: true, patient: 'self', type: 'lab', title: 'Заказ анализов', ...city, date: '2026-09-20', ordered: '2026-09-15', status: 'Заказ отменён', refund: 'Деньги возвращены', price: 1200, tests: ['Холестерин общий'] },
  { id: 'lab-rejected', extra: true, patient: 'self', type: 'lab', title: 'Заказ анализов', ...city, date: '2026-09-12', ordered: '2026-09-10', status: 'Лаборатория не приняла заказ', refund: 'Деньги возвращены', price: 1450, tests: ['Кортизол'] },
  { id: 'external-unknown', extra: true, external: 'Из чата с врачом', bookable: false, patient: 'self', type: 'doctor', title: 'Приём у гастроэнтеролога', specialty: 'Гастроэнтеролог', date: '2026-10-02', status: 'Вне НаПоправку', attachment: true },
  { id: 'child-lab', extra: true, patient: 'child', type: 'lab', title: 'Заказ анализов', ...city, date: '2026-11-24', ordered: '2026-11-22', status: 'Результаты готовы', doc: 'child-test', price: 690, tests: ['Общий анализ крови'] },
];

export const markers = {
  tsh: { name: 'Тиреотропный гормон', short: 'ТТГ', aliases: 'TSH', unit: 'мМЕ/л', range: [0.4, 4], group: 'Гормоны', about: 'ТТГ регулирует работу щитовидной железы. Результат обычно оценивают вместе с другими биомаркерами и симптомами.' },
  ferritin: { name: 'Ферритин', short: 'Ферритин', aliases: 'FER', unit: 'мкг/л', range: [15, 150], group: 'Биохимия крови', about: 'Ферритин отражает запасы железа. На его уровень также может влиять воспаление.' },
  hb: { name: 'Гемоглобин', short: 'Гемоглобин', aliases: 'HGB Hb', unit: 'г/л', range: [120, 150], group: 'Общий анализ крови', about: 'Гемоглобин — белок эритроцитов, который переносит кислород.' },
  wbc: { name: 'Лейкоциты', short: 'Лейкоциты', aliases: 'WBC', unit: '×10⁹/л', range: [4, 10], group: 'Общий анализ крови', about: 'Лейкоциты — клетки иммунной системы.' },
  rbc: { name: 'Эритроциты', short: 'Эритроциты', aliases: 'RBC', unit: '×10¹²/л', range: [3.8, 5.2], group: 'Общий анализ крови', about: 'Эритроциты переносят кислород с помощью гемоглобина.' },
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
    also: [['Свободный Т4', 'Гормон щитовидной железы, его оценивают вместе с ТТГ'], ['Антитела к ТПО', 'Помогают найти аутоиммунную болезнь щитовидной железы']],
    high: 'Чаще всего щитовидная железа вырабатывает мало гормонов. Временно ТТГ повышается после тяжёлой болезни и из-за некоторых лекарств, например амиодарона и препаратов лития.',
    low: 'Чаще всего щитовидная железа вырабатывает слишком много гормонов. ТТГ снижается и при беременности, особенно в первые три месяца, и при тяжёлых болезнях.',
    articles: [article.thyroid],
    sources: [['Клинические рекомендации «Гипотиреоз», 2024', 'https://endoinfo.ru/guidelines/gipotireoz_0.pdf'], ['MedlinePlus', 'https://medlineplus.gov/lab-tests/tsh-thyroid-stimulating-hormone-test/']],
  },
  ferritin: {
    also: [['Железо в сыворотке', 'Сколько железа сейчас в крови'], ['Трансферрин', 'Белок, который переносит железо'], ['Общий анализ крови', 'Покажет гемоглобин и гематокрит']],
    high: 'Воспаление, болезни печени, ожирение, злоупотребление алкоголем, избыток железа в организме.',
    low: 'Не хватает железа. Риск выше при обильных менструациях, беременности, низком весе и плохом всасывании пищи.',
    articles: [article.iron],
    sources: [['MedlinePlus', 'https://medlineplus.gov/lab-tests/ferritin-blood-test/'], ['MedlinePlus, обмен железа', 'https://medlineplus.gov/lab-tests/iron-tests/']],
  },
  hb: {
    also: [['Ферритин', 'Отражает запасы железа'], ['Железо в сыворотке', 'Сколько железа сейчас в крови'], ['Ретикулоциты', 'Молодые эритроциты']],
    high: 'Обезвоживание, курение, жизнь в горах, болезни лёгких и сердца, апноэ сна. Реже болезни крови.',
    low: 'Анемия: например, не хватает железа или витамина B12 либо была потеря крови. Ещё гемоглобин снижается при болезнях печени и других болезнях.',
    articles: [article.blood, article.iron],
    sources: [['MedlinePlus', 'https://medlineplus.gov/lab-tests/hemoglobin-test/']],
  },
  wbc: {
    also: [['Лейкоцитарная формула', 'Сколько в крови лейкоцитов каждого вида'], ['Общий анализ крови', 'Все клетки крови сразу']],
    high: 'Инфекция, воспаление, аллергия, стресс, курение, беременность, некоторые лекарства. Реже болезни крови.',
    low: 'Аутоиммунные болезни, некоторые инфекции, болезни костного мозга, печени и селезёнки, химиотерапия.',
    articles: [article.blood],
    sources: [['MedlinePlus', 'https://medlineplus.gov/lab-tests/white-blood-count-wbc/']],
  },
  rbc: {
    also: [['Ретикулоциты', 'Молодые эритроциты'], ['Железо в сыворотке', 'Сколько железа сейчас в крови'], ['Общий анализ крови', 'Все клетки крови сразу']],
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
