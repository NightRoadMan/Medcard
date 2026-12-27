// «О пациенте»: обзор ответов и один открытый раздел, «Аллергические реакции».
(() => {
  const { icon, parts } = window.CARDS;
  const { esc, button } = parts;
  const { header } = window.DETAILS;
  const C = window.CONTENT;

  const sections = (id) => {
    const p = C.profiles[id];
    const filled = { ...p.filled, allergy: (p.filled.allergy || 0) + (Object.keys(p.allergy).length ? 1 : 0) };
    return C.forms[p.form].map(([key, name, ic, total]) => ({ key, name, ic, total, filled: filled[key] || 0 }));
  };
  // В списке заболеваний счётчика нет: он заполнен, если добавлено хотя бы одно
  const isFull = (s) => (s.total ? s.filled === s.total : s.filled > 0);
  const note = (id) => {
    const list = sections(id);
    return `Заполнено ${list.filter(isFull).length} из ${list.length}`;
  };

  const row = (s) => `<button type="button" class="profile-row"${s.key === 'allergy' ? ' data-profile="allergy"' : ''}>${icon(`p-${s.ic}`)}<b>${s.name}</b>${
    s.total ? `<span class="profile-count${isFull(s) ? ' profile-count--full' : ''}" aria-label="Заполнено ${s.filled} из ${s.total}">${s.filled}/${s.total}</span>` : ''}${icon('chevron-24', 'card-chevron')}</button>`;

  const overview = (id) => {
    const p = C.patients.find((x) => x.id === id);
    return `${header('О пациенте', note(id))}<section class="island profile"><img src="${p.avatar}" alt="" width="56" height="56"><div><h4>${C.people[id]}</h4><p class="what-note">${C.profiles[id].age}</p></div><button type="button" class="profile-edit" aria-label="Редактировать профиль">${icon('p-edit')}</button></section>${
      `<section class="island island--profile">${sections(id).map(row).join('')}</section>`}<div class="home-indicator" aria-hidden="true"></div>`;
  };

  const allergy = (id) => {
    const chosen = C.profiles[id].allergy;
    const option = ([key, name, hint]) => `<div class="option"><label><input type="checkbox" value="${key}"${key in chosen ? ' checked' : ''}><span><b>${name}</b>${hint ? `<small>${hint}</small>` : ''}</span></label>${
      key === 'none' ? '' : `<input type="text" class="option-field" value="${esc(chosen[key] || '')}" placeholder="Уточните" aria-label="${name}: уточнение">`}</div>`;
    return `${header('Аллергические реакции', C.patients.find((x) => x.id === id).name.replace(' (Я)', ''))}<section class="island"><div><h4>На что бывает реакция?</h4><p class="what-note option-note">Можно выбрать несколько вариантов</p></div>${
      C.allergens.map(option).join('')}</section><div class="save">${button({ label: 'Сохранить', large: true })}<div class="home-indicator" aria-hidden="true"></div></div>`;
  };

  // «Аллергии нет» и конкретные аллергии исключают друг друга
  const toggle = (box, input) => {
    if (!input.checked) return;
    box.querySelectorAll('[type="checkbox"]').forEach((i) => { if (i !== input && (i.value === 'none') !== (input.value === 'none')) i.checked = false; });
  };
  const save = (box, id) => {
    C.profiles[id].allergy = Object.fromEntries([...box.querySelectorAll('.option')].filter((o) => o.querySelector(':checked'))
      .map((o) => [o.querySelector('[type="checkbox"]').value, (o.querySelector('.option-field') || { value: '' }).value.trim()]));
  };

  window.PATIENT = { screens: { patient: overview, allergy }, note, toggle, save };
})();
