// Содержание прототипа: вымышленные врачи, клиники и лаборатории Петербурга.
// Улицы и станции метро настоящие, клиники, люди и телефоны придуманы.
(() => {
  const D = window.LABDATA;

  const doctors = [
    { photo: 'doctor-w1', name: 'Лебедева Полина Андреевна', title: 'Приём кардиолога', price: '2 900 ₽' },
    { photo: 'doctor-m2', name: 'Федотов Сергей Леонидович', title: 'Приём уролога', price: '2 700 ₽' },
    { photo: 'doctor-w4', name: 'Рябинина Светлана Олеговна', title: 'Приём невролога', price: '3 200 ₽' },
    { photo: 'doctor-m1', name: 'Виноградов Кирилл Павлович', title: 'Приём ортопеда', price: '3 400 ₽' },
    { photo: 'doctor-w2', name: 'Тихонова Ирина Викторовна', title: 'Приём эндокринолога', price: '3 100 ₽' },
    { photo: 'doctor-m3', name: 'Краснов Илья Дмитриевич', title: 'Приём хирурга', price: '2 600 ₽' },
    { photo: 'doctor-w3', name: 'Орлова Алина Сергеевна', title: 'Приём дерматолога', price: '2 450 ₽' },
    { photo: 'doctor-m4', name: 'Руднев Михаил Борисович', title: 'Приём гастроэнтеролога', price: '3 300 ₽' },
    { photo: 'doctor-w5', name: 'Зимина Тамара Георгиевна', title: 'Приём терапевта', price: '2 200 ₽' },
    { photo: 'doctor-m5', name: 'Беляев Николай Васильевич', title: 'Приём офтальмолога', price: '2 800 ₽' },
  ].map((d) => ({ ...d, photo: `./assets/photos/${d.photo}.jpg` }));

  const telemed = [
    { photo: 'telemed-w1', name: 'Морозова Екатерина Романовна', rating: '4.9 (214)', spec: 'Терапевт' },
    { photo: 'telemed-m2', name: 'Соловьёв Андрей Геннадьевич', rating: '4.8 (96)', spec: 'Кардиолог, терапевт' },
    { photo: 'telemed-w4', name: 'Жукова Вероника Игоревна', rating: '4.7 (58)', spec: 'Дерматолог' },
    { photo: 'telemed-m4', name: 'Титов Олег Вадимович', rating: '4.9 (143)', spec: 'Невролог' },
    { photo: 'telemed-w5', name: 'Гусева Наталья Петровна', rating: '5.0 (75)', spec: 'Эндокринолог' },
    { photo: 'telemed-m1', name: 'Давыдов Роман Алексеевич', rating: '4.8 (39)', spec: 'Терапевт, пульмонолог' },
    { photo: 'telemed-w2', name: 'Савельева Юлия Константиновна', rating: '4.9 (182)', spec: 'Педиатр' },
    { photo: 'telemed-m5', name: 'Шестаков Виктор Иванович', rating: '4.6 (67)', spec: 'Гастроэнтеролог' },
    { photo: 'telemed-w3', name: 'Крылова Мария Денисовна', rating: '4.8 (121)', spec: 'Гинеколог' },
    { photo: 'telemed-m3', name: 'Егоров Никита Сергеевич', rating: '4.7 (44)', spec: 'Аллерголог' },
  ].map((d) => ({ ...d, photo: `./assets/photos/${d.photo}.jpg` }));

  const clinics = [
    { name: 'Клиника «Модерн» на Петроградской', address: 'Большой проспект П.С., 82', map: 'modern', metro: 'Петроградская', distance: '400 м', phone: '+7 (812) 148-36-05' },
    { name: 'Клиника «Невская линия» на Маяковской', address: 'Невский проспект, 98', map: 'nevskaya', metro: 'Маяковская', line: 3, distance: '100 м', phone: '+7 (812) 126-71-94' },
    { name: 'Клиника «Остров» на Василеостровской', address: '7-я линия В.О., 42', map: 'ostrov', metro: 'Василеостровская', line: 3, distance: '150 м', phone: '+7 (812) 174-20-58' },
    { name: 'Клиника «Меридиан» на Парке Победы', address: 'Московский проспект, 167', map: 'meridian', metro: 'Парк Победы', distance: '250 м', phone: '+7 (812) 135-49-17' },
    { name: 'Клиника «Три озера» на Озерках', address: 'проспект Энгельса, 111', metro: 'Озерки', distance: '200 м', phone: '+7 (812) 167-08-32' },
    { name: 'Клиника «Гавань» на Приморской', address: 'улица Кораблестроителей, 30', metro: 'Приморская', line: 3, distance: '900 м', phone: '+7 (812) 152-93-40' },
    { name: 'Клиника «Гражданка» на Академической', address: 'Гражданский проспект, 41', metro: 'Академическая', line: 1, distance: '350 м', phone: '+7 (812) 119-64-73' },
  ];

  const services = [
    { title: 'УЗИ брюшной полости', price: '2 300 ₽' },
    { title: 'МРТ коленного сустава', price: '5 200 ₽' },
    { title: 'ЭКГ с расшифровкой', price: '1 400 ₽' },
    { title: 'УЗИ щитовидной железы', price: '1 900 ₽' },
    { title: 'Профессиональная гигиена', price: '4 800 ₽' },
    { title: 'Рентген грудной клетки', price: '1 650 ₽' },
    { title: 'Эхокардиография', price: '3 050 ₽' },
    { title: 'Массаж спины', price: '2 100 ₽' },
    { title: 'КТ придаточных пазух', price: '3 900 ₽' },
  ];

  const labs = [
    { name: 'Гемотест на Ленинском', address: 'Ленинский проспект, 128', map: 'gemotest', metro: 'Ленинский проспект', line: 1, distance: '450 м', hours: 'Забор до 12:00' },
    { name: 'Инвитро на Московском', address: 'Московский проспект, 193', map: 'invitro', metro: 'Московская', line: 2, distance: '300 м', hours: 'Забор до 12:00' },
  ];

  // Заказ: название для карточки, анализы с ценами для детальки. Взятие крови входит в сумму
  const rub = (n) => `${String(n).replace(/\B(?=(\d{3})+$)/g, ' ')} ₽`;
  // Скидка 500 ₽: hot — горящая цена (LMB), brand — скидка НаПоправку, points — списаны баллы
  const discount = (price, type, off = 500) => ({ type, now: rub(parseInt(price.replace(/\D/g, ''), 10) - off), old: price, ...(type === 'points' ? { points: `−${String(off).replace(/\B(?=(\d{3})+$)/g, ' ')} баллов` } : {}) });
  // rest(n) — сколько стоят анализы после первых n: столько вернут, если лаборатория их не выполнила
  const order = (tests) => {
    const total = (list) => list.reduce((s, [, p]) => s + p, 0);
    const sum = total(tests) + 190;
    return { title: tests.map(([name]) => name).join(', '), tests: tests.map(([name, p]) => [name, rub(p)]), draw: rub(190), sum, price: rub(sum), rest: (n) => rub(total(tests.slice(n))) };
  };
  const TIGRA = 'ТиграТест® ТВ – иммунодиагностика туберкулезной инфекции, тест высвобождения гамма-интерферона';
  const BETA = 'Анализ на антитела к бета-клеткам поджелудочной железы';
  const FULL_CBC = 'Клинический анализ крови с лейкоформулой';
  // Цены анализов, которых нет в разделе «Анализы»: они встречаются только в примерах длинных названий
  const rare = { [TIGRA]: 7710, [BETA]: 1150, [FULL_CBC]: 1240, [`${FULL_CBC} и СОЭ`]: 1390, 'Расширенный липидный профиль': 1465, 'Антитела к инсулину': 1420, 'С-пептид': 1130, 'Генетический риск тромбофилии': 4660, 'Фолиевая кислота': 980, 'Гомоцистеин': 1300 };
  // Примерные сроки в днях после сдачи, в заказе идут в том же порядке, что и анализы.
  const resultDays = {
    'Глюкоза': 1, 'Гликированный гемоглобин': 4, 'Инсулин': 2,
    'Общий анализ крови': 1, 'Тиреотропный гормон': 2, 'Свободный Т4': 2,
    'Ферритин': 2, 'Расширенный липидный профиль': 3, [TIGRA]: 5, 'Генетический риск тромбофилии': 10,
    'Триглицериды': 4, 'Витамин D': 3, 'Витамин B12': 4, 'Фолиевая кислота': 3,
    'С-реактивный белок': 1, 'Общий анализ мочи': 1, 'Гомоцистеин': 4,
  };
  const basket = (...names) => ({
    ...order(names.map((name) => [name, D.prices[name] || rare[name]])),
    resultDays: names.map((name) => resultDays[name]),
  });
  const orders = [
    basket('Общий анализ крови', 'Ферритин', 'Витамин B12'),
    basket('Тиреотропный гормон', 'Свободный Т4', 'Антитела к тиреопероксидазе'),
    basket('Глюкоза', 'Гликированный гемоглобин', 'Инсулин'),
    basket('Холестерин общий', 'ЛПНП', 'Триглицериды'),
    basket('АЛТ', 'АСТ', 'Билирубин общий'),
  ];
  // Заказ, чьи результаты лежат в разделе «Анализы». Карточка и деталька берут из него состав, лабораторию, дату и число бланков
  const PAID = (o) => ({ price: discount(o.price, 'points') }); // часть заказа оплачена баллами
  const booked = (lab, state, rec, extra) => {
    const o = D.orders[rec], docs = D.testsOf(rec).length;
    const order = { ...basket(...Object.keys(o.tests)), rec };
    return lab(state, order, labs[o.lab], D.day(o.ordered), { ...(docs ? { docs } : {}), ...(typeof extra === 'function' ? extra(order) : extra) });
  };

  // Длинные тексты в анализах: примеры из макета «Анализы: длинные тексты»
  // Карты для этого адреса нет, поэтому в детальке только ссылка на маршрут
  const SHUSHARY = { name: 'Диагностический центр Инвитро в Шушарах на Переведенской', address: 'г Санкт-Петербург, тер Пулковское (п Шушары), ул Переведенская, д 4 к 2 стр 2', district: 'Пушкинский район', hours: 'Забор до 19:30' };
  const DALNEGORSK = { ...labs[0], name: 'Лаборатория «Гемотест» на проспекте 50 лет Октября в Дальнегорске' };
  const short = basket('Общий анализ крови', 'Тиреотропный гормон', 'Ферритин');
  const longForms = basket(`${FULL_CBC} и СОЭ`, TIGRA, BETA);
  const pricey = basket('Общий анализ крови', 'Ферритин', 'Расширенный липидный профиль', TIGRA, 'Генетический риск тромбофилии');
  const longLabs = [
    ['Поместились все названия', 'ready', short, labs[0], { docs: 3 }],
    ['Поместились не все', 'ready', basket('Общий анализ крови', 'Ферритин', 'Глюкоза', FULL_CBC, 'Расширенный липидный профиль'), labs[0], { docs: 5 }],
    ['Поместилось только первое', 'ready', basket(FULL_CBC, 'Расширенный липидный профиль', 'Общий анализ крови', 'Ферритин', 'Глюкоза'), labs[0], { docs: 5 }],
    ['Первое не помещается целиком', 'ready', basket(BETA, 'Антитела к инсулину', 'С-пептид', 'Инсулин'), labs[0], { docs: 4 }],
    ['Один анализ с очень длинным названием', 'ready', basket(TIGRA), labs[0], { docs: 1 }],
    ['Цена занимает больше места', 'working', pricey, labs[0], { price: discount(pricey.price, 'points', 1500) }],
    ['Большой заказ, готова часть', 'partial', basket('Общий анализ крови', 'Ферритин', 'Тиреотропный гормон', 'Расширенный липидный профиль', 'Глюкоза', 'Гликированный гемоглобин', 'Инсулин', 'Витамин D', 'Витамин B12', 'Фолиевая кислота', 'Свободный Т4', 'С-реактивный белок', 'Общий анализ мочи', 'Гомоцистеин'), labs[0], { docs: 3 }],
    ['Длинное название филиала', 'working', basket('Общий анализ крови', 'Тиреотропный гормон', 'Свободный Т4'), DALNEGORSK],
    ['Длинный филиал и адрес до визита', 'waiting', basket('Общий анализ крови', 'Тиреотропный гормон', 'Свободный Т4'), SHUSHARY, { strong: 'До 31 декабря · осталось 5 дней' }],
  ];

  const at = (list, name) => list.find((x) => x.name.includes(name) || (x.title && x.title.includes(name)));
  const outsideDoctor = (visit) => visit('outside', at(doctors, 'Лебедева'), at(clinics, 'Модерн'), '5 ноября', { recognized: true });
  // Название клиники может быть в документе, даже если её не удалось связать с каталогом.
  const outsideService = (visit) => visit('outside', services[0], at(clinics, 'Невская'), '3 ноября', { recognized: false });
  const districtRequest = (request) => request('processing',
    { title: 'МРТ пояснично-крестцового отдела позвоночника', price: '5 600 ₽' },
    { name: 'Клиника «Невская линия» на Петергофском шоссе', address: 'Петергофское шоссе, 51', district: 'Красносельский район', phone: '+7 (812) 126-71-94' },
    '29 декабря, 10:15');

  window.CONTENT = {
    rub, doctors, telemed, clinics, services, labs, orders,
    districtRequest,
    longLabs,
    future: ['28 декабря, 18:30', '29 декабря, 10:15', '30 декабря, 14:00', '31 декабря, 09:40', '11 января, 12:20', '12 января, 17:45', '14 января, 19:00'],
    past: ['19 декабря, 09:40', '16 декабря, 17:10', '11 декабря, 12:20', '8 декабря, 19:30', '2 декабря, 10:45', '24 ноября, 16:00'],
    ordered: ['21 декабря 2026', '17 декабря 2026', '12 декабря 2026', '7 декабря 2026'],
    fresh: '23 декабря 2026',
    deadline: 'До 31 декабря · осталось 5 дней',
    lastDayOrder: '18 декабря 2026',
    outsideDate: '5 ноября', outsideDoctor,
    slot: '28 декабря, 18:00–19:00',
    online: '25 декабря, 10:00', onlineNow: '26 декабря, 10:00',
    discount,

    patients: [
      { id: 'alexandra', name: 'Александра (Я)', avatar: './assets/avatars/alexandra.svg' },
      { id: 'misha', name: 'Миша', avatar: './assets/avatars/boy.svg' },
      { id: 'elena', name: 'Елена', avatar: './assets/avatars/unisex.svg' },
    ],

    // Плитки медданных: картинка, название и подпись для каждого пациента
    data: [
      ['labs', 'Анализы'], // число показателей считается по результатам
      ['conclusions', 'Заключения', { alexandra: '3 заключения', misha: '1 заключение', elena: '5 заключений' }],
      ['diaries', 'Дневники', { alexandra: '0 дневников', misha: '1 дневник', elena: '2 дневника' }],
      ['exams', 'Обследования', { alexandra: '1 результат', misha: '0 результатов', elena: '4 результата' }],
      ['patient', 'О пациенте'], // подпись считается по ответам
      ['documents', 'Другие документы', { alexandra: '1 документ', misha: '2 документа', elena: '0 документов' }],
    ],

    // Полные имена для нижнего блока детальки
    people: { alexandra: 'Ветрова Александра Николаевна', misha: 'Ветров Михаил Ильич', elena: 'Ветрова Елена Николаевна' },
    // «О пациенте»: анкета и ответы. filled — сколько ответов в вопросах, которых нет в макетах: их добавляем к счётчику раздела
    profiles: {
      alexandra: { form: 'woman', filled: { history: 3, allergy: 4, lifestyle: 2, more: 6 }, answers: {
        birth: '14.03.1997', phone: '+7 (999) 999-99-99', sex: 'female', role: 'me', height: '168', weight: '59', waist: '70',
        menses: 'yes', length: 'usual', days: '5', contraception: ['barrier'], births: ['term'], allergens: ['inhaled', 'drugs'], 'allergens.inhaled': 'Пыльца', 'allergens.drugs': 'Амоксициллин',
        activity: ['sport', 'busy'], 'activity.sport': 'Плавание 2 раза в неделю', 'activity.busy': 'Архитектор, пятидневка', smoke: 'no', alcohol: 'no', food: 'all', blood: '2+', disability: 'no', hazards: ['still'], chronic: [], heredity: [] } },
      misha: { form: 'child', filled: { body: 1, birth: 3, growth: 2, history: 2, allergy: 3, more: 2 }, answers: {
        birth: '02.06.2017', phone: '+7 (999) 999-99-99', sex: 'male', role: 'relative', relation: 'Сын', height: '135', weight: '30', waist: '58', allergens: ['insects'], 'allergens.insects': 'Осы', activity: ['study'], chronic: [], heredity: [] } },
      elena: { form: 'woman', filled: { history: 1 }, answers: {
        birth: '19.09.1992', phone: '+7 (999) 999-99-99', sex: 'female', role: 'relative', relation: 'Сестра', height: '172', weight: '64', waist: '74', menses: 'yes', length: 'usual', chronic: ['Атопический дерматит'], heredity: [] } },
    },
    // Анкеты: раздел, название, иконка, сколько вопросов. Без числа — список заболеваний, счётчика нет.
    // Женская повторяет макет, детская — предположение: как она выглядит на проде, мы не видели
    forms: {
      woman: [['body', 'Параметры тела', 'measure', 3], ['cycle', 'Менструальный цикл', 'female', 6], ['pregnancy', 'Беременность и контрацепция', 'pregnant', 5], ['history', 'Медицинская история', 'history', 3], ['allergy', 'Аллергические реакции', 'flower', 5],
        ['chronic', 'Хронические заболевания', 'activity'], ['heredity', 'Наследственные заболевания', 'dna'], ['lifestyle', 'Образ жизни', 'apple', 5], ['more', 'Дополнительная информация', 'more', 6]],
      child: [['body', 'Параметры тела', 'measure', 4], ['birth', 'Состояние при рождении', 'baby', 3], ['growth', 'Развитие ребёнка', 'kid', 3], ['history', 'Медицинская история', 'history', 2], ['allergy', 'Аллергические реакции', 'flower', 4],
        ['chronic', 'Хронические заболевания', 'activity'], ['heredity', 'Наследственные заболевания', 'dna'], ['more', 'Дополнительная информация', 'more', 4]],
    },
    topics: ['Расшифровка анализов и обследований', 'Подбор обезболивающих препаратов', 'Повторная консультация после лечения'],
    recommended: [['ЭКГ', '900 ₽', 'svc-ecg'], ['ЭхоКГ', '2 200 ₽', 'svc-echo'], ['Холтер ЭКГ', '2 600 ₽', 'svc-holter'], ['Приём невролога', '1 700 ₽', 'svc-brain'],
      ['УЗИ брюшной полости', '1 900 ₽', 'svc-echo'], ['МРТ головного мозга', '4 800 ₽', 'svc-mrt'], ['ФГДС', '3 900 ₽', 'svc-endo'], ['Прививка от гриппа', '2 700 ₽', 'svc-syringe']],

    // Детальки: название состояния, карточка, отличия экрана
    details: ({ visit, request, telemed: online, lab }) => {
      const c = (name) => at(clinics, name), d = (name) => at(doctors, name);
      return {
        visits: [
          ['До приёма', visit('confirmed', d('Лебедева'), c('Модерн'), '28 декабря, 18:30', { price: discount(d('Лебедева').price, 'hot') })],
          ['До приёма, нет подтверждения', visit('pending', d('Рябинина'), c('Невская'), '30 декабря, 09:30', { price: discount(d('Рябинина').price, 'brand') })],
          ['После приёма, подтвердить визит', visit('unconfirmed', d('Зимина'), c('Остров'), '24 декабря, 12:00')],
          ['После приёма, баллы начислены', visit('visited', d('Орлова'), c('Меридиан'), '15 декабря, 12:20', { price: discount(d('Орлова').price, 'points'), informer: { type: 'given', points: 100 } })],
          ['После приёма, нужен документ', visit('visited', d('Виноградов'), c('Модерн'), '20 декабря, 17:45', { docs: 0 }), { needDocument: true }],
          ['Отменена пациентом', visit('cancelled', d('Федотов'), c('Невская'), '29 декабря, 13:00')],
          ['Ошибка записи', visit('error', d('Краснов'), c('Остров'), '29 декабря, 14:00')],
          ['Пациент не был на приёме', visit('missed', d('Тихонова'), c('Меридиан'), '8 декабря, 11:00')],
          ['Отменена модератором', visit('moderated', d('Руднев'), c('Модерн'), '12 марта 2025, 10:30')],
          ['Услуга без врача', visit('confirmed', services[3], c('Меридиан'), '30 декабря, 10:30', { price: discount(services[3].price, 'points') })],
          ['Вне НаПоправку, клиника не распознана', outsideService(visit)],
          ['Вне НаПоправку, врач распознан', outsideDoctor(visit)],
        ],
        requests: [
          ['Заявка отправлена', request('sent', d('Орлова'), c('Модерн'), '30 декабря, 16:00')],
          ['Клиника дозванивается', request('calling', d('Краснов'), c('Остров'), '29 декабря, 14:00')],
          ['В процессе обработки', request('processing', d('Виноградов'), c('Меридиан'), '28 декабря, 17:45')],
          ['Услуга без врача', request('sent', services[3], c('Невская'), '30 декабря, 10:30')],
          ['Дата не указана', request('sent', d('Зимина'), c('Остров'), 'Дата не указана')],
          ['Недозвон', request('noAnswer', d('Рябинина'), c('Невская'), '28 декабря, 12:00')],
          ['Запись не состоялась', request('failed', d('Лебедева'), c('Модерн'), '27 декабря, 18:30')],
          ['Вы дозвонились сами', request('self', d('Тихонова'), c('Меридиан'), '26 декабря, 09:30')],
          ['Перенос обратного звонка', request('moved', d('Беляев'), c('Остров'), '25 декабря, 17:45')],
          ['Клиника без метро', districtRequest(request)],
        ],
        telemed: [
          ['Медзаключение готовится', online('preparing', telemed[2], '25 декабря, 12:07')],
          ['Медзаключение готово', online('ready', telemed[8], '18 декабря, 19:30')],
          ['Медзаключение не требуется', online('done', telemed[1], '8 декабря, 10:15')],
        ],
        labs: [
          ['Оформляем заказ', lab('creating', orders[4], labs[0], '25 декабря 2026')],
          ['Ожидает сдачи', booked(lab, 'waiting', 'wait')],
          ['Анализы в работе', booked(lab, 'working', 'sugar', PAID), { who: 'elena' }],
          ['Часть результатов готова', booked(lab, 'partial', 'thyroid')],
          ['Результаты готовы', booked(lab, 'ready', 'dec')],
          ['Заказ выполнен, нет согласия на результаты', lab('done', orders[3], labs[1], '15 декабря 2026')],
          ['Заказ выполнен частично', booked(lab, 'incomplete', 'school'), { who: 'misha' }],
          ['Срок сдачи истёк', lab('expired', orders[0], labs[1], '10 декабря 2026')],
          ['Отменяем заказ', lab('cancelling', orders[2], labs[0], '22 декабря 2026')],
          ['Заказ отменён', lab('cancelled', orders[3], labs[1], '15 декабря 2026'), { points: 500 }],
          ['Лаборатория не приняла заказ', lab('rejected', orders[1], labs[0], '23 декабря 2026')],
          ['Длинные названия', lab('ready', longForms, SHUSHARY, '15 декабря 2026'), { person: 'Константинопольская-Рождественская Александра Константиновна', results: [['warn', 'circle-alert', '12 показателей вне нормы'], ['warn', 'circle-alert', 'Выше нормы'], ['ok', 'circle-check', 'В норме']] }],
        ],
      };
    },

    // Лента: группа, фильтр, пациент, карточка. В «Актуальном» предстоящие записи и те, где нужно действие
    feed: ({ visit, request, telemed: online, lab, buttons }) => [
      ['now', 'clinic', 'alexandra', visit('confirmed', at(doctors, 'Лебедева'), at(clinics, 'Модерн'), '28 декабря, 18:30', { price: discount(at(doctors, 'Лебедева').price, 'hot') })],
      ['now', 'labs', 'alexandra', booked(lab, 'waiting', 'wait', { strong: 'До 31 декабря · осталось 5 дней' })],
      ['past', 'online', 'alexandra', online('ready', at(telemed, 'Морозова'), '25 декабря, 10:00')],
      ['past', 'clinic', 'elena', request('self', at(doctors, 'Краснов'), at(clinics, 'Остров'), '24 декабря, 14:00')],
      ['past', 'clinic', 'misha', request('failed', { title: 'УЗИ щитовидной железы', price: '1 900 ₽' }, at(clinics, 'Меридиан'), '23 декабря, 10:30')],
      ['past', 'online', 'elena', online('ready', at(telemed, 'Шестаков'), '22 декабря, 19:30')],
      ['past', 'labs', 'elena', booked(lab, 'done', 'sugar', PAID)],
      ['past', 'clinic', 'alexandra', visit('visited', { title: 'УЗИ брюшной полости', price: '2 300 ₽' }, at(clinics, 'Меридиан'), '19 декабря, 09:40', { docs: 1, informer: { type: 'given', points: 150 } })],
      ['past', 'labs', 'alexandra', booked(lab, 'incomplete', 'thyroid')],
      ['past', 'clinic', 'elena', visit('visited', at(doctors, 'Рябинина'), at(clinics, 'Модерн'), '15 декабря, 12:20', { price: discount(at(doctors, 'Рябинина').price, 'points') })],
      ['past', 'labs', 'misha', booked(lab, 'incomplete', 'school')],
      ['past', 'clinic', 'misha', visit('cancelled', at(doctors, 'Виноградов'), at(clinics, 'Три озера'), '11 декабря, 17:10')],
      ['past', 'labs', 'alexandra', booked(lab, 'ready', 'dec')],
      ['past', 'clinic', 'elena', visit('visited', { title: 'МРТ коленного сустава', price: '5 200 ₽' }, at(clinics, 'Остров'), '4 декабря, 20:15', { buttons: [buttons.AGAIN] })],
      ['past', 'online', 'alexandra', online('done', at(telemed, 'Жукова'), '28 ноября, 18:45')],
      ['past', 'clinic', 'alexandra', outsideDoctor(visit)],
      ['past', 'clinic', 'alexandra', outsideService(visit)],
      ...['aug', 'may', 'feb', 'old'].map((rec) => ['past', 'labs', 'alexandra', booked(lab, 'ready', rec)]),
      // Добавляем в конец, чтобы сохранить номера открытых записей в ссылках.
      ['now', 'clinic', 'alexandra', visit('visited', at(doctors, 'Зимина'), at(clinics, 'Гавань'), '26 декабря, 09:00', { docs: 0, informer: { type: 'soon', points: 100, needDocument: true } })],
      ['now', 'labs', 'alexandra', lab('working', orders[2], labs[1], D.day(D.today), PAID(orders[2]))],
    ],
  };
})();
