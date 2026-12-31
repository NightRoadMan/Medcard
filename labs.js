// Раздел «Анализы»: список показателей, биомаркер, чат с ИИ-врачом, ввод вручную и нижние шторки.
// Экраны открываются поверх прототипа. Адресом, историей и выбранным пациентом управляет app.js, он передаёт себя в connect().
import { preparationContent } from './shared/preparation.js?v=81';

(() => {
  const D = window.LABDATA;
  const C = window.CONTENT;
  const { icon, parts } = window.CARDS;
  const { esc } = parts;
  const { askAi } = window.DETAILS;
  const { num, day, shortDay, plural, norm, assess, VERDICT, isOut, summary, testsOf } = D;
  const $ = (s, root = document) => root.querySelector(s);

  let app = null; // { route, patient, patients, go, back, replace, unwind, level, draw, setPatient }
  const state = { query: '', onlyOut: false, period: 'all', jobs: [], uploads: 0, fail: false };
  let sheet = null; // [имя, аргумент]
  let before = []; // шторки, из которых перешли в текущую: к ним ведёт «Назад»
  let keep = false; // шторка остаётся открытой, пока под ней меняется экран
  const cart = new Set(); // анализы в корзине витрины: «пациент:анализ», живут до перезагрузки
  let picked = null; // выбранная точка графика
  let expanded = null; // биомаркер, у которого раскрыты все значения

  // ——— Выборки для выбранного пациента ———
  const who = () => app.patient();
  const patientName = () => C.patients.find((p) => p.id === who()).name;
  const fullName = (id) => C.people[id];
  const reportsOf = () => D.reportsOf(who());
  const historyOf = (key) => D.historyOf(key, who());
  const keysOf = () => D.keysOf(who());
  const current = () => app.route() || '';
  const testStatus = ([tone, ic, text], manual) => `<span class="test-status test-status--${tone}">${ic ? icon(ic) : ''}${manual && tone === 'none' ? 'Без нормы' : text}</span>`;
  const verdict = (row) => testStatus(VERDICT[assess(row)], row.manual);
  const summaryHtml = (r) => testStatus(summary(r));
  const source = (r) => (r.manual ? 'Добавлено вручную' : r.upload ? `${r.lab}, ваш бланк` : r.lab);
  const inline = (r) => (r.manual ? source(r).replace('Д', 'д') : source(r));
  const findReport = (id) => D.reports.find((r) => r.id === id);
  // Заказ НаПоправку или загруженный бланк: все анализы одного визита в лабораторию
  const recordOf = (rec) => { const tests = testsOf(rec); return tests.length ? { rec, tests, ...(({ date, lab, upload, patient: owner }) => ({ date, lab, upload, owner }))(tests[0]), rows: tests.flatMap((t) => t.rows) } : null; };
  const orderName = (rec) => { const { ordered } = D.orders[rec]; return `Заказ от ${day(ordered, !ordered.startsWith(D.today.slice(0, 4)))}`; };
  // Куда ведёт дата: у своего заказа деталька, у загруженного бланка сам бланк
  const origin = (r) => (r.upload ? `form-${r.rec}` : `order-${r.rec}`);
  // У заказа бланк на каждый анализ, у загруженного файла один на всё
  const formId = (r) => (r.upload ? r.rec : r.id);

  // ——— Части экрана ———
  const act = (name, arg = '') => `data-act="${name}" data-arg="${esc(arg)}"`;
  // Переход на другой экран поверх прототипа. pick — какую сдачу отметить на графике
  const over = (route, pick) => `data-over="${esc(route)}"${pick ? ` data-pick="${esc(pick)}"` : ''}`;
  const statusbar = '<div class="statusbar" aria-hidden="true"><b>10:10</b><img src="./assets/status-right.svg" alt="" width="67" height="12"></div>';
  const header = (title, sub, right = '', below = '') => `<header class="details-head labs-head">${statusbar}<div class="toolbar"><button type="button" class="back" aria-label="Назад">${icon('chevron-left')}</button><h2>${esc(title)}</h2>${sub ? `<p>${esc(sub)}</p>` : ''}${right}</div>${below}</header>`;
  const round = (ic, label, a, cls = '') => `<button type="button" class="back back--right ${cls}" ${a} aria-label="${label}">${icon(ic)}</button>`;
  const island = (body, cls = '') => `<section class="island ${cls}">${body}</section>`;
  const button = (label, a, kind = '') => `<button type="button" class="button button--large ${kind && `button--${kind}`}" ${a}><span class="button-label">${esc(label)}</span></button>`;
  const link = (ic, label, a) => `<button type="button" class="link" ${a}>${ic ? icon(ic) : ''}<span class="link-text">${esc(label)}${icon('chevron-20')}</span></button>`;
  const value = (row) => (typeof row.value === 'number' ? `<b>${num(row.value)}</b> <small>${esc(D.markers[row.key].unit)}</small>` : `<b class="value-text">${esc(row.value)}</b>`);
  const markerItem = (name, note, reading, action) => {
    const label = `<span class="marker-name"><b>${esc(name)}</b>${note}</span>`;
    if (!action) return `<li><div class="marker">${label}</div></li>`;
    return `<li><button type="button" class="marker" ${action}>${label}<span class="marker-value">${reading}</span>${icon('chevron-20', 'card-chevron')}</button></li>`;
  };
  const markerValue = (row) => `<span class="value">${value(row)}</span>`;
  const markerRow = (row, note) => markerItem(D.markers[row.key].name, `<small>${note}</small>`, markerValue(row) + verdict(row), over(`marker-${row.key}`));
  const orderRow = (name, status, report) => {
    const note = testStatus(status);
    if (!report) return markerItem(name, note);
    const { rows, id } = report;
    if (rows.length > 1) return markerItem(name, note, `<span class="marker-count">${plural(rows.length, 'показатель', 'показателя', 'показателей')}</span>`, over(`report-${id}`));
    return markerItem(name, note, markerValue(rows[0]), over(`marker-${rows[0].key}`, id));
  };
  const orderSheet = (name, data) => `${act('sheet', `${name}-${JSON.stringify(data)}`)} aria-haspopup="dialog"`;
  const orderPayment = (data) => `<div class="links links--dark">${link('file-lines', 'Детали оплаты', orderSheet('payment', data))}</div>`;
  // У примера с длинными названиями нет настоящих результатов.
  const openForm = (id) => id ? over(`form-${id}`) : act('note', 'Это пример длинных названий, результатов у него нет');
  const FORMS_TITLE = 'Бланки лаборатории';
  const orderForms = (files) => {
    const single = files.length === 1;
    const action = single ? openForm(files[0][2]) : orderSheet('forms', files);
    const count = single ? '' : `<span class="marker-count">${files.length}&nbsp;шт.</span>`;
    return `<li><button type="button" class="marker" ${action}>${icon('file-pdf')}<span class="marker-name"><b>${single ? 'Бланк лаборатории' : FORMS_TITLE}</b></span>${count}${icon('chevron-20', 'card-chevron')}</button></li>`;
  };
  const markerList = (rows) => `<ul class="markers">${rows.join('')}</ul>`;

  // ——— Список показателей ———
  // Последняя загрузка пациента. Бланки разных пациентов расшифровываются независимо
  const jobOf = (id) => state.jobs.filter((j) => j.patient === id).pop();
  const jobIsland = () => {
    const j = jobOf(who());
    const work = island(`<div class="job">${icon('loader', 'job-spin')}<div><h4>Расшифровываем бланк</h4><p class="what-note">Пришлём уведомление, когда всё будет готово</p></div></div>`);
    if (!j) return '';
    return j.status === 'failed'
      ? island(`<div class="job">${icon('circle-alert', 'job-warn')}<div><h4>Не смогли прочитать бланк</h4><p class="what-note">Файл сохранили. Загрузите фото почётче или введите значения сами</p></div></div><div class="links">${link('photo', 'Загрузить ещё раз', act('sheet', 'upload'))}${link('p-edit', 'Ввести вручную', act('entry'))}</div>`, 'island--links')
      : work;
  };
  const matches = (key, q) => { const m = D.markers[key]; return `${m.name} ${m.aliases}`.toLowerCase().includes(q); };
  const ALIAS = { 'общий анализ крови': 'оак', 'общий анализ мочи': 'оам', 'биохимия крови': 'бак' };
  const reportMatches = (r, q) => `${r.title} ${Object.keys(ALIAS).filter((k) => r.title.toLowerCase().includes(k)).map((k) => ALIAS[k]).join(' ')}`.toLowerCase().includes(q);
  const latest = (key) => { const row = historyOf(key)[0]; return markerRow(row, shortDay(row.date)); };

  // ——— Карточка в блоке «Слежу»: значение и мини-график с нормой, без подписей осей ———
  const miniPath = (x, y) => {
    let path = `M${x[0]},${y[0]}`;
    if (x.length === 2) return `${path} L${x[1]},${y[1]}`;
    // В методе Fritsch–Carlson касательная на экстремуме горизонтальна. Сдачи в один день соединяем вертикально.
    const slopes = x.slice(1).map((v, i) => (v === x[i] ? 0 : (y[i + 1] - y[i]) / (v - x[i])));
    const m = [slopes[0]];
    for (let i = 1; i < slopes.length; i++) {
      const a = slopes[i - 1], b = slopes[i];
      m.push(a * b > 0 ? (a + b) / 2 : 0);
    }
    m.push(slopes[slopes.length - 1]);
    // Ограничиваем наклоны до построения кривой, так как у соседних участков общая касательная.
    slopes.forEach((s, i) => {
      const length = Math.hypot(m[i], m[i + 1]), limit = 3 * Math.abs(s);
      if (length > limit) { m[i] *= limit / length; m[i + 1] *= limit / length; }
    });
    for (let i = 0; i < slopes.length; i++) {
      const dx = (x[i + 1] - x[i]) / 3;
      const end = `${x[i + 1]},${y[i + 1]}`;
      path += dx ? ` C${x[i] + dx},${y[i] + dx * m[i]} ${x[i + 1] - dx},${y[i + 1] - dx * m[i + 1]} ${end}` : ` L${end}`;
    }
    return path;
  };
  const miniChart = (all) => {
    const pts = all.slice().reverse(), last = pts[pts.length - 1];
    const W = 160, H = 56, P = 16;
    const time = pts.map((p) => Date.parse(p.date)), t0 = time[0], t1 = time[time.length - 1];
    const bounds = pts.flatMap((p) => (p.range || []).filter((n) => n !== null));
    let min = Math.min(...pts.map((p) => p.value), ...bounds), max = Math.max(...pts.map((p) => p.value), ...bounds);
    const pad = (max - min || 1) * 0.2; min -= pad; max += pad;
    const x = pts.map((p, i) => (t1 === t0 ? W / 2 : P + ((time[i] - t0) / (t1 - t0)) * (W - P * 2)));
    const y = (n) => ((max - n) / (max - min)) * H;
    const bands = pts.map((p, i) => {
      if (!p.range) return '';
      const a = i ? (x[i - 1] + x[i]) / 2 : 0, b = i < pts.length - 1 ? (x[i] + x[i + 1]) / 2 : W;
      const top = p.range[1] === null ? 0 : y(p.range[1]), bottom = p.range[0] === null ? H : y(p.range[0]);
      return `<rect x="${a}" y="${top}" width="${b - a}" height="${bottom - top}" class="chart-norm" shape-rendering="crispEdges"/>`;
    }).join('');
    const end = x[x.length - 1];
    const curve = pts.length > 1 ? `<path d="${miniPath(x, pts.map((p) => y(p.value)))}"/>` : '';
    return `<svg class="mini mini--${VERDICT[assess(last)][0]}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${bands}<line x1="${end}" x2="${end}" y1="0" y2="${H}"/>${curve}<circle cx="${end}" cy="${y(last.value)}" r="6"/></svg>`;
  };
  const favCard = (key) => {
    const all = historyOf(key), row = all[0], m = D.markers[key], a = assess(row);
    const [tone, , text] = VERDICT[a];
    const unit = typeof row.value === 'number' ? ` ${m.unit}` : '';
    return `<li><button type="button" class="fav" ${over(`marker-${key}`)} aria-label="${esc(`${m.name}: ${num(row.value)}${unit}, ${text.toLowerCase()}, ${day(row.date)}`)}"><span class="fav-name">${esc(m.name)}</span><span class="value fav-value fav-value--${tone}">${value(row)}</span><span class="fav-date">${shortDay(row.date)}</span>${m.text ? verdict(row) : miniChart(all)}</button></li>`;
  };
  const watched = () => { const keys = keysOf(); return D.favorites[who()].filter((k) => keys.includes(k)); };
  // Смена порядка: карточки дрожат, их можно перетащить или убрать. Показатель при этом не открывается
  const favEdit = (key, i, keys) => {
    const { name, text } = D.markers[key], all = historyOf(key), row = all[0], [tone] = VERDICT[assess(row)];
    return `<li data-key="${key}"><button type="button" class="fav" aria-label="${esc(`${name}, место ${i + 1} из ${keys.length}. Порядок меняют стрелки`)}"><span class="fav-name">${esc(name)}</span><span class="value fav-value fav-value--${tone}">${value(row)}</span><span class="fav-date">${shortDay(row.date)}</span>${text ? verdict(row) : miniChart(all)}</button><button type="button" class="fav-remove" ${act('unwatch', key)} aria-label="${esc(`Убрать: ${name}`)}">${icon('trash')}</button></li>`;
  };
  const watchScreen = (mode) => {
    const keys = watched(), edit = mode === 'edit';
    const tool = !keys.length ? '' : edit ? round('check-24', 'Готово', act('arrange'), 'back--done') : round('p-edit', 'Изменить порядок', act('arrange', 'edit'));
    return `${header('Слежу', patientName(), tool)}${keys.length ? island(`<ul class="favs favs--grid ${edit ? 'favs--edit' : ''}">${keys.map(edit ? favEdit : favCard).join('')}</ul>`) : island('<div class="empty"><h4>Здесь пока пусто</h4><p class="what-note">Нажмите плюс и выберите показатели</p></div>')}<div class="home-indicator"></div>`;
  };
  const listBody = () => {
    const keys = keysOf();
    const q = state.query.trim().toLowerCase();
    if (q) {
      const found = keys.filter((k) => matches(k, q));
      const tests = reportsOf().filter((r) => !r.manual && r.rows.length > 1 && reportMatches(r, q));
      if (!found.length && !tests.length) return island(`<div class="empty empty--search"><img src="./assets/labs/not-found.webp" alt="" width="343" height="240"><h3>Ничего не нашли</h3><p class="what-note">Проверьте название или напишите его иначе</p><p class="what-note">Если сдавали в другой лаборатории, загрузите бланк. Показатели добавим сами</p></div>${button('Загрузить анализы', act('sheet', 'upload'))}`);
      return (found.length ? island(`<h3>Биомаркеры</h3>${markerList(found.map(latest))}`, 'island--list') : '')
        + (tests.length ? island(`<h3>Анализы</h3><ul class="markers">${tests.map((r) => `<li><button type="button" class="marker" ${over(`report-${r.id}`)}><span class="marker-name"><b>${esc(r.title)}</b><small>${shortDay(r.date)} · ${esc(r.lab)}</small>${summaryHtml(r)}</span>${icon('chevron-20', 'card-chevron')}</button></li>`).join('')}</ul>`, 'island--list') : '');
    }
    const fav = watched();
    const groups = D.GROUPS.map((g) => [g, keys.filter((k) => D.markers[k].group === g)]).filter(([, list]) => list.length);
    return (fav.length ? island(`<div class="list-head"><h3>Слежу</h3><button type="button" class="see-all" ${over('watch')}>Смотреть все${icon('chevron-20')}</button></div><ul class="favs">${fav.map(favCard).join('')}</ul>`, 'island--favs') : '')
      + groups.map(([g, list]) => island(`<h3>${g}</h3>${markerList(list.map(latest))}`, 'island--list')).join('');
  };
  const labsScreen = () => {
    const has = keysOf().length > 0;
    return `${header('Анализы', patientName(), '', has ? `<label class="search search--input">${icon('search')}<input id="search" type="search" autocomplete="off" enterkeyhint="search" placeholder="Название показателя" aria-label="Поиск по анализам" value="${esc(state.query)}"><button type="button" class="search-clear" aria-label="Очистить">${icon('close-16')}</button></label>` : '')}
      ${jobIsland()}${has ? '' : island(`<div class="empty"><img src="./assets/meddata/labs.webp" alt="" width="88" height="88"><h3>Здесь будут показатели анализов</h3><p class="what-note">Загрузите бланк из любой лаборатории. Результаты заказов из НаПоправку появятся сами</p></div><div class="stack">${button('Загрузить анализы', act('sheet', 'upload'))}${button('Выбрать анализы', act('note', 'Здесь откроется витрина анализов'), 'secondary')}</div>`)}
      ${has ? `<div id="list" class="list">${listBody()}</div>` : ''}<div class="home-indicator"></div>`;
  };

  // ——— Биомаркер ———
  const scale = (row) => {
    if (!row.range || row.doubt || typeof row.value !== 'number') return '';
    const [lo, hi] = row.range;
    const base = hi === null ? lo : hi;
    const span = lo === null || hi === null ? base * 0.6 : hi - lo;
    const from = lo === null ? Math.min(hi - span, row.value) : lo - span * 0.4;
    const to = hi === null ? Math.max(lo + span, row.value) : hi + span * 0.4;
    const x = (n) => Math.min(98, Math.max(2, ((n - from) / (to - from)) * 100));
    const zones = [lo !== null && ['out', lo - from], ['norm', (hi === null ? to : hi) - (lo === null ? from : lo)], hi !== null && ['out', to - hi]].filter(Boolean);
    return `<div class="scale" role="img" aria-label="Значение ${num(row.value)}, норма ${norm(row)}"><div class="scale-bar">${zones.map(([t, w]) => `<i class="scale-${t}" style="flex:${w}"></i>`).join('')}<b class="${isOut(row) ? 'is-out' : ''}" style="left:${x(row.value)}%"></b></div><div class="scale-marks">${[lo, hi].filter((n) => n !== null).map((n) => `<span style="left:${x(n)}%">${num(n)}</span>`).join('')}</div></div>`;
  };
  const PERIODS = [['6', '6 месяцев'], ['12', 'Год'], ['all', 'Всё время']];
  const since = (months) => { const d = new Date(`${D.today}T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() - months); return d.toISOString().slice(0, 10); };
  const inPeriod = (all) => all.filter((p) => state.period === 'all' || p.date >= since(Number(state.period)));
  const chart = (all) => {
    const inside = inPeriod(all);
    const pts = inside.slice().reverse();
    if (pts.length < 2) return `<p class="chart-empty">${pts.length ? 'За этот период один результат. Для графика нужно хотя бы два' : 'За этот период результатов нет'}</p>`;
    const W = 338, H = 176, L = 10, R = 38, T = 14, B = 26;
    const t = (p) => Date.parse(p.date);
    const t0 = t(pts[0]), t1 = t(pts[pts.length - 1]);
    const bounds = pts.flatMap((p) => (p.range || []).filter((n) => n !== null));
    let min = Math.min(...pts.map((p) => p.value), ...bounds), max = Math.max(...pts.map((p) => p.value), ...bounds);
    const pad = (max - min || 1) * 0.14; min -= pad; max += pad;
    const x = (p) => (t1 === t0 ? (W - R) / 2 : L + 6 + ((t(p) - t0) / (t1 - t0)) * (W - L - R - 12));
    const y = (n) => T + ((max - n) / (max - min)) * (H - T - B);
    // Норма своя у каждого бланка: полоса меняется посередине между двумя сдачами
    const bands = pts.map((p, i) => {
      if (!p.range) return '';
      const a = i ? (x(pts[i - 1]) + x(p)) / 2 : L, b = i < pts.length - 1 ? (x(p) + x(pts[i + 1])) / 2 : W - R;
      const top = p.range[1] === null ? T : y(p.range[1]), bottom = p.range[0] === null ? H - B : y(p.range[0]);
      return `<rect x="${a}" y="${top}" width="${b - a + 0.5}" height="${bottom - top}" class="chart-norm"/>`;
    }).join('');
    const sel = pts.find((p) => p.report.id === picked) || pts[pts.length - 1];
    const last = pts.slice().reverse().find((p) => p.range);
    const marks = last ? last.range.filter((n) => n !== null).map((n) => `<text x="${W - R + 6}" y="${y(n) + 4}">${num(n)}</text>`).join('') : '';
    return `<div class="chart-value" aria-live="polite"><span class="value">${value(sel)}</span><span class="what-note">${day(sel.date)}</span></div>
      <svg class="chart" viewBox="0 0 ${W} ${H}" role="group" aria-label="График значений">${bands}<line class="chart-guide" x1="${x(sel)}" x2="${x(sel)}" y1="${T}" y2="${H - B}"/>
      <polyline points="${pts.map((p) => `${x(p)},${y(p.value)}`).join(' ')}"/>${marks}
      <text x="${L}" y="${H - 6}">${shortDay(pts[0].date)}</text><text x="${W - R}" y="${H - 6}" text-anchor="end">${shortDay(pts[pts.length - 1].date)}</text>
      ${pts.map((p) => `<g class="point ${isOut(p) ? 'point--out' : ''} ${p === sel ? 'point--on' : ''}" role="button" tabindex="0" ${act('point', p.report.id)} aria-label="${day(p.date)}: ${num(p.value)}"><circle class="point-hit" cx="${x(p)}" cy="${y(p.value)}" r="16"/><circle class="point-dot" cx="${x(p)}" cy="${y(p.value)}" r="${p === sel ? 5.9 : 4.6}"/></g>`).join('')}</svg>
      <p class="chart-legend">${bounds.length ? '<span><i class="key-norm"></i>Норма из бланка</span>' : ''}${pts.some(isOut) ? '<span><i class="key-out"></i>Вне нормы</span>' : ''}</p>`;
  };

  // Значения под графиком: тот же период, сначала три последних, чтобы следующие блоки не уезжали далеко вниз
  const SHORT = 3;
  // Строка целиком — одна кнопка. Введённое вручную сразу правим, у остальных спрашиваем: открыть запись или исправить
  const historyRow = (key, p) => `<li><button type="button" class="history-row" ${act('sheet', `${p.manual ? 'edit' : 'value'}-${p.report.id}-${key}`)}><span class="history-date"><b>${day(p.date)}${icon('chevron-20')}</b><small>${esc(source(p.report))}${p.edited && !p.manual ? ' · исправлено вами' : ''}</small></span><span class="history-value"><span class="value">${value(p)}</span>${verdict(p)}</span></button></li>`;
  const history = (key, all) => {
    const list = all.length > 1 && !D.markers[key].text ? inPeriod(all) : all;
    const shown = expanded === key ? list : list.slice(0, SHORT);
    return `${list.length ? `<div class="history-box"><ul class="history">${shown.map((p) => historyRow(key, p)).join('')}</ul>${list.length > SHORT ? `<button type="button" class="link history-more" ${act('expand', key)} aria-expanded="${expanded === key}"><span class="link-text">${expanded === key ? 'Свернуть' : `Показать все ${list.length}`}${icon('chevron-20', expanded === key ? 'up' : 'down')}</span></button>` : ''}</div>` : ''}${D.markers[key].text ? '' : `<button type="button" class="button button--large button--tertiary" ${act('entry', key)}>${icon('plus-24')}<span>Добавить результат</span></button>`}`;
  };
  const service = ([name, why]) => `<button type="button" class="service service--test" ${act('note', `Здесь откроется «${name}» в витрине анализов`)}><span class="service-top"><span><b>${esc(name)}</b>${esc(why)}</span></span><span class="service-bottom"><span class="service-price">${C.rub(D.prices[name])}</span>${icon('chevron-double')}</span></button>`;

  // Терапевты онлайн, те же врачи, что и в записях. Ребёнку показываем педиатра
  const WHEN = [['Ответит через 15–30 мин', true], ['Ответит через 15–30 мин', true], ['Ответит сегодня после 16:45', false]];
  const online = (kid) => C.telemed.filter((d) => (kid ? /педиатр/i : /терапевт/i).test(d.spec)).map((d, i) => {
    const [, rating, reviews] = d.rating.match(/^(\S+) \((\d+)\)$/);
    return { ...d, rating, reviews: Number(reviews), when: WHEN[i % WHEN.length][0], soon: WHEN[i % WHEN.length][1] };
  });
  const isKid = () => C.profiles[who()].form === 'child';
  // Не советуем то, что человек сдал за последние три месяца или уже заказал
  const toTake = (m) => {
    const done = new Set([...reportsOf().filter((r) => r.date >= since(3)).map((r) => r.title),
      ...Object.values(D.orders).filter((o) => o.who === who() && !o.sampled).flatMap((o) => Object.keys(o.tests))]);
    return m.also.filter(([name]) => !done.has(name));
  };
  const doctors = () => {
    const kid = isKid();
    return island(`<h3>Обсудить показатели с врачом</h3><div class="doctors">${online(kid).map((d) => `<article class="online"><div class="online-top"><img src="${d.photo}" alt="" width="64" height="64"><div><b>${d.name}</b><p>${icon('star')}${d.rating}<span>· ${plural(d.reviews, 'отзыв', 'отзыва', 'отзывов')}</span></p></div></div><p class="online-tags"><span>${kid ? 'Педиатр' : 'Терапевт'}</span><span>${kid ? 'Детский' : 'Взрослый'}</span></p><p class="online-when ${d.soon ? '' : 'is-later'}">${icon('flash')}${d.when}</p><div class="online-bottom"><p><b>1 990 ₽</b><small>за консультацию</small></p><button type="button" ${act('note', 'Здесь откроется онлайн-консультация, результат уже приложен')} aria-label="Обсудить: ${d.name}">Обсудить${icon('arrow-16')}</button></div></article>`).join('')}</div>`, 'island--services island--doctors');
  };
  // В корзину кладём анализ целиком: у гемоглобина и эритроцитов это один общий анализ крови
  const cartFooter = (test) => (cart.has(`${who()}:${test}`)
    ? `<div class="in-cart"><button type="button" class="button button--large button--secondary button--check" ${act('cart', test)} aria-label="В корзине. Убрать «${esc(test)}»">${icon('check-line')}<span>В корзине</span></button><button type="button" class="basket" ${act('note', 'Здесь откроется корзина витрины анализов')} aria-label="Перейти в корзину, ${plural(cart.size, 'анализ', 'анализа', 'анализов')}">${icon('basket')}<b>${cart.size}</b></button></div>`
    : button('Сдать ещё раз', act('cart', test)));
  const markerScreen = (key) => {
    const m = D.markers[key], all = historyOf(key), row = all[0], r = row.report;
    const fav = D.favorites[who()].includes(key), away = isOut(row);
    const n = norm(row), more = toTake(m), { high, low } = { ...m, ...(isKid() ? m.kid : null) };
    return `${header(m.name, '')}
      ${island(`<div class="card-state">${verdict(row)}<button type="button" class="follow ${fav ? 'is-on' : ''}" ${act('favorite', key)}>${icon(fav ? 'eye-off' : 'eye')}${fav ? 'Не следить' : 'Следить'}</button></div>
        <p class="value value--big">${value(row)}</p>${scale(row)}
        <p class="what-note">${n ? `Норма в бланке: ${n}. ` : row.manual ? 'Нет бланка, поэтому норму не показываем. ' : 'В бланке не указана норма, поэтому результат не оцениваем. '}${day(row.date)}, ${esc(inline(r))}</p>
        ${row.doubt ? `<div class="informer"><p class="informer-alert">${icon('warning')}Проверьте, верно ли мы прочитали</p><div class="informer-question"><p>В бланке ${num(row.value)} ${esc(m.unit)}?</p><div><button type="button" ${act('confirm', `${r.id}:${key}`)}>Да</button><button type="button" ${act('sheet', `edit-${r.id}-${key}`)}>Нет</button></div></div></div>${link('file-lines', 'Открыть бланк', over(`form-${formId(r)}`))}` : ''}`, 'island--value')}
      ${island(askAi(`marker-${key}`, false, chatKey(`marker-${key}`)))}
      ${island(`<h3>${m.text ? 'История' : 'Динамика'}</h3>${m.text ? '' : all.length > 1 ? `<div class="segment" role="group" aria-label="Период">${PERIODS.map(([id, name]) => `<button type="button" ${act('period', id)} aria-pressed="${state.period === id}">${name}</button>`).join('')}</div>${chart(all)}` : `<p class="note-grey">${icon('info-fill')}<span>График появится, когда будет второй результат</span></p>`}${history(key, all)}`, m.text ? '' : 'island--add')}
      ${more.length ? island(`<h3>Что ещё сдать</h3><div class="services">${more.map(service).join('')}</div>`, 'island--services') : ''}
      ${away ? doctors() : ''}
      ${island(`<h3>О показателе</h3><p>${esc(m.about)}</p>${[['Почему бывает выше нормы', high], ['Почему бывает ниже нормы', low]].filter(([, x]) => x).map(([h, x]) => `<div><h4>${h}</h4><p class="about-text">${esc(x)}</p></div>`).join('')}`, 'island--about')}
      <div class="save save--labs">${cartFooter(m.test)}<div class="home-indicator"></div></div>`;
  };

  // ——— Анализ из нескольких показателей ———
  const reportScreen = (id) => {
    const r = findReport(id);
    const strange = r.rows.filter((x) => isOut(x) || x.doubt);
    const rows = state.onlyOut && strange.length ? strange : r.rows;
    return `${header(r.title, day(r.date), round('dots', 'Действия с анализом', act('sheet', `menu-${r.id}`)))}
      ${island(`${summaryHtml(r)}<div class="what"><p class="what-main">${esc(source(r))}</p><p class="what-note">${esc(fullName(r.patient))}</p></div>${askAi(`report-${id}`, false)}${r.rows.some(isOut) ? button('Обсудить с врачом', act('sheet', `discuss-report-${id}`), 'secondary') : ''}<div class="links">${link('file-lines', 'Оригинал бланка', over(`form-${formId(r)}`))}${r.upload ? '' : link('flask', orderName(r.rec), over(origin(r)))}</div>`, 'island--links')}
      ${island(`<div class="list-head"><h3>Показатели</h3></div>${strange.length && strange.length < r.rows.length ? `<label class="switch"><span>Только отклонения</span><input type="checkbox" role="switch" id="only-out" ${state.onlyOut ? 'checked' : ''}><i></i></label>` : ''}${markerList(rows.map((row) => markerRow(row, norm(row) ? `Норма${row.norm ? ':' : ''} ${norm(row)}` : 'Нормы в бланке нет')))}`, 'island--list')}<div class="home-indicator"></div>`;
  };

  // ——— Бланк: что прочитали в файле. Исправления человека сюда не попадают ———
  const formScreen = (id) => {
    const o = findReport(id) || recordOf(id);
    const r = o.upload ? recordOf(o.rec) : { ...o, owner: o.owner || o.patient };
    return `${header('Оригинал бланка', r.upload ? 'Ваш файл' : 'PDF от лаборатории')}
      <div class="paper"><p class="paper-mark">Образец для прототипа</p><h3>${esc(r.title || 'Результаты анализов')}</h3><p>${esc(r.lab)}<br>${esc(fullName(r.owner))}<br>${day(r.date)}</p><table><thead><tr><th>Показатель</th><th>Результат</th><th>Норма</th></tr></thead><tbody>${r.rows.map((x) => `<tr><td>${esc(D.markers[x.key].name)}</td><td>${num(x.original ?? x.paper ?? x.value)} ${typeof x.value === 'number' ? esc(D.markers[x.key].unit) : ''}</td><td>${norm(x) || 'нет'}</td></tr>`).join('')}</tbody></table></div><div class="home-indicator"></div>`;
  };

  // ——— ИИ-врач ———
  // Чат о заказе или бланке один. Чат о показателе у каждого пациента свой
  const chatKey = (id) => (id.startsWith('marker-') ? `${who()}:${id}` : id);
  const chatOf = (id) => D.chats[chatKey(id)];
  // О чём разговор. Чат помнит свой бланк, даже если потом добавили новое значение
  const subject = (id, c = {}) => {
    if (id.startsWith('marker-')) { const all = historyOf(id.slice(7)); const row = all.find((x) => x.report.id === c.report) || all[0]; return { date: row.date, rows: [row], tests: [row.report] }; }
    if (id.startsWith('order-')) { const o = recordOf(id.slice(6)); return { date: o.date, rows: o.rows, tests: o.tests }; }
    const r = findReport(id.slice(7)); return { date: r.date, rows: r.rows, tests: [r] };
  };
  const conclusion = (row) => {
    const m = D.markers[row.key], a = assess(row);
    if (a === 'check') return `${m.name}: сначала сверьте значение с бланком, потом его можно обсуждать.`;
    if (a === 'none') return row.manual ? `${m.name}: без нормы лаборатории оценить значение нельзя. Прикрепите бланк или покажите результат врачу.` : `${m.name}: в бланке нет нормы, поэтому оценить результат может только врач.`;
    if (a === 'ok') return `${m.name} в пределах нормы из бланка.`;
    // Щитовидная железа: если Т4 и антитела уже сданы, говорим о них, а не советуем сдать
    if (row.key === 'tsh' && a === 'high') {
      const [t4, tpo] = ['ft4', 'atpo'].map((key) => historyOf(key).find((x) => x.date >= row.date && x.range));
      if (t4 && tpo) return `Тиреотропный гормон немного выше нормы из бланка. По одному результату диагноз не ставят. Свободный Т4 от ${day(t4.date, false)} ${{ ok: 'в норме', high: 'выше нормы', low: 'ниже нормы' }[assess(t4)]}, антитела к тиреопероксидазе ${isOut(tpo) ? 'повышены' : 'в норме'}. Покажите все три результата эндокринологу, он решит, что делать дальше.`;
    }
    return (a === 'high' && m.verdict) || `${m.name} ${a === 'high' ? 'выше' : 'ниже'} нормы из бланка. По одному результату диагноз не ставят. Покажите его врачу вместе с другими анализами.`;
  };
  let thinking = null; // чат, в котором ИИ-врач готовит ответ
  let draft = ''; // недописанное сообщение
  let answerTimer = 0;

  const now = () => new Date().toTimeString().slice(0, 5);
  const bubbles = (texts, time) => `<div class="bubbles">${texts.map((t, n) => `<div class="message ${n === texts.length - 1 ? 'message--last' : ''}">${n === texts.length - 1 ? '<img src="./assets/labs/ai-avatar.webp" alt="" width="36" height="36">' : ''}<p>${t}<time>${time}</time></p></div>`).join('')}</div>`;
  const mine = (text, time) => `<p class="message--me">${esc(text)}<time>${time}${icon('check-2')}</time></p>`;
  // Первое сообщение пациента: бланк файлом. У заказа бланков столько, сколько анализов. Введённое вручную значение уходит текстом
  const firstMessage = (s, time) => {
    const [t] = s.tests, [row] = s.rows;
    if (t.manual) return mine(`${D.markers[row.key].name}: ${num(row.value)}\u00a0${D.markers[row.key].unit.replace('/', '/\u2060')}, ${day(s.date)}`, time);
    const files = t.upload ? [[t.rec, 'Бланк', 169]] : s.tests.map((x) => [x.id, x.title, 32 + x.rows.length * 4]);
    return `<div class="sent">${files.map(([file, name, size]) => `<button type="button" class="message--me message--file" ${over(`form-${file}`)} aria-label="Открыть файл ${esc(name)}.pdf">${icon('file-lines')}<span><b>${esc(name)}</b><small>${size} КБ • PDF</small></span><time>${time}${icon('check-2')}</time></button>`).join('')}</div>`;
  };
  const chatScreen = (id) => {
    const c = chatOf(id) || (D.chats[chatKey(id)] = { at: now(), more: [], report: id.startsWith('marker-') ? subject(id).tests[0].id : null });
    const s = subject(id, c), busy = thinking === chatKey(id), { manual, upload } = s.tests[0];
    const many = !upload && s.tests.length > 1;
    const bad = s.rows.filter(isOut), unsure = s.rows.filter((x) => ['check', 'none'].includes(assess(x)));
    const talk = s.rows.length === 1 ? [conclusion(s.rows[0])] : bad.length || unsure.length ? [...bad, ...unsure].map(conclusion) : ['Все значения в пределах нормы из бланка.'];
    if (bad.length && bad.length + unsure.length < s.rows.length) talk.push('Остальные значения в пределах нормы.');
    const answer = c.answered ? `${bubbles([`Здравствуйте! Вижу ${manual ? 'ваш результат' : many ? 'ваши бланки' : 'ваш бланк'} от ${day(s.date)}.`, ...talk.map(esc), 'Это не диагноз, я могу ошибаться. Если вас что-то беспокоит, напишите об этом.'], c.answered)}` : '';
    const more = c.more.map((x, n) => mine(x.text, x.at) + (busy && n === c.more.length - 1 ? '' : bubbles([...(n ? [] : ['Если есть симптомы, не откладывайте разговор с врачом, даже когда значения в норме. Если станет резко хуже, звоните 103.']), 'В прототипе ответы заготовлены заранее, поэтому дальше чат можно только завершить.'], x.answered || x.at))).join('');
    return `<header class="details-head chat-head">${statusbar}<div class="chat-bar"><button type="button" class="back" aria-label="Назад">${icon('chevron-left')}</button><img src="./assets/labs/ai-avatar.webp" alt="" width="36" height="36"><div><h2>ИИ-врач</h2><p>НаПоправку</p></div>${c.end ? '' : `<button type="button" class="chat-end" ${act('finish', id)}>Завершить</button>`}</div></header>
      <div class="chat" aria-live="polite"><p class="chat-day">${day(D.today, false)}</p>
      ${firstMessage(s, c.at)}${answer}${more}
      ${busy ? `<div class="message message--last typing"><img src="./assets/labs/ai-avatar.webp" alt="" width="36" height="36"><span>${c.answered ? 'Изучаю ваш ответ' : manual ? 'Изучаю результат' : many ? 'Изучаю бланки' : 'Изучаю бланк'}<i></i><i></i><i></i></span></div>` : ''}
      ${c.end ? `<p class="chat-day">Консультация завершена, ${c.end}</p><section class="rate"><h4>Как прошла консультация?</h4><div role="group" aria-label="Оценка">${[1, 2, 3, 4, 5].map((n) => `<button type="button" ${act('rate', n)} class="${n <= (c.stars || 0) ? 'is-on' : ''}" aria-pressed="${n === c.stars}" aria-label="${n} из 5">${icon('star')}</button>`).join('')}</div><p>${c.stars ? 'Спасибо за оценку' : 'Ваша оценка поможет нам сделать консультации лучше'}</p></section>` : ''}</div>
      <div class="chat-bottom">${c.end ? '' : `<form class="composer" id="composer" autocomplete="off"><button type="button" ${act('note', 'Здесь откроется выбор файла')} aria-label="Прикрепить файл">${icon('clip-24')}</button><input id="message" aria-label="Сообщение" placeholder="Сообщение..." maxlength="500" value="${esc(draft)}" ${busy ? 'readonly' : ''}>${busy ? '<span class="composer-spin"></span>' : `<button type="submit" aria-label="Отправить">${icon('send-24')}</button>`}</form>`}<div class="home-indicator"></div></div>`;
  };
  const reply = (id) => {
    const key = chatKey(id); thinking = key; clearTimeout(answerTimer);
    answerTimer = setTimeout(() => {
      const c = D.chats[key], typed = document.activeElement && document.activeElement.id === 'message';
      thinking = null;
      if (!c) return;
      if (c.answered && c.more.length) c.more[c.more.length - 1].answered = now(); else c.answered = now();
      if (current() !== `chat-${id}` || chatKey(id) !== key) return;
      app.draw(); top();
      if (typed) $('#message').focus({ preventScroll: true });
    }, 1600);
  };
  const say = (text) => {
    const id = parse(current())[1], c = chatOf(id);
    if (thinking === chatKey(id) || c.end) return;
    const typed = document.activeElement && document.activeElement.id === 'message';
    c.more.push({ text, at: now() });
    draft = ''; reply(id); app.draw(); top();
    if (typed) $('#message').focus({ preventScroll: true });
  };
  // ——— Нижние шторки ———
  const OUTSIDE_HINT = 'Вы записались не через НаПоправку. Мы добавили эту запись, когда вы загрузили медицинское заключение в Медкарту';
  const menuRow = (ic, title, note, a) => `<button type="button" class="menu-row" ${a}>${icon(ic)}<span><b>${esc(title)}</b>${note ? `<small>${esc(note)}</small>` : ''}</span>${icon('chevron-24', 'card-chevron')}</button>`;
  const field = (id, label, attrs, unit = '') => `<label class="field" for="${id}"><span>${label}</span><input id="${id}" name="${id}" placeholder=" " ${attrs}>${/type="date"/.test(attrs) ? icon('calendar') : ''}${unit ? `<em>${esc(unit)}</em>` : ''}</label>`;
  const submit = (label) => `<button type="submit" class="button button--large"><span class="button-label">${label}</span></button>`;
  const prepIcons = { clock: 'clock-20', calendar: 'calendar', check: 'check-24', clipboard: 'file-20', vial: 'flask', info: 'info-16' };
  const SHEETS = {
    payment: (data) => {
      const { items, discount, total, paid, back } = JSON.parse(data);
      const dotted = (name, sum, cls = '') => `<p class="total-row ${cls}"><span>${esc(name)}</span><i></i><b>${esc(sum)}</b></p>`;
      return `<h3>Детали оплаты</h3><div class="totals">
        ${items.map(([name, sum]) => dotted(name, sum)).join('')}
        ${discount ? dotted(discount[0], `−${C.rub(discount[1])}`, 'total-row--discount') : ''}
        ${dotted(paid ? 'Оплачено' : 'Оплата в клинике', total, 'total-row--sum')}
        ${back ? dotted('Возвращено', back) : ''}
      </div>${button('Понятно', act('close'))}`;
    },
    forms: (data) => `<h3>${FORMS_TITLE}</h3><ul class="files">${JSON.parse(data).map(([name, date, id]) => `<li><button type="button" class="file-open" ${openForm(id)}>${icon('file-pdf')}<span><span class="file-name">${esc(name)}</span><span class="line">${esc(date)}</span></span>${icon('chevron-24', 'card-chevron')}</button></li>`).join('')}</ul>`,
    prep: (tests) => `<h3>Подготовка к анализам</h3>${preparationContent(JSON.parse(tests), (name) => icon(prepIcons[name]), esc)}${button('Понятно', act('close'))}`,
    outside: () => `<div class="sheet-state"><h3>Вне НаПоправку</h3><p class="what-note">${esc(OUTSIDE_HINT)}</p></div>${button('Понятно', act('close'))}`,
    // Плюс на «Медданных». ТЗ 4574445575: уточняем тип документа, анализ уходит на расшифровку
    document: () => {
      const other = (ic, title, note, place) => menuRow(ic, title, note, act('note', `Здесь откроется выбор файла. Документ сохраним в «${place}»`));
      return `<h3>Добавить документ</h3><div>${menuRow('flask', 'Анализы', 'Расшифруем и покажем динамику', act('sheet', 'upload'))}<hr>${other('file-lines', 'Заключение врача', 'После приёма или консультации', 'Заключения')}${other('svc-mrt', 'Обследование', 'УЗИ, МРТ, ЭКГ и другие', 'Обследования')}${other('file-lines', 'Другой документ', 'Справка, выписка, направление', 'Другие документы')}</div>`;
    },
    upload: () => {
      const action = (method) => app.patients().length > 1 ? act('sheet', `recipient-${method}`) : act('addLab', method);
      return `<h3>Добавить анализы</h3><div>
        ${menuRow('file-lines', 'Выбрать файл', 'PDF, JPEG или PNG', action('file'))}
        ${menuRow('picture', 'Выбрать фото', 'Из галереи', action('photo'))}
        ${menuRow('photo', 'Сфотографировать бланк', 'Чтобы была видна вся страница', action('camera'))}<hr>
        ${menuRow('p-edit', 'Ввести вручную', 'Один показатель', action('manual'))}
      </div>`;
    },
    recipient: (method) => `<h3>Чьи это анализы?</h3><div class="upload-patients" role="radiogroup" aria-labelledby="sheet-title">
      ${app.patients().map((p) => `<label>${window.PATIENT.chip(p)}<input type="radio" name="recipient" value="${p.id}"${p.id === who() ? ' checked' : ''}></label>`).join('')}
    </div>${button('Подтвердить', act('addLab', method))}`,
    processing: () => `<div class="sheet-state">${icon('loader-64', 'job-spin')}<h3>Расшифровываем бланк</h3><p class="what-note">Можете продолжать свои дела. Пришлём уведомление, когда всё будет готово</p></div>${button('Понятно', act('close'))}`,
    success: (id) => {
      const r = recordOf(id);
      return `<div class="sheet-state"><img src="./assets/labs/success.svg" alt="" width="251" height="176"><h3>Добавили ${plural(r.rows.length, 'показатель', 'показателя', 'показателей')}</h3><p class="what-note">Посмотрите результаты или обсудите их с ИИ-врачом</p></div><div class="stack">${button('Обсудить с ИИ-врачом', over(`chat-order-${id}`))}${button('Посмотреть результаты', act('results'), 'secondary')}</div>`;
    },
    failed: () => `<div class="sheet-state"><img src="./assets/labs/failure.svg" alt="" width="251" height="176"><h3>Не смогли прочитать бланк</h3><p class="what-note">Файл сохранили. Снимите бланк при хорошем свете, чтобы был виден весь текст</p></div><div class="stack">${button('Загрузить ещё раз', act('sheet', 'upload'))}${button('Ввести вручную', act('entry'), 'secondary')}</div>`,
    menu: (id) => {
      const r = findReport(id);
      return `<h3>${esc(r.title)}</h3><div>${menuRow('file-lines', 'Оригинал бланка', `${day(r.date)}, ${r.lab}`, over(`form-${formId(r)}`))}${menuRow('plus-24', 'Добавить показатель', 'Если мы его не прочитали', act('entry'))}</div>`;
    },
    discuss: (id) => {
      const s = subject(id), bad = s.rows.find(isOut) || s.rows[0], [who, visit] = isKid() ? ['педиатром', 'Приём педиатра'] : D.markers[bad.key].doctor;
      return `<h3>С кем обсудить</h3><div>${menuRow('tab-chat', 'Врач онлайн', 'Чат с врачом НаПоправку', act('note', 'Здесь откроется онлайн-консультация, результат уже приложен'))}${menuRow('service', visit, `Очная запись, если хотите встретиться с ${who}`, act('note', `Здесь откроется запись: ${visit.toLowerCase()}`))}</div>`;
    },
    // Значение из заказа или бланка: сначала спрашиваем, что с ним сделать
    value: (arg) => {
      const [id, key] = splitArg(arg), r = findReport(id), m = D.markers[key], row = r.rows.find((x) => x.key === key), where = `${r.lab} · ${day(r.date)}`;
      return `<h3>${esc(m.name)}</h3><div>${r.upload ? menuRow('file-lines', 'Открыть бланк', where, over(origin(r))) : menuRow('calendar', 'Перейти в запись', where, over(origin(r)))}${menuRow('p-edit', 'Редактировать значение', `Сейчас ${num(row.value)}${typeof row.value === 'number' ? ` ${m.unit}` : ''}`, act('sheet', `edit-${arg}`))}</div>`;
    },
    edit: (arg) => {
      const [id, key] = splitArg(arg), r = findReport(id), row = r.rows.find((x) => x.key === key), m = D.markers[key];
      return `<h3>${esc(m.name)}</h3><form data-form="edit" data-id="${id}" data-key="${key}" class="form" novalidate>${field('f-value', 'Значение', `${m.text ? '' : 'inputmode="decimal"'} autocomplete="off" value="${esc(num(row.value))}"`, m.text ? '' : m.unit)}${field('f-date', 'Дата сдачи', `type="date" max="${D.today}" value="${r.date}"`)}<p class="form-error" role="alert" hidden></p>${r.manual ? '' : `<p class="what-note">${norm(row) ? `Норма из бланка: ${norm(row)}. ` : ''}Дата изменится у всех анализов из этого бланка. Сам бланк останется как есть</p>${link('file-lines', 'Сверить с бланком', over(`form-${formId(r)}`))}`}<div class="stack">${submit('Сохранить')}${r.manual ? button('Удалить значение', act('remove', id), 'danger') : ''}</div></form>`;
    },
  };
  function splitArg(arg) { const i = arg.lastIndexOf('-'); const key = arg.slice(i + 1); return i > 0 && D.markers[key] ? [arg.slice(0, i), key] : [arg, null]; }

  // ——— Адреса экранов: marker-tsh, report-dec-1, form-oct, chat-order-dec ———
  const parse = (route) => { const i = route.indexOf('-'); return i < 0 ? [route, ''] : [route.slice(0, i), route.slice(i + 1)]; };
  const valid = (route) => {
    const [name, arg] = parse(route);
    if (!Object.hasOwn(SCREENS, name)) return false;
    if (name === 'watch') return !arg || (arg === 'edit' && watched().length > 0);
    if (name === 'follow') return !arg && keysOf().length > 0;
    if (name === 'add') return Object.hasOwn(D.markers, arg) && !D.markers[arg].text;
    if (name === 'marker') return Object.hasOwn(D.markers, arg) && historyOf(arg).length > 0;
    if (name === 'report') return !!findReport(arg) && !findReport(arg).manual && findReport(arg).patient === who();
    if (name === 'form') return valid(`report-${arg}`) || own(arg);
    if (name === 'chat') return /^order-/.test(arg) ? own(arg.slice(6)) : /^(marker|report)-/.test(arg) && valid(arg);
    return true;
  };
  const own = (rec) => !!recordOf(rec) && recordOf(rec).owner === who();
  // ——— Показатель вручную: сначала выбор с поиском, потом значение и дата ———
  const blank = () => ({ query: '', value: '', date: D.today });
  let entry = blank(); // то, что человек уже ввёл. base — с какого экрана начали, picking — пришли через выбор показателя
  const marked = (name, q) => { const at = q ? name.toLowerCase().indexOf(q) : -1; return at < 0 ? esc(name) : `${esc(name.slice(0, at))}<b>${esc(name.slice(at, at + q.length))}</b>${esc(name.slice(at + q.length))}`; };
  const pickBody = () => {
    const q = entry.query.trim().toLowerCase();
    const keys = Object.keys(D.markers).filter((k) => !D.markers[k].text && (!q || matches(k, q)));
    const row = (k) => `<li><button type="button" ${act('pick', k)}><span class="pick-name">${marked(D.markers[k].name, q)}</span>${entry.key === k ? icon('check', 'pick-check') : ''}</button></li>`;
    return D.GROUPS.map((g) => [g, keys.filter((k) => D.markers[k].group === g)]).filter(([, list]) => list.length)
      .map(([g, list]) => island(`<h3>${g}</h3><ul>${list.map(row).join('')}</ul>`, 'island--pick')).join('')
      || island('<p class="what-note">Такого показателя нет. Проверьте название или вернитесь и загрузите бланк</p>', 'island--pick');
  };
  const pickScreen = () => `${header('Выбор показателя', patientName(), '', `<label class="search search--input">${icon('search')}<input id="pick-search" type="search" autocomplete="off" enterkeyhint="search" placeholder="Название показателя" aria-label="Поиск показателя" value="${esc(entry.query)}"><button type="button" class="search-clear" aria-label="Очистить">${icon('close-16')}</button></label>`)}
      <div id="pick-list" class="list">${pickBody()}</div><div class="home-indicator"></div>`;
  // ——— Что показывать в «Слежу»: выбор нескольких показателей, у которых есть результаты ———
  let choice = null; // отмеченные показатели, пока экран открыт
  let wanted = ''; // запрос в поиске
  const choiceChips = () => choice.map((k) => `<button type="button" ${act('unpick', k)} aria-label="${esc(`Убрать: ${D.markers[k].name}`)}">${esc(D.markers[k].name)}${icon('close-24')}</button>`).join('');
  const followBody = () => {
    const q = wanted.trim().toLowerCase(), keys = keysOf().filter((k) => !q || matches(k, q));
    const row = (k) => `<li><label><input type="checkbox" name="follow" value="${k}" ${choice.includes(k) ? 'checked' : ''}><span class="pick-name">${marked(D.markers[k].name, q)}</span></label></li>`;
    return D.GROUPS.map((g) => [g, keys.filter((k) => D.markers[k].group === g)]).filter(([, list]) => list.length)
      .map(([g, list]) => island(`<h3>${g}</h3><ul>${list.map(row).join('')}</ul>`, 'island--pick')).join('')
      || island('<p class="what-note">Среди ваших результатов такого показателя нет. Проверьте название</p>', 'island--pick');
  };
  const followScreen = () => {
    if (!choice) choice = [...watched()];
    return `<header class="details-head labs-head">${statusbar}<div class="toolbar"><h2>Выбор показателя</h2>${round('close-24', 'Закрыть', act('leave'))}</div><label class="search search--input search--line">${icon('search')}<input id="follow-search" type="search" autocomplete="off" enterkeyhint="search" placeholder="Название показателя" aria-label="Поиск показателя" value="${esc(wanted)}"><button type="button" class="search-clear" aria-label="Очистить">${icon('close-16')}</button></label><div class="picks">${choiceChips()}</div></header>
      <div id="follow-list" class="list">${followBody()}</div>
      <div class="save save--labs">${button('Применить', act('follow'))}<div class="home-indicator"></div></div>`;
  };
  const leaveFollow = () => { if (app.level()) app.back(); else app.replace('watch'); };
  const addScreen = (key) => {
    const m = D.markers[key];
    return `${header('Добавить показатель', patientName())}
      <form data-form="add" data-key="${key}" class="entry" novalidate>${island(`<div class="form"><div class="has-form">${icon('file-lines')}<div><h4>Есть бланк? Заполним всё сами</h4><button type="button" ${act('sheet', 'upload')}>Загрузить${icon('arrow-16')}</button></div></div><button type="button" class="field field--pick" ${act('repick')}><span>Показатель</span><b>${esc(m.name)}</b>${icon('chevron-24')}</button>${field('f-value', 'Значение', `inputmode="decimal" autocomplete="off" value="${esc(entry.value)}"`, m.unit)}${field('f-date', 'Дата сдачи', `type="date" max="${D.today}" value="${entry.date}"`)}<p class="form-error" role="alert" hidden></p><p class="what-note">Норма у каждой лаборатории своя, поэтому введённое вручную значение не оцениваем</p></div>`)}
      <div class="save save--labs">${submit('Сохранить')}<div class="home-indicator"></div></div></form>`;
  };
  const SCREENS = { labs: labsScreen, watch: watchScreen, marker: markerScreen, report: reportScreen, form: formScreen, chat: chatScreen, pick: pickScreen, add: addScreen, follow: followScreen };

  const render = (route) => {
    const [name, arg] = parse(route);
    // Бланк уходит в чат сразу, ИИ-врач начинает отвечать без вопросов
    if (name === 'chat' && thinking !== chatKey(arg) && !(chatOf(arg) || {}).answered && !(chatOf(arg) || {}).end) reply(arg);
    return SCREENS[name](arg);
  };
  // open — шторка выезжает, swap — та же шторка меняет содержимое
  const drawSheet = (mode = 'open') => {
    const box = $('#sheet');
    // В галерее карточек и деталек сам телефон скрыт.
    const host = sheet && !app.phone() ? document.body : $('.screen');
    if (box.parentNode !== host) host.append(box);
    box.hidden = !sheet;
    $('.screen-scroll').inert = $('.fab').inert = $('.tabbar').inert = !!sheet;
    if (!sheet) { box.innerHTML = ''; return; }
    const [name, arg] = sheet;
    if (mode === 'open' || !$('.sheet', box)) box.innerHTML = `<div class="sheet-shade" ${act('close')}></div><div class="sheet" role="dialog" aria-modal="true" tabindex="-1"></div>`;
    const panel = $('.sheet', box), was = panel.offsetHeight;
    panel.innerHTML = `<button type="button" class="sheet-grip" ${act('close')} aria-label="Закрыть"><svg viewBox="0 0 44 8" fill="none" aria-hidden="true"><path d="M2 2L22 6L42 2" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg></button>${SHEETS[name](arg)}<div class="home-indicator"></div>`;
    if (before.length) {
      const head = document.createElement('div'), h = $('h3', panel);
      head.className = 'sheet-head'; h.replaceWith(head);
      head.innerHTML = `<button type="button" class="back" ${act('previous')} aria-label="Назад">${icon('chevron-left')}</button>`; head.append(h);
    }
    if (mode === 'swap') {
      panel.scrollTop = 0;
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        panel.animate([{ height: `${was}px` }, { height: `${panel.offsetHeight}px` }], { duration: 220, easing: 'ease-out' });
        [...panel.children].slice(1, -1).forEach((x) => x.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' }));
      }
    }
    $('h3', panel).id = 'sheet-title'; panel.setAttribute('aria-labelledby', 'sheet-title');
    const patients = $('.upload-patients', panel);
    if (patients) {
      // WebKit не всегда показывает :focus-visible после переключения радио стрелками
      patients.onkeydown = () => patients.classList.add('keyboard');
      patients.onpointerdown = () => patients.classList.remove('keyboard');
      $(':checked', patients).focus();
    } else panel.focus({ preventScroll: true });
  };

  // Фокус возвращаем на кнопку, которая открыла шторку. Экран к этому моменту уже перерисован, поэтому ищем её заново
  let opener = '';
  const remember = () => {
    const el = document.activeElement, { act: name, arg } = (el && el.dataset) || {};
    if (!sheet) opener = name ? `.screen [data-act="${name}"][data-arg="${CSS.escape(arg)}"]` : '.fab';
  };
  const closeSheet = () => {
    if (!sheet || keep) return;
    sheet = null; before = []; drawSheet();
    setTimeout(() => {
      if (sheet || document.activeElement !== document.body) return;
      const el = (typeof opener === 'string' ? $(opener) : opener) || $('.stage .back');
      if (el) el.focus({ preventScroll: true });
    });
  };

  // В начале чата видно отправленный бланк, дальше держимся последнего сообщения
  const top = () => {
    const [name, arg] = parse(current());
    const box = $('.screen-scroll'), chat = name === 'chat' && chatOf(arg);
    if (chat && (chat.more.length || chat.end)) { box.scrollTop = box.scrollHeight; if (matchMedia('(max-width: 899px)').matches) scrollTo(0, document.documentElement.scrollHeight); return; }
    box.scrollTop = 0;
    if (scrollY > $('.stage').offsetTop) scrollTo(0, $('.stage').offsetTop);
  };
  // Новый экран: шторка закрыта, на графике выбрана последняя сдача или та, с которой пришли
  const opened = (pick) => { closeSheet(); draft = ''; choice = null; wanted = ''; picked = pick || null; if (pick) state.period = 'all'; };
  // К списку показателей. Если вводили значение, сначала закрываем форму
  const toLabs = () => {
    state.query = '';
    // Возврат из формы по истории может восстановить прежнего пациента
    const patient = who();
    const open = () => { if (current() !== 'labs') app.go('labs', { changes: { patient } }); else { app.setPatient(patient); top(); } };
    if (/^(pick$|add-)/.test(current()) && entry.base !== undefined) app.unwind(entry.base, open); else open();
  };
  let toastTimer = 0;
  const toast = (text, action) => {
    const box = $('#toast');
    box.innerHTML = `<span>${esc(text)}</span>${action ? `<button type="button" ${action[1]}>${action[0]}</button>` : ''}`;
    box.classList.add('is-on'); clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove('is-on'), action ? 8000 : 3200);
  };

  // ——— Загрузка бланка ———
  // Перерисовываем только экраны с результатами: на остальных человек мог что-то вводить
  const refresh = () => {
    if (drag) return;
    if (!app.phone() || !/^$|^(labs|watch|marker|report)/.test(current())) return;
    const field = document.activeElement, id = field && field.id === 'search' && field.selectionStart;
    app.draw();
    if (id !== false && $('#search')) { $('#search').focus({ preventScroll: true }); $('#search').setSelectionRange(id, id); }
  };
  const finish = (j) => {
    if (!state.jobs.includes(j) || j.status !== 'work') return;
    const watching = sheet && sheet[0] === 'processing' && jobOf(who()) === j;
    if (state.fail) {
      j.status = 'failed';
      if (watching) sheet = ['failed']; else toast('Не смогли прочитать бланк');
    } else {
      state.uploads += 1;
      const id = `up${state.uploads}`;
      JSON.parse(JSON.stringify(D.upload[j.patient])).forEach(([title, rows], n) => D.reports.push({ id: `${id}-${n + 1}`, rec: id, patient: j.patient, title, date: '2026-12-24', lab: 'Инвитро', upload: true, rows }));
      state.jobs = state.jobs.filter((x) => x !== j);
      if (watching) sheet = ['success', id];
      else toast('Бланк расшифрован', who() === j.patient && app.phone() ? ['Посмотреть', act('results')] : null);
    }
    if (!sheet || watching) refresh();
    if (watching) drawSheet('swap');
  };
  // ——— Порядок карточек «Слежу» ———
  let drag = null; // { li, id, x, y, grab, on, timer }
  const saveOrder = () => {
    const keys = [...document.querySelectorAll('.favs--edit li')].map((li) => li.dataset.key);
    // Показатели без результатов на экране не видны, оставляем их в конце
    D.favorites[who()] = [...keys, ...D.favorites[who()].filter((k) => !keys.includes(k))];
    document.querySelectorAll('.favs--edit .fav').forEach((b, i) => b.setAttribute('aria-label', b.getAttribute('aria-label').replace(/место \d+/, `место ${i + 1}`)));
  };
  // Переставляем карточку, остальные плавно переезжают на новые места
  const moveTo = (li, to) => {
    const all = [...li.parentNode.children], from = all.indexOf(li);
    if (to < 0 || to >= all.length || to === from) return;
    const was = new Map(all.map((x) => [x, [x.offsetLeft, x.offsetTop]]));
    li.parentNode.insertBefore(li, to > from ? all[to].nextSibling : all[to]);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    all.forEach((x) => {
      const [left, top] = was.get(x), dx = left - x.offsetLeft, dy = top - x.offsetTop;
      if ((dx || dy) && !(drag && drag.li === x)) x.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 220, easing: 'ease-out' });
    });
  };
  const follow = () => {
    const { li, x, y, grab } = drag, list = li.parentNode, box = list.getBoundingClientRect();
    const left = x - box.left - grab[0], topY = y - box.top - grab[1];
    const cx = left + li.offsetWidth / 2, cy = topY + li.offsetHeight / 2;
    const to = [...list.children].findIndex((c) => cx > c.offsetLeft - list.offsetLeft && cx < c.offsetLeft - list.offsetLeft + c.offsetWidth && cy > c.offsetTop - list.offsetTop && cy < c.offsetTop - list.offsetTop + c.offsetHeight);
    if (to >= 0) moveTo(li, to);
    li.style.transform = `translate(${left - (li.offsetLeft - list.offsetLeft)}px, ${topY - (li.offsetTop - list.offsetTop)}px)`;
  };
  // У края экрана список прокручивается сам
  const edge = () => {
    if (!drag || !drag.on) return;
    const page = matchMedia('(max-width: 899px)').matches, view = page ? { top: 0, bottom: innerHeight } : $('.screen-scroll').getBoundingClientRect();
    const by = drag.y < view.top + 110 ? -6 : drag.y > view.bottom - 60 ? 6 : 0;
    if (by) { (page ? window : $('.screen-scroll')).scrollBy(0, by); follow(); }
    requestAnimationFrame(edge);
  };
  const lift = () => { drag.on = true; drag.li.classList.add('is-lifted'); follow(); edge(); };
  document.addEventListener('pointerdown', (e) => {
    const card = e.target.closest('.favs--edit .fav');
    if (!card || drag || e.button) return;
    const li = card.parentNode, box = li.getBoundingClientRect();
    drag = { li, id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, grab: [e.clientX - box.left, e.clientY - box.top], touch: e.pointerType === 'touch' };
    // Пальцем карточку сначала придерживают, иначе не получилось бы прокрутить экран
    if (drag.touch) drag.timer = setTimeout(lift, 140);
  });
  document.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    drag.x = e.clientX; drag.y = e.clientY;
    if (drag.on) follow();
    else if (Math.hypot(drag.x - drag.x0, drag.y - drag.y0) > 5) { if (drag.touch) drop(); else lift(); }
  });
  document.addEventListener('touchmove', (e) => { if (drag && drag.on) e.preventDefault(); }, { passive: false });
  const drop = () => {
    if (!drag) return;
    const { li, on, timer } = drag; clearTimeout(timer); drag = null;
    if (!on) return;
    const from = li.style.transform; li.style.transform = ''; li.classList.remove('is-lifted');
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) li.animate([{ transform: from }, { transform: 'none' }], { duration: 180, easing: 'ease-out' });
    saveOrder();
  };
  ['pointerup', 'pointercancel'].forEach((type) => document.addEventListener(type, (e) => { if (drag && e.pointerId === drag.id) drop(); }));
  document.addEventListener('contextmenu', (e) => { if (e.target.closest('.favs--edit')) e.preventDefault(); });
  document.addEventListener('keydown', (e) => {
    const card = e.target.closest('.favs--edit .fav'), by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -2, ArrowDown: 2 }[e.key];
    if (!card || !by || drag) return;
    e.preventDefault();
    const li = card.parentNode;
    moveTo(li, [...li.parentNode.children].indexOf(li) + by); saveOrder(); card.focus();
  });

  const ACTS = {
    note: (text) => { if (sheet) ACTS.close(); toast(text); },
    close: () => { const hint = ['outside', 'prep', 'payment', 'forms'].includes(sheet?.[0]); closeSheet(); if (!hint) app.draw(); },
    sheet: (arg) => { const [name, rest] = parse(arg); remember(); const inside = !!sheet; if (inside) before.push(sheet); sheet = [name, rest]; drawSheet(inside ? 'swap' : 'open'); },
    // «Назад» в шторке возвращает прежнее содержимое и фокус на строку, с которой ушли
    previous: () => { const from = sheet; sheet = before.pop(); drawSheet('swap'); const b = $(`.sheet [data-act="sheet"][data-arg="${CSS.escape(from.filter(Boolean).join('-'))}"]`); if (b) b.focus({ preventScroll: true }); },
    // С экрана биомаркера показатель уже известен, поэтому выбор пропускаем
    entry: (key) => {
      // Из неудачной загрузки: форма могла быть уже открыта
      if (/^(pick$|add-)/.test(current())) { closeSheet(); return; }
      entry = { ...blank(), base: app.level() };
      app.go(key ? `add-${key}` : 'pick');
    },
    pick: (key) => {
      if (entry.key !== key) entry.value = '';
      Object.assign(entry, { key, query: '', picking: true });
      app.go(`add-${key}`);
      $('#f-value').focus({ preventScroll: true });
    },
    // Сменить показатель: возвращаемся к выбору, если пришли из него
    repick: () => {
      entry.key = parse(current())[1];
      if (entry.picking) { entry.picking = false; app.back(); } else app.replace('pick');
    },
    favorite: (key) => { const list = D.favorites[who()], on = list.includes(key); D.favorites[who()] = on ? list.filter((k) => k !== key) : [...list, key]; app.draw(); toast(on ? 'Убрали из блока «Слежу»' : 'Добавили в блок «Слежу»'); $('.follow').focus({ preventScroll: true }); },
    cart: (test) => { const item = `${who()}:${test}`; if (!cart.delete(item)) cart.add(item); app.draw(); $('.save--labs .button').focus({ preventScroll: true }); },
    arrange: (mode) => { app.replace(mode ? 'watch-edit' : 'watch'); $('.stage .back--right').focus({ preventScroll: true }); },
    leave: leaveFollow,
    unpick: (key) => {
      choice = choice.filter((k) => k !== key);
      $('.picks').innerHTML = choiceChips();
      const box = $(`[name="follow"][value="${key}"]`); if (box) box.checked = false;
      ($('.picks button') || $('#follow-search')).focus({ preventScroll: true });
    },
    // Прежний порядок карточек сохраняется, новые встают в конец
    follow: () => {
      const before = D.favorites[who()], hidden = before.filter((k) => !keysOf().includes(k));
      const next = [...before.filter((k) => choice.includes(k)), ...choice.filter((k) => !before.includes(k))];
      const changed = next.join() !== watched().join();
      D.favorites[who()] = [...next, ...hidden];
      leaveFollow();
      if (changed) toast('Обновили блок «Слежу»');
    },
    unwatch: (key) => {
      D.favorites[who()] = D.favorites[who()].filter((k) => k !== key);
      if (watched().length) app.draw(); else app.replace('watch');
      const next = $('.stage .fav-remove') || $('.stage .back'); next.focus({ preventScroll: true });
    },
    period: (id) => { state.period = id; picked = null; app.draw(); $(`[data-act="period"][data-arg="${id}"]`).focus({ preventScroll: true }); },
    expand: (key) => { expanded = expanded === key ? null : key; app.draw(); $('.history-more').focus({ preventScroll: true }); },
    point: (id) => { if (picked === id) return; picked = id; app.draw(); $(`.point[data-arg="${id}"]`).focus({ preventScroll: true }); },
    confirm: (arg) => { const [id, key] = arg.split(':'); const row = findReport(id).rows.find((x) => x.key === key); delete row.doubt; app.draw(); $('.follow').focus({ preventScroll: true }); toast('Спасибо, значение подтверждено'); },
    finish: (id) => { const c = chatOf(id); if (thinking === chatKey(id)) { clearTimeout(answerTimer); thinking = null; } c.end = now(); draft = ''; app.draw(); top(); },
    rate: (n) => { chatOf(parse(current())[1]).stars = Number(n); app.draw(); $(`[data-act="rate"][data-arg="${n}"]`).focus({ preventScroll: true }); },
    results: () => { closeSheet(); toLabs(); },
    addLab: (method) => {
      const selected = $('.upload-patients :checked');
      if (selected && selected.value !== who()) {
        state.query = '';
        // Черновик открытой формы принадлежит прежнему пациенту
        if (method === 'manual' && current().startsWith('add-')) entry = blank();
        app.setPatient(selected.value);
      }
      if (method === 'manual') { ACTS.entry(); return; }
      const job = { patient: who(), status: 'work' };
      state.jobs = [...state.jobs.filter((j) => j.patient !== job.patient || j.status === 'work'), job]; // неудачную попытку заменяем новой
      // Файл отправлен: вернуться к выбору уже нельзя, та же шторка показывает расшифровку, а под ней открывается список
      before = []; sheet = ['processing']; drawSheet('swap');
      keep = true; toLabs(); app.settled(() => { keep = false; });
      setTimeout(() => finish(job), 3500);
    },
    remove: (id) => {
      const [gone] = D.reports.splice(D.reports.findIndex((r) => r.id === id), 1);
      closeSheet(); toast('Значение удалено');
      // Это было единственное значение: показателя больше нет, возвращаемся туда, откуда его открыли
      if (historyOf(gone.rows[0].key).length) app.draw(); else app.back();
    },
  };
  const save = (form) => {
    const error = $('.form-error', form);
    const key = form.dataset.key;
    const raw = $('#f-value').value.trim(), date = $('#f-date').value;
    const text = D.markers[key].text;
    const n = Number(raw.replace(',', '.'));
    const wrong = !raw ? ['#f-value', 'Введите значение'] : !text && !(n >= 0 && /^\d{1,6}([.,]\d{1,4})?$/.test(raw)) ? ['#f-value', 'Введите число, например 4,2'] : date > D.today ? ['#f-date', 'Проверьте дату: она не может быть в будущем'] : date < '1950' ? ['#f-date', 'Проверьте дату сдачи'] : null;
    if (wrong) { error.textContent = wrong[1]; error.hidden = false; $(wrong[0]).focus(); return; }
    const val = text ? raw : n;
    if (form.dataset.form === 'add') {
      state.uploads += 1;
      D.reports.push({ id: `man-${state.uploads}`, patient: who(), title: D.markers[key].test, date, manual: true, rows: [{ key, value: val, range: null }] });
      state.jobs = state.jobs.filter((j) => j.patient !== who() || j.status === 'work');
      const { base } = entry, target = `marker-${key}`;
      entry = blank(); picked = null;
      const done = () => { if (current() === target) { app.draw(); top(); } else app.go(target); toast('Результат добавлен'); };
      if (base === undefined) { app.replace(target); toast('Результат добавлен'); } else app.unwind(base, done);
    } else {
      const r = findReport(form.dataset.id), row = r.rows.find((x) => x.key === key);
      if (row.value !== val) { if (row.original === undefined) row.original = row.paper ?? row.value; row.value = val; row.edited = true; }
      delete row.doubt; (r.rec ? testsOf(r.rec) : [r]).forEach((t) => { t.date = date; }); closeSheet(); app.draw(); toast('Сохранили');
    }
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (!b) return;
    $('#toast').classList.remove('is-on');
    ACTS[b.dataset.act](b.dataset.arg);
    if (b.matches('[data-act="sheet"][aria-haspopup="dialog"]')) opener = b;
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && sheet) ACTS.close();
    // Пока шторка открыта, Tab ходит только внутри неё
    if (e.key === 'Tab' && sheet) {
      const all = [...document.querySelectorAll('.sheet button, .sheet input:not([type="radio"]), .sheet input:checked')], at = all.indexOf(document.activeElement);
      // В WebKit Tab может пропускать кнопки. Группа радио занимает одну позицию
      const to = e.shiftKey ? (at <= 0 ? all.length - 1 : at - 1) : (at + 1) % all.length;
      if (['document', 'upload', 'recipient'].includes(sheet[0]) || (e.shiftKey ? at <= 0 : at === all.length - 1)) {
        e.preventDefault(); all[to].focus();
      }
    }
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.point')) { e.preventDefault(); ACTS.point(e.target.closest('.point').dataset.arg); }
  });
  document.addEventListener('click', (e) => {
    const clear = e.target.closest('.search-clear');
    if (!clear) return;
    e.preventDefault();
    const input = clear.previousElementSibling;
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.focus();
  });
  // Шторку можно стянуть вниз за полоску
  let pull = null;
  document.addEventListener('pointerdown', (e) => { if (e.target.closest('.sheet-grip')) { pull = { y: e.clientY, by: 0 }; e.target.setPointerCapture(e.pointerId); } });
  document.addEventListener('pointermove', (e) => { if (pull) { pull.by = Math.max(0, e.clientY - pull.y); $('.sheet').style.transform = `translateY(${pull.by}px)`; } });
  ['pointerup', 'pointercancel'].forEach((type) => document.addEventListener(type, () => {
    if (!pull) return;
    const { by } = pull; pull = null;
    if (by > 8) ACTS.close();
  }));
  document.addEventListener('submit', (e) => { e.preventDefault(); if (e.target.id === 'composer') { const text = $('#message').value.trim(); if (text) say(text); } else save(e.target); });
  document.addEventListener('input', (e) => { if (e.target.id === 'message') draft = e.target.value; if (e.target.id === 'follow-search') { wanted = e.target.value; $('#follow-list').innerHTML = followBody(); top(); } if (e.target.id === 'pick-search') { entry.query = e.target.value; $('#pick-list').innerHTML = pickBody(); top(); } if (e.target.closest('.entry')) { const k = { 'f-date': 'date', 'f-value': 'value' }[e.target.id]; if (k) entry[k] = e.target.value; } if (e.target.id === 'search') { state.query = e.target.value; $('#list').innerHTML = listBody(); top(); } });
  document.addEventListener('change', (e) => {
    if (e.target.id === 'only-out') { state.onlyOut = e.target.checked; app.draw(); $('#only-out').focus({ preventScroll: true }); }
    if (e.target.name === 'follow') {
      const key = e.target.value;
      choice = e.target.checked ? [...choice, key] : choice.filter((k) => k !== key);
      $('.picks').innerHTML = choiceChips();
      if (e.target.checked) $('.picks').scrollLeft = $('.picks').scrollWidth;
    }
    if (e.target.name === 'reading') state.fail = e.target.value === 'fail';
  });

  window.LABS = {
    connect: (host) => { app = host; }, valid, render, opened, top, toast, closeSheet, orderRow, orderPayment, orderForms,
    formsOpener: () => sheet?.[0] === 'forms' ? opener : null,
    openSheet: (name) => ACTS.sheet(name), hasMarkers: () => keysOf().length > 0,
    count: (id) => plural(D.keysOf(id).length, 'биомаркер', 'биомаркера', 'биомаркеров'),
  };
})();
