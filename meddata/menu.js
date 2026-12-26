'use strict';

const showcaseArt = new URLSearchParams(location.search).get('icons') === 'matte'
  ? 'art/vitrina' : 'art/vitrina/satin';
const variants = ['Витрина', 'Сводка', 'Галерея'];
const sections = {
  labs: 'Анализы', conclusion: 'Заключения', diary: 'Дневники',
  exam: 'Обследования', about: 'О пациенте', document: 'Другие документы'
};
const names = {
  labs: ['биомаркер', 'биомаркера', 'биомаркеров'],
  conclusion: ['заключение', 'заключения', 'заключений'],
  exam: ['результат', 'результата', 'результатов'],
  document: ['документ', 'документа', 'документов']
};
const labels = {
  home: 'Главная', records: 'Мои записи', chat: 'Онлайн-<br>консультации',
  tracker: 'Трекер<br>здоровья', profile: 'Профиль'
};
const fields = ['Имя', 'Дата рождения', 'Пол', 'Рост', 'Вес', 'Группа крови', 'Аллергии', 'Хронические заболевания', 'Лекарства'];
const person = name => ({ name, labs: [], conclusion: [], diary: [], exam: [], about: [name], document: [], records: [] });
// A fresh copy of the demo data for each layout. Nothing is sent to a server.
function patients() {
  return [
    {
      ...person('Александра'), avatar: 'alexandra.svg',
      labs: [
        ['ТТГ', '4,62 мМЕ/л', '28 ноября', 'Тиреотропный гормон'],
        ['Гемоглобин', '131 г/л', '28 ноября'],
        ['Эритроциты', '4,3 × 10¹²/л', '28 ноября'],
        ['Лейкоциты', '6,1 × 10⁹/л', '28 ноября'],
        ['Ферритин', '38 мкг/л', '28 ноября']
      ],
      conclusion: [
        ['Заключение терапевта', 'Онлайн-консультация', '18 ноября'],
        ['Заключение терапевта', 'Клиника «Север»', '16 октября'],
        ['Заключение невролога', 'Клиника «Север»', '20 августа']
      ],
      diary: [['Давление', '118/76 мм рт. ст.', '3 декабря'], ['Вес', '62,4 кг', '1 декабря'], ['Сахар', 'Нет замеров']],
      exam: [['ЭКГ в покое', 'Клиника «Север»', '17 сентября']],
      about: ['Александра', '12 июня 1994', 'Женский', '168 см'],
      document: [['Выписка из медицинской карты', 'Добавлено вручную', '10 октября']],
      records: [['Онлайн-консультация', 'Ждём врача', '4 декабря, 23:30'], ['Заказ анализов', 'Ожидает сдачи', '6 декабря, 10:30']]
    },
    {
      ...person('Миша'), avatar: 'child-boy.png',
      labs: [['Гемоглобин', '128 г/л', '24 ноября'], ['Лейкоциты', '7,2 × 10⁹/л', '24 ноября']],
      records: [['Приём у педиатра', 'Подтверждена', '7 декабря, 15:30']]
    },
    { ...person('Елена'), avatar: 'unisex.svg' }
  ];
}
function caption(key, p) {
  const count = p[key].length;
  if (key === 'about') return 'Заполнено ' + count + ' из ' + fields.length;
  if (key === 'diary') return 'Давление, вес, сахар';
  if (!count) return 'Пока пусто';
  const form = count % 100 >= 11 && count % 100 <= 14 ? 2 : count % 10 === 1 ? 0 : [2,3,4].includes(count % 10) ? 1 : 2;
  return count + ' ' + names[key][form];
}
const paths = {
  expand: 'M8 4H4v4M16 20h4v-4M4 4l6 6M20 20l-6-6',
  back: 'm14 6-6 6 6 6', right: 'm9 6 6 6-6 6', down: 'm6 9 6 6 6-6',
  close: 'M6 6l12 12M6 18 18 6', check: 'm4 12 5 5L20 6',
  labs: 'M8 3h8M10 3v6l-6 9a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-6-9V3M8 13h8',
  conclusion: 'M8.5 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2.5M10 3h4q1.5 0 1.5 1.5v1Q15.5 7 14 7h-4Q8.5 7 8.5 5.5v-1Q8.5 3 10 3ZM8.5 14l2.4 2.4 4.8-5.3',
  diary: 'M5 6a3 3 0 0 1 3-3h10a1 1 0 0 1 1 1v13H8a3 3 0 0 0-3 2.5V6ZM5 19q0 2 3 2h11M17 17v4M9 8h6M9 12h3',
  exam: 'M2 12h5l3-9 4 18 3-9h5',
  about: 'M16 7.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21q0-6 8-6t8 6',
  document: 'M2 7a2 2 0 0 1 2-2h5l2 2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7ZM3 10h18'
};
function icon(key, size = 20) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[key]}"/></svg>`;
}
const avatar = p => p.avatar ? `<img class="face" alt="" src="../archive/assets/np-avatars/${p.avatar}">` : `<span class="face">${p.name[0]}</span>`;
const plus = '<img src="art/plus.svg" alt="">';
const glass = '<img src="art/search.svg" alt="">';

// The graphic previews are redundant with the text. Never show another person's measurements.
function preview(key, patient, self) {
  if (!patient[key].length || (!self && ['labs', 'diary', 'exam'].includes(key))) return '';
  if (key === 'labs') return `<div class="trend"><span>ТТГ</span>
    <svg viewBox="0 0 150 42" preserveAspectRatio="none">
      <path d="M1 37L24 31 54 20 74 34 95 28 122 22 145 5V42H1Z" fill="url(#fade)"/>
      <defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="currentColor" stop-opacity=".28"/><stop offset="1" stop-color="currentColor" stop-opacity=".01"/></linearGradient></defs>
      <path d="M1 37L24 31 54 20 74 34 95 28 122 22 145 5" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="145" cy="5" r="4.3" stroke="white" stroke-width="1.5" fill="currentColor"/>
    </svg></div>`;
  if (key === 'conclusion') return '<div class="papers"><i></i><i></i><i><b>+</b></i></div>';
  if (key === 'diary') return `<div class="pressure"><span>Давление</span><b>118/76</b><div>${[28,41,33,45,38,33,40,30,35].map(h => '<i style="height:'+h+'%"></i>').join('')}</div></div>`;
  if (key === 'exam') return `<svg class="ecg" viewBox="0 0 154 52" preserveAspectRatio="none">
    <path d="M1 29h14q4 0 6-4t5 0t4 4h10l4 4 5-28 7 42 5-18h11c6 0 7-11 13-11s6 11 13 11h10q4 0 6-4t5 0t4 4h8l4 4 5-28 7 42 5-18" fill="none" stroke="currentColor" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  if (key === 'about') return `<div class="progress">${fields.map((_,i) => i < patient.about.length ? '<i class="done"></i>' : '<i></i>').join('')}</div>`;
  return '<div class="folder"><i></i><b>PDF</b></div>';
}

function searchHint(variant) {
  return variant === 2 && window.innerWidth < 380 ? 'Поиск' : 'Поиск по медданным';
}

function createExample(variant, name) {
  const frame = document.createElement('section');
  frame.className = 'example';
  frame.dataset.variant = variant;
  frame.setAttribute('aria-label', name);
  frame.innerHTML = `
    <a class="enlarge" href="#${variant}" title="Открыть отдельно"><span>0${variant}</span>${name}${icon('expand',18)}</a>
    <div class="phone">
      <div class="status" aria-hidden="true"><b>10:10</b><img src="../archive/assets/status-right.svg" alt=""></div>
      <div class="scroll"><header></header><div class="body"></div></div>
      <nav class="dock" aria-label="Главные разделы">${Object.entries(labels).map(([id,title]) =>
        `<button data-nav="${id}" ${id === 'records' ? 'aria-current="page"' : ''}><img alt="" src="../archive/assets/tab-${id}.svg"><span>${title}</span></button>`).join('')}</nav>
      <div class="shade" hidden><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="heading-${variant}"></div></div>
      <div class="notice" role="status" hidden></div>
    </div>`;
  document.querySelector('#examples').append(frame);
  const $ = sel => frame.querySelector(sel);
  const people = patients();
  const art = variant === 1 ? showcaseArt : 'art';
  const picture = key => `<img class="object" src="${art}/${key}.webp" alt="" draggable="false">`;
  let active = 0;
  let records = false;
  let expanded = false;
  let returnTo, timer;
  const personNow = () => people[active];
  const patientLabel = (index) => people[index].name + (index === 0 ? ' (Я)' : '');
  function family() {
    return `<div class="family" role="group" aria-label="Выбрать пациента">${people.map((p,i) =>
      `<button data-person="${i}" aria-pressed="${i === active}" aria-label="${patientLabel(i)}" title="${patientLabel(i)}">
        ${avatar(p)}${i === active ? '<span>'+p.name+(i === 0 ? '<span class="suffix"> (Я)</span>' : '')+'</span>' : ''}</button>`).join('')}
        <button data-open="new" aria-label="Добавить пациента">${plus}</button></div>`;
  }
  function render() {
    const p = personNow();
    const picker = `<button class="picker" data-open="people" aria-label="Сменить пациента, сейчас ${patientLabel(active)}">${avatar(p)}<span>${p.name}</span>${icon('down',16)}</button>`;
    const add = `<button class="add" data-open="add" aria-label="Добавить медданные"><img src="art/add.svg" alt="">${variant === 1 ? 'Добавить' : ''}</button>`;
    const search = `<label class="search">${glass}<input type="search" aria-label="Поиск по медданным" placeholder="${searchHint(variant)}" autocomplete="off" enterkeyhint="search">
      <button type="button" class="clear" aria-label="Очистить поиск" data-open="clear" hidden>${icon('close',16)}</button></label>`;
    const tabs = `<nav class="tabs" aria-label="Разделы Медкарты">
      <button data-mode="visits" aria-pressed="${records}">Мои записи</button>
      <button data-mode="data" aria-pressed="${!records}">Медданные</button></nav>`;
    const top = variant === 3 ? picker : records ? '' : add;
    let tools = search + (variant === 2 ? picker : add);
    if (variant === 1) tools = expanded ? search + '<button data-open="cancel">Отмена</button>' :
      family() + '<button class="find" data-open="search" aria-label="Поиск по медданным">'+glass+'</button>';
    if (records) tools = variant === 3 ? '' : family();
    $('header').innerHTML = `<div class="title"><h1>Медкарта</h1>${top}</div>${tabs}${tools ? '<div class="tools">'+tools+'</div>' : ''}`;
    const current = $('.family [aria-pressed=true]');
    if (current) $('.family').scrollLeft = Math.max(0, current.offsetLeft + current.offsetWidth - $('.family').clientWidth);
    if (records) {
      $('.body').innerHTML = `<h2>Записи · ${p.name}</h2>${list('records')}`;
    } else {
      showTiles();
    }
  }
  function showTiles() {
    $('.body').innerHTML = '<nav class="grid" aria-label="Медданные">' + Object.entries(sections).map(([key,title]) => {
      const description = `<strong>${title}</strong><small>${caption(key,personNow())}</small>`;
      const content = variant === 2 ?
        `<span class="symbol">${icon(key,22)}</span>${icon('right',17)}${description}<div class="mini" aria-hidden="true">${preview(key,personNow(),active === 0)}</div>`
        : picture(key) + description;
      return `<button class="tile ${key}" data-open="${key}">${content}</button>`;
    }).join('') + '</nav>';
  }
  function rows(key) {
    const p = personNow();
    return key === 'about' ? fields.map((f,i) => [f,p.about[i] || 'Не заполнено']) : p[key];
  }
  function list(key) {
    const items = rows(key);
    return items.length ? `<ul class="items">${items.map(([a,b,c]) =>
      `<li><strong>${a}</strong><span>${b}</span>${c ? '<small>'+c+'</small>' : ''}</li>`).join('')}</ul>` :
      '<p class="empty">В этом разделе пока нет данных</p>';
  }
  function searchFor(value) {
    const q = value.trim().toLowerCase();
    $('.clear').hidden = !value;
    if (!q) return showTiles();
    const matches = [];
    for (const [key,label] of Object.entries(sections)) {
      if ((label+' '+caption(key,personNow())).toLowerCase().includes(q)) {
        matches.push(option(key,label,caption(key,personNow())));
      } else {
        for (const [index,item] of rows(key).entries()) {
          if (item.join(' ').toLowerCase().includes(q)) matches.push(option(key,item[0],item[1]+' · '+label,'match-'+key+'-'+index));
        }
      }
    }
    $('.body').innerHTML = matches.length ? '<div class="results">'+matches.join('')+'</div>' :
      '<div class="empty"><h2>Ничего не найдено</h2>Проверьте запрос или выберите другого пациента</div>';
  }
  function option(key, label, detail = '', action = key) {
    return `<button class="option ${key}" data-open="${action}">${picture(key)}<span>${label}${detail ? '<small>'+detail+'</small>' : ''}</span>${icon('right',17)}</button>`;
  }
  function close() {
    if ($('.shade').hidden) return;
    $('.shade').hidden = true;
    $('.scroll').inert = $('.dock').inert = false;
    returnTo?.focus({ preventScroll: true });
    $('.sheet').replaceChildren();
  }
  function sheet(title, html, back = '') {
    if ($('.shade').hidden) returnTo = document.activeElement;
    $('.shade').hidden = false;
    $('.scroll').inert = $('.dock').inert = true;
    $('.sheet').innerHTML = `<div class="sheet-top">${back ? '<button data-open="'+back+'" aria-label="Назад">'+icon('back')+'</button>' : ''}
      <h2 id="heading-${variant}">${title}</h2><button data-open="close" aria-label="Закрыть">${icon('close',18)}</button></div>
      <div class="sheet-body">${html}</div>`;
    ($('.sheet input') || $('.sheet [data-open="close"]')).focus({preventScroll:true});
  }
  function toast(message) {
    $('.notice').textContent = message;
    $('.notice').hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => { $('.notice').hidden = true; }, 2400);
  }
  const addTypes = {
    labs: ['Биомаркер', 'Витамин D', '32 нг/мл'],
    conclusion: ['Заключение', 'Заключение кардиолога', 'Очный приём'],
    diary: ['Замер', 'Сахар', '5,1 ммоль/л'],
    exam: ['Обследование', 'УЗИ щитовидной железы', 'Клиника «Север»'],
    document: ['Другой документ', 'Справка для бассейна', 'Добавлено вручную']
  };
  function open(key) {
    const p = personNow();
    if (key.startsWith('match-')) {
      const [,section,index] = key.split('-');
      open(section);
      const item = $('.sheet .items').children[index];
      item.classList.add('match');
      item.scrollIntoView({block: 'center'});
    } else if (key in sections) {
      sheet(sections[key], `<div class="patient">${avatar(p)}${patientLabel(active)}</div>` + list(key) +
        (key === 'about' ? '' : `<button class="primary" data-open="sample-${key}">Добавить</button>`));
    } else if (key === 'people' || key === 'profile') {
      sheet('Профили пациентов', people.map((user,index) =>
        `<button class="option" data-person="${index}">${avatar(user)}<span>${patientLabel(index)}</span>${index === active ? icon('check') : ''}</button>`).join('') +
        '<button class="primary" data-open="new">Добавить пациента</button>');
    } else if (key === 'new') {
      sheet('Новый пациент','<form><label>Имя<input name="patient" placeholder="Например, Анна" autocomplete="off" maxlength="24" required></label><p>Для демо укажите вымышленное имя.</p><button class="primary">Добавить пациента</button></form>','people');
    } else if (key === 'add') {
      sheet('Добавить медданные',`<div class="patient">${avatar(p)}${patientLabel(active)}</div>` +
        Object.entries(addTypes).map(([k,[title]]) => option(k,title,'','sample-'+k)).join(''));
    } else if (key.startsWith('sample-')) {
      const id = key.slice(7);
      const [type,title,detail] = addTypes[id];
      const saved = p[id].some(item => item[0] === title && item[1] === detail);
      sheet(type, `<p>Пример для профиля «${p.name}»</p><div class="sample">${picture(id)}<strong>${title}</strong>${detail}</div>
        <button class="primary" data-save="${id}" ${saved ? 'disabled' : ''}>${saved ? 'Уже добавлено' : 'Добавить пример'}</button>`, 'add');
    } else if (key === 'home') {
      sheet('Главная', option('about','Медкарта','Медданные пациента','data')+option('conclusion','Мои записи','','visits')+option('diary','Трекер здоровья','','tracker'));
    } else if (key === 'chat') {
      sheet('Онлайн-консультации', active ? '<p>Нет предстоящих консультаций</p>' : '<ul class="items"><li><strong>4 декабря, 23:30</strong>Ждём врача</li></ul>' + option('conclusion','Заключения'));
    } else if (key === 'tracker') {
      sheet('Трекер здоровья', option('diary','Дневники',caption('diary',p))+option('labs','Анализы',caption('labs',p)));
    } else if (key === 'search' || key === 'cancel') {
      expanded = key === 'search';
      render();
      (expanded ? $('.search input') : $('.find')).focus();
    } else if (key === 'clear') {
      $('.search input').value = '';
      searchFor('');
      $('.search input').focus();
    } else if (key === 'close') close();
    else if (key === 'visits' || key === 'data') changeMode(key);
  }
  function changeMode(mode) {
    close();
    expanded = false;
    records = mode === 'visits';
    render();
    $('.scroll').scrollTop = 0;
  }
  function select(index) {
    close();
    active = index;
    expanded = false;
    render();
    $('.scroll').scrollTop = 0;
  }
  frame.addEventListener('click', event => {
    if (event.target === $('.shade')) return close();
    const b = event.target.closest('button');
    if (!b) return;
    const {open: action, nav, person: index, save, mode} = b.dataset;
    if (index !== undefined) select(Number(index));
    else if (mode) changeMode(mode);
    else if (nav === 'records') changeMode('data');
    else if (nav || action) open(nav || action);
    else if (save) {
      const [,title,detail] = addTypes[save];
      const p = personNow();
      if (save === 'diary') p.diary = p.diary.filter(([name]) => name !== title);
      p[save].unshift([title, detail, 'Сегодня']);
      changeMode('data');
      toast('Добавлено в раздел «'+sections[save]+'»');
    }
  });
  frame.addEventListener('submit', event => {
    event.preventDefault();
    const field = event.target.elements.patient;
    const name = field.value.trim();
    if (!/^\p{L}[\p{L} -]*$/u.test(name)) {
      field.setCustomValidity('Введите имя буквами');
      field.reportValidity();
      return;
    }
    people.push(person(name));
    select(people.length-1);
    toast('Профиль добавлен');
  });
  frame.addEventListener('input', ({target}) => {
    if (target.type === 'search') searchFor(target.value);
    else target.setCustomValidity('');
  });
  frame.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (!$('.shade').hidden) close();
      else if ($('.search input')?.value) open('clear');
      else if (expanded) open('cancel');
      else return;
      event.stopPropagation();
      event.preventDefault();
    } else if (event.key === 'Tab' && !$('.shade').hidden) {
      const controls = [...frame.querySelectorAll('.sheet button:enabled,.sheet input')];
      const current = controls.indexOf(document.activeElement);
      if ((event.shiftKey && current === 0) || (!event.shiftKey && current === controls.length-1)) {
        event.preventDefault();
        controls[event.shiftKey ? controls.length-1 : 0].focus();
      }
    }
  });
  render();
  return frame;
}

const examples = variants.map((name,i) => createExample(i+1, name));
function layout() {
  const width = document.documentElement.clientWidth;
  const single = Number(location.hash.slice(1));
  const search = examples[1].querySelector('.search input');
  if (search) search.placeholder = searchHint(2);
  const compare = location.hash === '#all' && width >= 960;
  const selected = compare ? 0 : examples[single-1] ? single : 1;
  document.body.classList.toggle('compare', !selected);
  const scale = compare
    ? Math.min(1, (width - 72) / (402 * 3), (window.innerHeight - 80) / 875)
    : Math.min(1, (window.innerHeight - 98) / 875);
  document.documentElement.style.setProperty('--scale', Math.max(.68, scale));
  examples.forEach((frame,i) => { frame.hidden = selected !== 0 && selected !== i+1; });
  document.querySelectorAll('.selector a').forEach((a,i) => a.setAttribute('aria-current', i === selected ? 'page' : 'false'));
  document.title = 'Медкарта · ' + (variants[selected-1] || 'Три варианта меню');
}
window.addEventListener('resize', layout);
window.addEventListener('hashchange', layout);
window.addEventListener('keydown', event => {
  if (event.target.matches('input') || event.metaKey || event.ctrlKey || event.altKey) return;
  if (['1','2','3'].includes(event.key)) location.hash = event.key;
  if (event.key === 'Escape') location.hash = 'all';
});
layout();
