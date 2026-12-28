(() => {
  const { render, icon } = window.CARDS;
  const C = window.CONTENT;
  const feed = C.feed(window.CARDS);
  const sets = window.CARDS.sets(C);
  const $ = (s, root = document) => root.querySelector(s);

  const SCREENS = [['all', 'Все записи'], ['clinic', 'В клинику'], ['labs', 'Анализы'], ['online', 'Онлайн-консультации'], ['data', 'Медданные']];
  const TYPES = [['visits', 'Очные записи'], ['requests', 'Заявки'], ['telemed', 'Онлайн-консультации'], ['labs', 'Анализы']];
  const FILTERS = [['clinic', 'В клинику', 'service'], ['labs', 'Анализы', 'flask'], ['online', 'Онлайн-консультации', 'chat-filter']];
  const DETAILS = window.DETAILS;
  const PATIENT = window.PATIENT;
  const VIEWS = { phone: SCREENS, cards: TYPES, details: TYPES };

  // Адрес хранит вид, экран и вариант Медкарты: #phone/labs, #phone/data/2, #cards/telemed.
  // Две и больше медкарт — хвост m: #phone/all/m3, #phone/data/2/m2.
  // Лента по датам — dates: #phone/all/dates. «О пациенте» и его раздел: #phone/data/1/patient, #phone/data/1/allergy.
  // Открытая деталька: #phone/all/1/2 (вторая карточка ленты). «Карточки» и «Детальки»: #details/labs — все состояния, #details/labs/3 — только третье
  const readHash = () => {
    const parts = location.hash.slice(1).split('/');
    const count = parts.find((p) => /^m[1-3]$/.test(p));
    const [view, option, third, opened] = parts.filter((p) => p !== count && p !== 'dates');
    const v = VIEWS[view] ? view : 'phone';
    return { view: v, id: VIEWS[v].some(([id]) => id === option) ? option : VIEWS[v][0][0], third, opened, count: count ? Number(count[1]) : 1, dates: parts.includes('dates') };
  };

  const state = { view: 'phone', variant: '1', count: 1, section: 'feed', cards: 'visits', filter: null, patient: null, details: 'visits', shown: { cards: null, details: null }, open: null, profile: null, dates: false };
  const screenId = () => (state.section === 'data' ? 'data' : state.filter || 'all');
  const option = () => (state.view === 'phone' ? screenId() : state[state.view]);
  const choose = (id) => {
    if (state.view !== 'phone') { state[state.view] = id; state.shown[state.view] = null; }
    else if (id === 'data') state.section = 'data';
    else Object.assign(state, { section: 'feed', filter: id === 'all' ? null : id, patient: null });
  };

  // Первая медкарта — своя. Записи тех, чьей медкарты нет, считаем своими: лента не меняется, чужих записей в ней нет
  const patients = () => C.patients.slice(0, state.count);
  const owner = (who) => (patients().some((p) => p.id === who) ? who : C.patients[0].id);
  const setCount = (n) => {
    state.count = n;
    if (!patients().some((p) => p.id === state.patient)) state.patient = null;
  };

  // Чипы состояний в «Карточках» и «Детальках». У карточек одно состояние бывает в двух группах: с врачом и без
  const cardNames = (id) => [...new Set(sets[id].flatMap(([, cards]) => cards.map(([name]) => name)))];
  const names = () => (state.view === 'cards' ? cardNames(state.cards) : DETAILS.sets[state.details].map(([name]) => name));
  const shown = () => state.shown[state.view];

  const canOpen = (card) => !!card.source && card.details !== false;
  // Что открыто поверх экрана: деталька или «О пациенте»
  const close = () => { state.open = null; state.profile = null; };

  const openHash = () => {
    const { view, id, third, opened, count, dates } = readHash();
    state.view = view; close();
    // Возврат из детальки не сбрасывает выбранного пациента
    if (option() !== id) choose(id);
    if (view === 'phone') {
      setCount(count);
      state.variant = third === '2' ? '2' : '1';
      state.dates = dates;
      const item = feed[opened - 1];
      if (id === 'data') state.profile = PATIENT.screens[opened] ? opened : null;
      else if (item && canOpen(item[3])) state.open = Number(opened);
    }
    else state.shown[view] = names()[third - 1] ? third - 1 : null;
  };

  const drawControls = () => {
    document.body.dataset.view = state.view;
    document.querySelectorAll('.view-switch button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === state.view));
    document.body.dataset.variant = state.variant;
    $(`#variants input[value="${state.variant}"]`).checked = true;
    $(`#count input[value="${state.count}"]`).checked = true;
    $(`#grouping input[value="${state.dates ? 'dates' : 'groups'}"]`).checked = true;
    const box = $('#options');
    if (box.dataset.for !== state.view) {
      box.dataset.for = state.view;
      $('legend', box).textContent = { phone: 'Экран', cards: 'Тип карточки', details: 'Тип детальки' }[state.view];
      $('.options-list', box).innerHTML = VIEWS[state.view].map(([id, name]) => `<label><input type="radio" name="option" value="${id}"><span>${name}</span></label>`).join('');
    }
    $(`#options input[value="${option()}"]`).checked = true;
  };

  const drawSections = () => {
    const data = state.section === 'data';
    document.body.dataset.section = state.section;
    document.querySelectorAll('.sections button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.section === state.section));
    $('.filters').hidden = $('.feed').hidden = data;
    $('.data').hidden = $('.fab').hidden = !data;
  };

  // На Медданных нет «Все»: там всегда выбран один пациент. Выбранный чип в обоих разделах подписан именем
  const patientId = () => (state.section === 'data' && !state.patient ? C.patients[0].id : state.patient);

  const drawPatients = () => {
    const data = state.section === 'data';
    // В записях выбирать не из кого, пока медкарта одна. На Медданных чипы видны всегда
    $('.patients').hidden = !data && state.count < 2;
    const chosen = patientId();
    $('.patients').innerHTML = (data ? '' : `<button type="button" class="patient patient--all" data-patient="" aria-pressed="${!chosen}">Все</button>`)
      + patients().map((p) => `<button type="button" class="patient" data-patient="${p.id}" aria-pressed="${chosen === p.id}" aria-label="${p.name}">${
        chosen === p.id ? `<img src="${p.avatar}" alt="" width="24" height="24"><span>${p.name}</span>` : `<img src="${p.avatar}" alt="" width="28" height="28">`
      }</button>`).join('')
      + `<button type="button" class="patient patient--add" aria-label="Добавить пациента">${icon('plus')}</button>`;
    // Чип с именем шире: если он вышел за край, прокручиваем ряд, чтобы имя было видно целиком
    const row = $('.patients').getBoundingClientRect();
    const on = $('.patients [aria-pressed="true"]').getBoundingClientRect();
    if (on.right > row.right - 16) $('.patients').scrollLeft += on.right - row.right + 16;
    else if (on.left < row.left + 16) $('.patients').scrollLeft += on.left - row.left - 16;
  };

  const drawFilters = () => {
    $('.filters-row').innerHTML = FILTERS.map(([id, name, ic]) => {
      const on = state.filter === id;
      return `<button type="button" class="filter" data-filter="${id}" aria-pressed="${on}">${icon(ic)}${name}${on ? icon('close', 'filter-close') : ''}</button>`;
    }).join('') + `<button type="button" class="filter">${icon('filter')}Фильтры${icon('caret', 'filter-caret')}</button>`;
    const on = $('.filter[aria-pressed="true"]');
    const row = $('.filters');
    row.scrollLeft = on && on.offsetLeft + on.offsetWidth > row.clientWidth - 16 ? on.offsetLeft - (row.clientWidth - on.offsetWidth) / 2 : 0;
  };

  // «28 декабря, 18:30» или «Заказ от 23 декабря 2026» — день для заголовка и остаток для карточки. Без даты консультация идёт сейчас
  const splitDate = (date) => {
    const m = /(\d+) ([а-я]+)(?: (\d{4}))?(?:, (.+))?$/.exec(date || '');
    return m ? { day: `${m[1]} ${m[2].slice(0, 3)} ${m[3] || 2026}`, time: m[4] || null } : { day: 'Сегодня', time: null };
  };
  const feedCard = (item, extra) => render({ ...item[3], ...extra, open: canOpen(item[3]) ? feed.indexOf(item) + 1 : null });

  const drawByDates = (items) => {
    const days = [];
    items.forEach((item) => {
      const { day, time } = splitDate(item[3].date);
      if (!days.length || days[days.length - 1].day !== day) days.push({ day, cards: [] });
      days[days.length - 1].cards.push(feedCard(item, { date: time }));
    });
    return days.map(({ day, cards }) => `<section class="day"><h2>${day}</h2>${cards.join('')}</section>`).join('');
  };
  const drawByGroups = (items) => [['now', 'Актуальное'], ['past', 'История']].map(([group, title]) => {
    const cards = items.filter(([g]) => g === group);
    return cards.length ? `<section><h2>${title}</h2>${cards.map((i) => feedCard(i)).join('')}</section>` : '';
  }).join('');

  const drawFeed = () => {
    const items = feed.filter(([, type, who]) => (!state.filter || type === state.filter) && (!state.patient || owner(who) === state.patient));
    $('.feed').innerHTML = (state.dates ? drawByDates : drawByGroups)(items) || '<p class="feed-empty">Таких записей нет</p>';
  };

  const drawData = () => {
    $('.data').innerHTML = `<button type="button" class="search">${icon('search')}<span>Поиск по медданным</span></button><div class="tiles">${
      C.data.map(([img, title, notes]) => `<button type="button" class="tile"${notes ? '' : ` data-profile="${img}"`}><img src="./assets/meddata/${img}.webp" alt="" width="56" height="56"><span class="tile-title">${title}</span><span class="tile-note">${notes ? notes[patientId()] : PATIENT.note(patientId())}</span></button>`).join('')
    }</div>`;
  };

  const drawOpened = () => {
    const box = $('.stage .details');
    box.hidden = !state.open && !state.profile;
    if (state.profile) { box.innerHTML = PATIENT.screens[state.profile](patientId()); return; }
    if (!state.open) { box.innerHTML = ''; return; }
    const [, , who, card] = feed[state.open - 1];
    box.innerHTML = DETAILS.render(card, C.people[owner(who)], { points: card.informer && card.informer.points, reviewed: card.buttons && card.buttons.length < 2 });
  };

  const picker = () => {
    const chip = (name, i) => `<button type="button" data-shown="${i === null ? '' : i}" aria-pressed="${i === shown()}">${name}</button>`;
    return `<div class="state-picker" role="group" aria-label="Состояние">${chip('Все', null)}${names().map(chip).join('')}</div>`;
  };

  const drawDetails = () => {
    const list = DETAILS.sets[state.details];
    $('.board').innerHTML = `${picker()}
      <section><h2>${TYPES.find(([id]) => id === state.details)[1]}</h2><div class="board-grid">${
        (shown() === null ? list : [list[shown()]]).map(([name, card, extra]) => `<figure><figcaption>${name}</figcaption><article class="details">${DETAILS.render(card, C.people.alexandra, extra)}</article></figure>`).join('')
      }</div></section>`;
  };

  const drawCards = () => {
    const figure = ([name, card]) => `<figure><figcaption>${name}</figcaption>${render(card)}</figure>`;
    const section = (title, cards) => `<section><h2>${title}</h2><div class="board-grid">${cards.map(figure).join('')}</div></section>`;
    if (shown() === null) { $('.board').innerHTML = picker() + sets[state.cards].map(([title, cards]) => section(title, cards)).join(''); return; }
    const chosen = names()[shown()];
    const found = sets[state.cards].flatMap(([title, cards]) => cards.filter(([name]) => name === chosen).map(([, card]) => [title, card]));
    // Состояние уже названо на чипе. Если карточек две, подписываем, чем они отличаются
    $('.board').innerHTML = picker() + section(chosen, found.length > 1 ? found : [[chosen, found[0][1]]]);
  };

  const settingsTail = () => (state.view === 'phone' ? `${state.dates ? '/dates' : ''}${state.count > 1 ? `/m${state.count}` : ''}` : '');
  const opened = () => state.open || state.profile;
  const toTop = () => { $('.screen-scroll').scrollTop = 0; if (matchMedia('(max-width: 899px)').matches && state.view === 'phone') return; scrollTo(0, 0); };
  const draw = () => {
    drawControls();
    const board = $('.board');
    board.classList.toggle('board--details', state.view === 'details');
    board.classList.toggle('board--one', state.view !== 'phone' && shown() !== null);
    if (state.view === 'cards') drawCards();
    else if (state.view === 'details') drawDetails();
    else {
      drawSections(); drawPatients();
      if (state.section === 'data') drawData(); else { drawFilters(); drawFeed(); }
      drawOpened();
    }
    if (state.view !== 'phone') {
      const on = $('.state-picker [aria-pressed="true"]');
      on.parentNode.scrollLeft = on.offsetLeft - (innerWidth - on.offsetWidth) / 2;
    }
    CARDS.fit(document.body);
    const tail = state.view === 'phone' ? (opened() ? `/${state.variant}/${opened()}` : state.variant === '2' ? '/2' : '')
      : shown() === null ? '' : `/${shown() + 1}`;
    const hash = `#${state.view}/${option()}${tail}${settingsTail()}`;
    if (location.hash !== hash) history.replaceState(history.state, '', hash);
  };

  $('.view-switch').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) { state.view = b.dataset.view; close(); draw(); toTop(); }
  });
  $('#variants').addEventListener('change', (e) => { state.variant = e.target.value; close(); draw(); toTop(); });
  $('#count').addEventListener('change', (e) => { close(); setCount(Number(e.target.value)); draw(); toTop(); });
  $('#grouping').addEventListener('change', (e) => { close(); state.dates = e.target.value === 'dates'; draw(); toTop(); });
  $('#options').addEventListener('change', (e) => { close(); choose(e.target.value); draw(); toTop(); });
  $('.sections').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    state.section = b.dataset.section; draw(); toTop();
    // На телефоне прокручивается вся страница: возвращаемся к началу экрана, если ушли ниже
    const top = $('.stage').offsetTop;
    if (scrollY > top) scrollTo(0, top);
  });
  $('.filters').addEventListener('click', (e) => {
    const b = e.target.closest('[data-filter]');
    if (b) { state.filter = state.filter === b.dataset.filter ? null : b.dataset.filter; draw(); }
  });
  $('.patients').addEventListener('click', (e) => {
    const b = e.target.closest('[data-patient]');
    if (b) { state.patient = b.dataset.patient || null; draw(); $('.patients [aria-pressed="true"]').focus({ preventScroll: true }); }
  });
  // Деталька и «О пациенте» открываются поверх экрана. Кнопка «Назад» в браузере и на экране ведут в то же место.
  // depth — сколько экранов открыто нажатиями, trail помнит место на каждом из них
  const depth = () => (history.state && history.state.depth) || 0;
  const trail = [];
  let level = depth();
  const scroller = () => $('.screen-scroll');
  const openOver = (changes, selector) => {
    trail[level] = { top: scroller().scrollTop, page: scrollY, selector };
    Object.assign(state, changes);
    level += 1;
    history.pushState({ depth: level }, '', location.hash);
    draw();
    scroller().scrollTop = 0;
    if (scrollY > $('.stage').offsetTop) scrollTo(0, $('.stage').offsetTop);
    $('.stage .back').focus({ preventScroll: true });
  };
  const goBack = () => {
    if (level) { history.back(); return; }
    if (state.profile && state.profile !== 'patient') state.profile = 'patient'; else close();
    draw(); toTop();
  };
  $('.feed').addEventListener('click', (e) => {
    const b = e.target.closest('[data-open]');
    if (b) openOver({ open: Number(b.dataset.open) }, `[data-open="${b.dataset.open}"]`);
  });
  $('.data').addEventListener('click', (e) => {
    const b = e.target.closest('[data-profile]');
    if (b) openOver({ profile: b.dataset.profile }, '.tile[data-profile]');
  });
  $('.stage .details').addEventListener('click', (e) => {
    const row = e.target.closest('[data-profile]');
    if (row) openOver({ profile: row.dataset.profile }, '.profile-row[data-profile]');
    else if (e.target.closest('.back')) goBack();
    else if (e.target.closest('.save .button')) { PATIENT.save($('.stage .details'), patientId()); goBack(); }
  });
  $('.stage .details').addEventListener('change', (e) => {
    if (e.target.type === 'checkbox') PATIENT.toggle($('.stage .details'), e.target);
  });
  $('.board').addEventListener('click', (e) => {
    const b = e.target.closest('[data-shown]');
    if (!b) return;
    state.shown[state.view] = b.dataset.shown === '' ? null : Number(b.dataset.shown);
    draw();
    $('.state-picker [aria-pressed="true"]').focus({ preventScroll: true });
    // Чипы закреплены сверху: новую детальку показываем с начала
    if (scrollY > $('.board').offsetTop) scrollTo(0, $('.board').offsetTop);
  });
  addEventListener('popstate', () => {
    const place = depth() < level && trail[depth()];
    level = depth();
    openHash(); draw();
    if (!place) return;
    scroller().scrollTop = place.top; scrollTo(0, place.page);
    const b = $(`.stage ${place.selector}`);
    if (b) b.focus({ preventScroll: true });
  });

  $('.tabbar nav').innerHTML = [['home', 'Главная'], ['records', 'Мои записи'], ['chat', 'Онлайн-<br>консультации'], ['tracker', 'Трекер<br>здоровья'], ['profile', 'Профиль']]
    .map(([id, name]) => `<button type="button" class="tab tab--${id}"${id === 'records' ? ' aria-current="page"' : ''}>${icon(`tab-${id}`)}<span>${name}</span></button>`).join('');

  $('.fab').innerHTML = icon('plus-24');
  openHash(); draw();
  // Названия анализов подогнаны под ширину карточки: считаем заново, когда меняется она или загрузился шрифт
  let width = innerWidth;
  addEventListener('resize', () => { if (innerWidth !== width) { width = innerWidth; CARDS.fit(document.body); } });
  document.fonts.ready.then(() => CARDS.fit(document.body));
})();
