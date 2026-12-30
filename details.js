// Детальки. render() рисует экран по карточке: у неё в source лежит, из какой записи она собрана.
(() => {
  const { icon, parts, states } = window.CARDS;
  const { esc, status, price, doctor, link, informer, button } = parts;
  const C = window.CONTENT;
  const D = window.LABDATA;
  const CARD = 'на карту •• 4417';
  const BANK = 'в течение 10 дней, срок зависит от банка';

  // ——— Части экрана ———
  const island = (blocks, cls = '') => `<section class="island ${cls}">${blocks.filter(Boolean).join('')}</section>`;
  const row = (ic, text, extra = '') => `<button type="button" class="link">${ic ? icon(ic) : ''}<span class="link-text">${esc(text)}${icon('chevron-20')}</span>${extra}</button>`;
  const big = (b) => button({ ...b, large: true });
  const AGAIN = big({ label: 'Записаться ещё раз', points: 100 });
  const REVIEW = big({ label: 'Оставить отзыв', points: 50, kind: 'secondary' });
  const REORDER = big({ label: 'Заказать ещё раз' });
  const MOVE = row('calendar-move', 'Перенести или отменить');

  const what = (main, note, extra = '') => `<div class="what"><p class="what-main">${esc(main)}</p>${note ? `<p class="what-note">${esc(note)}</p>` : ''}${extra}</div>`;
  const head = (st, title, cost, after = '') => `<div class="island-head"><div class="card-state">${status(st)}</div><div class="card-head"><h3>${esc(title)}</h3>${cost ? price(cost) : ''}</div>${after}</div>`;

  // Чем оплачено и откуда скидка: small-информер из UI Kit. Процент считаем из цен на этом же экране
  const PROMO = { hot: ['fire', (n) => `−${n}% по горящей цене`], brand: ['service', (n) => `−${n}% скидка от НаПоправку, действует только на первый приём`], points: ['coin-line'] };
  const promo = (p) => {
    if (!p || !PROMO[p.type]) return '';
    const [ic, text] = PROMO[p.type], sum = (s) => parseInt(s.replace(/\D/g, ''), 10);
    return `<div class="promo promo--${p.type}">${icon(ic)}<div>${text ? `<p>${text(Math.round((1 - sum(p.now) / sum(p.old)) * 100))}</p>` : ''}${p.points ? `<p class="promo-points">Оплачено частично ${icon('coin-16')} баллами</p>` : ''}</div></div>`;
  };

  const contacts = (p, links, extra = '') => `<div class="contacts"><button type="button" class="place-open"><span class="place-name">${esc(p.name)}</span>${icon('chevron-24', 'card-chevron')}</button><div class="place"><p>${esc(p.address)}</p><p class="metro metro--${p.line || 2}"><i></i>${esc(p.metro)}<span>${esc(p.distance)}</span></p></div>${links}${extra}</div>`;
  const map = (p) => `<div class="route">${p.map ? `<img src="./assets/maps/${p.map}.webp" alt="Карта: ${esc(p.address)}" width="370" height="132" loading="lazy">` : ''}${row('route', 'Построить маршрут')}</div>`;

  const files = (list, action) => `<ul class="files">${list.map(([name, date]) => `<li>${icon('file-jpeg')}<div><p>${esc(name)}</p><p class="line">${esc(date)}</p></div>${action(name)}</li>`).join('')}</ul>`;
  const documents = (list) => island([
    `<div class="docs-head"><h4>Документы</h4><p class="what-note">JPEG или PNG</p></div>`,
    list.length ? files(list, (name) => `<button type="button" aria-label="Удалить ${esc(name)}">${icon('trash')}</button>`) : '',
    row(null, 'Добавить'),
  ], 'island--links island--docs');
  // Примеры длинных названий собраны без результатов: открывать у них нечего
  const SAMPLE = 'data-act="note" data-arg="Это пример длинных названий, результатов у него нет"';
  // Бланки присылает лаборатория: их можно открыть, но не добавить и не удалить
  const forms = (list) => island([
    '<h4>Бланки результатов</h4>',
    `<ul class="files">${list.map(([name, date, opens]) => `<li><button type="button" class="file-open" ${opens}>${icon('file-pdf')}<span><span class="file-name">${esc(name)}</span><span class="line">${esc(date)}</span></span>${icon('chevron-24', 'card-chevron')}</button></li>`).join('')}</ul>`,
  ], 'island--links island--docs');
  // Блок-кнопка «ИИ-врач» по макету 16373:144010: в биомаркере, анализе и заказе с результатами. key — под каким именем хранится чат
  const askAi = (id, many, key = id) => `<button type="button" class="ask-ai" data-over="chat-${id}"><img src="./assets/labs/ai-doctor.webp" alt="" width="72" height="72"><span class="ask-ai-text"><b>Обсудите результаты ${many ? 'анализов' : 'анализа'} с&nbsp;ИИ-врачом</b><span class="ask-ai-pill">${D.chats[key] ? 'Вернуться в чат' : 'Обсудить бесплатно'}${icon('arrow-16')}</span></span></button>`;

  const services = () => island([
    '<h3>Рекомендуемые услуги</h3>',
    `<div class="services">${C.recommended.map(([name, cost, ic]) => `<button type="button" class="service"><span class="service-top"><span>${esc(name)}</span>${icon(ic)}</span><span class="service-bottom"><span class="service-price">${esc(cost)}</span>${icon('chevron-double')}</span></button>`).join('')}</div>`,
  ], 'island--services');

  const about = (rows) => `<div class="about">${rows.map(([name, value, copy]) => `<p><b>${name}</b><span>${esc(value)}</span>${copy ? `<button type="button" aria-label="Скопировать ${name.replace(':', '')}">${icon('copy')}</button>` : ''}</p>`).join('')}</div>`;

  // ——— Дата создания и номер: выводятся из даты записи, чтобы не заводить их для каждой карточки ———
  const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const parse = (s) => {
    const [, day, month, year, h, m] = s.match(/(\d+) ([а-я]+)(?: (\d{4}))?(?:, (\d+):(\d+))?/);
    const i = MONTHS.indexOf(month);
    return new Date(year || (i === 0 ? 2027 : 2026), i, day, h || 9, m || 0);
  };
  const two = (n) => String(n).padStart(2, '0');
  const say = (d, time = true) => `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}${time ? `, ${two(d.getHours())}:${two(d.getMinutes())}` : ''}`;
  const shift = (d, days, minutes) => new Date(d.getTime() + days * 864e5 + minutes * 6e4);
  // Номер зависит и от услуги: две записи, созданные в одну минуту, не должны совпасть
  const number = (d, title = '') => `9089${7000000 + (Math.floor(d.getTime() / 6e4) + [...title].reduce((sum, c) => sum * 31 + c.charCodeAt(0), 7) % 99991) % 1000000}`;
  // Запись не может быть создана позже сегодняшнего дня прототипа
  const TODAY = new Date(`${D.today}T09:40:00`);
  const created = (date) => {
    const d = shift(parse(date), -4, 163);
    return d < TODAY ? d : shift(TODAY, -(d.getDate() % 3), -(d.getMinutes() + 7));
  };

  const doctorOpen = (who) => `<button type="button" class="doctor-open">${doctor({ photo: who.photo, name: who.name })}${icon('chevron-24', 'card-chevron')}</button>`;

  // ——— Очная запись ———
  const visits = ({ state, who, clinic, date, recognized }, person, extra) => {
    const def = states.VISIT[state];
    const before = state === 'confirmed' || state === 'pending';
    const after = state === 'visited' || state === 'unconfirmed';
    const outside = state === 'outside';
    const showContacts = !outside || recognized;
    const points = {
      confirmed: { type: 'soon', points: 200 }, pending: { type: 'soon', points: 200 }, unconfirmed: { type: 'confirm' },
      visited: extra.needDocument ? { type: 'soon', points: extra.points || 100, needDocument: true } : { type: 'given', points: extra.points || 200 },
    }[state];
    const buttons = outside ? (recognized ? window.CARDS.buttons.OUTSIDE.map(big) : [])
      : state === 'visited' ? [AGAIN, extra.reviewed ? '' : REVIEW] : [AGAIN];
    if (state === 'confirmed') buttons.unshift(MOVE);
    const made = created(date);
    const visitDay = parse(date);
    const attached = (outside ? [['узи.jpg', say(shift(visitDay, 0, 620))], ['заключение.jpg', say(shift(visitDay, 0, 621))]]
      : [['заключение.jpg', say(shift(visitDay, 0, 65))], ['чек.jpg', say(shift(visitDay, 0, 67))]]).slice(0, extra.docs);
    return {
      title: 'Детали записи', date: def.hideDate ? null : date,
      body: [
        island([
          head(def.status, who.title, def.price && extra.price, !showContacts ? `<p class="what-note head-note">${esc(clinic.name)}</p>` : ''),
          state === 'error' && what('Клиника не приняла запись', 'Приезжать не нужно. Выберите другое время или позвоните в клинику'),
          who.name && doctorOpen(who),
          def.price && promo(extra.price),
          points && informer(points),
          buttons.length && `<div class="stack">${buttons.join('')}</div>`,
        ]),
        showContacts && island([contacts(clinic, link({ phone: clinic.phone })), (before || after || recognized) && map(clinic)], 'island--links island--place'),
        (before || after || outside) && (!extra.needDocument || attached.length > 0) && documents(attached),
        services(),
        about([['Пациент:', person], ...(outside ? [] : [['Запись:', `от ${say(made)}`], ['ID записи:', number(made, `${who.title}${who.name || ''}`), true]])]),
      ],
    };
  };

  // ——— Заявка: устроена как запись, но время ещё не подтверждено ———
  const REQUEST_TEXT = {
    sent: ['Клиника перезвонит, чтобы подтвердить время', 'До подтверждения приезжать не нужно'],
    calling: ['Ответьте на звонок, чтобы подтвердить запись', 'Если пропустили звонок, перезвоните в клинику'],
    processing: ['Уточняем результат звонка', 'Статус обновится в течение суток после звонка'],
    noAnswer: ['Клиника не дозвонилась', 'Для подтверждения записи перезвоните в клинику'],
    failed: ['По телефону записаться не получилось', 'Выберите другое время или позвоните в клинику'],
    self: ['Вы сами дозвонились в клинику', 'Обратный звонок отменили. Детали приёма можно уточнить в клинике'],
    moved: ['Обратный звонок перенесли на другой день', 'По этой заявке клиника не позвонит'],
  };
  const requests = ({ state, who, clinic, date }, person, extra) => {
    const def = states.REQUEST[state];
    const waiting = !!def.full;
    const dated = /\d/.test(date);
    const made = dated ? created(date) : shift(TODAY, 0, -52);
    const text = dated ? REQUEST_TEXT[state] : ['Клиника перезвонит, чтобы выбрать время', REQUEST_TEXT[state][1]];
    return {
      title: 'Детали заявки', date: waiting && dated ? `Предварительно: ${date}` : date,
      body: [
        island([
          head(def.status, who.title, def.price && extra.price),
          what(...text),
          who.name && doctorOpen(who),
          waiting && informer({ type: 'soon', text: 'Баллы будут начислены после подтверждения записи', points: 200 }),
          AGAIN,
        ]),
        island([contacts(clinic, link({ phone: clinic.phone })), waiting && map(clinic)], 'island--links island--place'),
        waiting && documents([]),
        services(),
        about([['Пациент:', person], ['Заявка:', `от ${say(made)}`], ['ID заявки:', number(made, `${who.title}${who.name || ''}`), true]]),
      ],
    };
  };

  // ——— Онлайн-консультация: деталька есть только у завершённой ———
  const telemed = ({ state, who, date }, person, extra) => ({
    title: 'Детали консультации', date,
    body: [island([
      head(states.TELEMED[state].status, extra.topic || C.topics[0]),
      doctor(who),
      `<div class="links">${state === 'ready' ? row('file-20', 'Медзаключение', '<span class="status status--green">Готово</span>') : ''}${row('chat-20', 'История чата')}${row('star-20', 'Оставьте отзыв')}</div>`,
      big({ label: 'Обратиться повторно' }),
    ])],
  });

  // ——— Заказ анализов ———
  const labs = ({ state, who: order, clinic, date }, person, extra) => {
    const def = states.LAB[state];
    const before = state === 'creating' || state === 'waiting';
    // Баллами оплачена та часть, что видна в цене карточки
    const used = extra.points || (extra.price.type === 'points' ? order.sum - parseInt(extra.price.now.replace(/\D/g, ''), 10) : 0);
    const paid = C.rub(order.sum - used);
    const count = order.tests.length;
    const ready = extra.docs;
    const promise = { type: 'soon', text: 'Начислим по 50 баллов за каждый выполненный анализ', points: `до ${count * 50}` };
    const partly = { type: 'soon', text: 'За выполненные анализы вам начислены баллы', points: ready * 50 };
    const given = { type: 'given', text: 'За этот заказ вам начислены баллы', points: count * 50 };
    const WORK = ['work', '', 'В работе'], FAIL = ['fail', '', 'Не выполнен'];
    // Готовые анализы стоят в заказе первыми, итог у них тот же, что в разделе «Анализы»
    const done = order.rec ? D.testsOf(order.rec) : [];
    const result = (i) => (done[i] ? D.summary(done[i]) : extra.results && extra.results[i]);
    const S = {
      creating: { what: ['Оплата прошла', 'Дождитесь подтверждения лаборатории перед визитом'], informer: promise },
      waiting: { what: [`Сдать ${C.deadline.replace('До', 'до')}`], informer: promise },
      working: { informer: promise, tests: () => WORK },
      partial: { what: [`Готово ${ready} из ${count} · ещё ${count - ready} в работе`], informer: partly, tests: (i) => result(i) || WORK },
      ready: { informer: given, again: true, tests: result },
      done: { box: true, informer: given, again: true },
      incomplete: { what: [`Выполнено ${ready} из ${count} · вернули ${order.rest(ready)}`, `Вернули ${CARD} за анализ, который лаборатория не смогла выполнить. Деньги поступят ${BANK}`], informer: partly, again: true, tests: (i) => result(i) || FAIL, back: order.rest(ready) },
      expired: { what: [`Вернули ${paid} ${CARD}`, `Сдать анализы можно было до ${say(shift(parse(date), 8, 0), false).replace(/ \d{4}$/, '')}. Деньги поступят ${BANK}`], again: true, back: paid },
      cancelling: { what: ['Отправили запрос в лабораторию', `Когда лаборатория подтвердит отмену, вернём ${paid} ${CARD}`] },
      cancelled: { what: [`Вернули ${paid} ${CARD}`, `Поступят ${BANK}`], again: true, back: paid },
      rejected: { what: [`Вернули ${paid} ${CARD}`, `Лаборатория не смогла принять заказ, приезжать не нужно. Деньги поступят ${BANK}`], again: true, back: paid },
    }[state];
    const cost = used ? { type: 'points', now: paid, old: order.price, points: state === 'cancelled' ? null : `−${used} баллов` } : { now: order.price };
    const returned = state === 'cancelled' && used ? `<p class="returned">${icon('coin-16')}${used} баллов вернулись на баланс</p>` : '';
    // Анализ из нескольких показателей открывает их список, из одного сразу ведёт в биомаркер
    const goes = (r) => (!r ? SAMPLE : r.rows.length > 1 ? `data-over="report-${r.id}"` : `data-over="marker-${r.rows[0].key}" data-pick="${r.id}"`);
    const test = ([name, sum], i) => {
      const st = S.tests && i < count ? S.tests(i) : null;
      const body = `<span><span class="test-name">${esc(name)}</span>${st ? `<span class="test-status test-status--${st[0]}">${st[1] ? icon(st[1]) : ''}${st[2]}</span>` : ''}<span class="test-price">${esc(sum)}</span></span>`;
      return `<li>${st && result(i) ? `<button type="button" class="test-open" ${goes(done[i])}>${body}${icon('chevron-24', 'card-chevron')}</button>` : `<div class="test-open">${body}</div>`}</li>`;
    };
    const dotted = (name, sum, cls = '') => `<p class="total-row ${cls}"><span>${name}</span><i></i><b>${esc(sum)}</b></p>`;
    const total = (name, sum) => `<p class="total"><span>${name}</span><b>${esc(sum)}</b></p>`;
    const composition = island([
      `<div><h4>Состав заказа</h4><ul class="tests">${[...order.tests, ['Взятие крови из вены', order.draw]].map(test).join('')}</ul></div>`,
      `<div class="totals">${used ? dotted('Стоимость', order.price) + dotted('Оплата баллами', `−${used} ₽`, 'total-row--points') + total('Оплачено', paid) : total('Итого', order.price)}${S.back ? dotted('Возвращено', S.back) : ''}</div>`,
    ]);
    const passport = `<p class="passport">${icon('info-16')}Не забудьте взять с собой паспорт<img src="./assets/details/passport.webp" alt="" width="47" height="59"></p>`;
    const place = island([contacts(clinic, link({ hours: clinic.hours }), before ? passport : ''), map(clinic)], `island--links island--place${before ? ' island--passport' : ''}`);
    const made = shift(parse(date), 0, (order.sum % 540) + 20);
    const results = order.tests.slice(0, extra.docs).map(([name], i) => [`${name}.pdf`, done[i] ? D.day(done[i].date) : say(shift(parse(date), 2, 0), false), done[i] ? `data-over="form-${done[i].id}"` : SAMPLE]);
    return {
      title: 'Детали заказа', date: `Заказ от ${date.replace(` ${TODAY.getFullYear()}`, '')}`,
      body: [
        island([
          head(def.status, 'Заказ анализов', cost, S.what ? what(S.what[0], S.what[1], returned) : ''),
          S.box && `<div class="consent">${what('Результаты можно получить в лаборатории', 'При заказе вы не дали согласие на их передачу в НаПоправку')}${row('info-20', 'Как получить результаты')}</div>`,
          promo(extra.price),
          S.informer && informer(S.informer),
          `<div class="links links--dark">${row('chat-20', 'Поддержка')}${before ? row('block-20', 'Отменить заказ') : ''}</div>`,
          S.again && REORDER,
        ], S.again ? '' : 'island--links'),
        done.length && island([askAi(`order-${order.rec}`, done.length > 1)]),
        before && `<button type="button" class="island prep"><img src="./assets/meddata/labs.webp" alt="" width="48" height="48"><span><b>Подготовка к анализам</b><small>Чтобы результаты были точными</small></span>${icon('chevron-24')}</button>`,
        ...(before ? [place, composition] : [composition, results.length && forms(results), place]),
        about([['Пациент:', extra.person || person], ['Заказ:', `от ${say(made)}`], ['ID заказа:', number(made), true]]),
      ],
    };
  };

  const KINDS = { visits, requests, telemed, labs };
  const header = (title, note) => `<header class="details-head"><div class="statusbar" aria-hidden="true"><b>10:10</b><img src="./assets/status-right.svg" alt="" width="67" height="12"></div><div class="toolbar"><button type="button" class="back" aria-label="Назад">${icon('chevron-left')}</button><div><h2>${title}</h2>${note ? `<p>${esc(note)}</p>` : ''}</div></div></header>`;
  // Файлов в детальке столько же, сколько показывает скрепка на карточке.
  // extra — отличия экрана, person — полное имя пациента
  const render = (card, person, extra = {}) => {
    const d = KINDS[card.source.type](card.source, person, { ...extra, docs: card.docs || 0, price: card.price });
    return `${header(d.title, d.date)}${d.body.filter(Boolean).join('')}<div class="home-indicator" aria-hidden="true"></div>`;
  };

  window.DETAILS = { render, header, askAi, sets: C.details(window.CARDS) };
})();
