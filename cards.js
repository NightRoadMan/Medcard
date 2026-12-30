// Карточка записи. render() рисует любую карточку по описанию, SETS собирает все состояния из макета.
(() => {
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const icon = (name, cls = '') => {
    const [size, body] = window.ICONS[name];
    return `<svg class="icon ${cls}" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" fill="none" aria-hidden="true">${body}</svg>`;
  };

  // ——— Части карточки ———
  const status = ([ic, text, tone, hint]) => {
    const cls = `status status--${tone}`;
    if (hint) return `<button type="button" class="${cls} status-info" data-act="sheet" data-arg="${hint}" aria-label="Что значит «${esc(text)}»?" aria-haspopup="dialog">${esc(text)}${icon('info-16')}</button>`;
    return `<span class="${cls}">${ic ? icon(ic) : ''}${esc(text)}</span>`;
  };

  const state = (c) => `<div class="card-state">${status(c.status)}<span class="card-marks">${
    c.docs ? `<span class="docs" aria-label="Документов: ${c.docs}">${icon('paperclip')}${c.docs}</span>` : ''
  }${c.details === false ? '' : c.open ? `<button type="button" class="card-open" data-open="${c.open}" aria-label="Открыть детали">${icon('chevron-24', 'card-chevron')}</button>` : icon('chevron-24', 'card-chevron')}</span></div>`;

  const price = (p) => `<div class="price price--${p.type || 'plain'}"><span class="price-now">${esc(p.now)}</span>${
    p.old ? `<s class="price-old">${esc(p.old)}</s>` : ''
  }${p.points ? `<span class="price-points">${icon('coin-16')}${esc(p.points)}</span>` : ''}</div>`;

  const line = (l) => `<p class="line${l.strong ? ' line--strong' : ''}${l.clip ? ' line--clip' : ''}">${l.coin ? icon('coin-16') : ''}${esc(l.text)}</p>`;

  const main = (c) => `<div class="card-main"><div class="card-head"><div class="card-title"><h3${c.tests ? ` data-tests="${esc(JSON.stringify(c.tests))}" aria-label="${esc(c.title)}"` : ''}>${esc(c.title)}</h3>${
    c.date && !c.hideDate ? `<p class="line">${c.datePrefix ? `<span>${esc(c.datePrefix)}</span> ` : ''}${esc(c.date)}</p>` : ''
  }${(c.lines || []).map(line).join('')}</div>${c.price ? price(c.price) : ''}</div>${c.sub ? `<p class="line">${esc(c.sub)}</p>` : ''}</div>`;

  // Список анализов — не больше двух строк: целые названия и «и ещё N». Если и одно не помещается, режем его, а «и ещё N» оставляем.
  // Ширину знает только готовая вёрстка, поэтому считаем после вывода и заново при её изменении
  const fitTitle = (h) => {
    const names = JSON.parse(h.dataset.tests);
    const max = parseFloat(getComputedStyle(h).lineHeight) * 2 + 1;
    const fits = (text) => { h.textContent = text; return h.offsetHeight <= max; };
    const more = (n) => (n ? ` и\u00a0ещё\u00a0${n}` : '');
    for (let n = names.length; n; n -= 1) if (fits(names.slice(0, n).join(', ') + more(names.length - n))) return;
    let low = 0, high = names[0].length;
    const cut = (n) => `${names[0].slice(0, n).trimEnd()}…${more(names.length - 1)}`;
    while (high - low > 1) { const mid = (low + high) >> 1; if (fits(cut(mid))) low = mid; else high = mid; }
    h.textContent = cut(low);
  };
  const fit = (root) => root.querySelectorAll('h3[data-tests]').forEach((h) => { if (h.offsetWidth) fitTitle(h); });

  const doctor = (d) => `<div class="doctor"><img src="${esc(d.photo)}" alt="" width="52" height="52"><div><p class="doctor-name">${esc(d.name)}</p>${
    d.clinic ? `<p class="line">${esc(d.clinic)}</p>` : ''
  }${d.rating ? `<p class="rating">${icon('star')}<span>${esc(d.rating)}</span>${icon('dot')}<span class="rating-spec">${esc(d.spec)}</span></p>` : ''}</div></div>`;

  const LINKS = {
    map: ['map', 'Посмотреть на карте'],
    how: ['info-20', 'Как получить результаты'],
  };
  const link = (l) => {
    if (l.phone) return `<button type="button" class="link">${icon('phone-20')}<span class="link-phone">${esc(l.phone)}${icon('dot-small')}<span class="link-text">Позвонить${icon('chevron-20')}</span></span></button>`;
    const [ic, text] = l.hours ? ['clock-20', l.hours] : LINKS[l];
    return `<button type="button" class="link">${icon(ic)}<span class="link-text">${esc(text)}${icon('chevron-20')}</span></button>`;
  };
  const links = (list) => `<div class="links">${list.map(link).join('')}</div>`;

  const prep = (tests) => {
    const action = tests ? ` data-act="sheet" data-arg="prep-${esc(JSON.stringify(tests))}" aria-haspopup="dialog"` : '';
    return `<button type="button" class="island prep"${action}><img src="./assets/meddata/labs.webp" alt="" width="48" height="48"><span><b>Подготовка к анализам</b><small>Чтобы результаты были точными</small></span>${icon('chevron-24')}</button>`;
  };

  const resultEta = (state, date) => `<p class="link result-eta">${icon('clock-20')}<span class="link-text">${state === 'partial' ? 'Остальные' : 'Результаты'} примерно к ${esc(date)}</span></p>`;

  const address = (p) => `<div class="place"><p>${esc(p.address)}</p>${
    p.metro ? `<p class="metro metro--${p.line || 2}"><i></i>${esc(p.metro)}<span>${esc(p.distance)}</span></p>`
      : p.district ? `<p class="district">${icon('map-pin-fill')}${esc(p.district)}</p>` : ''
  }</div>`;
  const place = (p) => `<hr><div class="contacts"><p class="place-name${p.clip ? ' place-name--clip' : ''}">${esc(p.name)}</p>${address(p)}${links(p.links)}</div>`;

  const coins = (n) => `<span class="informer-coins">${n}${icon('coin-24')}</span>`;
  const informer = (i) => {
    if (i.type === 'confirm') {
      return `<div class="informer"><p class="informer-alert">${icon('warning')}Требуется подтвердить запись</p><div class="informer-question"><p>Вы были на приёме?</p><div><button type="button">Да</button><button type="button">Нет</button></div></div></div>`;
    }
    const text = i.text || { given: 'За эту запись вам уже начислены баллы', soon: 'За эту запись вам будут начислены баллы' }[i.type];
    const points = `<div class="informer-points informer-points--${i.type}"><p>${esc(text)}</p>${coins(i.points)}</div>`;
    if (i.needDocument) {
      return `<div class="informer"><p class="informer-alert informer-alert--round">Добавьте документ для подтверждения записи и получения баллов</p><div class="informer-question">${points}<div><button type="button" class="add-document">Добавить документ</button></div></div></div>`;
    }
    return `<div class="informer">${points}</div>`;
  };

  // Перенос не продвигаем: вместо кнопки чёрная ссылка с шевроном
  const button = (b) => b.kind === 'text' ? `<button type="button" class="button-text">${icon(b.icon)}<span class="link-text">${esc(b.label)}${icon('chevron-20')}</span></button>` : `<button type="button" class="button button--${b.kind || 'primary'}${b.large ? ' button--large' : ''}"${b.open ? ` data-open="${b.open}"` : ''}><span class="button-label">${esc(b.label)}</span>${
    b.points ? `<span class="button-points">${icon('coin-20')}+${b.points}</span>` : ''
  }${b.unread ? `<span class="unread">${b.unread}</span>` : ''}</button>`;

  const render = (c) => `<article class="card">${[
    c.comment ? `<div class="card-top">${state(c)}<p class="line">${esc(c.comment)}</p></div>` : state(c),
    main(c),
    c.doctor && doctor(c.doctor),
    c.text && `<p class="card-text">${esc(c.text)}</p>`,
    c.place && place(c.place),
    c.prep && prep(c.tests),
    c.informer && informer(c.informer),
    c.note && `<p class="card-note">${esc(c.note)}</p>`,
    c.searching && `<p class="searching">${icon('loader')}${esc(c.searching)}</p>`,
    c.links && links(c.links),
    c.source?.eta && resultEta(c.source.state, c.source.eta),
    c.buttons && `<div class="buttons">${c.buttons.map((b) => button(b.opens && c.open ? { ...b, open: c.open } : b)).join('')}</div>`,
  ].filter(Boolean).join('')}</article>`;

  // ——— Состояния ———
  const AGAIN = { label: 'Записаться ещё раз', points: 100 };
  const MOVE = { label: 'Перенести запись', kind: 'text', icon: 'calendar-move' };
  const REVIEW = { label: 'Оставить отзыв', points: 50, kind: 'secondary' };
  const OUTSIDE = [AGAIN, REVIEW];

  const VISIT = {
    confirmed: { status: ['check', 'Запись подтверждена', 'green'], full: true, price: true, buttons: [MOVE, AGAIN] },
    visited: { status: ['check', 'Запись подтверждена', 'green'], price: true, docs: 2, informer: { type: 'given', points: 200 }, buttons: [AGAIN, REVIEW] },
    pending: { status: ['clock', 'Нет подтверждения', 'yellow'], hideDate: true, full: true, price: true, buttons: [AGAIN] },
    unconfirmed: { status: ['clock', 'Нет подтверждения', 'grey'], hideDate: true, price: true, buttons: [AGAIN] },
    cancelled: { status: ['block', 'Отменена', 'grey'], buttons: [AGAIN] },
    error: { status: ['block', 'Ошибка записи', 'red'], buttons: [AGAIN] },
    missed: { status: ['block', 'Пациент не был на приёме', 'red'], buttons: [AGAIN] },
    moderated: { status: ['block', 'Отменена модератором', 'red'], buttons: [AGAIN] },
    outside: { status: [null, 'Вне НаПоправку', 'grey', 'outside'], docs: 2 },
  };
  const REQUEST = {
    sent: { status: ['send', 'Заявка отправлена', 'teal'], comment: 'Клиника перезвонит, чтобы подтвердить время', full: true, price: true },
    calling: { status: ['phone', 'Клиника дозванивается', 'teal'], comment: 'Ответьте на звонок, чтобы подтвердить запись', full: true, price: true },
    processing: { status: ['clock', 'В процессе обработки', 'yellow'], comment: 'Статус обновляется в течение суток после звонка клиники', full: true, price: true },
    noAnswer: { status: ['block', 'Недозвон', 'red'], comment: 'Клиника не дозвонилась. Для подтверждения записи перезвоните в клинику', phone: true },
    failed: { status: ['block', 'Запись не состоялась', 'red'], comment: 'По телефону записаться не получилось' },
    self: { status: ['phone', 'Вы дозвонились сами', 'grey'] },
    moved: { status: ['clock', 'Перенос обратного звонка', 'teal'] },
  };

  // who — врач или услуга, clinic — клиника, extra — отличия частного случая
  const booking = (def, who, clinic, date, extra = {}) => {
    const { full, price: hasPrice, phone, ...base } = def;
    const card = { ...base, title: who.title, date };
    if (hasPrice) card.price = { now: who.price };
    if (who.name) card.doctor = { photo: who.photo, name: who.name, clinic: full ? null : clinic.name };
    else if (!full) card.sub = clinic.name;
    if (full) card.place = { ...clinic, links: ['map', { phone: clinic.phone }] };
    if (phone) card.links = [{ phone: clinic.phone }];
    return { ...card, ...extra };
  };
  // source — из чего собрана карточка: по нему же собирается деталька
  const visit = (state, who, clinic, date, { recognized, ...extra } = {}) => {
    const card = booking(VISIT[state], who, clinic, date, extra);
    if (state === 'outside' && recognized) card.buttons = OUTSIDE;
    return { ...card, source: { type: 'visits', state, who, clinic, date, recognized } };
  };
  const request = (state, who, clinic, date, extra) => ({
    ...booking(
      { ...REQUEST[state], buttons: [AGAIN] }, who, clinic, date,
      { ...(REQUEST[state].full ? { datePrefix: 'Предварительно:' } : {}), ...extra },
    ),
    source: { type: 'requests', state, who, clinic, date },
  });

  const CHAT = { label: 'Вернуться в чат', kind: 'telemed' };
  const SURVEY = { label: 'Пройдите опрос, чтобы начать', kind: 'telemed' };
  const HISTORY = { label: 'Открыть историю чата', kind: 'telemed' };
  const SOON = 'Подключится через 40–50 минут';
  // Деталька есть только у завершённых консультаций, у остальных нет и шеврона. Документов у телемеда не бывает, скрепки тоже
  const TELEMED = {
    slot: { details: false, status: ['clock', null, 'purple'], doctor: true, note: 'Чтобы врач подключился в выбранное время, пройдите опрос по здоровью', buttons: [SURVEY] },
    survey: { details: false, status: ['clock', 'Прохождение опроса', 'purple'], text: 'Врач подключится после завершения опроса', buttons: [{ ...CHAT, unread: 2 }] },
    searching: { details: false, status: ['clock', SOON, 'purple'], searching: 'Подбираем подходящего врача…', buttons: [CHAT] },
    waiting: { details: false, status: ['clock', SOON, 'purple'], doctor: true, buttons: [CHAT] },
    active: { details: false, status: ['chat', 'Идёт консультация', 'green'], doctor: true, dated: true, buttons: [{ ...CHAT, unread: 2 }] },
    preparing: { status: ['clock', 'Медзаключение готовится', 'green'], doctor: true, dated: true, buttons: [HISTORY] },
    ready: { status: ['check', 'Консультация завершена', 'green'], doctor: true, dated: true, buttons: [{ label: 'Посмотреть медзаключение', kind: 'telemed' }] },
    done: { status: ['check', 'Консультация завершена', 'green'], doctor: true, dated: true, buttons: [HISTORY] },
  };
  const telemed = (state, doc, when, extra = {}) => {
    const { doctor: hasDoctor, dated, ...base } = TELEMED[state];
    const card = { ...base, title: 'Онлайн-консультация' };
    if (state === 'slot') card.status = ['clock', when, 'purple'];
    if (dated) card.date = when;
    if (hasDoctor) card.doctor = doc;
    return { ...card, ...extra, ...(dated ? { source: { type: 'telemed', state, who: doc, date: when } } : {}) };
  };

  const POINTS_PER_TEST = 50;
  const REPEAT = (order) => ({ label: 'Заказать ещё раз', points: order.tests.length * POINTS_PER_TEST });
  const RESULTS = { label: 'Посмотреть результаты', opens: true };
  const repeatOnly = (order) => [REPEAT(order)];
  const repeatWithResults = (order) => [REPEAT(order), { ...RESULTS, kind: 'secondary' }];
  const resultsBy = (order, date, ready = 0) => {
    const days = order.resultDays?.slice(ready);
    if (!days?.length || !days.every((n) => Number.isFinite(n) && n >= 0)) return;
    const D = window.LABDATA;
    const [day, month, year = D.today.slice(0, 4)] = date.split(' ');
    // В примерах анализы сдали сегодня, но не раньше даты заказа.
    const sampled = Math.max(Date.parse(D.today), Date.UTC(year, D.MONTHS.indexOf(month), day));
    const eta = new Date(sampled + Math.max(...days) * 864e5).toISOString().slice(0, 10);
    return D.day(eta, !eta.startsWith(D.today.slice(0, 4)));
  };
  // docs — сколько бланков пришло, по одному на готовый анализ: столько же файлов в детальке
  const LAB = {
    creating: { status: ['clock', 'Оформляем заказ', 'yellow'], full: true, text: 'Оплата прошла. Дождитесь подтверждения лаборатории перед визитом' },
    waiting: { status: ['check', 'Ожидает сдачи', 'green'], full: true, prep: true },
    working: { status: ['clock', 'Анализы в работе', 'green'] },
    partial: { status: ['clock', 'Часть результатов готова', 'green'], docs: 2, strong: (o, ready) => `Готово ${ready} из ${o.tests.length} · ещё ${o.tests.length - ready} в работе`, buttons: () => [RESULTS] },
    ready: { status: ['check', 'Результаты готовы', 'green'], docs: 3, buttons: repeatWithResults },
    done: { status: ['check', 'Заказ выполнен', 'green'], full: true, text: 'Результаты можно получить в лаборатории', buttons: repeatOnly },
    incomplete: { status: ['check', 'Заказ выполнен частично', 'yellow'], docs: 2, strong: (o, ready) => `Выполнено ${ready} из ${o.tests.length} · вернули ${o.rest(ready)}`, buttons: repeatWithResults },
    expired: { status: ['block', 'Срок сдачи истёк', 'red'], strong: (o) => `Вернули ${o.price} на карту •• 4417`, buttons: repeatOnly },
    cancelling: { status: ['clock', 'Отменяем заказ', 'yellow'], refund: true },
    cancelled: { status: ['block', 'Заказ отменён', 'grey'], strong: (o) => `Вернули ${o.price} на карту •• 4417`, buttons: repeatOnly },
    rejected: { status: ['block', 'Лаборатория не приняла заказ', 'red'], strong: (o) => `Вернули ${o.price} на карту •• 4417`, buttons: repeatOnly },
  };
  // extra.strong заменяет чёрную строку под датой, extra.returned добавляет строку с монетой
  const lab = (state, order, office, date, extra = {}) => {
    const { full, strong: strongDef, refund, buttons, ...base } = LAB[state];
    const { strong: strongExtra, returned, ...rest } = extra;
    const ready = extra.docs ?? base.docs;
    const strong = strongExtra !== undefined ? strongExtra : strongDef && strongDef(order, ready);
    const eta = (state === 'working' || state === 'partial') && resultsBy(order, date, ready);
    const card = { ...base, title: order.title, tests: order.tests.map(([name]) => name), date: `Заказ от ${date}`, price: { now: order.price }, lines: [] };
    if (buttons) card.buttons = buttons(order);
    if (!full) card.lines.push({ text: office.name, clip: true });
    if (strong) card.lines.push({ text: strong, strong: true });
    if (returned) card.lines.push({ text: returned, strong: true, coin: true });
    if (refund) card.text = `Вернём ${order.price} на карту •• 4417, когда лаборатория подтвердит отмену`;
    if (full) {
      const links = state === 'waiting' ? [{ hours: office.hours }, 'map'] : ['map'];
      if (state === 'done') links.push('how');
      card.place = { ...office, clip: true, links };
    }
    return { ...card, ...rest, source: { type: 'labs', state, who: order, clinic: office, date, eta } };
  };

  // ——— Все карточки по типам. Содержание берётся из content.js по кругу ———
  const sets = (C) => {
    const from = (list) => { let i = 0; return () => list[i++ % list.length]; };
    const doc = from(C.doctors), srv = from(C.services), tele = from(C.telemed), order = from(C.orders), office = from(C.labs);
    const future = from(C.future), past = from(C.past), ordered = from(C.ordered);
    let k = 0; const clinic = () => C.clinics[k++ % C.clinics.length];
    const { discount } = C;

    const visitNames = {
      confirmed: 'Подтверждена, до приёма', visited: 'Подтверждена, после приёма', pending: 'Нет подтверждения, до приёма',
      unconfirmed: 'Нет подтверждения, после приёма', cancelled: 'Отменена пациентом', error: 'Ошибка записи', missed: 'Не был на приёме', moderated: 'Отменена модератором',
    };
    const isFuture = (s) => s === 'confirmed' || s === 'pending';
    const visits = (who) => Object.entries(visitNames).map(([s, name]) => [name, visit(s, who(), clinic(), isFuture(s) ? future() : past())]);

    const requestNames = {
      sent: 'Заявка отправлена', calling: 'Клиника дозванивается', processing: 'В процессе обработки', noAnswer: 'Недозвон',
      failed: 'Запись не состоялась', self: 'Вы дозвонились сами', moved: 'Перенос обратного звонка',
    };
    const requests = (who) => Object.entries(requestNames).map(([s, name]) => [name, request(s, who(), clinic(), future())]);

    const special = (state, name, extra) => {
      const who = doc();
      return [name, visit(state, who, clinic(), isFuture(state) ? future() : past(), typeof extra === 'function' ? extra(who) : extra)];
    };
    const paid = (who) => ({ price: discount(who.price, 'points') });

    const telemedNames = {
      slot: 'Чат не начат', survey: 'Идёт опрос', searching: 'Подбираем врача', waiting: 'Врач ещё не подключился',
      active: 'Идёт консультация', preparing: 'Медзаключение готовится', ready: 'Медзаключение готово', done: 'Медзаключение не требуется',
    };
    const labNames = {
      creating: 'Оформляем заказ', waiting: 'Ожидает сдачи', working: 'Анализы в работе', partial: 'Часть результатов готова', ready: 'Результаты готовы',
      done: 'Заказ выполнен', incomplete: 'Заказ выполнен частично', expired: 'Срок сдачи истёк', cancelling: 'Отменяем заказ', cancelled: 'Заказ отменён', rejected: 'Лаборатория не приняла заказ',
    };
    const labCard = (state, extra = {}, own) => {
      const o = own || order();
      return lab(state, o, office(), state === 'waiting' ? C.fresh : ordered(), { ...(state === 'waiting' ? { strong: C.deadline } : {}), ...(typeof extra === 'function' ? extra(o) : extra) });
    };

    // Порядок в этих наборах задаёт номера старых ссылок и наполнение примеров.
    const catalogue = {
      visits: [
        ['С врачом', [...visits(doc), ['Вне НаПоправку', C.outsideDoctor(visit)]]],
        ['Услуга без врача', [...visits(srv), ['Вне НаПоправку', visit('outside', srv(), clinic(), past(), { recognized: true })]]],
        ['Частные случаи', [
          special('visited', 'Списаны баллы, нужен документ', (w) => ({ ...paid(w), docs: 0, informer: { type: 'soon', points: 100, needDocument: true } })),
          special('visited', 'Списаны баллы, документ добавлен', (w) => ({ ...paid(w), docs: 1 })),
          special('visited', 'Отзыв уже оставлен', (w) => ({ ...paid(w), docs: 1, buttons: [AGAIN] })),
          special('confirmed', 'Нет даты приёма', { date: 'Дата не указана' }),
          ['Вне НаПоправку, клиника не указана', visit('outside', srv(), clinic(), C.outsideDate, { recognized: false, sub: null, docs: 3 })],
          special('confirmed', 'Горящая цена', (w) => ({ price: discount(w.price, 'hot') })),
          special('confirmed', 'Скидка НаПоправку', (w) => ({ price: discount(w.price, 'brand') })),
          special('unconfirmed', 'Нужно подтвердить визит', { informer: { type: 'confirm' } }),
          special('visited', 'Баллы за запись, документ не нужен', { informer: { type: 'given', points: 100 } }),
          special('visited', 'Баллы за запись, нужен документ', { docs: 0, informer: { type: 'soon', points: 100, needDocument: true } }),
          special('confirmed', 'Перенос недоступен', { buttons: [AGAIN] }),
        ]],
      ],
      requests: [
        ['С врачом', requests(doc)],
        ['Услуга без врача', requests(srv)],
        ['Частные случаи', [
          ['Дата не указана', request('sent', srv(), clinic(), 'Дата не указана', { datePrefix: null })],
          ['Длинное название, клиника без метро, показываем район', C.districtRequest(request)],
        ]],
      ],
      telemed: [
        ['Все состояния', Object.entries(telemedNames).map(([s, name]) => [name, telemed(s, tele(), s === 'slot' ? C.slot : ['survey', 'searching', 'waiting', 'active'].includes(s) ? C.onlineNow : C.online, s === 'searching' ? { title: 'Онлайн-консультация дерматолога' } : {})])],
        ['Частные случаи', [
          ['Куплена без слота, прогноз', telemed('slot', tele(), SOON, { note: 'Врач подключится после завершения опроса' })],
          ['Слот заняли, нужно выбрать время', telemed('slot', tele(), 'На смене завтра с 08:00', { status: ['clock', 'На смене завтра с 08:00', 'red'], note: 'Начните опрос и выберите новое удобное время подключения врача' })],
          ['Врач выбран на слот', telemed('slot', tele(), C.slot, { note: null, buttons: [CHAT] })],
        ]],
      ],
      labs: [
        ['Все состояния', Object.entries(labNames).map(([s, name]) => [name, labCard(s)])],
        ['Частные случаи', [
          ['Последний день сдачи', labCard('waiting', { date: `Заказ от ${C.lastDayOrder}`, strong: 'Сдать можно сегодня' })],
          ['Списаны баллы', labCard('working', (o) => ({ price: discount(o.price, 'points') }))],
          ['Начислены баллы за заказ', labCard('ready', (o) => ({ informer: { type: 'given', text: 'За этот заказ вам начислены баллы', points: o.tests.length * POINTS_PER_TEST } }))],
          ['Длинный список анализов', labCard('ready', { docs: 5 }, C.longLabs[2][2])],
          ['Нет данных по каждому анализу', labCard('incomplete', (o) => ({ strong: `Вернули ${o.rest(2)} на карту •• 4417` }))],
          ['Возврат ещё не запущен', labCard('expired', { strong: null })],
          ['Вернули деньги и баллы', labCard('cancelled', (o) => ({ strong: `Вернули ${discount(o.price, 'points').now} на карту •• 4417`, returned: '500 баллов вернулись на баланс', price: { ...discount(o.price, 'points'), points: null } }))],
        ]],
        ['Длинные названия', C.longLabs.map(([name, state, o, place, extra]) => [name, lab(state, o, place, state === 'waiting' ? C.fresh : ordered(), extra)])],
      ],
    };

    // Для галереи переиспользуем готовые карточки, не меняя наборы по старым ссылкам.
    const [[, doctors], [, services], [, visitExtras]] = catalogue.visits;
    const [[, applications], [, serviceApplications], [, requestExtras]] = catalogue.requests;
    const byState = (list) => Object.fromEntries(list.map((entry) => [entry[1].source.state, entry]));
    const v = byState(doctors), service = byState(services);
    const [spent, uploaded, reviewed, noDate, noClinic, hot, discountPrice, confirmVisit, credited, needDoc, noMove] = visitExtras;
    const caption = (name, [, card]) => [name, card];
    const confirmed = [v.confirmed, v.visited];
    const uncertain = [v.pending, v.unconfirmed];
    const outcomes = [v.cancelled, v.missed];

    catalogue.clinic = [
      {
        id: 'rtz', title: 'РТЗ',
        note: 'Запись сразу попадает в расписание клиники.',
        cards: [...confirmed, v.error, ...outcomes],
      },
      {
        id: 'callback', title: 'Кнопка со звонком',
        note: 'Пациент оставил заявку, клиника перезванивает. Так же работает РТЗ в режиме чтения',
        cards: [...applications, ...confirmed, ...uncertain, ...outcomes],
      },
      {
        id: 'no-callback', title: 'Кнопка без звонка',
        note: 'Клиника не перезванивает, или мы не узнаём итог звонка. Запись сразу получает статус «Нет подтверждения»',
        cards: [...uncertain, ...outcomes],
      },
      {
        id: 'phone', title: 'Телефон',
        note: 'Пациент сам позвонил в клинику и договорился о приёме.',
        cards: [...confirmed, ...outcomes],
      },
      {
        id: 'points', title: 'После приёма: визит и баллы', chip: 'Визит и баллы',
        note: 'Для начисления баллов иногда нужно подтвердить визит и добавить документ.',
        cards: [confirmVisit, caption('Нужен документ', needDoc), spent, uploaded, caption('Баллы уже начислены', credited), reviewed],
      },
      {
        id: 'outside', title: 'Вне НаПоправку',
        note: 'Визит появился в Медкарте из загруженного заключения.',
        cards: [caption('С врачом', v.outside), caption('Услуга без врача', service.outside), noClinic],
      },
      {
        id: 'services', title: 'Услуга без врача', chip: 'Без врача',
        note: 'Пациент записывается на услугу без выбора врача.',
        cards: [...serviceApplications, ...services.filter(([, card]) => !['outside', 'moderated'].includes(card.source.state))],
      },
      {
        id: 'special', title: 'Частные случаи',
        note: 'Здесь собраны примеры скидок, неполных данных, длинных названий, недоступного переноса и редких отмен.',
        cards: [hot, discountPrice, noDate, ...requestExtras, noMove, v.moderated, caption('Отменена модератором, услуга без врача', service.moderated)],
      },
    ];
    const [[, statuses], [, labExtras], [, longNames]] = catalogue.labs;
    const [lastDay, paidWithPoints, awarded, longList, noBreakdown, refundPending, refundedPoints] = labExtras;
    catalogue.labGroups = [
      {
        id: 'status', title: 'Статусы',
        note: 'Путь заказа от оплаты до результатов, затем отмены и возвраты',
        cards: statuses,
      },
      {
        id: 'deadlines', title: 'Сроки и возвраты',
        note: 'Статус тот же, меняется строка о сроке или возврате',
        cards: [lastDay, refundPending, noBreakdown],
      },
      {
        id: 'points', title: 'Цена и баллы',
        note: 'Как карточка показывает оплату баллами, начисление и возврат',
        cards: [paidWithPoints, awarded, refundedPoints],
      },
      {
        id: 'long-text', title: 'Длинные тексты',
        note: 'Как карточка ведёт себя, когда названия, цена или адрес не помещаются',
        cards: [longList, ...longNames],
      },
    ];
    return catalogue;
  };

  window.CARDS = { render, fit, icon, parts: { esc, status, price, doctor, address, link, prep, resultEta, informer, button }, states: { VISIT, REQUEST, TELEMED, LAB }, visit, request, telemed, lab, sets, POINTS_PER_TEST, buttons: { AGAIN, REVIEW, OUTSIDE, REPEAT } };
})();
