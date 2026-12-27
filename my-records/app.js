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
  const DETAIL_TYPES = [['visits', 'Очные записи'], ['telemed', 'Онлайн-консультации'], ['labs', 'Анализы']];
  const VIEWS = { phone: SCREENS, cards: TYPES, details: DETAIL_TYPES };

  // Адрес хранит вид, экран и вариант Медкарты: #phone/labs, #phone/data/2, #cards/telemed.
  // Две и больше медкарт — хвост m: #phone/all/m3, #phone/data/2/m2.
  // Открытая деталька: #phone/all/1/2 (вторая карточка ленты), «Детальки»: #details/labs — все состояния, #details/labs/3 — только третье
  const readHash = () => {
    const parts = location.hash.slice(1).split('/');
    const count = parts.find((p) => /^m[1-3]$/.test(p));
    const [view, option, third, opened] = parts.filter((p) => p !== count);
    const v = VIEWS[view] ? view : 'phone';
    return [v, VIEWS[v].some(([id]) => id === option) ? option : VIEWS[v][0][0], third, Number(opened), count ? Number(count[1]) : 1];
  };

  const state = { view: 'phone', variant: '1', count: 1, section: 'feed', cards: 'visits', filter: null, patient: null, details: 'visits', shown: null, open: null };
  const screenId = () => (state.section === 'data' ? 'data' : state.filter || 'all');
  const option = () => (state.view === 'phone' ? screenId() : state[state.view]);
  const choose = (id) => {
    if (state.view === 'cards') state.cards = id;
    else if (state.view === 'details') Object.assign(state, { details: id, shown: null });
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

  const openHash = () => {
    const [view, id, third, opened, count] = readHash();
    state.view = view; state.open = null;
    // Возврат из детальки не сбрасывает выбранного пациента
    if (option() !== id) choose(id);
    if (view === 'phone') {
      setCount(count);
      state.variant = third === '2' ? '2' : '1';
      const item = feed[opened - 1];
      if (item && item[3].source) state.open = opened;
    }
    if (view === 'details') state.shown = DETAILS.sets[id][third - 1] ? third - 1 : null;
  };

  const drawControls = () => {
    document.body.dataset.view = state.view;
    document.querySelectorAll('.view-switch button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === state.view));
    document.body.dataset.variant = state.variant;
    $(`#variants input[value="${state.variant}"]`).checked = true;
    $(`#count input[value="${state.count}"]`).checked = true;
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

  // Медданные всегда чьи-то: без «Все», выбранный пациент подписан именем
  const patientId = () => (state.section === 'data' && !state.patient ? C.patients[0].id : state.patient);

  const drawPatients = () => {
    const data = state.section === 'data';
    // В записях выбирать не из кого, пока медкарта одна. На Медданных чипы видны всегда
    $('.patients').hidden = !data && state.count < 2;
    const chosen = patientId();
    $('.patients').innerHTML = (data ? '' : `<button type="button" class="patient patient--all" data-patient="" aria-pressed="${!chosen}">Все</button>`)
      + patients().map((p) => `<button type="button" class="patient" data-patient="${p.id}" aria-pressed="${chosen === p.id}" aria-label="${p.name}">${
        data && chosen === p.id ? `<img src="${p.avatar}" alt="" width="24" height="24"><span>${p.name}</span>` : `<img src="${p.avatar}" alt="" width="28" height="28">`
      }</button>`).join('')
      + `<button type="button" class="patient patient--add" aria-label="Добавить пациента">${icon('plus')}</button>`;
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

  const drawFeed = () => {
    const items = feed.filter(([, type, who]) => (!state.filter || type === state.filter) && (!state.patient || owner(who) === state.patient));
    $('.feed').innerHTML = [['now', 'Актуальное'], ['past', 'История']].map(([group, title]) => {
      const cards = items.filter(([g]) => g === group);
      return cards.length ? `<section><h2>${title}</h2>${cards.map((i) => render({ ...i[3], open: i[3].source && i[3].details !== false ? feed.indexOf(i) + 1 : null })).join('')}</section>` : '';
    }).join('') || '<p class="feed-empty">Таких записей нет</p>';
  };

  const drawData = () => {
    $('.data').innerHTML = `<button type="button" class="search">${icon('search')}<span>Поиск по медданным</span></button><div class="tiles">${
      C.data.map(([img, title, notes]) => `<button type="button" class="tile"><img src="./assets/meddata/${img}.webp" alt="" width="56" height="56"><span class="tile-title">${title}</span><span class="tile-note">${notes[patientId()]}</span></button>`).join('')
    }</div>`;
  };

  const drawOpened = () => {
    const box = $('.stage .details');
    box.hidden = !state.open;
    if (!state.open) { box.innerHTML = ''; return; }
    const [, , who, card] = feed[state.open - 1];
    box.innerHTML = DETAILS.render(card, C.people[owner(who)], { points: card.informer && card.informer.points, docs: card.docs, reviewed: card.buttons && card.buttons.length < 2 });
  };

  const drawDetails = () => {
    const list = DETAILS.sets[state.details];
    const one = state.shown !== null;
    const chip = (name, i) => `<button type="button" data-shown="${i === null ? '' : i}" aria-pressed="${i === state.shown}">${name}</button>`;
    $('.board').classList.toggle('board--one', one);
    $('.board').innerHTML = `<div class="state-picker" role="group" aria-label="Состояние">${chip('Все', null)}${list.map(([name], i) => chip(name, i)).join('')}</div>
      <section><h2>${DETAIL_TYPES.find(([id]) => id === state.details)[1]}</h2><div class="board-grid">${
        (one ? [list[state.shown]] : list).map(([name, card, extra]) => `<figure><figcaption>${name}</figcaption><article class="details">${DETAILS.render(card, C.people.alexandra, extra)}</article></figure>`).join('')
      }</div></section>`;
    const on = $('.state-picker [aria-pressed="true"]');
    on.parentNode.scrollLeft = on.offsetLeft - (innerWidth - on.offsetWidth) / 2;
  };

  const drawCards = () => {
    $('.board').innerHTML = sets[state.cards].map(([title, cards]) => `<section><h2>${title}</h2><div class="board-grid">${
      cards.map(([name, card]) => `<figure><figcaption>${name}</figcaption>${render(card)}</figure>`).join('')
    }</div></section>`).join('');
  };

  const countTail = () => (state.view === 'phone' && state.count > 1 ? `/m${state.count}` : '');
  const toTop = () => { $('.screen-scroll').scrollTop = 0; if (matchMedia('(max-width: 899px)').matches && state.view === 'phone') return; scrollTo(0, 0); };
  const draw = () => {
    drawControls();
    $('.board').classList.toggle('board--details', state.view === 'details');
    if (state.view === 'cards') drawCards();
    else if (state.view === 'details') drawDetails();
    else {
      drawSections(); drawPatients();
      if (state.section === 'data') drawData(); else { drawFilters(); drawFeed(); }
      drawOpened();
    }
    const tail = state.view === 'details' ? (state.shown === null ? '' : `/${state.shown + 1}`)
      : state.view === 'phone' ? (state.open ? `/${state.variant}/${state.open}` : state.variant === '2' ? '/2' : '') : '';
    const hash = `#${state.view}/${option()}${tail}${countTail()}`;
    if (location.hash !== hash) history.replaceState(null, '', hash);
  };

  $('.view-switch').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) { state.view = b.dataset.view; state.open = null; draw(); toTop(); }
  });
  $('#variants').addEventListener('change', (e) => { state.variant = e.target.value; state.open = null; draw(); toTop(); });
  $('#count').addEventListener('change', (e) => { state.open = null; setCount(Number(e.target.value)); draw(); toTop(); });
  $('#options').addEventListener('change', (e) => { state.open = null; choose(e.target.value); draw(); toTop(); });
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
    if (b) { state.patient = b.dataset.patient || null; draw(); }
  });
  // Деталька открывается поверх ленты. Кнопка «Назад» в браузере и в экране ведут в то же место ленты
  let back = null;
  const scroller = () => $('.screen-scroll');
  $('.feed').addEventListener('click', (e) => {
    const b = e.target.closest('[data-open]');
    if (!b) return;
    back = { top: scroller().scrollTop, page: scrollY, open: b.dataset.open };
    state.open = Number(b.dataset.open);
    history.pushState(null, '', `#phone/${screenId()}/${state.variant}/${state.open}${countTail()}`);
    draw();
    scroller().scrollTop = 0;
    if (scrollY > $('.stage').offsetTop) scrollTo(0, $('.stage').offsetTop);
    $('.stage .back').focus({ preventScroll: true });
  });
  $('.stage .details').addEventListener('click', (e) => {
    if (!e.target.closest('.back')) return;
    if (back) history.back(); else { state.open = null; draw(); toTop(); }
  });
  $('.board').addEventListener('click', (e) => {
    const b = e.target.closest('[data-shown]');
    if (!b) return;
    state.shown = b.dataset.shown === '' ? null : Number(b.dataset.shown);
    draw();
    $('.state-picker [aria-pressed="true"]').focus({ preventScroll: true });
    // Чипы закреплены сверху: новую детальку показываем с начала
    if (scrollY > $('.board').offsetTop) scrollTo(0, $('.board').offsetTop);
  });
  addEventListener('popstate', () => {
    const was = state.open;
    openHash(); draw();
    if (!was || state.open || !back) return;
    scroller().scrollTop = back.top; scrollTo(0, back.page);
    const b = $(`[data-open="${back.open}"]`);
    if (b) b.focus({ preventScroll: true });
    back = null;
  });

  $('.tabbar nav').innerHTML = [['home', 'Главная'], ['records', 'Мои записи'], ['chat', 'Онлайн-<br>консультации'], ['tracker', 'Трекер<br>здоровья'], ['profile', 'Профиль']]
    .map(([id, name]) => `<button type="button" class="tab tab--${id}"${id === 'records' ? ' aria-current="page"' : ''}>${icon(`tab-${id}`)}<span>${name}</span></button>`).join('');

  $('.fab').innerHTML = icon('plus-24');
  openHash(); draw();
})();
