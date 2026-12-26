// Содержание прототипа: вымышленные врачи, клиники и лаборатории Петербурга.
// Улицы и станции метро настоящие, клиники, люди и телефоны придуманы.
(() => {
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
    { name: 'Клиника «Модерн» на Петроградской', address: 'Большой проспект П.С., 82', metro: 'Петроградская', distance: '400 м', phone: '+7 (812) 148-36-05' },
    { name: 'Клиника «Невская линия» на Маяковской', address: 'Невский проспект, 88', metro: 'Маяковская', distance: '150 м', phone: '+7 (812) 126-71-94' },
    { name: 'Клиника «Остров» на Василеостровской', address: '7-я линия В.О., 40', metro: 'Василеостровская', distance: '300 м', phone: '+7 (812) 174-20-58' },
    { name: 'Клиника «Меридиан» на Парке Победы', address: 'Московский проспект, 186', metro: 'Парк Победы', distance: '250 м', phone: '+7 (812) 135-49-17' },
    { name: 'Клиника «Три озера» на Озерках', address: 'проспект Энгельса, 111', metro: 'Озерки', distance: '200 м', phone: '+7 (812) 167-08-32' },
    { name: 'Клиника «Гавань» на Приморской', address: 'улица Кораблестроителей, 30', metro: 'Приморская', distance: '900 м', phone: '+7 (812) 152-93-40' },
    { name: 'Клиника «Гражданка» на Академической', address: 'Гражданский проспект, 41', metro: 'Академическая', distance: '350 м', phone: '+7 (812) 119-64-73' },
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
    { name: 'Лаборатория «Пробирка» на Горьковской', address: 'Кронверкский проспект, 23', hours: 'Забор до 13:00' },
    { name: 'Лаборатория «Полюс» на Ладожской', address: 'Заневский проспект, 65', hours: 'Забор до 19:30' },
    { name: 'Лаборатория «Лиговка» на Лиговском', address: 'Лиговский проспект, 43', hours: 'Забор до 12:00' },
    { name: 'Лаборатория «Звезда» на Звёздной', address: 'Московский проспект, 216', hours: 'Забор до 18:00' },
  ];

  const orders = [
    { title: 'Общий анализ крови, Ферритин, Витамин B12', price: '2 140 ₽' },
    { title: 'ТТГ, Свободный Т4, Антитела к ТПО', price: '1 980 ₽' },
    { title: 'Глюкоза, Гликированный гемоглобин, Инсулин', price: '1 760 ₽' },
    { title: 'Холестерин общий, ЛПНП, Триглицериды', price: '1 590 ₽' },
    { title: 'АЛТ, АСТ, Билирубин общий', price: '1 230 ₽' },
  ];

  const at = (list, name) => list.find((x) => x.name.includes(name) || (x.title && x.title.includes(name)));

  window.CONTENT = {
    doctors, telemed, clinics, services, labs, orders,
    longService: { title: 'МРТ пояснично-крестцового отдела позвоночника', price: '5 600 ₽' },
    longOrder: { title: 'Клинический анализ крови с лейкоформулой и ещё 4', price: '4 320 ₽' },
    future: ['28 декабря, 18:30', '29 декабря, 10:15', '30 декабря, 14:00', '31 декабря, 09:40', '11 января, 12:20', '12 января, 17:45', '14 января, 19:00'],
    past: ['19 декабря, 09:40', '16 декабря, 17:10', '11 декабря, 12:20', '8 декабря, 19:30', '2 декабря, 10:45', '24 ноября, 16:00'],
    ordered: ['21 декабря 2026', '17 декабря 2026', '12 декабря 2026', '7 декабря 2026'],
    fresh: '23 декабря 2026',
    deadline: 'До 31 декабря · осталось 5 дней',
    lastDayOrder: '18 декабря 2026',
    outsideDate: '5 ноября',
    slot: '28 декабря, 18:00–19:00',
    online: '25 декабря, 10:00',
    // Цена до скидки: на 500 ₽ больше
    older: (now) => `${(parseInt(now.replace(/\D/g, ''), 10) + 500).toString().replace(/\B(?=(\d{3})+$)/g, ' ')} ₽`,

    patients: [
      { id: 'alexandra', name: 'Александра (Я)', avatar: './assets/avatars/alexandra.svg' },
      { id: 'misha', name: 'Миша', avatar: './assets/avatars/boy.svg' },
      { id: 'elena', name: 'Елена', avatar: './assets/avatars/unisex.svg' },
    ],

    // Плитки медданных: картинка, название и подпись для каждого пациента
    data: [
      ['labs', 'Анализы', { alexandra: '5 биомаркеров', misha: '12 биомаркеров', elena: '8 биомаркеров' }],
      ['conclusions', 'Заключения', { alexandra: '3 заключения', misha: '1 заключение', elena: '5 заключений' }],
      ['diaries', 'Дневники', { alexandra: '0 дневников', misha: '1 дневник', elena: '2 дневника' }],
      ['exams', 'Обследования', { alexandra: '1 результат', misha: '0 результатов', elena: '4 результата' }],
      ['patient', 'О пациенте', { alexandra: 'Заполнено 4 из 9', misha: 'Заполнено 6 из 9', elena: 'Заполнено 2 из 9' }],
      ['documents', 'Другие документы', { alexandra: '1 документ', misha: '2 документа', elena: '0 документов' }],
    ],

    // Лента: группа, фильтр, пациент, карточка
    feed: ({ visit, request, telemed: online, lab, buttons }) => [
      ['now', 'online', 'alexandra', online('waiting', at(telemed, 'Морозова'))],
      ['now', 'clinic', 'alexandra', visit('confirmed', at(doctors, 'Лебедева'), at(clinics, 'Модерн'), '28 декабря, 18:30')],
      ['now', 'clinic', 'elena', request('calling', at(doctors, 'Краснов'), at(clinics, 'Остров'), '29 декабря, 14:00')],
      ['now', 'clinic', 'misha', request('noAnswer', { title: 'УЗИ щитовидной железы', price: '1 900 ₽' }, at(clinics, 'Меридиан'), '30 декабря, 10:15')],
      ['now', 'labs', 'alexandra', lab('waiting', { title: 'Ферритин, ТТГ, Витамин D', price: '2 460 ₽' }, labs[0], '23 декабря 2026', { strong: 'До 31 декабря · осталось 5 дней' })],
      ['past', 'online', 'elena', online('ready', at(telemed, 'Шестаков'), '22 декабря, 19:30')],
      ['past', 'clinic', 'alexandra', visit('visited', { title: 'УЗИ брюшной полости', price: '2 300 ₽' }, at(clinics, 'Меридиан'), '19 декабря, 09:40', { docs: 1, informer: { type: 'given', points: 150 } })],
      ['past', 'clinic', 'elena', visit('visited', at(doctors, 'Рябинина'), at(clinics, 'Модерн'), '15 декабря, 12:20')],
      ['past', 'clinic', 'misha', visit('cancelled', at(doctors, 'Виноградов'), at(clinics, 'Три озера'), '11 декабря, 17:10')],
      ['past', 'labs', 'alexandra', lab('ready', { title: 'Общий анализ крови, Глюкоза и ещё 2', price: '2 780 ₽' }, labs[0], '7 декабря 2026', { docs: 1 })],
      ['past', 'clinic', 'elena', visit('visited', { title: 'МРТ коленного сустава', price: '5 200 ₽' }, at(clinics, 'Остров'), '4 декабря, 20:15', { buttons: [buttons.AGAIN] })],
      ['past', 'online', 'alexandra', online('done', at(telemed, 'Жукова'), '28 ноября, 18:45')],
    ],
  };
})();
