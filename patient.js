// «О пациенте»: список разделов, экраны вопросов и списки заболеваний. Ответы лежат в C.profiles и живут до перезагрузки.
(() => {
  const { icon, parts } = window.CARDS;
  const { esc, button } = parts;
  const { header } = window.DETAILS;
  const { screens: FORMS, lists: LISTS } = window.QUESTIONS;
  const C = window.CONTENT;
  const D = window.LABDATA;
  const INDICATOR = '<div class="home-indicator" aria-hidden="true"></div>';
  const saveBar = `<div class="save">${button({ label: 'Сохранить', large: true })}${INDICATOR}</div>`;
  const nameOf = (id) => C.patients.find((p) => p.id === id).name.replace(' (Я)', '');
  const answersOf = (id) => C.profiles[id].answers;

  // ——— Сколько вопросов отвечено ———
  const keysOf = (form) => form.questions.flatMap((q) => (q.type === 'fields' ? q.list.map(([key]) => key) : [q.key]));
  const isAnswered = (value) => (Array.isArray(value) ? value.length > 0 : !!value);
  const sections = (id) => {
    const p = C.profiles[id];
    return C.forms[p.form].map(([key, name, ic, total]) => {
      const drawn = LISTS[key] ? p.answers[key].length : FORMS[key] ? keysOf(FORMS[key]).filter((k) => isAnswered(p.answers[k])).length : 0;
      return { key, name, ic, total, filled: drawn + (p.filled[key] || 0) };
    });
  };
  // В списке заболеваний счётчика нет: он заполнен, если добавлено хотя бы одно
  const isFull = (s) => (s.total ? s.filled === s.total : s.filled > 0);
  const note = (id) => {
    const list = sections(id);
    return `Заполнено ${list.filter(isFull).length} из ${list.length}`;
  };
  const age = (birth) => {
    const [d, m, y] = birth.split('.').map(Number), [ty, tm, td] = D.today.split('-').map(Number);
    return D.plural(ty - y - (tm < m || (tm === m && td < d) ? 1 : 0), 'год', 'года', 'лет');
  };

  // Чип пациента: имя, под ним родство и возраст. Берём из ответов «О пациенте»
  const chip = (p) => {
    const a = answersOf(p.id);
    return `<img src="${p.avatar}" alt="" width="28" height="28"><span class="patient-name">${esc(nameOf(p.id))}<small>${esc([a.role === 'me' ? 'Я' : a.relation, age(a.birth)].filter(Boolean).join(', '))}</small></span>`;
  };

  // ——— Обзор ———
  const row = (s) => `<button type="button" class="profile-row" ${FORMS[s.key] || LISTS[s.key] ? `data-over="${s.key}"` : 'data-act="note" data-arg="Макета этого раздела пока нет"'}>${icon(`p-${s.ic}`)}<b>${s.name}</b>${
    s.total ? `<span class="profile-count${isFull(s) ? ' profile-count--full' : ''}" aria-label="Заполнено ${s.filled} из ${s.total}">${s.filled}/${s.total}</span>` : ''}${icon('chevron-24', 'card-chevron')}</button>`;
  const overview = (id) => {
    const p = C.patients.find((x) => x.id === id), { birth } = answersOf(id);
    return `${header('О пациенте', note(id))}<section class="island profile"><img src="${p.avatar}" alt="" width="56" height="56"><div><h4>${esc(C.people[id])}</h4><p class="what-note">${age(birth)}, ${birth}</p></div><button type="button" class="profile-edit" data-over="person" aria-label="Редактировать профиль">${icon('p-edit')}</button></section>${
      `<section class="island island--profile">${sections(id).map(row).join('')}</section>`}${INDICATOR}`;
  };

  // ——— Вопросы ———
  const field = (key, label, value, mode = 'text') => `<label class="field"><span>${label}</span><input type="text" name="${key}" inputmode="${mode}" autocomplete="off" placeholder=" " value="${esc(value || '')}"><button type="button" class="field-clear" aria-label="Очистить: ${label}">${icon('x-small')}</button></label>`;
  const option = (q, answers) => ([id, name, hint, extra]) => {
    const value = answers[q.key], on = Array.isArray(value) ? value.includes(id) : value === id;
    const more = `name="${q.key}.${id}" placeholder="${esc(extra || '')}" aria-label="${esc(`${name}: уточнение`)}"`;
    const text = esc(answers[`${q.key}.${id}`] || '');
    return `<div class="option"><label><input type="${q.type}" name="${q.key}" value="${id}"${on ? ' checked' : ''}><span><b>${name}</b>${hint ? `<small>${hint}</small>` : ''}</span></label>${
      !extra ? '' : extra.length > 50 ? `<textarea class="option-field" rows="3" ${more}>${text}</textarea>` : `<input type="text" class="option-field" ${more} value="${text}">`}</div>`;
  };
  const question = (q, answers) => (q.type === 'fields'
    ? `<section class="island island--fields">${q.list.map(([key, label, mode]) => field(key, label, answers[key], mode)).join('')}</section>`
    : `<section class="island island--question" role="group" aria-label="${esc(q.q)}"><div><h4>${q.q}</h4>${q.note ? `<p class="what-note">${q.note}</p>` : ''}</div>${q.options.map(option(q, answers)).join('')}</section>`);
  const form = (key) => (id) => `${header(FORMS[key].title, nameOf(id))}${FORMS[key].questions.map((q) => question(q, answersOf(id))).join('')}${saveBar}`;

  // ——— Общая информация ———
  const tags = (key, q, list, value) => `<div><h4>${q}</h4><div class="tags" role="group" aria-label="${q}" data-key="${key}">${list.map(([id, name]) => `<button type="button" data-tag="${id}" aria-pressed="${id === value}">${name}</button>`).join('')}</div></div>`;
  const person = (id) => {
    const a = answersOf(id), { avatar } = C.patients.find((x) => x.id === id);
    return `${header('Общая информация', nameOf(id))}<section class="island island--fields">${field('fullname', 'ФИО', C.people[id])}${field('birth', 'Дата рождения', a.birth, 'numeric')}${field('phone', 'Номер телефона', a.phone, 'tel')}</section>
      <section class="island">${tags('sex', 'Пол', [['male', 'Мужской'], ['female', 'Женский']], a.sex)}${tags('role', 'Кто пациент', [['me', 'Это я'], ['relative', 'Это мой родственник']], a.role)}<div class="relation"${a.role === 'me' ? ' hidden' : ''}>${field('relation', 'Родственная связь', a.relation)}</div></section>
      <section class="island island--photo"><p class="what-note">При желании можете добавить фото или выбрать другой аватар</p><div><img src="${avatar}" alt="" width="56" height="56"><button type="button" data-act="note" data-arg="Здесь откроется выбор фото или аватара">${icon('p-edit')}Изменить</button></div></section>${saveBar}`;
  };

  // ——— Списки заболеваний ———
  const list = (key) => (id) => {
    const chosen = answersOf(id)[key];
    return `${header(LISTS[key].title, nameOf(id))}<section class="island island--illness">${chosen.map((name) => `<p>${name}</p>`).join('')}<button type="button" class="button button--secondary" data-over="${key}-pick">${icon(chosen.length ? 'p-edit' : 'plus-24')}${chosen.length ? 'Редактировать' : 'Добавить'}</button></section>${saveBar}`;
  };
  const chosenChips = (names) => names.map((name) => `<button type="button" data-drop="${esc(name)}" aria-label="Убрать: ${esc(name)}">${esc(name)}${icon('close-16')}</button>`).join('');
  const picker = (key) => (id) => {
    const chosen = answersOf(id)[key];
    const head = header(LISTS[key].pick, nameOf(id)).replace('</h2>', '</h2><button type="button" class="pick-clear">Очистить</button>');
    return `${head}<section class="island island--illnesses"><label class="search search--input">${icon('search')}<input type="search" id="illness-search" autocomplete="off" placeholder="Поиск по заболеваниям" aria-label="Поиск по заболеваниям"><button type="button" class="search-clear" aria-label="Очистить">${icon('close-16')}</button></label>
      <div class="chosen"${chosen.length ? '' : ' hidden'}>${chosenChips(chosen)}</div>
      <div class="illnesses">${LISTS[key].all.map((name) => `<div class="option"><label><input type="checkbox" value="${esc(name)}"${chosen.includes(name) ? ' checked' : ''}><span><b>${esc(name)}</b></span></label></div>`).join('')}<p class="what-note" hidden>Ничего не нашли. Проверьте название</p></div></section>${saveBar}`;
  };

  const screens = Object.assign(Object.create(null), { patient: overview, person });
  Object.keys(FORMS).forEach((key) => { screens[key] = form(key); });
  Object.keys(LISTS).forEach((key) => { screens[key] = list(key); screens[`${key}-pick`] = picker(key); });
  // Экран, с которого обычно попадают на этот: туда ведёт «Назад», если страницу открыли по ссылке
  const parent = (key) => (key === 'patient' ? null : key.endsWith('-pick') ? key.replace('-pick', '') : 'patient');

  // ——— Действия на экране. Ответы остаются в форме, пока не нажали «Сохранить» ———
  const checkedIn = (box) => [...box.querySelectorAll('.illnesses :checked')].map((i) => i.value);
  const redrawChosen = (box) => {
    const names = checkedIn(box), row = box.querySelector('.chosen');
    row.hidden = !names.length; row.innerHTML = chosenChips(names);
  };
  const click = (box, target) => {
    const tag = target.closest('[data-tag]'), clear = target.closest('.field-clear'), drop = target.closest('[data-drop]');
    if (tag) {
      tag.parentNode.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === tag));
      if (tag.parentNode.dataset.key === 'role') box.querySelector('.relation').hidden = tag.dataset.tag === 'me';
    } else if (clear) {
      const input = clear.parentNode.querySelector('input'); input.value = ''; input.focus();
    } else if (drop || target.closest('.pick-clear')) {
      box.querySelectorAll('.illnesses [type="checkbox"]').forEach((i) => { if (!drop || i.value === drop.dataset.drop) i.checked = false; });
      redrawChosen(box);
      (box.querySelector('.chosen button') || box.querySelector('.pick-clear')).focus({ preventScroll: true });
    }
  };
  const change = (box, input) => { if (input.closest('.illnesses')) redrawChosen(box); };
  const input = (box, target) => {
    if (target.id !== 'illness-search') return;
    const q = target.value.trim().toLowerCase();
    const rows = [...box.querySelectorAll('.illnesses .option')];
    rows.forEach((r) => { r.hidden = !r.textContent.toLowerCase().includes(q); });
    box.querySelector('.illnesses > .what-note').hidden = rows.some((r) => !r.hidden);
  };

  const isDate = (s) => {
    const [d, m, y] = s.split('.').map(Number), date = new Date(Date.UTC(y, m - 1, d));
    return /^\d{2}\.\d{2}\.\d{4}$/.test(s) && y > 1900 && date.getUTCDate() === d && date.getUTCMonth() === m - 1 && date.toISOString().slice(0, 10) <= D.today;
  };
  const isNumber = (s) => /^\d{1,3}([.,]\d+)?$/.test(s);
  // Возвращает поле и текст ошибки, если сохранить нельзя
  const save = (box, id, key) => {
    const a = answersOf(id);
    const value = (name) => box.querySelector(`[name="${name}"]`).value.trim();
    if (key.endsWith('-pick')) a[key.replace('-pick', '')] = checkedIn(box);
    else if (key === 'person') {
      if (!value('fullname')) return ['fullname', 'Введите ФИО'];
      if (!isDate(value('birth'))) return ['birth', 'Проверьте дату рождения, например 14.03.1997'];
      if (value('phone') && value('phone').replace(/\D/g, '').length !== 11) return ['phone', 'Проверьте номер телефона'];
      C.people[id] = value('fullname');
      Object.assign(a, { birth: value('birth'), phone: value('phone'), relation: value('relation') });
      box.querySelectorAll('.tags').forEach((t) => { a[t.dataset.key] = t.querySelector('[aria-pressed="true"]').dataset.tag; });
    } else if (FORMS[key]) {
      const wrong = FORMS[key].questions.flatMap((q) => (q.type === 'fields' ? q.list : [])).find(([name]) => value(name) && !isNumber(value(name)));
      if (wrong) return [wrong[0], 'Введите число, например 70'];
      FORMS[key].questions.forEach((q) => {
        if (q.type === 'fields') { q.list.forEach(([name]) => { a[name] = value(name); }); return; }
        const on = [...box.querySelectorAll(`[name="${q.key}"]:checked`)].map((i) => i.value);
        a[q.key] = q.type === 'checkbox' ? on : on[0] || '';
        q.options.filter(([, , , extra]) => extra).forEach(([o]) => { a[`${q.key}.${o}`] = on.includes(o) ? value(`${q.key}.${o}`) : ''; });
      });
    }
    return null;
  };

  window.PATIENT = { chip, screens, parent, note, save, click, change, input };
})();
