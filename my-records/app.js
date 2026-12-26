(() => {
  const { render, icon } = window.CARDS;
  const C = window.CONTENT;
  const feed = C.feed(window.CARDS);
  const sets = window.CARDS.sets(C);
  const $ = (s, root = document) => root.querySelector(s);

  const SCREENS = [['all', 'Все записи'], ['clinic', 'В клинику'], ['labs', 'Анализы'], ['online', 'Онлайн-консультации'], ['single', 'Один пациент']];
  const TYPES = [['visits', 'Очные записи'], ['requests', 'Заявки'], ['telemed', 'Онлайн-консультации'], ['labs', 'Анализы']];
  const FILTERS = [['clinic', 'В клинику', 'service'], ['labs', 'Анализы', 'flask'], ['online', 'Онлайн-консультации', 'chat-filter']];
  const VIEWS = { phone: SCREENS, cards: TYPES };

  // Адрес хранит вид и вариант: #phone/labs, #cards/telemed
  const readHash = () => {
    const [view, option] = location.hash.slice(1).split('/');
    const v = VIEWS[view] ? view : 'phone';
    return [v, VIEWS[v].some(([id]) => id === option) ? option : VIEWS[v][0][0]];
  };

  const state = { view: 'phone', cards: 'visits', filter: null, single: false, patient: null };
  const screenId = () => (state.single ? 'single' : state.filter || 'all');
  const option = () => (state.view === 'phone' ? screenId() : state.cards);
  const choose = (id) => {
    if (state.view === 'cards') state.cards = id;
    else Object.assign(state, { single: id === 'single', filter: id === 'all' || id === 'single' ? null : id, patient: null });
  };

  const drawControls = () => {
    document.body.dataset.view = state.view;
    document.querySelectorAll('.view-switch button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.view === state.view));
    const box = $('.options');
    if (box.dataset.for !== state.view) {
      box.dataset.for = state.view;
      $('legend', box).textContent = state.view === 'phone' ? 'Экран' : 'Тип карточки';
      $('.options-list').innerHTML = VIEWS[state.view].map(([id, name]) => `<label><input type="radio" name="option" value="${id}"><span>${name}</span></label>`).join('');
    }
    $(`.options input[value="${option()}"]`).checked = true;
  };

  const drawPatients = () => {
    const list = state.single ? C.patients.slice(0, 1) : C.patients;
    const chosen = state.single ? list[0].id : state.patient;
    $('.patients').innerHTML = (state.single ? '' : `<button type="button" class="patient patient--all" data-patient="" aria-pressed="${!chosen}">Все</button>`)
      + list.map((p) => `<button type="button" class="patient" data-patient="${p.id}" aria-pressed="${chosen === p.id}" aria-label="${p.name}"><img src="${p.avatar}" alt="" width="28" height="28"></button>`).join('')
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

  const drawCards = () => {
    $('.board').innerHTML = sets[state.cards].map(([title, cards]) => `<section><h2>${title}</h2><div class="board-grid">${
      cards.map(([name, card]) => `<figure><figcaption>${name}</figcaption>${render(card)}</figure>`).join('')
    }</div></section>`).join('');
  };

  const toTop = () => { $('.screen-scroll').scrollTop = 0; if (matchMedia('(max-width: 899px)').matches && state.view === 'phone') return; scrollTo(0, 0); };
  const draw = () => {
    drawControls();
    if (state.view === 'phone') { drawPatients(); drawFilters(); drawFeed(); } else drawCards();
    const hash = `#${state.view}/${option()}`;
    if (location.hash !== hash) history.replaceState(null, '', hash);
  };

  $('.view-switch').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) { state.view = b.dataset.view; draw(); toTop(); }
  });
  $('.options').addEventListener('change', (e) => { choose(e.target.value); draw(); toTop(); });
  $('.filters').addEventListener('click', (e) => {
    const b = e.target.closest('[data-filter]');
    if (b) { state.filter = state.filter === b.dataset.filter ? null : b.dataset.filter; draw(); }
  });
  $('.patients').addEventListener('click', (e) => {
    const b = e.target.closest('[data-patient]');
    if (b && !state.single) { state.patient = b.dataset.patient || null; draw(); }
  });
  addEventListener('hashchange', () => { const [view, id] = readHash(); state.view = view; choose(id); draw(); });

  $('.tabbar nav').innerHTML = [['home', 'Главная'], ['records', 'Мои записи'], ['chat', 'Онлайн-<br>консультации'], ['tracker', 'Трекер<br>здоровья'], ['profile', 'Профиль']]
    .map(([id, name]) => `<button type="button" class="tab tab--${id}"${id === 'records' ? ' aria-current="page"' : ''}>${icon(`tab-${id}`)}<span>${name}</span></button>`).join('');

  const [view, id] = readHash();
  state.view = view; choose(id); draw();
})();
