(() => {
  const { render, icon } = window.CARDS;
  const C = window.CONTENT;
  const feed = C.feed(window.CARDS);
  const sets = window.CARDS.sets(C);
  const $ = (s, root = document) => root.querySelector(s);

  const SCREENS = [['all', 'Все записи'], ['clinic', 'В клинику'], ['labs', 'Анализы'], ['online', 'Онлайн-консультации'], ['single', 'Один пациент'], ['data', 'Медданные']];
  const TYPES = [['visits', 'Очные записи'], ['requests', 'Заявки'], ['telemed', 'Онлайн-консультации'], ['labs', 'Анализы']];
  const FILTERS = [['clinic', 'В клинику', 'service'], ['labs', 'Анализы', 'flask'], ['online', 'Онлайн-консультации', 'chat-filter']];
  const VIEWS = { phone: SCREENS, cards: TYPES };

  // Адрес хранит вид, экран и вариант Медкарты: #phone/labs, #phone/data/2, #cards/telemed
  const readHash = () => {
    const [view, option, variant] = location.hash.slice(1).split('/');
    const v = VIEWS[view] ? view : 'phone';
    return [v, VIEWS[v].some(([id]) => id === option) ? option : VIEWS[v][0][0], variant === '2' ? '2' : '1'];
  };

  const state = { view: 'phone', variant: '1', section: 'feed', cards: 'visits', filter: null, single: false, patient: null };
  const screenId = () => (state.section === 'data' ? 'data' : state.single ? 'single' : state.filter || 'all');
  const option = () => (state.view === 'phone' ? screenId() : state.cards);
  const choose = (id) => {
    if (state.view === 'cards') state.cards = id;
    else if (id === 'data') Object.assign(state, { section: 'data', single: false });
    else Object.assign(state, { section: 'feed', single: id === 'single', filter: id === 'all' || id === 'single' ? null : id, patient: null });
  };

  const openHash = () => {
    const [view, id, variant] = readHash();
    state.view = view; choose(id);
    if (view === 'phone') state.variant = variant;
  };

  const drawControls = () => {
    document.body.dataset.view = state.view;
    document.querySelectorAll('.view-switch button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === state.view));
    document.body.dataset.variant = state.variant;
    $(`#variants input[value="${state.variant}"]`).checked = true;
    const box = $('#options');
    if (box.dataset.for !== state.view) {
      box.dataset.for = state.view;
      $('legend', box).textContent = state.view === 'phone' ? 'Экран' : 'Тип карточки';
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
  const patientId = () => (state.single || (state.section === 'data' && !state.patient) ? C.patients[0].id : state.patient);

  const drawPatients = () => {
    const data = state.section === 'data';
    const list = state.single ? C.patients.slice(0, 1) : C.patients;
    const chosen = patientId();
    $('.patients').innerHTML = (state.single || data ? '' : `<button type="button" class="patient patient--all" data-patient="" aria-pressed="${!chosen}">Все</button>`)
      + list.map((p) => `<button type="button" class="patient" data-patient="${p.id}" aria-pressed="${chosen === p.id}" aria-label="${p.name}">${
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
    // Один пациент — тот же набор записей, но без выбора «чьи»
    const items = feed.filter(([, type, who]) => (!state.filter || type === state.filter) && (!state.patient || who === state.patient));
    $('.feed').innerHTML = [['now', 'Актуальное'], ['past', 'История']].map(([group, title]) => {
      const cards = items.filter(([g]) => g === group);
      return cards.length ? `<section><h2>${title}</h2>${cards.map((i) => render(i[3])).join('')}</section>` : '';
    }).join('') || '<p class="feed-empty">Таких записей нет</p>';
  };

  const drawData = () => {
    $('.data').innerHTML = `<button type="button" class="search">${icon('search')}<span>Поиск по медданным</span></button><div class="tiles">${
      C.data.map(([img, title, notes]) => `<button type="button" class="tile"><img src="./assets/meddata/${img}.webp" alt="" width="56" height="56"><span class="tile-title">${title}</span><span class="tile-note">${notes[patientId()]}</span></button>`).join('')
    }</div>`;
  };

  const drawCards = () => {
    $('.board').innerHTML = sets[state.cards].map(([title, cards]) => `<section><h2>${title}</h2><div class="board-grid">${
      cards.map(([name, card]) => `<figure><figcaption>${name}</figcaption>${render(card)}</figure>`).join('')
    }</div></section>`).join('');
  };

  const toTop = () => { $('.screen-scroll').scrollTop = 0; if (matchMedia('(max-width: 899px)').matches && state.view === 'phone') return; scrollTo(0, 0); };
  const draw = () => {
    drawControls();
    if (state.view === 'cards') drawCards();
    else {
      drawSections(); drawPatients();
      if (state.section === 'data') drawData(); else { drawFilters(); drawFeed(); }
    }
    const hash = `#${state.view}/${option()}${state.view === 'phone' && state.variant === '2' ? '/2' : ''}`;
    if (location.hash !== hash) history.replaceState(null, '', hash);
  };

  $('.view-switch').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) { state.view = b.dataset.view; draw(); toTop(); }
  });
  $('#variants').addEventListener('change', (e) => { state.variant = e.target.value; draw(); toTop(); });
  $('#options').addEventListener('change', (e) => { choose(e.target.value); draw(); toTop(); });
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
    if (b && !state.single) { state.patient = b.dataset.patient || null; draw(); }
  });
  addEventListener('hashchange', () => { openHash(); draw(); });

  $('.tabbar nav').innerHTML = [['home', 'Главная'], ['records', 'Мои записи'], ['chat', 'Онлайн-<br>консультации'], ['tracker', 'Трекер<br>здоровья'], ['profile', 'Профиль']]
    .map(([id, name]) => `<button type="button" class="tab tab--${id}"${id === 'records' ? ' aria-current="page"' : ''}>${icon(`tab-${id}`)}<span>${name}</span></button>`).join('');

  $('.fab').innerHTML = icon('plus-24');
  openHash(); draw();
})();
