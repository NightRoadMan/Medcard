(() => {
  const { render, icon } = window.CARDS;
  const C = window.CONTENT;
  const feed = C.feed(window.CARDS);
  const sets = window.CARDS.sets(C);
  const cardGroups = { visits: sets.clinic, labs: sets.labGroups };
  const $ = (s, root = document) => root.querySelector(s);

  const SCREENS = [['all', 'Все записи'], ['clinic', 'В клинику'], ['labs', 'Анализы'], ['online', 'Онлайн-консультации'], ['data', 'Медданные']];
  const TYPES = [['visits', 'Очные записи'], ['requests', 'Заявки'], ['telemed', 'Онлайн-консультации'], ['labs', 'Анализы']];
  const FILTERS = [['clinic', 'В клинику', 'service'], ['labs', 'Анализы', 'flask'], ['online', 'Онлайн-консультации', 'chat-filter']];
  const orderedFilters = (ids) => FILTERS.map(([id]) => id).filter((id) => ids.includes(id));
  const DETAILS = window.DETAILS;
  const PATIENT = window.PATIENT;
  const LABS = window.LABS;
  const VIEWS = { phone: SCREENS, cards: [['visits', 'Запись в клинику'], ...TYPES.slice(2)], details: TYPES };

  // Адрес хранит вид, экран и вариант Медкарты: #phone/clinic+labs, #phone/data/2, #cards/telemed.
  // Две и больше медкарт — хвост m: #phone/all/m3, #phone/data/2/m2.
  // Лента по датам — dates: #phone/all/dates. Выбранный пациент стоит последним: #phone/all/m3/misha.
  // Экран поверх раздела — четвёртая часть: #phone/all/1/2 (деталька второй карточки ленты), #phone/data/1/patient («О пациенте»),
  // #phone/data/1/labs и #phone/data/1/marker-tsh («Анализы»). «Карточки» и «Детальки»: #details/labs — все состояния, #details/labs/3 — только третье
  const readHash = () => {
    const parts = location.hash.slice(1).split('/');
    const count = parts.find((p) => /^m[1-3]$/.test(p));
    const who = parts.find((p) => C.patients.some((x) => x.id === p));
    const [view, option, third, over] = parts.filter((p) => p !== count && p !== who && p !== 'dates' && p !== 'clip-arrow');
    const v = Object.hasOwn(VIEWS, view) ? view : 'phone';
    const options = v === 'cards' ? TYPES : VIEWS[v];
    const id = v === 'phone' ? option || 'all' : options.find(([key]) => key === option)?.[0] || options[0][0];
    return { view: v, id, third, over, count: count ? Number(count[1]) : 1, dates: parts.includes('dates'), who: who || null };
  };

  const state = { view: 'phone', variant: '1', count: 1, section: 'feed', cards: 'visits', group: null, filters: [], patient: null, details: 'visits', shown: { cards: null, details: null }, over: null, dates: false };
  const screenId = () => (state.section === 'data' ? 'data' : state.filters.join('+') || 'all');
  const option = () => (state.view === 'phone' ? screenId() : state[state.view]);
  const choose = (id) => {
    if (state.view === 'cards') state.group = null;
    if (state.view !== 'phone') { state[state.view] = id; state.shown[state.view] = null; }
    else if (id === 'data') state.section = 'data';
    else Object.assign(state, { section: 'feed', filters: orderedFilters(id.split('+')), patient: null });
  };

  // Первая медкарта — своя. Записи к врачам тех, чьей медкарты нет, считаем своими.
  // Их заказы анализов прячем: результаты принадлежат конкретному человеку
  const patients = () => C.patients.slice(0, state.count);
  const owner = (who) => (patients().some((p) => p.id === who) ? who : C.patients[0].id);
  const inFeed = ([, , who, card]) => patients().some((p) => p.id === who) || !(card.source.who && card.source.who.rec);
  const setCount = (n) => {
    state.count = n;
    if (!patients().some((p) => p.id === state.patient)) state.patient = null;
  };

  // Чипы состояний в «Карточках» и «Детальках». У карточек одно состояние бывает в двух группах: с врачом и без
  // Явный номер оставляет место в адресах для удалённых примеров.
  const cardNames = (id) => {
    const labels = [];
    for (const [, cards] of sets[id]) {
      for (const [name, , number = labels.length + 1] of cards) {
        if (!labels.includes(name)) labels[number - 1] = name;
      }
    }
    return labels;
  };
  const cardLinks = new Map();
  for (const id of ['visits', 'requests', 'labs']) {
    const labels = cardNames(id);
    for (const [, cards] of sets[id]) {
      for (const [name, card] of cards) cardLinks.set(card, `#cards/${id}/${labels.indexOf(name) + 1}`);
    }
  }
  const names = () => (state.view === 'cards' ? cardNames(state.cards) : DETAILS.sets[state.details].map(([name]) => name));
  const shown = () => state.shown[state.view];

  const canOpen = (card) => !!card.source && card.details !== false;
  // Что открыто поверх экрана: номер карточки ленты, экран «О пациенте» или экран раздела «Анализы»
  const isCard = (over) => /^\d+$/.test(over);
  const isOverValid = (over) => {
    if (isCard(over)) { const item = feed[over - 1]; return !!item && canOpen(item[3]) && inFeed(item); }
    return !!PATIENT.screens[over] || LABS.valid(over);
  };
  const close = () => { state.over = null; LABS.closeSheet(); };

  const openHash = () => {
    const { view, id, third, over, count, dates, who } = readHash();
    state.view = view; close();
    // У заявок своя нумерация. Без номера или для удалённой заявки открываем общую галерею.
    if (view === 'cards' && id === 'requests' && !cardNames(id)[third - 1]) { choose('visits'); return; }
    if (option() !== id) choose(id);
    if (view === 'phone') {
      state.patient = who;
      setCount(count);
      state.variant = third === '2' ? '2' : '1';
      state.dates = dates;
      state.over = over && isOverValid(over) ? over : null;
    }
    else {
      if (view === 'cards') state.group = cardGroups[id]?.some((g) => g.id === third) ? third : null;
      state.shown[view] = names()[third - 1] ? third - 1 : null;
    }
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
    const selected = state.view === 'cards' && option() === 'requests' ? 'visits' : option();
    box.querySelectorAll('input').forEach((input) => { input.checked = input.value === selected; });
  };

  const drawSections = () => {
    const data = state.section === 'data';
    document.body.dataset.section = state.section;
    document.querySelectorAll('.sections button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.section === state.section));
    $('.filters').hidden = $('.feed').hidden = data;
    $('.data').hidden = !data;
    // Плюс добавляет документ на «Медданных» и бланк в списке анализов. В пустом списке для этого есть большая кнопка
    const inLabs = ['labs', 'watch'].includes(state.over);
    $('.fab').hidden = inLabs ? !LABS.hasMarkers() : !!state.over || !data;
    $('.fab').setAttribute('aria-label', state.over === 'watch' ? 'Выбрать показатели' : inLabs ? 'Добавить анализы' : 'Добавить документ');
  };

  // Чей экран показываем. На Медданных нет «Все»: там всегда выбран один пациент. У открытой карточки ленты это её владелец
  const patientId = () => {
    const card = state.over && isCard(state.over) && feed[state.over - 1];
    return state.patient || (card ? owner(card[2]) : C.patients[0].id);
  };

  const drawPatients = (data, row) => {
    // В записях выбирать не из кого, пока медкарта одна. На Медданных чипы видны всегда
    row.hidden = !data && state.count < 2;
    const chosen = data ? patientId() : state.patient;
    row.innerHTML = (data ? '' : `<button type="button" class="patient patient--all" data-patient="" aria-pressed="${!chosen}">Все</button>`)
      + patients().map((p) => `<button type="button" class="patient" data-patient="${p.id}" aria-pressed="${chosen === p.id}">${PATIENT.chip(p)}</button>`).join('')
      + `<button type="button" class="patient patient--add" aria-label="Добавить пациента">${icon('plus')}</button>`;
    // Если выбранный чип вышел за край, прокручиваем ряд, чтобы он был виден целиком
    const box = row.getBoundingClientRect();
    const on = $('[aria-pressed="true"]', row).getBoundingClientRect();
    if (on.right > box.right - 16) row.scrollLeft += on.right - box.right + 16;
    else if (on.left < box.left + 16) row.scrollLeft += on.left - box.left - 16;
  };

  const drawFilters = (row) => {
    const list = $('.filters-row', row);
    if (!list.childElementCount) {
      list.innerHTML = FILTERS.map(([id, name, ic]) =>
        `<button type="button" class="filter" data-filter="${id}">${icon(ic)}${name}${icon('close', 'filter-close')}</button>`
      ).join('') + `<button type="button" class="filter">${icon('filter')}Фильтры${icon('caret', 'filter-caret')}</button>`;
    }
    let changed = false;
    list.querySelectorAll('[data-filter]').forEach((b) => {
      const on = state.filters.includes(b.dataset.filter);
      if (b.getAttribute('aria-pressed') === String(on)) return;
      changed = true;
      b.setAttribute('aria-pressed', on);
      $('.filter-close', b).toggleAttribute('hidden', !on);
    });
    if (!changed) return;
    // При снятии фильтра оставляем в поле зрения нажатый чип, при выборе из панели — активный.
    const target = $('[data-filter]:focus', row) || $('[aria-pressed="true"]', row);
    if (!target) return;
    const left = target.offsetLeft, right = left + target.offsetWidth;
    if (left < row.scrollLeft) row.scrollLeft = left - 16;
    else if (right > row.scrollLeft + row.clientWidth) row.scrollLeft = right - row.clientWidth + 16;
  };

  // «28 декабря, 18:30» или «Заказ от 23 декабря 2026» — день для заголовка и остаток для карточки. Без даты консультация идёт сейчас
  const splitDate = (date) => {
    const m = /(\d+) ([а-я]+)(?: (\d{4}))?(?:, (.+))?$/.exec(date || '');
    return m ? { day: `${m[1]} ${m[2].slice(0, 3)} ${m[3] || 2026}`, time: m[4] || null } : { day: 'Сегодня', time: null };
  };
  const feedCard = (item, extra) => render({ ...item[3], ...extra, open: canOpen(item[3]) ? feed.indexOf(item) + 1 : null });

  // Сегодня и будущее по возрастанию, затем прошлое от нового к старому
  const byDate = (items) => {
    const today = Date.parse(window.LABDATA.today);
    const list = items.map((item, i) => {
      const { day } = splitDate(item[3].date);
      const [d, month, year] = day.split(' ');
      const time = day === 'Сегодня' ? today : Date.UTC(year, ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'].indexOf(month), d);
      return { item, i, day, time, past: time < today };
    });
    return list.sort((a, b) => a.past - b.past || (a.past ? b.time - a.time : a.time - b.time) || a.i - b.i);
  };
  const drawByDates = (items) => {
    // Без подтверждения дата приёма неизвестна. Показываем такие записи первыми без заголовка.
    const undated = items.filter((item) => item[3].hideDate);
    const days = undated.length ? [{ day: null, cards: undated.map((item) => feedCard(item)) }] : [];
    byDate(items.filter((item) => !item[3].hideDate)).forEach(({ item, day }) => {
      if (!days.length || days[days.length - 1].day !== day) days.push({ day, cards: [] });
      days[days.length - 1].cards.push(feedCard(item, { date: splitDate(item[3].date).time }));
    });
    return days.map(({ day, cards }) => `<section class="day">${day ? `<h2>${day}</h2>` : ''}${cards.join('')}</section>`).join('');
  };
  // Одним списком без заголовков: сначала предстоящее, затем прошедшее, как записано в content.js
  const drawAsList = (items) => {
    const cards = ['now', 'past'].flatMap((group) => items.filter(([g]) => g === group));
    return cards.length ? `<section>${cards.map((i) => feedCard(i)).join('')}</section>` : '';
  };

  const drawFeed = (box) => {
    const items = feed.filter((item) => inFeed(item) && (!state.filters.length || state.filters.includes(item[1])) && (!state.patient || owner(item[2]) === state.patient));
    box.innerHTML = (state.dates ? drawByDates : drawAsList)(items) || '<p class="feed-empty">Таких записей нет</p>';
  };

  const drawData = (box) => {
    const live = { labs: LABS.count, patient: PATIENT.note }; // подпись считается по данным, плитка открывает раздел
    box.innerHTML = `<button type="button" class="search">${icon('search')}<span>Поиск по медданным</span></button><div class="tiles">${
      C.data.map(([img, title, notes]) => `<button type="button" class="tile"${notes ? '' : ` data-over="${img}"`}><img src="./assets/meddata/tiles/${img}.webp" alt="" width="56" height="56"><span class="tile-title">${title}</span><span class="tile-note">${notes ? notes[patientId()] : live[img](patientId())}</span></button>`).join('')
    }</div>`;
  };

  const drawSection = (section, root) => {
    drawPatients(section === 'data', $('.patients', root));
    if (section === 'data') drawData($('.data', root));
    else { drawFilters($('.filters', root)); drawFeed($('.feed', root)); }
  };

  let drawn = null; // экран, который сейчас нарисован: при его обновлении ряды карточек не прыгают в начало
  const drawOver = () => {
    const box = $('.stage .details');
    // Экран мог исчезнуть вместе с пациентом или последним значением
    if (state.over && !isOverValid(state.over)) state.over = isCard(state.over) || PATIENT.screens[state.over] ? null : 'labs';
    const { over } = state;
    box.hidden = !over;
    const rows = () => [...box.querySelectorAll('.favs, .services, .doctors')];
    const moved = drawn === over ? rows().map((r) => r.scrollLeft) : [];
    drawn = over;
    if (!over) { box.innerHTML = ''; delete box.dataset.screen; return; }
    if (isCard(over)) {
      const [, , who, card] = feed[over - 1];
      box.dataset.screen = 'card';
      box.innerHTML = DETAILS.render(card, C.people[owner(who)], { points: card.informer?.points, needDocument: card.informer?.needDocument, reviewed: card.buttons && card.buttons.length < 2 });
    } else {
      box.dataset.screen = PATIENT.screens[over] ? 'patient' : over.split('-')[0];
      box.innerHTML = PATIENT.screens[over] ? PATIENT.screens[over](patientId()) : LABS.render(over);
    }
    rows().forEach((r, i) => { r.scrollLeft = moved[i] || 0; });
  };

  const picker = (group) => {
    const chip = (name, i) => `<button type="button" data-shown="${i === null ? '' : i}" aria-pressed="${i === shown()}">${name}</button>`;
    const labels = names();
    const chips = group ? group.cards.map(([name]) => chip(name, labels.indexOf(name))) : labels.map(chip);
    return `<div class="state-picker" role="group" aria-label="Состояние">${chip('Все', null)}${chips.join('')}</div>`;
  };

  const galleryNote = ({ source }) => source?.type === 'labs' && source.state === 'done'
    ? '<p class="gallery-note">Не входит в первую версию</p>' : '';

  const drawDetails = () => {
    const list = DETAILS.sets[state.details];
    $('.board').innerHTML = `${picker()}
      <section><h2>${TYPES.find(([id]) => id === state.details)[1]}</h2><div class="board-grid">${
        (shown() === null ? list : [list[shown()]]).map(([name, card, extra]) => {
          const who = (extra && extra.who) || C.patients[0].id;
          return `<figure data-who="${who}"><figcaption>${name}${galleryNote(card)}</figcaption><article class="details">${DETAILS.render(card, C.people[who], extra)}</article></figure>`;
        }).join('')
      }</div></section>`;
  };

  const drawCardGroups = (groups) => {
    const chip = ({ id, title, chip: label = title }) => `<button type="button" data-group="${id}" aria-pressed="${id === (state.group || '')}">${label}</button>`;
    const selected = groups.filter(({ id }) => !state.group || id === state.group);
    const example = ([name, card]) => `<figure><figcaption><a href="${cardLinks.get(card)}" title="Показать только это состояние">${name}</a>${galleryNote(card)}</figcaption>${render(card)}</figure>`;
    const attribute = state.cards === 'visits' ? 'data-clinic' : 'data-labs';
    $('.board').innerHTML = `<div class="state-picker group-picker" role="group" aria-label="Группа карточек">${chip({ id: '', title: 'Все' })}${groups.map(chip).join('')}</div>
        ${selected.map(({ id, title, note, cards }) => `<section ${attribute}="${id}"><h2>${title}</h2><p>${note}</p><div class="board-grid">${cards.map(example).join('')}</div></section>`).join('')}`;
  };

  const drawCards = () => {
    const groups = cardGroups[state.cards];
    if (shown() === null && groups) return drawCardGroups(groups);
    const figure = ([name, card]) => `<figure><figcaption>${name}${galleryNote(card)}</figcaption>${render(card)}</figure>`;
    const section = (title, cards) => `<section><h2>${title}</h2><div class="board-grid">${cards.map(figure).join('')}</div></section>`;
    if (shown() === null) { $('.board').innerHTML = picker() + sets[state.cards].map(([title, cards]) => section(title, cards)).join(''); return; }
    const chosen = names()[shown()];
    const found = sets[state.cards].flatMap(([title, cards]) => cards.filter(([name]) => name === chosen).map(([, card]) => [title, card]));
    // Состояние уже названо на чипе. Если карточек две, подписываем, чем они отличаются
    // В отдельных примерах анализов тоже не смешиваем статусы и частные случаи.
    const group = state.cards === 'labs' && groups.find(({ cards }) => cards.some(([name]) => name === chosen));
    $('.board').innerHTML = picker(group) + section(chosen, found.length > 1 ? found : [[chosen, found[0][1]]]);
  };

  const settingsTail = () => (state.view === 'phone' ? `${state.dates ? '/dates' : ''}${state.count > 1 ? `/m${state.count}` : ''}${state.count > 1 && state.patient && !(state.section === 'data' && state.patient === C.patients[0].id) ? `/${state.patient}` : ''}` : '');
  const toTop = () => { $('.screen-scroll').scrollTop = 0; if (matchMedia('(max-width: 899px)').matches && state.view === 'phone') return; scrollTo(0, 0); };
  const draw = () => {
    resetSwipe();
    drawControls();
    if (state.view === 'phone') drawOver();
    const board = $('.board');
    board.classList.toggle('board--details', state.view === 'details');
    board.classList.toggle('board--one', state.view !== 'phone' && shown() !== null);
    if (state.view === 'cards') drawCards();
    else if (state.view === 'details') drawDetails();
    else {
      drawSections(); drawSection(state.section, $('.screen-scroll'));
    }
    if (state.view !== 'phone') {
      const on = $('.state-picker [aria-pressed="true"]');
      on.parentNode.scrollLeft = on.offsetLeft - (innerWidth - on.offsetWidth) / 2;
    }
    CARDS.fit(document.body);
    const tail = state.view === 'phone' ? (state.over ? `/${state.variant}/${state.over}` : state.variant === '2' ? '/2' : '')
      : state.view === 'cards' && state.group ? `/${state.group}`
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
  const switchSection = (section) => {
    state.section = section; draw(); toTop();
    // На телефоне прокручивается вся страница: возвращаемся к началу экрана, если ушли ниже
    const top = $('.stage').offsetTop;
    if (scrollY > top) scrollTo(0, top);
  };
  $('.sections').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) switchSection(b.dataset.section);
  });

  // Пока тянем, соседний раздел виден с начала. Состояние, адрес и прокрутку меняем только при переходе.
  const screen = $('.screen'), scroll = $('.screen-scroll');
  let swipe = null, suppressClick = false;
  const resetSwipe = () => {
    if (!swipe) return;
    cancelAnimationFrame(swipe.frame);
    swipe.next?.remove();
    screen.style.removeProperty('--swipe-x');
    screen.style.removeProperty('--swipe-progress');
    screen.classList.remove('swiping', 'grabbing');
    swipe = null;
  };
  const previewSection = () => {
    const next = document.createElement('div');
    next.className = 'swipe-next';
    next.inert = true;
    next.style.left = `${-swipe.dir * 100}%`;
    next.style.top = `${Math.max(0, -screen.getBoundingClientRect().top)}px`;
    next.innerHTML = '<div class="screen-head"><div class="patients"></div></div>' + (swipe.to === 'data'
      ? '<div class="data"></div>'
      : '<div class="filters"><div class="filters-row"></div></div><div class="feed"></div>');
    const tabs = $('.sections');
    $('.screen-head', next).style.paddingTop = `${tabs.offsetTop + tabs.offsetHeight}px`;
    screen.classList.add('swiping');
    screen.append(next);
    drawSection(swipe.to, next);
    if (swipe.to === 'data') {
      const fab = $('.fab').cloneNode(true);
      fab.hidden = false; next.append(fab);
    } else CARDS.fit(next);
    return next;
  };
  const moveSwipe = (distance) => {
    screen.style.setProperty('--swipe-x', `${swipe.dir * distance}px`);
    screen.style.setProperty('--swipe-progress', `${100 * distance / swipe.width}%`);
  };
  scroll.addEventListener('pointerdown', (e) => {
    suppressClick = false;
    if (state.view !== 'phone' || state.variant !== '2' || state.over || scroll.inert || swipe || !e.isPrimary || e.button !== 0) return;
    // У чипов пациентов и фильтров своя горизонтальная прокрутка.
    if (!e.target.closest('.feed, .data, .sections') || e.target.closest('.status-info, input, textarea, select, [contenteditable]')) return;
    const fromFeed = state.section === 'feed';
    swipe = { id: e.pointerId, x: e.clientX, y: e.clientY, start: e.timeStamp, width: scroll.clientWidth,
      to: fromFeed ? 'data' : 'feed', dir: fromFeed ? -1 : 1, reduced: matchMedia('(prefers-reduced-motion: reduce)').matches };
  });
  scroll.addEventListener('dragstart', (e) => { if (swipe) e.preventDefault(); });
  scroll.addEventListener('click', (e) => {
    if (suppressClick && e.detail) { e.preventDefault(); e.stopPropagation(); suppressClick = false; }
  }, true);
  document.addEventListener('pointermove', (e) => {
    if (!swipe || swipe.id !== e.pointerId) return;
    const dx = e.clientX - swipe.x, dy = e.clientY - swipe.y;
    if (!swipe.dragging) {
      if (Math.hypot(dx, dy) < 10) return;
      suppressClick = true;
      if (Math.abs(dy) >= Math.abs(dx) || dx * swipe.dir < 0) { resetSwipe(); return; }
      swipe.dragging = true;
      scroll.setPointerCapture(e.pointerId);
      screen.classList.add('grabbing');
      if (!swipe.reduced) swipe.next = previewSection();
    }
    swipe.distance = Math.min(swipe.width, Math.max(0, dx * swipe.dir));
    if (!swipe.reduced) moveSwipe(swipe.distance);
  });
  const endSwipe = (e) => {
    if (!swipe || swipe.id !== e.pointerId) return;
    if (!swipe.dragging) { resetSwipe(); return; }
    const { distance, width, start, to } = swipe;
    const fast = distance > 30 && distance / (e.timeStamp - start) > .5;
    const commit = e.type === 'pointerup' && (distance > width * .3 || fast);
    swipe.id = null;
    screen.classList.remove('grabbing');
    const finish = () => { if (commit) switchSection(to); else resetSwipe(); };
    if (swipe.reduced) { finish(); return; }
    const from = performance.now(), target = commit ? width : 0;
    const settle = (now) => {
      const t = Math.min(1, Math.max(0, now - from) / 200);
      if (t >= 1) { finish(); return; }
      moveSwipe(target + (distance - target) * (1 - t) ** 3);
      swipe.frame = requestAnimationFrame(settle);
    };
    swipe.frame = requestAnimationFrame(settle);
  };
  document.addEventListener('pointerup', endSwipe);
  document.addEventListener('pointercancel', endSwipe);
  scroll.addEventListener('lostpointercapture', (e) => { if (e.target === scroll) endSwipe(e); });
  addEventListener('blur', resetSwipe);

  $('.filters').addEventListener('click', (e) => {
    const b = e.target.closest('[data-filter]');
    if (!b) return;
    const id = b.dataset.filter;
    state.filters = state.filters.includes(id)
      ? state.filters.filter((type) => type !== id)
      : orderedFilters([...state.filters, id]);
    b.focus({ preventScroll: true });
    draw();
  });
  $('.patients').addEventListener('click', (e) => {
    const b = e.target.closest('[data-patient]');
    if (b) { state.patient = b.dataset.patient || null; draw(); $('.patients [aria-pressed="true"]').focus({ preventScroll: true }); }
  });
  // Экраны открываются поверх раздела. Кнопка «Назад» в браузере и на экране ведут в то же место.
  // level — сколько экранов открыто нажатиями, trail помнит место на каждом из них
  const depth = () => (history.state && history.state.depth) || 0;
  const trail = [];
  let level = depth();
  let waiting = null; // что сделать, когда браузер вернётся на нужный уровень
  const scroller = () => $('.screen-scroll');
  // Деталька заказа открывается под номером его карточки в ленте
  const routeOf = (over) => (over.startsWith('order-') ? String(feed.findIndex(([, , , card]) => card.source && card.source.who && card.source.who.rec === over.slice(6)) + 1) : over);
  // changes — что ещё поменять в прототипе, pick — какую сдачу отметить на графике
  const openOver = (over, { pick, selector, changes = {} } = {}) => {
    // Из карточки ленты дальше идём к данным её владельца, даже если выбраны «Все»
    if (state.over && isCard(state.over) && !changes.patient) changes = { ...changes, patient: patientId() };
    trail[level] = { top: scroller().scrollTop, page: scrollY, selector };
    LABS.opened(pick);
    Object.assign(state, changes, { over: routeOf(over) });
    level += 1;
    history.pushState({ depth: level }, '', location.hash);
    draw(); LABS.top();
    $('.stage .back').focus({ preventScroll: true });
  };
  let leaving = false; // второе быстрое нажатие не должно уводить ещё на экран назад
  const goBack = () => {
    if (leaving) return;
    if (level) { leaving = true; history.back(); return; }
    const { over } = state;
    state.over = isCard(over) || over === 'labs' ? null : PATIENT.screens[over] ? PATIENT.parent(over) : 'labs';
    draw(); LABS.top();
  };
  const replaceOver = (over) => { LABS.opened(); state.over = over; draw(); LABS.top(); };
  const unwind = (to, then) => {
    if (to >= level) { then(); return; }
    waiting = [then];
    history.go(to - level);
  };
  LABS.connect({
    route: () => (state.view === 'phone' ? state.over : null), patient: patientId, patients,
    go: openOver, back: goBack, replace: replaceOver, unwind, level: () => level, draw,
    setPatient: (id) => { state.patient = id; draw(); },
    settled: (then) => { if (waiting) waiting.push(then); else then(); },
    phone: () => state.view === 'phone',
  });
  // Из «Деталек» и из панели экран открывается в телефоне у нужного человека
  const at = (who) => ({ view: 'phone', section: 'data', patient: who, count: Math.max(state.count, C.patients.findIndex((p) => p.id === who) + 1) });

  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-over]');
    if (!b) return;
    // Шторка бланков живёт вне галереи. Пациента и место возврата берём из строки заказа.
    const { over, pick } = b.dataset, forms = LABS.formsOpener();
    const figure = (forms || b).closest('[data-who]');
    const selector = forms ? `[data-arg="${CSS.escape(forms.dataset.arg)}"]` : `[data-over="${over}"]`;
    openOver(over, { pick, selector, changes: figure ? at(figure.dataset.who) : {} });
  });
  $('#jump').addEventListener('click', (e) => {
    const b = e.target.closest('[data-jump]');
    if (!b) return;
    const [who, over] = b.dataset.jump.split(':');
    close(); Object.assign(state, at(who), { over });
    LABS.opened(); draw(); LABS.top();
    if (matchMedia('(max-width: 899px)').matches) scrollTo(0, $('.stage').offsetTop);
  });
  $('.fab').addEventListener('click', () => { if (state.over === 'watch') openOver('follow', { selector: '.fab' }); else LABS.openSheet(state.over ? 'upload' : 'document'); });
  $('.feed').addEventListener('click', (e) => {
    const b = e.target.closest('[data-open]');
    if (b) openOver(b.dataset.open, { selector: `[data-open="${b.dataset.open}"]` });
  });
  const onForm = (type, act) => $('.stage .details').addEventListener(type, (e) => { if (PATIENT.screens[state.over]) act($('.stage .details'), e.target); });
  onForm('click', PATIENT.click); onForm('change', PATIENT.change); onForm('input', PATIENT.input);
  $('.stage .details').addEventListener('click', (e) => {
    if (e.target.closest('.back:not(.back--right)')) goBack();
    else if (PATIENT.screens[state.over] && e.target.closest('.save .button')) {
      const error = PATIENT.save($('.stage .details'), patientId(), state.over);
      if (!error) { goBack(); return; }
      LABS.toast(error[1]);
      $(`.stage .details [name="${error[0]}"]`).focus();
    }
  });
  $('.board').addEventListener('click', (e) => {
    const b = e.target.closest('[data-shown], [data-group]');
    if (!b) return;
    if (b.hasAttribute('data-group')) state.group = b.dataset.group || null;
    else if (state.view === 'cards' && state.cards === 'requests' && !b.dataset.shown) choose('visits');
    else state.shown[state.view] = b.dataset.shown === '' ? null : Number(b.dataset.shown);
    draw();
    $('.state-picker [aria-pressed="true"]').focus({ preventScroll: true });
    // Чипы закреплены сверху: новую детальку показываем с начала
    if (scrollY > $('.board').offsetTop) scrollTo(0, $('.board').offsetTop);
  });
  addEventListener('popstate', () => {
    leaving = false;
    const place = depth() < level && trail[depth()];
    level = depth();
    LABS.opened(); openHash(); draw();
    if (state.view === 'cards' && scrollY > $('.board').offsetTop) scrollTo(0, $('.board').offsetTop);
    if (place) {
      scroller().scrollTop = place.top; scrollTo(0, place.page);
      const b = place.selector && $(`main ${place.selector}`);
      if (b) b.focus({ preventScroll: true });
    }
    const then = waiting || [];
    waiting = null;
    then.forEach((f) => f());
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
