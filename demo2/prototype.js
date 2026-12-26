import { profiles as demoProfiles, appointments, markers, reports, documents, diaryTypes, diaries } from './prototype-data.js?v=timeline-1223';
import { preparationContent } from '../archive/preparation.js';
import { variants, initialFeed, buildEvents, filterEvents, chronology, recordTypes, recordStatuses } from './feed.js?v=timeline-1223';
import { homeScreen } from '../archive/home-screen.js';

const screen = document.querySelector('#screen');
const deviceScroll = document.querySelector('.device-scroll');
const tabbar = document.querySelector('#tabbar');
const sheet = document.querySelector('#sheet');
// Bottom sheet motion: slide up with a fading scrim; close plays in reverse before the dialog leaves the top layer.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const nativeSheetClose = sheet.close.bind(sheet);
let sheetCloseTimer = 0;
sheet.close = (value) => {
  if (!sheet.open || sheet.classList.contains('is-closing')) return;
  if (reducedMotion.matches) { nativeSheetClose(value); return; }
  sheet.classList.add('is-closing');
  sheetCloseTimer = setTimeout(() => { sheet.classList.remove('is-closing'); nativeSheetClose(value); }, 260);
};
sheet.addEventListener('cancel', (event) => { event.preventDefault(); sheet.close(); });
const notice = document.querySelector('#notice');
const shell = document.querySelector('#app');
const dateFormatter = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long', timeZone: 'UTC' });
const numberFormatter = new Intl.NumberFormat('ru', { maximumFractionDigits: 3 });
const demoToday = Date.parse('2026-12-04');
const storageKey = 'medcard-independent-1223-v1';
const saved = (() => { try { return JSON.parse(localStorage.getItem(storageKey)) || {}; } catch { return {}; } })();
const addedProfiles = saved.addedProfiles || {};
const profiles = { ...addedProfiles };
const mode = () => {
  const requested = new URL(location.href).searchParams.get('variant');
  return Object.hasOwn(variants, requested) ? requested : 'A';
};
const entryPoint = () => location.hash === '#/records/medcard' ? 'medcard' : 'records';
const familyKey = 'medcard-independent-1223-family';
const familyOrder = ['self', 'child', 'mother', 'husband'];
const extraFamily = { mother: { name: 'Елена', full: 'Елена', subtitle: 'Мама' }, husband: { name: 'Андрей', full: 'Андрей', subtitle: 'Муж' } };
const familyCount = () => Math.min(4, Math.max(1, Number.parseInt(localStorage.getItem(familyKey), 10) || 3));
const allAppointments = [...appointments];
const allReports = [...reports];
const allDocuments = { ...documents };
function syncViewProfiles() {
  Object.keys(profiles).forEach((id) => delete profiles[id]);
  familyOrder.slice(0, familyCount()).forEach((id) => { profiles[id] = demoProfiles[id] || extraFamily[id]; });
  Object.assign(profiles, addedProfiles);
  const shown = (item) => Object.hasOwn(profiles, item.patient || 'self');
  appointments.splice(0, appointments.length, ...allAppointments.filter(shown));
  reports.splice(0, reports.length, ...allReports.filter(shown));
  Object.keys(documents).forEach((key) => delete documents[key]);
  Object.entries(allDocuments).filter(([, doc]) => shown(doc)).forEach(([key, doc]) => { documents[key] = doc; });
}
syncViewProfiles();
const state = {
  patient: Object.hasOwn(profiles, saved.patient) ? saved.patient : 'self', ...initialFeed(mode(), entryPoint()), listMode: 'reports', reportOrder: 'status', period: '6', query: '',
  edited: saved.edited || {}, uploaded: saved.uploaded || [], updated: saved.updated || {},
  orders: saved.orders || {}, dates: saved.dates || {}, uploadedDocuments: saved.uploadedDocuments || [],
  diary: saved.diary || [], bookings: saved.bookings || [], chats: saved.chats || {}, sheetData: null,
};

const paths = {
  'arrow-up': 'M12 19V5M6 11l6-6 6 6', 'arrow-down': 'M12 5v14M6 13l6 6 6-6',
  shield: 'M12 3 5 6v5c0 4.5 3 8.2 7 10 4-1.8 7-5.5 7-10V6l-7-3Zm-3 9 2 2 4-4', copy: 'M9 9h11v11H9zM5 15H4V4h11v1',
  back: 'm15 19-7-7 7-7', chevron: 'm9 6 6 6-6 6', down: 'm6 9 6 6 6-6', close: 'm6 6 12 12M18 6 6 18',
  person: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  calendar: 'M8 3v4m8-4v4M3 10h18M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm3 10h.01m4 0h.01',
  vial: 'M8 3h8m-7 0v7l-4.2 7.1A2.5 2.5 0 0 0 7 21h10a2.5 2.5 0 0 0 2.2-3.9L15 10V3M7 15h10m-5 3h.01',
  doctor: 'M6 3H4v6a5 5 0 0 0 10 0V3h-2M9 14v2a4 4 0 0 0 8 0v-3m3-2a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  online: 'M3 6h12a2 2 0 0 1 2 2v2l4-3v10l-4-3v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6Z',
  filter: 'M4 7h16M4 17h16m-11-3v6m6-16v6', clock: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM12 6v6l4 2',
  file: 'M6 3h8l4 4v14H6V3Zm8 0v5h4M9 13h6m-6 4h6', download: 'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  plus: 'M12 5v14M5 12h14', search: 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0Zm-1.6 4.4L21 21',
  trend: 'm3 17 6-6 4 4 7-9m-5 0h5v5', pin: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  check: 'm5 12 4 4L19 6', info: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Zm-10-1v6m0-10h.01',
  edit: 'm14 6 4 4m-13 9 4-.8L20 7a2.8 2.8 0 1 0-4-4L5 14l-1 6 1-1Z',
  sparkle: 'M12 2c1.4 6 3 7.6 9 9-6 1.4-7.6 3-9 9-1.4-6-3-7.6-9-9 6-1.4 7.6-3 9-9Zm7 14c.5 2 1 2.5 3 3-2 .5-2.5 1-3 3-.5-2-1-2.5-3-3 2-.5 2.5-1 3-3Z',
  send: 'm3 11 18-8-7 18-3-7-8-3Zm8 3L21 3', phone: 'M7 3H4a1 1 0 0 0-1 1 17 17 0 0 0 17 17 1 1 0 0 0 1-1v-3l-5-2-2 2a12 12 0 0 1-7-7l2-2-2-5Z',
  alert: 'M12 8v5m0 4h.01M10.3 4a2 2 0 0 1 3.4 0l7.8 13A2 2 0 0 1 19.8 20H4.2a2 2 0 0 1-1.7-3l7.8-13Z',
  clipboard: 'M9 5H5v16h14V5h-4M9 3h6v5H9V3Zm0 10h6m-6 4h6', folder: 'M3 7V5h7l2 3h9v12H3V7Z',
  tabs: 'M4 5h16v14H4V5Zm0 4h16M12 5v4', image: 'M3 4h18v16H3V4Zm0 12 5-5 4 4 3-3 6 6m-5-9h.01', refresh: 'M20 8a9 9 0 1 0 1 7m-1-12v5h-5',
};
// Flask from Витрина (Figma 7211:61476), filled, replaces the old stroked vial everywhere.
const flaskPath = 'M8 0C9.65685 0 11 0.671573 11 1.5C11 1.88008 10.716 2.22492 10.25 2.48926V5.39062C10.25 5.46164 10.2716 5.53114 10.3115 5.58984L13.4365 10.1738C13.7656 10.6565 13.956 11.2182 13.9922 11.7988C13.9965 11.8642 14 11.9309 14 12C14 12.035 13.9977 12.0698 13.9961 12.1045C13.9919 12.1938 13.9835 12.282 13.9688 12.3691C13.9585 12.4296 13.9459 12.4895 13.9307 12.5488C13.9003 12.6674 13.8608 12.7838 13.8115 12.8975C13.7622 13.0112 13.7031 13.1221 13.6357 13.2305C13.5684 13.3388 13.4925 13.4444 13.4082 13.5469C13.324 13.6492 13.2319 13.7487 13.1318 13.8447C12.8311 14.1332 12.4605 14.3917 12.0342 14.6143C11.9631 14.6514 11.8905 14.6876 11.8164 14.7227C11.5943 14.8277 11.3586 14.9232 11.1113 15.0088C10.9465 15.0658 10.7764 15.1182 10.6016 15.166C10.077 15.3094 9.50994 15.4098 8.91406 15.4609C8.61602 15.4865 8.31078 15.5 8 15.5C7.68922 15.5 7.38398 15.4865 7.08594 15.4609C6.49006 15.4098 5.92305 15.3094 5.39844 15.166C5.22365 15.1182 5.05354 15.0658 4.88867 15.0088C4.64139 14.9232 4.40574 14.8277 4.18359 14.7227C4.10946 14.6876 4.0369 14.6514 3.96582 14.6143C3.53948 14.3917 3.16888 14.1332 2.86816 13.8447C2.7681 13.7487 2.67595 13.6492 2.5918 13.5469C2.50752 13.4444 2.43157 13.3388 2.36426 13.2305C2.29694 13.1221 2.23782 13.0112 2.18848 12.8975C2.13917 12.7838 2.09969 12.6674 2.06934 12.5488C2.05414 12.4895 2.04151 12.4296 2.03125 12.3691C2.01648 12.282 2.00811 12.1938 2.00391 12.1045C2.00227 12.0698 2 12.035 2 12V11L2.5 10.2666L2.50293 10.2656C2.52251 10.2347 2.54281 10.2041 2.56348 10.1738L5.68848 5.58984C5.72844 5.53114 5.75 5.46164 5.75 5.39062V2.48926C5.28398 2.22492 5 1.88008 5 1.5C5 0.671573 6.34315 0 8 0ZM8.75 2.9502C8.51019 2.98107 8.25909 3 8 3C7.74091 3 7.48981 2.98107 7.25 2.9502V5.39062C7.25 5.76319 7.13761 6.12773 6.92773 6.43555L4.72656 9.66211C4.81791 9.63923 4.90941 9.61529 5.00195 9.59375C5.05968 9.58032 5.11748 9.56637 5.17578 9.55371C5.22082 9.54392 5.26611 9.53467 5.31152 9.52539C5.38968 9.50943 5.46849 9.49472 5.54785 9.48047C5.58389 9.47399 5.61994 9.46703 5.65625 9.46094C5.72826 9.44887 5.80089 9.43815 5.87402 9.42773C5.93644 9.41883 5.99919 9.40992 6.0625 9.40234C6.10941 9.39673 6.15668 9.39253 6.2041 9.3877C6.2777 9.38018 6.35183 9.37269 6.42676 9.36719C6.49197 9.3624 6.55775 9.3596 6.62402 9.35645C6.68189 9.35369 6.7401 9.35007 6.79883 9.34863C6.87139 9.34687 6.94461 9.34826 7.01855 9.34863C7.08118 9.34895 7.14434 9.34767 7.20801 9.34961C7.26587 9.35138 7.32405 9.3562 7.38281 9.35938C7.462 9.36365 7.54215 9.36706 7.62305 9.37402C7.7598 9.3858 7.89905 9.40183 8.04102 9.42188L8.5 9.5C10.3956 9.87894 10.5465 10.6582 12.166 10.9736L9.07227 6.43555C8.86239 6.12773 8.75 5.76319 8.75 5.39062V2.9502Z';
const flaskIcon = (size) => `<svg class="icon flask-icon" width="${size}" height="${size}" viewBox="0 0 16 16" aria-hidden="true"><path d="${flaskPath}" fill="currentColor" fill-rule="evenodd"/></svg>`;
const icon = (name, size = 24) => name === 'vial' ? flaskIcon(size) : `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
const uiIcon = (name) => `<img class="icon ui-icon" src="../archive/assets/ui-${name}.svg" width="24" height="24" alt="">`;
// NP Icons: 24/Outlined/Chevron-Left and 24/Outlined/Plus.
const headerIconPaths = {
  back: 'M14 7L9 12L14 17',
  plus: 'M12 6V12M12 12L12 18M12 12H6M12 12L18 12',
};
const headerIcon = (name) => `<svg class="icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${headerIconPaths[name]}"/></svg>`;
const avatar = (id) => `<img class="avatar" src="../archive/assets/np-avatars/${demoProfiles[id]?.avatar || 'unisex.svg'}" alt="">`;
const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const dateText = (date, year = false) => date ? `${dateFormatter.format(new Date(date))}${year ? ` ${date.slice(0, 4)}` : ''}` : 'Дата не указана';
const fmt = (value) => numberFormatter.format(value);
const route = () => (location.hash.slice(2) || 'home').split('/');
const href = (dest) => `#/${dest}`;
const link = (dest, content, cls = '', label = '') => `<a href="${href(dest)}" class="${cls}"${label ? ` aria-label="${escape(label)}"` : ''}>${content}</a>`;
const action = (name, content, cls = '', data = '', hasDialog = false) => `<button type="button" class="${cls}" data-action="${name}"${data ? ` data-value="${escape(data)}"` : ''}${hasDialog ? ' aria-haspopup="dialog"' : ''}>${content}</button>`;
const button = (dest, content, type = 'primary') => link(dest, content, `button ${type}`);
// Status tag = Tags · Small · Secondary from 📱 APP UI Kit (24px pill, tint background, 13/16 SemiBold). One icon per meaning.
const badgeIcons = { 'Готово': 'check', 'В норме': 'check', 'В обработке': 'clock', 'Выше нормы': 'arrow-up', 'Ниже нормы': 'arrow-down' };
const badge = (content, tone = 'neutral') => `<span class="badge ${tone}">${!content.includes('<') && badgeIcons[content] ? icon(badgeIcons[content], 14) : ''}${content}</span>`;
const sectionHead = (title, right = '') => `<div class="section-head"><h2>${title}</h2>${right}</div>`;
const empty = (title, details, glyph = 'folder') => `<div class="empty">${icon(glyph, 26)}<h2>${title}</h2><p>${details}</p></div>`;
const docList = () => [...reports, ...state.uploaded].map((doc) => {
  const update = state.updated[doc.id];
  return { ...doc, ...update?.replacement, date: state.dates[doc.id] ?? doc.date, status: update?.status || (doc.readyAt && Date.now() >= doc.readyAt ? 'ready' : doc.status) };
});
const findDoc = (id) => docList().find((item) => item.id === id && profiles[item.patient]);
const findOrder = (id) => {
  const item = [...appointments, ...state.bookings].find((order) => order.id === (id === 'request' ? 'clinic-request' : id));
  return item && profiles[item.patient] && { ...item, ...state.orders[item.id] };
};
const rowsOf = (doc) => Object.entries({ ...Object.fromEntries(doc.rows.map((row) => [row.key, row])), ...state.edited[doc.id] }).map(([key, row]) => typeof row === 'number' ? { key, value: row } : row).filter(Boolean);
const refOf = (row) => row.incomparable ? null : row.range || markers[row.key].range;
const unitOf = (row) => row.unit || markers[row.key].unit;
const stateOf = (row) => { const ref = refOf(row); return !ref ? ['Нет референса', 'neutral'] : row.value < ref[0] ? ['Ниже нормы', 'warn'] : row.value > ref[1] ? ['Выше нормы', 'warn'] : ['В норме', 'good']; };
const patientDocs = (patient = state.patient) => docList().reverse().filter((doc) => doc.patient === patient).sort((a, b) => b.date.localeCompare(a.date));
// ТЗ: статусы «В обработке» и «Готово»; при ошибке расшифровка перезапускается сама, статус не меняется.
const statusMap = { ready: ['Готово', 'good'], processing: ['В обработке', 'pending'], error: ['В обработке', 'pending'] };

function persist() {
  try { localStorage.setItem(storageKey, JSON.stringify({ patient: state.patient, addedProfiles, edited: state.edited, uploaded: state.uploaded, updated: state.updated, orders: state.orders, dates: state.dates, uploadedDocuments: state.uploadedDocuments, chats: state.chats, diary: state.diary, bookings: state.bookings })); } catch { /* The current session still works. */ }
}

function titleBar(title, back = '', right = '') {
  return `<header class="topbar"><div class="topbar-leading">${back ? `<a class="circle back" href="${href(back)}" data-back aria-label="Назад">${headerIcon('back')}</a>` : ''}</div><h1>${title}</h1><div class="topbar-trailing">${right}</div></header>`;
}

// Patient picker in a title, like the city on Home («Запись в клиники Нижнего Новгорода ⌄», Artem 2026-12-05).
const genitive = (name) => /[кгхжшчщ]а$/i.test(name) ? name.slice(0, -1) + 'и' : /а$/i.test(name) ? name.slice(0, -1) + 'ы' : /я$/i.test(name) ? name.slice(0, -1) + 'и' : name;
function titlePatient() {
  const profile = profiles[state.patient];
  const name = state.patient === 'self' ? profile.full : profile.name;
  return `<button type="button" class="title-patient" data-action="patient" aria-haspopup="dialog" aria-label="Пациент: ${escape(profile.full)}. Сменить">${escape(genitive(name))}<svg width="10" height="6" viewBox="0 0 10 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 1l4 4 4-4"/></svg></button>`;
}

function patientChipRow() {
  const patients = Object.entries(profiles).map(([id, profile]) => {
    const label = id === 'self' ? `${profile.full} (Я)` : profile.name;
    return `<button type="button" class="patient-chip" aria-pressed="${id === state.patient}" data-action="choose-profile" data-value="${escape(id)}" title="${escape(label)}">${avatar(id)}<span class="patient-name">${escape(label)}</span></button>`;
  }).join('');
  return `<div class="patient-chips" role="group" aria-label="Пациент">
    ${patients}<button type="button" class="patient-chip patient-add" data-action="add-profile" aria-haspopup="dialog" aria-label="Добавить пациента">${icon('plus', 20)}</button>
  </div>`;
}

function mainHead(section) {
  const inFeed = section === 'records';
  const tabs = [['records', 'Записи'], ['medcard', 'Медкарта']].map(([key, title]) => {
    const current = key === section;
    const dest = !current && key === 'records' ? 'records/medcard' : key;
    return current ? `<h1 aria-current="page">${title}</h1>` : link(dest, title);
  }).join('');
  const count = state.recordPatients.length + state.recordStatuses.length + state.recordKinds.length;
  const controls = inFeed ? `<div class="feed-controls">
    <button type="button" aria-label="Поиск по событиям" data-action="toggle-search" aria-expanded="${state.searchOpen}">${icon('search', 22)}</button>
    <button type="button" data-action="record-filters" aria-haspopup="dialog">${icon('filter', 20)} Фильтры${count ? `<b>${count}</b>` : ''}</button>
  </div>` : action('add-medical-item', `${icon('plus', 18)} Добавить`, 'text-button', '', true);
  const search = state.searchOpen ? `<label class="search-field">${icon('search', 20)}<input type="search" id="record-search" placeholder="Врач, клиника, услуга или анализ" aria-label="Поиск по записям" value="${escape(state.recordQuery)}"></label>` : '';
  const scopes = [['own', 'Запись через НаПоправку', 'Через НаПоправку'], ['online', 'Только с онлайн-записью', 'С онлайн-записью']];
  const filters = scopes.map(([key, label, title]) => `<button type="button" aria-label="${label}" title="${label}" data-action="record-scope" data-value="${key}" aria-pressed="${state.recordScope === key}">${icon(state.recordScope === key ? 'check' : key === 'own' ? 'calendar' : 'refresh', 16)}${title}</button>`).join('');
  return `<header class="main-head timeline-head">
    <div class="heading-row"><nav aria-label="Разделы">${tabs}</nav>${controls}</div>
    ${inFeed ? `${search}<div class="feed-scopes" role="group" aria-label="Быстрые фильтры">${filters}</div>` : patientChipRow()}
  </header>`;
}

const medicalFiles = () => [
  ...Object.entries(documents).map(([id, doc]) => ({ category: id, ...doc, id })),
  ...state.uploadedDocuments,
].filter(doc => profiles[doc.patient]).sort((a, b) => b.date.localeCompare(a.date));

function outcome(doc) {
  if (doc.status !== 'ready') return statusMap[doc.status];
  if (doc.duplicateOf) return ['Дубль', 'neutral'];
  const rows = rowsOf(doc);
  if (!rows.length) return ['Нет значений', 'neutral'];
  const out = rows.filter(row => stateOf(row)[1] === 'warn').length;
  if (out) return [plural(out, 'отклонение', 'отклонения', 'отклонений'), 'warn'];
  if (rows.some(row => !refOf(row))) return ['Нет референса', 'neutral'];
  if (rows.some(row => row.doubt)) return ['Сверить с бланком', 'pending'];
  return ['В пределах нормы', 'good'];
}

function feedPhoto(item) {
  if (item.portrait) return `<img src="../archive/assets/records/${item.photo || 'doctor-sokolova.jpg'}" class="feed-photo" alt="">`;
  if (item.type === 'lab') return `<img src="../archive/assets/medcard-labs.webp" class="feed-photo" alt="">`;
  const symbol = { doctor: 'doctor', online: 'online', document: 'folder', exam: 'trend' }[item.type];
  return `<span class="feed-photo">${icon(symbol, 22)}</span>`;
}

const feedButton = (name, label, item, tone = '') => action(name, label, 'feed-action ' + tone, item.id, true);
function eventActions(item) {
  if (item.phase === 'cancelled') return '';
  if (item.phase === 'requests') return feedButton('order-phone', 'Позвонить в клинику', item);
  if (item.phase === 'upcoming') {
    if (item.type === 'online') return feedButton('join-online', 'Войти в консультацию', item, 'virtual');
    if (item.type === 'lab') return feedButton('preparation', 'Как подготовиться', item);
    return feedButton('directions', 'Как добраться', item);
  }
  if (item.standalone) return '';
  const file = item.files.find(doc => doc.rows);
  const links = [];
  if (file && item.type === 'lab') links.push(link(file.dest, file.status === 'ready' ? 'Расшифровка' : 'К результату', 'feed-action'));
  if (item.bookable) links.push(feedButton('repeat', 'Записаться повторно', item, item.external ? 'book' : ''));
  if (!item.bookable && item.type === 'doctor') links.push(feedButton('find-provider', 'Найти врача', item));
  return links.join('');
}

function eventCard(item) {
  const file = item.files.find(doc => doc.rows);
  const conclusion = item.files.find(doc => doc.category === 'conclusion');
  const current = item.group !== 'history';
  const title = item.listTitle || (item.type === 'lab' && item.tests?.length ? item.tests.length === 1 ? item.tests[0] : plural(item.tests.length, 'анализ', 'анализа', 'анализов') : item.title);
  const when = item.date ? dateText(item.date, !item.date.startsWith('2026')) : 'Без даты';
  const date = item.date === '2026-12-04' ? 'Сегодня' : when;
  const place = [item.doctor, item.type === 'online' ? '' : item.place].filter(Boolean).join(' · ');
  const details = item.standalone ? item.source : place;
  const patient = profiles[item.patient];
  const patientLabel = `<span class="event-patient">${avatar(item.patient)}${escape(patient.name)}</span>`;
  const tag = item.phase === 'cancelled' ? badge('Отменена', 'negative')
    : item.phase === 'requests' ? badge('Ждём звонка клиники', 'pending')
    : current ? badge('Подтверждена', 'good')
    : file ? badge(...outcome(file))
    : item.labState === 'withheld' ? badge('Нет бланка', 'neutral') : '';
  const extra = current && item.type === 'online' && item.unread ? `<span class="event-unread">${plural(item.unread, 'сообщение', 'сообщения', 'сообщений')}</span>`
    : current && item.type === 'lab' ? `<small>Забор до ${item.collectionUntil}</small>`
    : item.labState === 'partial' ? '<small>Часть бланков</small>' : '';
  const actions = eventActions(item);
  const source = item.external && !item.standalone ? item.source : '';
  const context = item.type === 'online' && file ? link(file.dest, `${icon('vial', 16)} ${escape(file.title)}`, 'event-file') : '';
  return `<li class="event-card" data-event="${item.id}">
    <a class="event-link" href="${href(item.dest)}">
      <span class="event-top"><strong>${date}${item.time ? ' · ' + item.time : ''}</strong>${patientLabel}</span>
      <span class="event-body">${feedPhoto(item)}<span class="event-info"><strong>${escape(title)}</strong><small>${escape(details)}</small></span>${uiIcon('chevron')}</span>
      ${tag || extra ? `<span class="event-status">${tag}${extra}</span>` : ''}
      ${source ? `<small class="event-origin">${escape(source)} · Вне НаПоправку</small>` : ''}
    </a>
    ${conclusion ? link(conclusion.dest, `${icon('clipboard', 16)} ${escape(conclusion.title)}`, 'event-file') : ''}${context}
    ${actions ? `<div class="event-actions">${actions}</div>` : ''}
  </li>`;
}

function recordList() {
  const orders = [...appointments, ...state.bookings].map(item => findOrder(item.id));
  const events = buildEvents(orders, docList(), medicalFiles());
  const terms = doc => rowsOf(doc).flatMap(row => [markers[row.key].name, markers[row.key].short]);
  const visible = filterEvents(events, state, profiles, terms);
  const { active, past } = chronology(visible);
  if (!visible.length) return `<div class="no-events">${empty('Ничего не нашли', 'Измените запрос или снимите фильтры.', 'search')}${action('clear-all', 'Показать все события', 'feed-action')}</div>`;
  const section = (title, items, jump) => items.length ? `<section class="event-group" id="${title === 'История' ? 'history' : 'planned'}">
    <div class="section-head"><h2>${title}<span>${items.length}</span></h2>${jump}</div>
    <ol role="list">${items.map(eventCard).join('')}</ol>
  </section>` : '';
  const hidden = state.recordScope ? filterEvents(events, { ...state, recordScope: '' }, profiles, terms)
    .filter(item => item.group !== 'history' && !visible.includes(item)).length : 0;
  const reminder = hidden ? `<div class="filter-summary scope-warning"><span>Фильтр скрыл ${plural(hidden, 'ближайшее событие', 'ближайших события', 'ближайших событий')}</span>${action('show-upcoming', 'Показать', 'text-button')}</div>` : '';
  return reminder + section('Ближайшие', active, past.length ? action('jump', `К истории ${icon('arrow-down', 16)}`, 'text-button', 'history') : '')
    + section('История', past, active.length ? action('jump', `К ближайшим ${icon('arrow-up', 16)}`, 'text-button', 'planned') : '');
}

function records() {
  const applied = [
    ...state.recordPatients.map(id => profiles[id]?.name).filter(Boolean),
    ...[...recordTypes, ...recordStatuses].filter(([key]) => [...state.recordKinds, ...state.recordStatuses].includes(key)).map(([, title]) => title),
  ];
  const summary = applied.length ? `<div class="filter-summary"><span>${escape(applied.join(' · '))}</span>${action('clear-options', 'Сбросить', 'text-button')}</div>` : '';
  return `${mainHead('records')}<div class="feed-content">${summary}<div id="record-list" aria-live="polite">${recordList()}</div></div>`;
}


const mainTabItems = [['home', 'Главная', 'home'], ['records', 'Мои записи', 'records'], ['online', 'Онлайн-<br>консультации', 'chat'], ['tracker', 'Трекер<br>здоровья', 'tracker'], ['profile', 'Профиль', 'profile']];
function footer(active) {
  tabbar.innerHTML = '<div class="tabbar-pill">' + mainTabItems.map(([id, title, asset]) => {
    const selected = active === id;
    const variant = id === 'home' && selected ? '-active' : id === 'records' && !selected ? '-inactive' : '';
    return `<a href="${href(id)}"${selected ? ' aria-current="page"' : ''}><span class="tab-icon"><img src="../archive/assets/tab-${asset}${variant}.svg" width="24" height="24" alt=""></span><span>${title}</span></a>`;
  }).join('') + '</div>';
}

const appointmentType = { doctor: 'Очный приём', lab: 'Анализы', online: 'Онлайн-консультация' };
function orderStatusLabel(item) {
  if (item.type !== 'lab') return item.status;
  return { 'Результаты готовы': 'Бланки получены', 'Часть результатов готова': 'Часть бланков получена' }[item.status] || item.status;
}

function orderTone(item) {
  if (item.status === 'Отменена') return 'negative';
  if (item.group === 'requests' || item.labState === 'partial') return 'progress';
  return item.doc || item.group === 'upcoming' ? 'good' : 'neutral';
}
const recordId = (item) => item.reference && /^\d+$/.test(item.reference) ? item.reference : String(90897620000 + [...item.id].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) % 9973, 7));
const plural = (n, one, few, many) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? few : many}`;
const medcardIllustration = (kind) => `<span class="medcard-illustration"><img src="../archive/assets/medcard-${kind}.webp" width="68" height="68" alt=""></span>`;

function fileRow(dest, title, detail, glyph = 'file', { extra = '', illustration } = {}) {
  const glyphMarkup = glyph === 'flask' ? flaskIcon(16) : ['pdf', 'download'].includes(glyph) ? uiIcon(glyph) : icon(glyph, 22);
  const leading = illustration ? medcardIllustration(illustration) : glyph ? `<span class="row-icon ${glyph}">${glyphMarkup}</span>` : '';
  return link(dest, `${leading}<span class="row-text"><strong>${title}</strong><span>${detail}</span></span>${extra}${uiIcon('chevron')}`, 'file-row');
}

const medicalCollections = {
  document: { title: 'Документы', label: 'Документ', detail: 'Справки, выписки и другие файлы', glyph: 'folder' },
  conclusion: { title: 'Заключения', label: 'Заключение', detail: 'После приёмов и консультаций', glyph: 'clipboard' },
  exam: { title: 'Результаты обследований', label: 'Результат обследования', detail: 'ЭКГ, УЗИ и другие обследования', glyph: 'file' },
};

function medicalSummary(results) {
  const ready = results.find(doc => doc.status === 'ready' && !doc.duplicateOf && doc.date && rowsOf(doc).length);
  if (!ready) return `<section class="medical-island medical-copy"><h2>Последние результаты</h2><p>${results.length ? 'Пока нет расшифрованных анализов с датой.' : 'Добавьте анализ, чтобы следить за показателями.'}</p>${results.length ? button('labs', 'Перейти к анализам', 'secondary') : action('upload', 'Добавить анализ', 'feed-action')}</section>`;
  const rows = rowsOf(ready);
  const attention = rows.find(row => stateOf(row)[1] === 'warn');
  const uncertain = rows.some(row => row.doubt || !refOf(row));
  const title = attention ? `${markers[attention.key].short} ${attention.value > refOf(attention)[1] ? 'выше' : 'ниже'} референса` : uncertain ? 'Проверьте бланк' : 'В пределах нормы лаборатории';
  const details = attention ? `${fmt(attention.value)} ${unitOf(attention)} · Референс ${refOf(attention).map(fmt).join('–')}` : escape(ready.title);
  const linkName = attention ? 'Посмотреть динамику' : 'Посмотреть результаты';
  const dest = attention ? 'marker/' + attention.key : 'report/' + ready.id;
  return `<section class="medical-island brief-result">
    <small>Последняя расшифровка · ${dateText(ready.date)}</small>
    <h2>${title}</h2><p>${details}</p>${link(dest, `${linkName} ${icon('chevron', 16)}`, 'text-button')}
  </section>`;
}

function medcard() {
  const results = patientDocs();
  const latest = results.slice(0, 3);
  return `${mainHead('medcard')}<div class="content medical-islands">
    <div class="medical-island medical-list">${fileRow('records/medcard', variants[mode()].medcard ? 'Лента событий' : 'Все события', 'Записи и результаты всей семьи', 'calendar', { illustration: 'visits' })}</div>
    ${medicalSummary(results)}
    <section class="medical-island medical-list analyzes-card" aria-labelledby="analyzes-title">
      <h2 id="analyzes-title">${link('labs', `${medcardIllustration('labs')}<span class="row-text"><strong>Анализы <span class="analyzes-count" aria-label="Результатов: ${results.length}">${fmt(results.length)}</span></strong><span>Результаты и динамика биомаркеров</span></span>${icon('chevron', 20)}`, 'file-row analyzes-link')}</h2>
      ${latest.length ? `<section class="analyzes-recent" aria-label="Последние результаты">${latest.map(reportRow).join('')}</section>` : ''}
    </section>
    <div class="medical-island medical-list">${fileRow('diaries', 'Дневники', 'Давление, вес и сахар', 'trend', { illustration: 'diary' })}</div>
    ${Object.entries(medicalCollections).map(([key, { title, detail, glyph }]) => `<div class="medical-island medical-list">${fileRow(`collection/${key}`, title, detail, glyph, { illustration: key })}</div>`).join('')}
    ${aboutCard()}
  </div>`;
}

function diary() {
  const sections = Object.entries(diaryTypes).map(([kind, { title: label, unit }]) => {
    const own = state.diary.filter(entry => entry.patient === state.patient && entry.kind === kind);
    const examples = (diaries[state.patient]?.[kind] || []).map(([date, value]) => ({ date, value }));
    const entries = [...own, ...examples].sort((a, b) => b.date.localeCompare(a.date));
    return `<section class="medical-island medical-copy">${sectionHead(label, action('diary-add', 'Добавить', 'text-button', kind))}
      ${entries.length ? entries.map(entry => `<div class="section-head"><small>${dateText(entry.date, true)}</small><strong>${escape(entry.value)} ${unit}</strong></div>`).join('') : '<p>Измерений пока нет</p>'}
    </section>`;
  }).join('');
  return `${titleBar(`Дневники ${titlePatient()}`, 'medcard')}<div class="content medical-islands">${sections}</div>`;
}

function homePage() {
  const template = document.createElement('template');
  template.innerHTML = homeScreen();
  const home = template.content;
  home.querySelector('.paper-home-medcard-tile').remove();
  home.querySelector('.paper-clinics').insertAdjacentHTML('beforebegin',
    `<nav class="health-links" aria-label="Мои данные">
      ${link('medcard', `${medcardIllustration('document')}Медкарта`)}
      ${link('labs', `${medcardIllustration('labs')}Анализы`)}
    </nav>`);
  home.querySelector('.paper-home-prescription-detail').textContent = 'Общий анализ крови, ферритин и антитела к коронавирусу';
  home.querySelector('.paper-home-layer-142').textContent = 'Доступно 2 из 3 · 1 290 ₽';
  home.querySelector('[data-value="cbc"] .paper-home-layer-142').textContent = 'от 690 ₽';
  return template.innerHTML.replaceAll('src="./assets/', 'src="../archive/assets/');
}


const aboutSections = {
  self: [['Параметры тела', 2, 2], ['Аллергические реакции', 1, 1], ['Хронические заболевания', 0, 1], ['Наследственные заболевания', 0, 1], ['Тип питания', 1, 1], ['Группа крови', 1, 1], ['Группа инвалидности', 0, 1], ['Прививки', 0, 1], ['Женское здоровье', 2, 5]],
  child: [['Параметры тела', 2, 2], ['Аллергические реакции', 1, 1], ['Хронические заболевания', 0, 1], ['Наследственные заболевания', 0, 1], ['Тип питания', 1, 1], ['Группа крови', 0, 1], ['Группа инвалидности', 0, 1], ['Развитие', 0, 1], ['Прививки', 1, 1], ['Состояние при рождении', 3, 5]],
};
const aboutOf = (patient) => aboutSections[patient] || aboutSections.self.map(([title, , total]) => [title, 0, total]);
function aboutProgress(patient) {
  const sections = aboutOf(patient);
  return [sections.filter(([, done, total]) => done === total).length, sections.length];
}

function aboutCard() {
  const [done, total] = aboutProgress(state.patient);
  return `<div class="medical-island medical-list about-card">${fileRow('about', 'О пациенте', `Заполнено ${done} из ${total} разделов. Врачам будет проще помочь`, 'person', { illustration: 'about' })}</div>`;
}

function aboutPage() {
  const rows = aboutOf(state.patient).map(([title, done, total]) => action('about-section',
    `<span class="row-text"><strong>${title}</strong></span><span class="about-count ${done === total ? 'complete' : ''}">${done}/${total}</span>${uiIcon('chevron')}`,
    'file-row about-row', title)).join('');
  return `${titleBar('О пациенте', 'medcard')}<div class="content medical-islands">
    <section class="medical-island medical-copy"><h2>${escape(profiles[state.patient].full)}</h2><p>Эти данные видят врачи онлайн-консультаций. Их не нужно повторять на каждом приёме.</p></section>
    <section class="medical-island medical-list" aria-label="Разделы анкеты">${rows}</section>
  </div>`;
}

function reportRow(doc) {
  return link(`report/${doc.id}`, `<span class="row-text"><strong>${contentTitle(doc)}</strong><span>${dateText(doc.date, !!doc.date && doc.date.slice(0,4) !== '2026')} · ${escape(doc.source)}</span>${badge(...outcome(doc))}</span>${uiIcon('chevron')}`, 'file-row result-line');
}

function labRows() {
  const query = state.query.trim().toLocaleLowerCase('ru');
  if (state.listMode === 'markers') {
    const relevant = [...new Set(patientDocs().filter((doc) => doc.status === 'ready').flatMap((doc) => rowsOf(doc).map((row) => row.key)))];
    const filtered = relevant.filter((id) => `${markers[id].name} ${markers[id].short}`.toLocaleLowerCase('ru').includes(query));
    const groups = [...new Set(filtered.map((id) => markers[id].group))];
    return filtered.length ? `<section class="medical-island medical-list" aria-label="Биомаркеры">${groups.map((group) => `<h3 class="marker-group">${escape(group)}</h3>${filtered.filter((id) => markers[id].group === group).map((id) => {
      const marker = markers[id];
      const measurement = series(id).find((point) => point.doc.date && !point.row.incomparable);
      const detail = measurement ? `${fmt(measurement.row.value)} ${unitOf(measurement.row)} · ${ago(measurement.doc.date)}` : 'Нет сопоставимых значений';
      return link(`marker/${id}`, `${sparkline(id)}<span class="row-text"><strong>${marker.name}${id === 'tsh' ? ' (ТТГ)' : ''}</strong><span>${detail}</span></span>${measurement ? statusShape(measurement.row) : ''}${uiIcon('chevron')}`, 'file-row marker-row');
    }).join('')}`).join('')}</section>` : empty(query ? 'Ничего не найдено' : 'Биомаркеров пока нет', query ? 'Попробуйте другое название.' : 'Они появятся после расшифровки.', 'search');
  }
  const docs = patientDocs().filter((doc) => `${doc.title} ${doc.source} ${rowsOf(doc).map((row) => `${markers[row.key].name} ${markers[row.key].short}`).join(' ')}`.toLocaleLowerCase('ru').includes(query));
  return docs.length ? `<section class="medical-island medical-list" aria-label="Результаты анализов">${docs.map(reportRow).join('')}</section>` : empty(query ? 'Ничего не найдено' : 'Анализов пока нет', query ? 'Попробуйте другое название.' : 'Добавьте файл с результатами.', 'search');
}

// «+ Добавить» inside each Медкарта section, pinned to the bottom like the Медкарта button.
const sectionAdd = (name, value) => `<div class="section-add">${action(name, `${icon('plus', 20)} Добавить`, 'button primary full', value)}</div>`;
function labs() {
  // Artem 2026-12-05: the switch lives in the pinned header, the search opens the list island.
  return `<div class="pinned-head lab-head">${titleBar(`Анализы ${titlePatient()}`, 'medcard')}<div class="lab-controls"><div class="segmented" aria-label="Как показать анализы">${[['reports', 'Результаты'], ['markers', 'Биомаркеры']].map(([key, label]) => action('lab-mode', label, state.listMode === key ? 'selected' : '', key)).join('')}</div></div></div><div class="content medical-islands">
    <section class="medical-island lab-list-island"><label class="search-field">${icon('search', 20)}<input type="search" id="lab-search" placeholder="Поиск по анализам и биомаркерам" aria-label="Поиск по анализам и биомаркерам" value="${escape(state.query)}"></label><div id="lab-list">${labRows()}</div></section>
  </div>${sectionAdd('upload', '', 'Добавить анализ')}`;
}

function orderAsset(name) {
  return `<img class="icon" src="../archive/assets/${name}.svg" alt="">`;
}

function orderHeader() {
  return `<header class="topbar order-topbar"><div class="topbar-leading"><a href="${href('records')}" data-back class="circle order-back" aria-label="Назад">${headerIcon('back')}</a></div><h1>Детали записи</h1><div></div></header>`;
}

function orderStatus(item, showDate = false) {
  const tone = orderTone(item);
  const glyph = item.group === 'requests' ? icon('send', 16) : tone === 'good' ? orderAsset('order-check') : tone === 'negative' ? icon('close', 16) : ['warn', 'progress'].includes(tone) ? orderAsset('order-clock') : icon('info', 16);
  return `<div class="order-status ${tone}">${glyph}<div>${showDate ? `<strong>${dateText(item.date)}, ${item.time}</strong><span>${item.status === 'Подтверждена' ? 'Запись подтверждена' : orderStatusLabel(item)}</span>` : `<strong>${orderStatusLabel(item)}</strong>`}</div></div>`;
}

function orderPlace(item) {
  return `<section class="order-place" aria-label="Место и контакты"><div class="order-place-main"><h3>${item.place}</h3>${item.address ? `<div class="order-address"><div><span>${item.address}</span>${item.landmark ? `<div class="order-landmark"><i></i>${item.landmark}</div>` : ''}</div>${action('directions', `<span class="sr-only">Адрес на карте</span>${orderAsset('order-map-icon')}`, 'order-icon-button', item.id)}</div>` : ''}${item.collectionUntil ? `<div class="order-landmark">${orderAsset('order-clock')} Забор до ${item.collectionUntil}</div>` : ''}</div>${item.phone ? `<div class="order-phone"><span>${item.phone}</span>${action('order-phone', 'Позвонить', 'text-button', item.id)}</div>` : ''}</section>`;
}

function orderMap(item) {
  return item.address ? `<div class="order-map">${action('directions', `<img src="../archive/assets/order-map.png" alt="Иллюстрация расположения клиники">`, 'order-map-preview', item.id)}${action('directions', `${orderAsset('order-route')} Построить маршрут`, 'order-route text-button', item.id)}</div>` : '';
}

function orderRewards(points) {
  return points ? `<div class="order-rewards"><span>За эту запись вам начислены баллы.</span><strong>${fmt(points)} ${orderAsset('order-points')}</strong></div>` : '';
}

function orderMeta(item) {
  return `<footer class="order-meta"><div><b>Пациент:</b> ${escape(profiles[item.patient].full)}</div>${item.method ? `<div><b>Подтверждение:</b> ${item.method}</div>` : ''}${item.created ? `<div><b>Запись от:</b> ${item.created}</div>` : ''}${!item.external ? `<div class="order-reference"><span><b>ID записи:</b> ${recordId(item)}</span>${action('copy-order', `<span class="sr-only">Скопировать номер записи</span>${orderAsset('order-copy')}`, 'order-icon-button', item.id)}</div>` : ''}</footer>`;
}

function orderButton(name, label, tone, item) {
  return action(name, label, `button order-button ${tone}`, item.id);
}

function manageOrder(item) {
  return item.group === 'upcoming' ? orderButton('manage-order', 'Перенести или отменить', 'secondary', item) : '';
}

function visitDetails(item) {
  const online = item.type === 'online';
  const visitTitle = online ? item.title : 'Консультация врача';
  const doctor = item.doctor || item.specialty || item.title;
  const portrait = item.portrait ? `<img class="visit-doctor" src="../archive/assets/${item.photo ? `records/${item.photo}` : 'visit-doctor.jpg'}" alt="">` : `<span class="visit-doctor visit-avatar">${icon('person')}</span>`;
  const docs = medicalFiles().filter(doc => doc.appointment === item.id && doc.patient === item.patient);
  const related = docList().filter(doc => doc.appointment === item.id && doc.patient === item.patient);
  const documentsList = docs.map(doc => fileRow('document/' + doc.id, escape(doc.title), dateText(doc.date) + ' · ' + escape(doc.source), 'clipboard')).join('') + related.map(reportRow).join('');
  const attachment = item.attachment ? action('view-visit-sample', `${uiIcon('pdf')} Пример документа ${uiIcon('chevron')}`, 'visit-attachment', item.id) : '';
  return `${orderHeader()}<div class="content order-content visit-details">
    ${orderStatus(item, true)}
    ${item.external ? `<p class="external-info">${escape(item.source)} · Запись вне НаПоправку</p>` : ''}
    <section class="order-visit-summary">
      <div class="order-title"><h2>${visitTitle}</h2>${item.price ? `<span>${fmt(item.price)} ₽</span>` : ''}</div>
      ${action('order-clinician', `${portrait}<span>${doctor}${item.doctor && item.specialty ? `<small>${item.specialty}</small>` : ''}</span>${uiIcon('chevron')}`, 'visit-provider', item.id)}
    </section>
    ${orderPlace(item)}${online || item.status === 'Отменена' ? '' : orderMap(item)}
    <div class="button-stack order-actions">
      ${item.group === 'requests' ? orderButton('confirm', 'Уточнить статус заявки', 'secondary', item) : ''}
      ${online && item.group === 'upcoming' ? orderButton('join-online', 'Войти в консультацию', 'primary', item) : ''}
      ${manageOrder(item)}
      ${item.group !== 'history' ? '' : item.bookable === false ? orderButton('find-provider', 'Найти врача', 'primary', item) : orderButton('repeat', 'Записаться повторно', 'primary', item)}
    </div>
    <section class="visit-documents"><div class="section-head"><h2>Документы</h2>${action('attach-visit', 'Добавить', 'text-button', item.id)}</div>${documentsList}${attachment}${!documentsList && !attachment ? '<small>JPEG или PNG</small>' : ''}</section>
    ${orderRewards(item.reward)}${orderMeta(item)}
  </div>`;
}

function labOrderResults(item, doc) {
  if (item.status === 'Отменена') return '';
  if (!doc) {
    const withheld = item.labState === 'withheld';
    return `<section class="order-lab-empty"><h3>${withheld ? 'Лаборатория не передала бланк' : 'Бланк ожидается'}</h3><p>${withheld ? 'Запросите результат в личном кабинете или на стойке лаборатории. Затем его можно добавить в Медкарту.' : 'Он появится в деталях заказа после получения из лаборатории. Расшифруем его автоматически.'}</p>${withheld ? action('upload', `${icon('plus', 18)} Добавить в Медкарту`, 'button secondary full') : ''}</section>`;
  }
  const tests = item.labState === 'partial' ? [doc.title] : item.tests || [doc.title];
  const [status, tone] = statusMap[doc.status];
  const rows = tests.map((test) => `<div class="lab-order-row">
    ${link(`report/${doc.id}`, `<span><strong>${test}</strong>${badge(status, tone)}</span>`, 'lab-order-result')}
    ${link(`original/${doc.id}`, 'Открыть бланк', 'text-button lab-order-blank', `Открыть бланк: ${test}`)}
  </div>`).join('');
  return `<section class="lab-order-results" aria-label="Результаты анализов">
    <p class="lab-order-wait">${icon('file', 18)} Бланк доступен</p>
    ${rows}
    ${item.labState === 'partial' ? `<div class="lab-order-wait">${orderAsset('order-clock')} Остальные бланки ожидаются</div>` : ''}
    ${doc.status === 'ready' ? button(`report/${doc.id}`, 'Посмотреть расшифровку', 'order-cta tint full') : ''}
  </section>`;
}

function labOrderDetails(item) {
  const doc = findDoc(item.doc);
  const prices = item.price ? `<div class="lab-order-price"><span>${fmt(item.price)} ₽</span>${item.originalPrice ? `<del>${fmt(item.originalPrice)} ₽</del>` : ''}${item.pointsUsed ? `<small>${orderAsset('order-points')} −${fmt(item.pointsUsed)} баллов</small>` : ''}</div>` : '';
  return `${orderHeader()}<div class="content order-content lab-order-details">
    ${orderStatus(item, true)}
    <div class="order-title"><h2>${item.title}</h2>${prices}</div>
    ${item.pointsUsed ? `<div class="lab-order-paid">${orderAsset('order-points')} Оплачено частично баллами</div>` : ''}
    ${labOrderResults(item, doc)}
    ${item.status === 'Отменена' ? '' : action('preparation', '<span class="order-prep-art"><img src="../archive/assets/order-preparation.png" alt=""></span><span>Подготовка к анализам</span>' + uiIcon('chevron'), 'order-prep', item.id, true)}
    ${orderPlace(item)}${orderRewards(item.reward)}${item.status === 'Отменена' ? '' : orderMap(item)}
    <div class="button-stack order-actions">
      ${manageOrder(item)}
      ${item.group === 'history' && item.bookable !== false ? orderButton('repeat', 'Записаться повторно', 'primary', item) : ''}
      ${orderButton('order-support', 'Обратиться в поддержку', 'secondary', item)}
    </div>
    ${orderMeta(item)}
  </div>`;
}

function orderPage(item) {
  return item.type === 'lab' ? labOrderDetails(item) : visitDetails(item);
}

// PR-1497 (разбор аналогов): мини-шкала нормы в строке, как у WHOOP и InsideTracker.
// Норма лаборатории занимает середину шкалы, значения за её пределами прижимаются к краям.
function rangeBar(row) {
  const ref = refOf(row);
  if (!ref) return '';
  const [label, tone] = stateOf(row);
  const span = ref[1] - ref[0] || 1;
  const pos = Math.min(97, Math.max(3, 25 + (row.value - ref[0]) / span * 50));
  const kind = tone === 'good' ? 'ok' : label === 'Выше нормы' ? 'high' : 'low';
  return `<span class="range-bar" aria-hidden="true"><i class="range-out"></i><i class="range-norm"></i><i class="range-out"></i><b class="range-dot ${kind}" style="left:${pos.toFixed(1)}%"></b></span>`;
}
const normText = (row) => { const ref = refOf(row); return ref ? `Норма лаборатории ${fmt(ref[0])}–${fmt(ref[1])} ${unitOf(row)}` : 'Нет референса для сравнения'; };
function measureRow(doc, row) {
  const [label, style] = stateOf(row);
  const name = `${markers[row.key].name}${row.key === 'tsh' ? ' (ТТГ)' : ''}`;
  const value = `<strong class="measure-value">${fmt(row.value)} <small>${unitOf(row)}</small></strong>`;
  const body = link(`marker/${row.key}`, `<strong class="measure-name">${name}</strong>${value}${icon('chevron', 17)}${rangeBar(row) || '<span class="range-bar none" aria-hidden="true"></span>'}${badge(label, style)}<small class="measure-norm">${normText(row)}</small>`, `measure${row.doubt ? ' doubt' : ''}`, `${name}: ${fmt(row.value)} ${unitOf(row)}, ${label.toLocaleLowerCase('ru')}`);
  if (!row.doubt) return body;
  // Bevel: сомнительное значение подсвечено прямо в строке, исправить можно не уходя из списка.
  return `<div class="measure-doubt">${body}<div class="doubt-note">${icon('alert', 18)}<span>Могли распознать неточно. Сверьте с бланком.</span>${action('edit', 'Исправить', 'button doubt-fix', `${doc.id}/${row.key}`)}</div></div>`;
}
function reportSummary(rows) {
  const out = rows.filter(row => stateOf(row)[1] === 'warn').length;
  const doubt = rows.filter(row => row.doubt).length;
  const unknown = rows.filter(row => !refOf(row)).length;
  const status = [
    plural(rows.length, 'биомаркер', 'биомаркера', 'биомаркеров'),
    out ? `<span class="summary-out">${out} вне референса</span>` : '',
    unknown ? `Без референса · ${unknown}` : '',
    !out && !unknown && !doubt ? 'В пределах нормы лаборатории' : '',
  ].filter(Boolean);
  return `<div class="result-summary"><p><strong>${status.join(' · ')}</strong></p>${doubt ? `<p class="summary-doubt">${icon('alert', 16)} Сверьте с бланком · ${plural(doubt, 'значение', 'значения', 'значений')}</p>` : ''}</div>`;
}
function measureList(doc) {
  const rows = rowsOf(doc);
  if (!rows.length) return '<p>В этом результате пока нет значений.</p>';
  if (state.reportOrder === 'blank') {
    // «Как в бланке»: порядок и группы лаборатории, чтобы ОАК читался целиком.
    return [...Map.groupBy(rows, (row) => markers[row.key].group)].map(([group, list]) => `<section class="measure-group"><h3>${group}</h3>${list.map((row) => measureRow(doc, row)).join('')}</section>`).join('');
  }
  const groups = [['Вне нормы', rows.filter((row) => stateOf(row)[1] === 'warn')], ['Нет референса', rows.filter((row) => stateOf(row)[1] === 'neutral')], ['В норме', rows.filter((row) => stateOf(row)[1] === 'good')]];
  return groups.filter(([, list]) => list.length).map(([title, list]) => `<section class="measure-group"><h3>${title} <span class="group-count">${list.length}</span></h3>${list.map((row) => measureRow(doc, row)).join('')}</section>`).join('');
}

function discussAction(subject) {
  return `<div class="section-add">${action('discussion', 'Обсудить результат', 'button secondary full', subject, true)}</div>`;
}

function reportPage(doc) {
  const [status, tone] = statusMap[doc.status];
  const meta = `<div class="report-meta"><span>${escape(profiles[doc.patient].full)}</span><span>${dateText(doc.date, !!doc.date && doc.date.slice(0,4) !== '2026')}</span></div>`;
  const stale = state.updated[doc.id]?.stale;
  const insight = aiComment(doc, stale);
  const orderSwitch = `<div class="segmented measure-order" aria-label="Порядок биомаркеров">${[['status', 'Сначала отклонения'], ['blank', 'Как в бланке']].map(([key, label]) => action('report-order', label, state.reportOrder === key ? 'selected' : '', key)).join('')}</div>`;
  const result = doc.status === 'ready' ? `<section class="medical-island measure-island"><div class="section-head"><h2>Все биомаркеры</h2>${action('edit-menu', 'Изменить', 'text-button', doc.id)}</div>${rowsOf(doc).length ? orderSwitch : ''}${measureList(doc)}</section>` : `<section class="medical-island medical-copy"><h2>${doc.status === 'error' ? 'Расшифровываем ещё раз' : 'Извлекаем биомаркеры'}</h2><p>${doc.status === 'error' ? 'С первого раза бланк прочитать не удалось, мы уже запустили повторную расшифровку. Если файл нечёткий, его можно заменить.' : 'Бланк уже можно открыть. Биомаркеры появятся после расшифровки.'}</p>${doc.status === 'error' ? action('upload', 'Заменить файл', 'button secondary full', doc.id) : action('finish-demo', 'Проверить расшифровку', 'button secondary full', doc.id)}</section>`;
  return `${titleBar('Результат анализа', 'labs')}<div class="content medical-islands">
    <section class="medical-island medical-copy result-head">${badge(`${icon(doc.status === 'ready' ? 'check' : 'clock', 15)}${status}`, tone)}<h2>${escape(doc.title)}</h2>${meta}${!doc.date ? action('set-date', 'Указать дату сдачи', 'text-button', doc.id) : ''}<p>${doc.source}</p>${doc.status === 'ready' && rowsOf(doc).length ? reportSummary(rowsOf(doc)) : ''}</section>
    ${duplicateInformer(doc)}
    <section class="medical-island medical-list" aria-label="Бланк и запись">${fileRow(`original/${doc.id}`, 'Исходный бланк', 'Бланк получен · PDF', 'pdf')}${doc.appointment ? (findOrder(doc.appointment)?.type === 'online' ? fileRow(`order/${doc.appointment}`, 'Из чата с врачом', `${findOrder(doc.appointment).listTitle} · ${dateText(findOrder(doc.appointment).date)}`, 'online') : fileRow(`order/${doc.appointment}`, 'К записи', 'Связанный заказ в лаборатории', 'calendar')) : ''}</section>
    ${result}
    ${doc.status === 'ready' ? insight : ''}
  </div>${doc.status === 'ready' && rowsOf(doc).length ? discussAction('report/' + doc.id) : ''}`;
}

// ---- ИИ-комментарий (ТЗ: что требует внимания + что делать дальше + апсейл) ----
const specialists = { tsh: ['эндокринологу', 'эндокринолог'], ferritin: ['терапевту', 'терапевт'], hb: ['терапевту', 'терапевт'], wbc: ['терапевту', 'терапевт'], rbc: ['терапевту', 'терапевт'] };
const nextSteps = {
  tsh: { high: ['Пересдайте ТТГ вместе со свободным Т4 через 4–6 недель, утром натощак.', 'Покажите оба результата эндокринологу.'], low: ['Пересдайте ТТГ вместе со свободными Т4 и Т3.', 'Покажите результат эндокринологу, особенно если есть сердцебиение или потеря веса.'] },
  ferritin: { low: ['Обсудите с терапевтом запасы железа. Не начинайте приём железа без назначения.', 'Вместе с ферритином врач может назначить общий анализ крови.'], high: ['Ферритин повышается и при воспалении. Покажите результат терапевту.'] },
  hb: { low: ['Покажите результат терапевту: врач оценит причину и назначит ферритин и ОАК.'], high: ['Пейте достаточно воды перед повторной сдачей и покажите результат терапевту.'] },
};
const stepsFor = (key, row) => {
  const dir = stateOf(row)[0] === 'Ниже нормы' ? 'low' : 'high';
  return nextSteps[key]?.[dir] || [`Покажите результат ${specialists[key]?.[0] || 'терапевту'}, чтобы он оценил отклонение.`];
};
const robot = (size = 56) => `<img class="ai-robot" src="../archive/assets/robot-ai-doctor.png" width="${size}" height="${Math.round(size * 240 / 206)}" alt="">`;
const flagRow = (row) => {
  const [label] = stateOf(row); const ref = refOf(row);
  return link(`marker/${row.key}`, `<span class="ai-flag-arrow ${label === 'Ниже нормы' ? 'low' : 'high'}" aria-hidden="true">${label === 'Ниже нормы' ? '↓' : '↑'}</span><span class="ai-flag-copy"><strong>${markers[row.key].short}</strong><small>${ref ? `Норма лаборатории ${fmt(ref[0])}–${fmt(ref[1])}` : ''}</small></span><b>${fmt(row.value)} <small>${unitOf(row)}</small></b>${icon('chevron', 16)}`, 'ai-flag');
};
const pastTelemed = () => localStorage.getItem('medcard-independent-1223-nosub') === '1' ? null : appointments.find((item) => item.group === 'history' && item.type === 'online' && item.patient === state.patient);
function upsell(subject, specialist, chronicKey) {
  const chat = pastTelemed();
  // ТЗ: основная аудитория без подписки → разовая консультация или подписка; с прошлым чатом → возобновить его.
  const chatLabel = chat ? `Обсудить в чате с ${chat.specialty === 'Терапевт' ? 'терапевтом' : 'врачом'}` : 'Консультация онлайн · 1 290 ₽';
  return `<div class="ai-actions">
    ${action('upsell-chat', chatLabel, 'button order-cta telemed', subject)}
    ${action('upsell-book', `Записаться к ${specialist === 'эндокринолог' ? 'эндокринологу' : 'терапевту'}`, 'button order-cta tint', specialist)}
    </div>${chronicKey ? action('repeat-plan', `${icon('calendar', 18)} Сдавать регулярно`, 'text-button ai-link', chronicKey) : ''}`;
}
// PR-1497: вывод в заголовке → цифры → что дальше. Дисклеймер сразу под выводом,
// призыв к действию отдельным блоком под комментарием, чтобы совет не смешивался с продажей.
function aiShell(title, body, actions, chatHref, stale, staleId) {
  const card = `<section class="medical-island ai-card" aria-label="Комментарий ИИ-врача">
    <div class="ai-head">${robot()}<div><span class="ai-kicker">${icon('sparkle', 14)} ИИ-врач</span><h2>${title}</h2></div></div>
    <p class="ai-note">ИИ может ошибаться. Комментарий не диагноз, решение о лечении принимает врач.</p>
    ${stale ? `<p class="ai-text">Значения изменились. Обновите комментарий с учётом правок.</p>${action('refresh-ai', `${icon('refresh', 18)} Обновить комментарий`, 'button order-cta tint', staleId)}` : body}
  </section>`;
  const next = actions.replace(/(<button[^>]*data-action="repeat-plan"[\s\S]*?<\/button>)?$/, (m) => `<div class="ai-links">${link(chatHref, `${icon('sparkle', 16)} Спросить ИИ-врача`, 'text-button ai-link')}${m}</div>`);
  return `${card}<section class="medical-island ai-next" aria-label="Обсудить результат"><h2>Обсудить результат</h2>${next}</section>`;
}
const aiSection = (title, content) => `<h3 class="ai-sub">${title}</h3>${content}`;
function aiComment(doc, stale) {
  const rows = rowsOf(doc);
  const flagged = rows.filter((row) => stateOf(row)[1] === 'warn');
  const rated = rows.filter((row) => refOf(row));
  const subject = `report/${doc.id}`;
  if (!rows.length) return '';
  if (rated.length !== rows.length || rows.some(row => row.doubt) && !flagged.length) {
    const title = rated.length !== rows.length ? 'Не хватает референсов' : 'Сверьте значения с бланком';
    const details = rated.length !== rows.length ? 'Без границ для сравнения нельзя оценить эти значения. Проверьте единицы измерения и референсы в исходном бланке.' : 'Есть сомнения в распознавании. Проверьте отмеченные значения в исходном бланке.';
    return aiShell(title, `<p class="ai-text">${details}</p>${flagged.map(flagRow).join('')}`, upsell(subject, 'терапевт'), `chat/${subject}`, stale, doc.id);
  }
  if (!flagged.length) {
    const body = '<p class="ai-text">Все значения попадают в референсные интервалы из бланка. При оценке результата врач также учитывает жалобы и историю обследований.</p>';
    return aiShell('В пределах референсов', body, upsell(subject, 'терапевт', rows.find(row => series(row.key).length > 2)?.key), `chat/${subject}`, stale, doc.id);
  }
  const lead = flagged[0];
  const specialist = specialists[lead.key]?.[1] || 'терапевт';
  const steps = [...new Set(flagged.flatMap((row) => stepsFor(row.key, row)))].slice(0, 3);
  const title = flagged.length === 1 ? `${markers[lead.key].short} ${stateOf(lead)[0].toLocaleLowerCase('ru')}` : `${plural(flagged.length, 'биомаркер требует', 'биомаркера требуют', 'биомаркеров требуют')} внимания`;
  const rest = rows.length - flagged.length;
  return aiShell(title, `${aiSection('Что видно', `<p class="ai-text">Вне нормы лаборатории ${flagged.length} из ${rows.length}${rest ? `, ${rest === 1 ? 'остальной в норме' : 'остальные в норме'}` : ''}. При оценке результата врач учитывает историю измерений и ваши жалобы.</p>
    <div class="ai-flags">${flagged.map(flagRow).join('')}</div>`)}
    ${aiSection('Что дальше', `<ol class="ai-steps">${steps.map((step) => `<li>${step}</li>`).join('')}</ol>`)}`, upsell(subject, specialist, flagged.find((row) => series(row.key).length > 2)?.key), `chat/${subject}`, stale, doc.id);
}
function markerComment(key, recent, comparable, stale) {
  const [label, tone] = stateOf(recent.row);
  const prev = comparable[1];
  const ref = refOf(recent.row);
  const trend = prev ? (recent.row.value > prev.row.value ? `Выше, чем ${dateText(prev.doc.date)} (${fmt(prev.row.value)}).` : recent.row.value < prev.row.value ? `Ниже, чем ${dateText(prev.doc.date)} (${fmt(prev.row.value)}).` : 'Как в прошлый раз.') : '';
  const specialist = specialists[key]?.[1] || 'терапевт';
  const numbers = `<p class="ai-text">${fmt(recent.row.value)} ${unitOf(recent.row)}${ref ? ` при норме лаборатории ${fmt(ref[0])}–${fmt(ref[1])}` : ''}. ${trend}${tone === 'warn' && prev && stateOf(prev.row)[1] === 'good' ? ' До этого биомаркер был в норме, поэтому одно значение ещё не повод для выводов.' : ''}</p>`;
  const body = tone === 'warn'
    ? `${aiSection('Что видно', numbers)}${aiSection('Что дальше', `<ol class="ai-steps">${stepsFor(key, recent.row).map((step) => `<li>${step}</li>`).join('')}</ol>`)}`
    : `${aiSection('Что видно', numbers)}${aiSection('Что дальше', '<p class="ai-text">Продолжайте сдавать его с той же периодичностью.</p>')}`;
  if (tone === 'good' && !stale) return `<details class="medical-island optional-ai"><summary>Комментарий ИИ-врача</summary>${aiShell('В пределах референса', numbers, upsell(`marker/${key}`, specialist, comparable.length > 2 ? key : ''), `chat/marker/${key}`)}</details>`;
  return aiShell(tone === 'warn' ? `${markers[key].short} ${label.toLocaleLowerCase('ru')}` : `${markers[key].short} в норме`, body, upsell(`marker/${key}`, specialist, comparable.length > 2 ? key : ''), `chat/marker/${key}`, !!stale, stale?.doc.id);
}
function duplicateInformer(doc) {
  if (!doc.duplicateOf) return '';
  const original = findDoc(doc.duplicateOf);
  return `<div class="informer warn">${icon('copy', 20)}<p>Похоже, этот бланк уже есть: «${escape(original.title)}», ${original.source}. ${link(`report/${original.id}`, 'Открыть', 'text-button')}</p></div>`;
}
const privacyInformer = () => `<div class="informer">${icon('shield', 20)}<p><strong>Перед расшифровкой скрываем ваше имя и контакты.</strong> Бланк видите только вы и врачи, которым вы его покажете.</p></div>`;
const uploadFormats = '<p class="upload-formats">PDF, JPG, PNG или HEIC · до 50 МБ · до 10 страниц</p>';

// DEMO (Ornament study): how old a value is, status by shape, a sparkline with the normal band.
function ago(date) {
  if (!date) return 'дата не указана';
  const days = Math.max(0, Math.round((demoToday - Date.parse(date)) / 864e5));
  if (days === 0) return 'сегодня';
  if (days < 31) return `${days} дн. назад`;
  if (days < 365) return `${Math.round(days / 30.4)} мес. назад`;
  return `${Math.round(days / 365)} г. назад`;
}
function statusShape(row) {
  const [label, tone] = stateOf(row);
  const kind = tone === 'good' ? 'ok' : label === 'Выше нормы' ? 'high' : label === 'Ниже нормы' ? 'low' : 'none';
  const glyph = kind === 'high' ? '<path d="M6 1.5 11 10H1z"/>' : kind === 'low' ? '<path d="M6 10.5 1 2h10z"/>' : '<circle cx="6" cy="6" r="4.5"/>';
  return `<span class="status-shape ${kind}" role="img" aria-label="${label}"><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">${glyph}</svg></span>`;
}
function sparkline(key) {
  const points = series(key).filter((p) => p.doc.date && !p.row.incomparable).sort((a, b) => a.doc.date.localeCompare(b.doc.date)).slice(-6);
  if (!points.length) return '<span class="spark"></span>';
  const ref = refOf(points[points.length - 1].row);
  const values = points.map((p) => p.row.value).concat(ref || []);
  let lo = Math.min(...values), hi = Math.max(...values);
  if (ref) { const span = ref[1] - ref[0]; lo = Math.min(lo, ref[0] - span * .45); hi = Math.max(hi, ref[1] + span * .45); }
  const pad = (hi - lo || hi || 1) * .12; lo -= pad; hi += pad;
  const W = 56, H = 32, y = (v) => (H - 3 - (v - lo) / (hi - lo) * (H - 6)).toFixed(1), x = (i) => (points.length === 1 ? W / 2 : 4 + i * (W - 8) / (points.length - 1)).toFixed(1);
  const band = ref ? `<rect x="0" y="${y(ref[1])}" width="${W}" height="${(y(ref[0]) - y(ref[1])).toFixed(1)}" class="spark-band"/><rect x="0" y="${y(ref[1])}" width="${W}" height="${(y(ref[0]) - y(ref[1])).toFixed(1)}" fill="url(#spark-hatch)"/>` : '';
  const line = points.length > 1 ? `<polyline points="${points.map((p, i) => `${x(i)},${y(p.row.value)}`).join(' ')}" class="spark-line"/>` : '';
  const last = points[points.length - 1]; const kind = stateOf(last.row)[1] === 'good' ? 'ok' : refOf(last.row) ? 'out' : 'none';
  return `<span class="spark" aria-hidden="true"><svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs><pattern id="spark-hatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="4" class="spark-hatch"/></pattern></defs>${band}${line}<circle cx="${x(points.length - 1)}" cy="${y(last.row.value)}" r="3" class="spark-dot ${kind}"/></svg></span>`;
}
// Report title by what is inside («ТТГ, ферритин и ещё 3»), like Ornament's documents.
function contentTitle(doc) {
  const rows = rowsOf(doc); if (!rows.length || doc.status !== 'ready') return escape(doc.title);
  const take = rows.length === 3 ? 3 : 2;
  const names = rows.slice(0, take).map((row, i) => { const n = markers[row.key].short; return i && n !== n.toUpperCase() ? n.toLocaleLowerCase('ru') : n; });
  const rest = rows.length - take;
  return escape((rest > 0 ? names.join(', ') : names.slice(0, -1).join(', ') + (names.length > 1 ? ' и ' : '') + names[names.length - 1]) + (rest > 0 ? ` и ещё ${rest}` : ''));
}

function series(key) {
  return patientDocs().filter((doc) => doc.status === 'ready' && !doc.duplicateOf).flatMap((doc) => rowsOf(doc).filter((row) => row.key === key).map((row) => ({ doc, row })));
}

function chart(points, ref) {
  if (!points.length) return '<div class="chart-empty">В выбранном периоде нет сопоставимых измерений.</div>';
  const ordered = [...points].reverse();
  const left = 25, right = 304, top = 14, bottom = 132;
  const values = ordered.map(({ row }) => row.value);
  const low = Math.min(...values, ...(ref || []));
  const high = Math.max(...values, ...(ref || []));
  const spread = high - low || Math.abs(high) || 1;
  const start = Date.parse(ordered[0].doc.date);
  const stop = Date.parse(ordered.at(-1).doc.date);
  const y = (value) => bottom - ((value - (low - spread * .12)) / (spread * 1.24)) * (bottom - top);
  const coord = ordered.map(({ row, doc }) => [start === stop ? (left + right) / 2 : left + (Date.parse(doc.date) - start) / (stop - start) * (right - left), y(row.value)]);
  const ticks = [...new Set([low, (low + high) / 2, high])];
  const last = coord.length - 1;
  const middle = coord.findIndex(([x]) => x >= (left + right) / 2 - 30 && x <= (left + right) / 2 + 30);
  const labels = [0, ...(middle > 0 && middle < last ? [middle] : []), ...(last > 0 ? [last] : [])];
  const dots = coord.map(([x, y], i) => {
    const latest = i === last;
    return `<circle cx="${x}" cy="${y}" r="${latest ? 5 : 3.5}" class="chart-point${latest ? ' latest' : ''}" stroke-width="2"/>`;
  }).join('');
  return `<svg class="chart" viewBox="0 0 324 161" role="img" aria-label="Динамика: ${ordered.map(({ row, doc }) => `${dateText(doc.date)}, ${fmt(row.value)}`).join('; ')}">${ref ? `<rect x="${left}" y="${y(ref[1])}" width="${right - left}" height="${y(ref[0]) - y(ref[1])}" rx="4" class="chart-ref"/>` : ''}${ticks.map((tick) => `<path d="M${left} ${y(tick)}H${right}" class="chart-grid" stroke-dasharray="3 4"/><text x="1" y="${y(tick) + 3}">${fmt(Number(tick.toPrecision(3)))}</text>`).join('')}${coord.length > 1 ? `<polyline points="${coord.map((pair) => pair.join(',')).join(' ')}" fill="none" class="chart-line" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}${dots}${labels.map((i) => `<text x="${coord[i][0]}" y="153" text-anchor="${coord.length === 1 || i !== 0 && i !== coord.length - 1 ? 'middle' : i === 0 ? 'start' : 'end'}">${dateText(ordered[i].doc.date)}</text>`).join('')}</svg>`;
}

function markerPage(key) {
  const marker = markers[key];
  const data = series(key);
  const comparable = data.filter(({ doc, row }) => doc.date && !row.incomparable);
  const recent = comparable[0];
  const threshold = new Date(demoToday);
  threshold.setUTCMonth(threshold.getUTCMonth() - Number(state.period === 'all' ? 0 : state.period));
  const filtered = comparable.filter(({ doc }) => state.period === 'all' || Date.parse(doc.date) >= threshold.getTime());
  const ref = recent ? refOf(recent.row) : null;
  const others = data.filter(({ doc, row }) => !doc.date || row.incomparable);
  const stale = data.find(({ doc }) => state.updated[doc.id]?.stale);
  const historyRow = ({ doc, row }) => `<div class="history-row">${link(`report/${doc.id}`, `<span><strong>${dateText(doc.date, !!doc.date && doc.date.slice(0,4) !== '2026')}</strong><small>${doc.source}${row.incomparable ? ' · Другие единицы' : ''}</small></span><b>${fmt(row.value)} ${unitOf(row)}</b>${icon('chevron', 16)}`, 'history-link')}${action('edit', `<span class="sr-only">Изменить измерение</span>${uiIcon('edit')}`, 'icon-button', `${doc.id}/${key}`)}${!doc.date ? action('set-date', 'Указать дату', 'text-button', doc.id) : ''}</div>`;
  return `${titleBar('Биомаркер', 'labs')}<div class="content medical-islands"><section class="medical-island medical-copy marker-head"><h2>${marker.name}${key === 'tsh' ? ' (ТТГ)' : ''}</h2><p class="marker-patient">Пациент · ${escape(profiles[state.patient].full)}</p>${recent ? `<div class="big-number">${fmt(recent.row.value)} <small>${unitOf(recent.row)}</small></div>${badge(...stateOf(recent.row))}<p>${dateText(recent.doc.date)} · ${recent.doc.source}</p>${ref ? `<div class="ref-line"><span>Норма лаборатории</span><strong>${fmt(ref[0])}–${fmt(ref[1])} ${unitOf(recent.row)}</strong></div>` : ''}` : '<p>Нет измерений с датой и сопоставимыми единицами.</p>'}</section><section class="medical-island medical-copy graph-card"><h2>Динамика</h2><div class="segmented" aria-label="Период динамики">${[['6', '6 месяцев'], ['12', '1 год'], ['all', 'Всё время']].map(([id, label]) => action('period', label, state.period === id ? 'selected' : '', id)).join('')}</div>${chart(filtered, ref)}${ref && filtered.length ? '<div class="chart-legend"><i></i> Норма лаборатории из последнего бланка</div>' : ''}</section><section class="medical-island medical-history">${sectionHead('История измерений')}${filtered.length ? filtered.map(historyRow).join('') : '<p class="panel-note">В этом периоде нет измерений.</p>'}</section>${others.length ? `<section class="medical-island medical-history">${sectionHead('Вне графика')}${others.map(historyRow).join('')}</section>` : ''}<div class="medical-island medical-copy"><h2>Что показывает</h2><p>${marker.about}</p></div>
    ${recent ? markerComment(key, recent, comparable, stale) : ''}
    </div>${recent ? discussAction('marker/' + key) : ''}`;
}

function findMedicalDocument(id) {
  return medicalFiles().find(doc => doc.id === id);
}

function collection(key) {
  const entries = medicalFiles().filter(doc => doc.category === key && doc.patient === state.patient);
  return `${titleBar(medicalCollections[key].title, 'medcard')}<div class="content medical-islands">${entries.length ? `<div class="medical-island medical-list">${entries.map((doc) => fileRow(`document/${doc.id}`, escape(doc.title), `${dateText(doc.date)} · ${doc.source}`, 'file')).join('')}</div>` : empty('Здесь пока пусто', 'Документы появятся в профиле этого пациента.')}</div>${sectionAdd('add-medical-document', key, `Добавить: ${medicalCollections[key].label.toLocaleLowerCase('ru')}`)}`;
}

function documentPage(doc, id, original = false) {
  const back = original ? `document/${id}` : `collection/${doc.category}`;
  return `${titleBar(original ? 'Исходный документ' : doc.type, back)}<div class="content medical-islands"><div class="medical-island medical-copy"><h2>${escape(doc.title)}</h2><p>${dateText(doc.date, true)} · ${doc.source}</p><p>Пациент · ${escape(profiles[doc.patient].full)}</p>${original ? '<p class="panel-note">Демонстрационный документ</p>' : button(`document/${id}/original`, 'Открыть исходный документ', 'secondary full')}</div>${!original && id === 'telemed' ? `<section class="medical-island medical-copy"><h2>Назначения врача</h2><p>Общий анализ крови, ферритин, антитела к коронавирусу и приём ЛОРа.</p>${action('prescription', 'Собрать корзину анализов', 'feed-action') }${action('prescription-item', 'Записаться к ЛОРу', 'text-button', 'ent')}</section>` : ''}
    ${!original && id === 'outside' ? action('repeat','Записаться повторно', 'feed-action book', doc.appointment) : ''}
    ${!original && doc.appointment ? `<div class="medical-island medical-list">${fileRow(`order/${doc.appointment}`, 'К записи', 'Связанный приём', 'calendar')}</div>` : ''}</div>`;
}

function original(doc) {
  return `${titleBar('Исходный бланк', `report/${doc.id}`)}<div class="content detail-content"><div class="paper"><div class="paper-stamp">ДЕМОНСТРАЦИОННЫЙ БЛАНК</div><h2>${escape(doc.title)}</h2><dl><div><dt>Пациент</dt><dd>${escape(profiles[doc.patient].full)}</dd></div><div><dt>Дата сдачи</dt><dd>${dateText(doc.date, true)}</dd></div><div><dt>Источник</dt><dd>${doc.source}</dd></div></dl><table><thead><tr><th>Биомаркер</th><th>Значение</th></tr></thead><tbody>${doc.rows.map((row) => `<tr><td>${markers[row.key].name}</td><td>${fmt(row.value)} ${unitOf(row)}</td></tr>`).join('')}</tbody></table><p>Образец для прототипа</p></div>${action('print', `${icon('download', 20)} Сохранить бланк`, 'button secondary full')}</div>`;
}

function discussionKey(type, id) {
  return type === 'report' ? `report/${id}` : `marker/${state.patient}/${id}`;
}

function chat(type, id) {
  const context = type === 'report' ? findDoc(id) : markers[id];
  if (!context) return unavailable();
  const dest = type === 'report' ? `report/${id}` : `marker/${id}`;
  const messages = state.chats[discussionKey(type, id)] || [];
  // Copilot style (Figma «Умный поиск. Copilot записи» 731:59001): plain bot text with avatar label, brand user bubbles, grey tag chips, outlined input.
  const bot = (text) => `<div class="message reply"><div class="bot-label"><span class="bot-avatar" aria-hidden="true"></span>ИИ-врач</div><p>${text}</p></div>`;
  return `${titleBar('ИИ-врач', dest)}<div class="content chat copilot">
    <a class="chat-context" href="${href(dest)}">${type === 'report' ? '<span class="row-icon flask">' + flaskIcon(16) + '</span>' : `<span class="chat-context-icon">${icon('sparkle', 20)}</span>`}<span class="chat-context-text"><strong>${escape(context.title || context.name)}</strong><small>Контекст обсуждения</small></span>${uiIcon('chevron')}</a>
    <div class="messages" aria-live="polite">${bot('О чём хотите узнать? Можно спросить о биомаркерах, референсах или динамике.')}${messages.map(({ text, from }) => from === 'user' ? `<div class="message user">${escape(text)}</div>` : bot(escape(text))).join('')}</div>
    ${!messages.length ? `<div class="suggestions">${action('ask', 'Что значит референс?', 'tag', 'Что значит референс?')}${action('ask', 'Как читать динамику?', 'tag', 'Как читать динамику?')}</div>` : action('restart-chat', 'Начать заново', 'tag chat-restart')}
  </div>
  <div class="chat-dock"><form id="chat-form" class="chat-form"><input name="prompt" autocomplete="off" required placeholder="Спросить ИИ-врача..." aria-label="Сообщение"><button type="submit" class="chat-send" aria-label="Отправить">${icon('send', 24)}</button></form><small class="chat-note">ИИ-врач объясняет результаты, а не ставит диагноз · демо, ответы подготовлены заранее</small></div>`;
}

const outerPages = { online: ['Онлайн-консультации', 'Предстоящие консультации', 'online'], tracker: ['Трекер здоровья', 'Биомаркеры и динамика', 'trend'], profile: ['Профиль', 'Профили пациентов', 'person'] };
function outerPage(key) {
  const [title, heading, glyph] = outerPages[key];
  return `<header class="main-head outside-head"><h1>${title}</h1></header><div class="content detail-content"><div class="panel padded"><div class="glyph mint">${icon(glyph)}</div><h2>${heading}</h2>${key === 'profile' ? action('patient', 'Выбрать пациента', 'button secondary full') : ''}</div><div class="panel list-panel">${fileRow('records', 'Мои записи', 'Записи, документы и результаты', 'calendar')}</div></div>`;
}
function unavailable() {
  return `${titleBar('Мои записи', 'records')}<div class="content detail-content">${empty('Экран недоступен', 'Вернитесь к списку записей.')}${button('records', 'К записям', 'secondary full')}</div>`;
}

function render(move = false) {
  const previousPatientScroll = screen.querySelector('.patient-chips')?.scrollLeft ?? 0;
  const [page, id, sub] = route();
  const record = page === 'order' ? findOrder(id) : ['report', 'original'].includes(page) ? findDoc(id) : null;
  const medicalDocument = page === 'document' ? findMedicalDocument(id) : null;
  const selectedPatient = page === 'medcard' && Object.hasOwn(profiles, id) ? id : null;
  const patient = selectedPatient || (page === 'order' ? null : record?.patient) || medicalDocument?.patient;
  if (patient && patient !== state.patient) { state.patient = patient; persist(); }
  const views = {
    home: homePage, records, medcard, labs, diary, diaries: diary, about: aboutPage,
    order: () => record ? orderPage(record) : unavailable(),
    report: () => record ? reportPage(record) : unavailable(),
    original: () => record ? original(record) : unavailable(),
    marker: () => markers[id] ? markerPage(id) : unavailable(),
    collection: () => Object.hasOwn(medicalCollections, id) ? collection(id) : unavailable(),
    document: () => medicalDocument ? documentPage(medicalDocument, id, sub === 'original') : unavailable(),
    chat: () => chat(id, sub),
  };
  const root = ['home', 'records', 'medcard', ...Object.keys(outerPages)].includes(page);
  tabbar.hidden = !root;
  shell.classList.toggle('has-tabbar', root);
  shell.classList.toggle('has-section-add', ['labs','collection','marker','report'].includes(page));
  shell.classList.toggle('paper-home-active', page === 'home');
  if (root) footer(page === 'medcard' ? 'records' : page);
  screen.innerHTML = views[page]?.() || (outerPages[page] ? outerPage(page) : unavailable());
  const patientChips = screen.querySelector('.patient-chips');
  const activeChip = patientChips?.querySelector('[aria-pressed="true"]');
  if (activeChip) {
    const gutter = parseFloat(getComputedStyle(patientChips).paddingInlineStart);
    const left = activeChip.offsetLeft - gutter;
    const nextChip = activeChip.nextElementSibling;
    const lastChip = nextChip?.matches('.patient-add') ? nextChip : activeChip;
    const right = lastChip.offsetLeft + lastChip.offsetWidth + gutter;
    patientChips.scrollLeft = Math.min(left, Math.max(previousPatientScroll, right - patientChips.clientWidth));
  }
  if (move) { screen.focus({ preventScroll: true }); deviceScroll.scrollTop = 0; }
}

// In-app push (ТЗ: пуши о результатах от клиники и о готовой расшифровке).
function showPush(title, text, dest) {
  document.querySelector('.push')?.remove();
  const push = document.createElement('a');
  push.className = 'push'; push.href = href(dest); push.setAttribute('role', 'status');
  push.innerHTML = `<span class="push-app" aria-hidden="true">${icon('vial', 18)}</span><span><strong>${title}</strong><small>${text}</small></span><time>сейчас</time>`;
  push.addEventListener('click', () => push.remove());
  document.querySelector('.device-scroll').prepend(push);
  setTimeout(() => push.classList.add('leaving'), 4800);
  setTimeout(() => push.remove(), 5200);
}
function showNote(text) {
  notice.textContent = text;
  notice.hidden = false;
  clearTimeout(showNote.timeout);
  showNote.timeout = setTimeout(() => { notice.hidden = true; }, 2800);
}

function openSheet(title, body, data = null) {
  state.sheetData = data;
  sheet.innerHTML = `<div class="sheet-content"><div class="sheet-grabber" aria-hidden="true"></div><header><h2 id="sheet-title">${title}</h2>${action('close', `<span class="sr-only">Закрыть</span>${icon('close', 20)}`, 'circle')}</header>${body}</div>`;
  if (sheet.classList.contains('is-closing')) { clearTimeout(sheetCloseTimer); sheet.classList.remove('is-closing'); }
  if (!sheet.open) sheet.showModal();
}
function profileChoices() {
  return `<div class="profile-choices">${Object.entries(profiles).map(([id, profile]) => action('choose-profile', `${avatar(id)}<span class="profile-choice-name">${escape(profile.full)}${profile.subtitle ? `<small>${escape(profile.subtitle)}</small>` : ''}</span>${id === state.patient ? icon('check', 19) : ''}`, 'profile-choice', id)).join('')}</div>`;
}
function chooseProfile(id) {
  sheet.close();
  if (state.patient === id) return;
  state.patient = id;
  if (route()[0] === 'medcard' && route()[1]) history.replaceState(history.state, '', href('medcard/' + id));
  state.query = '';
  persist();
  render();
  screen.querySelector('.patient-chips [aria-pressed="true"]')?.focus({ preventScroll: true });
}
function openEdit(key, draftValue) {
  const [id, marker] = key.split('/');
  const doc = findDoc(id);
  if (!doc) return;
  const row = rowsOf(doc).find((row) => row.key === marker);
  const field = row ? `<strong>${markers[marker].name}</strong>` : `<label>Биомаркер<select name="marker">${Object.entries(markers).filter(([id]) => !rowsOf(doc).some((entry) => entry.key === id)).map(([id, m]) => `<option value="${id}">${m.name}</option>`).join('')}</select></label>`;
  const value = draftValue ?? (row ? fmt(row.value) : '');
  openSheet(row ? 'Изменить значение' : 'Добавить биомаркер', `<form id="edit-form" class="form-stack">
    <dl class="form-context"><div><dt>Пациент</dt><dd>${escape(profiles[doc.patient].full)}</dd></div><div><dt>Дата сдачи</dt><dd>${dateText(doc.date, true)}</dd></div></dl>
    ${field}
    <label>Значение${row ? `, ${unitOf(row)}` : ''}<input name="value" inputmode="decimal" value="${escape(value)}" required placeholder="0,00" pattern="[0-9]+([.,][0-9]+)?"></label>
    ${row ? `<a href="${href(`original/${id}`)}" class="text-button" data-verify-edit>${icon('file', 18)} Сверить с бланком</a>` : ''}
    <button class="button primary full" type="submit">Сохранить</button>
    ${row ? action('remove-value', 'Удалить значение', 'button quiet danger full', key) : ''}
  </form>`, { id, marker });
}
function patientSelect(patient = state.patient) {
  const options = Object.entries(profiles).map(([id, profile]) => `<option value="${escape(id)}" ${patient === id ? 'selected' : ''}>${escape(profile.full)}</option>`).join('');
  return `<label>Пациент<select name="patient">${options}</select></label>`;
}

function addMedicalItem() {
  const option = (handler, label, glyph, key) => action(handler,
    `<span class="glyph ${glyph === 'vial' ? 'lab' : 'soft'}">${icon(glyph, 22)}</span><span>${label}</span>${icon('chevron', 20)}`,
    'sheet-option medcard-option', key);
  const documentOptions = Object.entries(medicalCollections).map(([key, { label, glyph }]) => option('add-medical-document', label, glyph, key)).join('');
  openSheet('Что добавить?', `<div class="sheet-options">${option('upload', 'Анализ', 'vial')}${documentOptions}</div>`);
}

function addMedicalDocument(category) {
  const { label, glyph } = medicalCollections[category];
  openSheet(label, `<form id="medical-document-form" class="form-stack">${patientSelect()}<div class="upload-preview">${icon(glyph, 23)}<div><strong>${documents[category].title}</strong><small>Демонстрационный файл</small></div></div><button class="button primary full" type="submit">Добавить</button></form>`, { category });
}

function uploadForm(replace, source) {
  const old = findDoc(replace);
  const [page, id] = route();
  const orderPatient = page === 'order' ? findOrder(id)?.patient : undefined;
  const patient = old ? `<dl class="form-context"><div><dt>Пациент</dt><dd>${escape(profiles[old.patient].full)}</dd></div></dl>` : patientSelect(orderPatient);
  openSheet(old ? 'Заменить файл' : 'Проверьте пациента', `<form id="upload-form" class="form-stack">
    <p>${old ? 'Новый бланк сохранится в этом результате.' : 'Результат добавится в Медкарту выбранного пациента.'}</p>
    ${patient}
    <div class="upload-preview">${icon(source === 'photo' ? 'image' : 'file', 23)}<div><strong>${source === 'photo' ? 'Фото результата' : 'Демонстрационный бланк'}</strong><small>Будут использованы данные примера</small></div></div>
    ${privacyInformer()}
    <label>Сценарий расшифровки<select name="outcome"><option value="ready">Читаемый бланк</option><option value="error">Нечитаемый бланк</option>${old ? '' : '<option value="duplicate">Бланк уже пришёл из лаборатории</option>'}</select></label>
    <button class="button primary full" type="submit">${old ? 'Заменить файл' : 'Добавить анализ'}</button>
  </form>`, { replace, source });
}
function recordMessage(text) {
  if (!text.trim()) return;
  const [, type, id] = route();
  const messages = state.chats[discussionKey(type, id)] ??= [];
  messages.push({ text: text.trim(), from: 'user' }, { text: /референс/i.test(text) ? 'Референс — диапазон из бланка лаборатории. В карточке биомаркера видны его границы и источник.' : 'В динамике собраны измерения с датой и сопоставимыми единицами. Из любой точки истории можно открыть бланк, из которого взято значение.', from: 'reply' });
  persist();
  render();
  document.querySelector('#chat-form input').focus();
  document.querySelector('#chat-form').scrollIntoView({ block: 'nearest' });
}
function setOrder(id, values) {
  state.orders[id] = { ...state.orders[id], ...values };
  persist();
  sheet.close();
  render();
}
function chooseSlot(item, heading = 'Повторная запись') {
  if (!item || item.bookable === false) return;
  const options = [['2026-12-05', '10:00'], ['2026-12-05', '14:30'], ['2026-12-09', '12:00']];
  const free = options.filter(([date, time]) => !state.bookings.some(b => {
    const current = findOrder(b.id);
    return current?.group === 'upcoming' && current.date === date && current.time === time && current.patient === item.patient;
  }));
  const provider = [item.doctor, item.place].filter(Boolean).join(' · ');
  const title = item.type === 'lab' && item.tests ? item.tests.join(', ') : item.listTitle || item.title;
  openSheet(heading, `<form id="booking-form" class="form-stack">
    <strong>${escape(title)}</strong><p>${escape(provider)}</p>
    <p>Пациент · ${escape(profiles[item.patient].full)}</p>
    ${free.length ? `<div class="sheet-options">${free.map(([date, time]) => `<label class="sheet-option"><span>${dateText(date)} в ${time}</span><input type="radio" name="slot" value="${date}/${time}" required></label>`).join('')}</div>
    <small>Демонстрация. Заявка не уйдёт в клинику.</small><button class="button primary full" type="submit">Подтвердить запись</button>` : '<p>Свободных мест пока нет.</p>'}
  </form>`, { item });
}

const prescribedTests = [
  { title: 'Общий анализ крови', price: 690 },
  { title: 'Ферритин', price: 600 },
  { title: 'Антитела к коронавирусу, IgG', price: null },
];
const prescriptionRows = tests => `<div class="presc-list">${tests.map(({ title, price }) => `<div class="presc-row${price ? '' : ' unavailable'}">
    ${icon(price ? 'check' : 'alert', 18)}<span><strong>${title}</strong><small>${price ? 'Лаборатория «Город», 1,3 км' : 'В городе нет онлайн-записи'}</small></span><b>${price ? `${fmt(price)} ₽` : '—'}</b>
  </div>`).join('')}</div>`;
const testTotal = tests => tests.reduce((price, test) => price + (test.price || 0), 0);

const actions = {
  close: () => sheet.close(),
  preparation: (id) => {
    const order = findOrder(id);
    if (order?.type !== 'lab') return;
    openSheet('Подготовка к анализам', `${preparationContent(order.tests, icon, escape)}
      <div class="button-stack preparation-actions">${action('close', 'Понятно', 'button primary large full')}</div>`);
  },
  'about-section': (title) => showNote(`Раздел «${title}» в прототипе не заполняется`),
  patient: () => openSheet('Выберите пациента', profileChoices()),
  'choose-profile': chooseProfile,
  'add-profile': () => {
    openSheet('Добавить пациента', `<form id="add-profile-form" class="form-stack"><label>Имя<input name="name" autocomplete="off" maxlength="60" pattern=".*\\S.*" required autofocus></label><button class="button primary full" type="submit">Добавить</button></form>`);
    sheet.querySelector('[name="name"]').focus();
  },
  'record-filters': () => {
    const patients = Object.entries(profiles).map(([id, profile]) => [id, id === 'self' ? `${profile.full} (Я)` : profile.name]);
    const groups = [
      ['Пациенты', 'record-patient', patients, state.recordPatients],
      ['События', 'record-type', recordTypes, state.recordKinds],
      ['Статусы', 'record-status', recordStatuses, state.recordStatuses],
    ].map(([title, name, options, selected]) => {
      const rows = options.map(([value, label]) =>
        `<label class="sheet-option"><span>${escape(label)}</span><input type="checkbox" name="${name}" value="${escape(value)}"${selected.includes(value) ? ' checked' : ''}></label>`).join('');
      return `<fieldset class="sheet-options"><legend>${title}</legend>${rows}</fieldset>`;
    }).join('');
    openSheet('Фильтры', `<form id="record-filter-form" class="record-filter-form">
      ${groups}
      <div class="record-filter-actions">
        <button type="submit" class="button primary full">Применить</button>
        ${action('clear-record-filters', 'Сбросить', 'text-button record-filter-reset')}
      </div>
    </form>`);
  },
  'toggle-search': () => {
    state.searchOpen = !state.searchOpen;
    state.recordQuery = '';
    render(true);
    screen.querySelector(state.searchOpen ? '#record-search' : '[data-action="toggle-search"]').focus({ preventScroll: true });
  },
  'record-scope': scope => {
    state.recordScope = state.recordScope === scope ? '' : scope;
    render(true);
    screen.querySelector(`[data-action="record-scope"][data-value="${scope}"]`).focus({ preventScroll: true });
  },
  'show-upcoming': () => { state.recordScope = ''; render(true); },
  'clear-all': () => { Object.assign(state, initialFeed('A', 'records')); render(true); },
  'clear-options': () => {
    Object.assign(state, { recordPatients: [], recordStatuses: [], recordKinds: [] });
    render(true);
  },
  jump: id => {
    const target = document.getElementById(id);
    if (!target) return;
    const top = target.getBoundingClientRect().top - screen.querySelector('.timeline-head').getBoundingClientRect().bottom;
    deviceScroll.scrollBy({ top, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
  },
  'diary-add': kind => {
    const type = diaryTypes[kind];
    const fields = kind !== 'pressure'
      ? `<label>${type.title}, ${type.unit}<input type="number" step="0.1" min="0.1" name="value" required inputmode="decimal"></label>`
      : '<label>Верхнее, мм рт. ст.<input type="number" min="1" name="value" required inputmode="numeric"></label><label>Нижнее, мм рт. ст.<input type="number" min="1" name="lower" required inputmode="numeric"></label>';
    openSheet(type.title, `<form id="diary-form" class="form-stack">
      <p>${escape(profiles[state.patient].full)} · Только для примера</p>
      <label>Дата<input type="date" name="date" required value="2026-12-04" max="2026-12-04"></label>
      ${fields}<button type="submit" class="button primary full">Сохранить</button>
    </form>`, { kind });
  },
  'find-provider': id => {
    const item = findOrder(id);
    openSheet('Поиск врача', `<p>${escape(item.place)} не принимает онлайн-записи. Можно выбрать другую клинику.</p>${action('upsell-book', `${item.specialty} · Выбрать время`, 'button secondary full', item.specialty)}`);
  },
  repeat: id => chooseSlot(findOrder(id)),
  'clear-record-filters': () => {
    for (const option of sheet.querySelectorAll('#record-filter-form input:checked')) option.checked = false;
  },
  'report-order': (id) => { state.reportOrder = id; render(); document.querySelector(`[data-action="report-order"][data-value="${id}"]`).focus({preventScroll:true}); },
  'lab-mode': (id) => { state.listMode = id; render(); document.querySelector(`[data-action="lab-mode"][data-value="${id}"]`).focus({preventScroll:true}); },
  period: (id) => { state.period = id; render(); document.querySelector(`[data-action="period"][data-value="${id}"]`).focus({preventScroll:true}); },
  'add-medical-item': addMedicalItem,
  'add-medical-document': addMedicalDocument,
  upload: (id) => openSheet(id ? 'Заменить файл' : 'Добавить анализ', `<p>${id ? 'Выберите новый бланк.' : 'Выберите, откуда добавить результат.'}</p><div class="sheet-options">${action('upload-source', `${icon('file', 24)} <span>Выбрать файл</span>${uiIcon('chevron')}`, 'sheet-option', `file/${id}`)}${action('upload-source', `${icon('image', 24)} <span>Добавить фото</span>${uiIcon('chevron')}`, 'sheet-option', `photo/${id}`)}</div>${uploadFormats}`),
  'upload-anyway': (key) => {
    const [patient, twinId] = key.split('/'); const twin = findDoc(twinId);
    const id = `upload-${Date.now()}`;
    state.uploaded.push({ id, patient, title: 'Анализы · ручная загрузка', date: '2026-12-04', source: 'Ручная загрузка', status: 'ready', rows: twin.rows, duplicateOf: twin.id });
    persist(); sheet.close(); navigate(href(`report/${id}`));
  },
  discussion: subject => openSheet('Обсудить результат', `<div class="button-stack">${action('upsell-chat', 'С врачом онлайн', 'button order-cta telemed', subject)}${button('chat/' + subject, 'С ИИ-врачом', 'secondary full')}</div>`),
  'upsell-chat': (subject) => {
    const chat = pastTelemed();
    const attached = `<div class="informer">${icon('file', 20)}<p>${subject.startsWith('marker/') ? `${markers[subject.split('/')[1]].name}: динамика за всё время` : escape(findDoc(subject.split('/')[1])?.title || 'Результаты')}</p></div>`;
    if (chat) return openSheet('Продолжить чат с врачом', `<p>Вернём вас в чат с врачом, у которого вы были ${dateText(chat.date)}: ${escape(chat.doctor)}, ${chat.specialty.toLocaleLowerCase('ru')}. Результаты приложим к первому сообщению.</p>${attached}<div class="sheet-actions">${action('upsell-done', 'Перейти в чат', 'button order-cta telemed', 'Чат открыт, результаты приложены')}</div>`);
    openSheet('Обсудить с врачом онлайн', `<p>Врач посмотрит результаты и ответит в чате в течение 15 минут. Результаты приложим автоматически.</p>${attached}
      <div class="plan-options">${action('upsell-done', '<span><strong>Разовая консультация</strong><small>Один врач, чат 24 часа</small></span><b>1 290 ₽</b>', 'plan-option', 'Оплата разовой консультации')}${action('upsell-done', '<span><strong>Подписка на онлайн-врачей</strong><small>Консультации без ограничений, любые специалисты</small></span><b>Подробнее</b>', 'plan-option', 'Открываем подписку')}</div>`);
  },
  'upsell-book': (specialist) => openSheet(`Запись: ${specialist}`, `<p>Ближайшие окна в клиниках рядом. Результаты анализов врач увидит в вашей Медкарте.</p><div class="slot-row">${['Сегодня, 18:30', 'Завтра, 10:00', 'Завтра, 16:15'].map((slot) => action('upsell-done', slot, 'tag', `Заявка отправлена: ${slot}`)).join('')}</div><div class="sheet-actions">${action('upsell-done', 'Все врачи и клиники', 'button order-cta tint', 'Открываем каталог врачей')}</div>`),
  'repeat-plan': (key) => openSheet('Сдавать регулярно', `<p>Напомним пересдать ${markers[key].short} и сохраним корзину с этим анализом, чтобы записаться в 2 касания.</p><div class="sheet-options">${[['3', 'Раз в 3 месяца'], ['6', 'Раз в полгода'], ['12', 'Раз в год']].map(([m, label]) => action('upsell-done', `<span>${label}</span>${uiIcon('chevron')}`, 'sheet-option', `Напомним сдать ${markers[key].short} через ${m} мес. Корзина сохранена`)).join('')}</div>`),
  'upsell-done': (text) => { sheet.close(); showNote(text); },
  'demo-results': (id) => {
    const item = findOrder(id);
    const docId = `${id}-doc`;
    if (!state.uploaded.some((doc) => doc.id === docId)) state.uploaded.push({ id: docId, patient: item.patient, date: '2026-12-04', source: item.place, title: `Анализы от ${dateText('2026-12-04')}`, appointment: id, status: 'processing', readyAt: Date.now() + 6000, rows: [{ key: 'tsh', value: 4.31 }, { key: 'hb', value: 126 }, { key: 'wbc', value: 5.4 }] });
    setOrder(id, { group: 'history', status: 'Результаты готовы', doc: docId, date: '2026-12-04' });
    showPush('Пришли результаты анализов', `${item.place} прислала бланк. Расшифровываем`, `order/${id}`);
    setTimeout(() => {
      if (['records', 'order', 'report', 'labs', 'medcard'].includes(route()[0])) render();
      showPush('Расшифровка готова', 'ТТГ выше нормы. Посмотрите комментарий ИИ-врача', `report/${docId}`);
    }, 6000);
  },
  prescription: () => {
    const source = route()[0] === 'document' ? '' : link('document/telemed', 'Открыть заключение врача', 'text-button');
    openSheet('Анализы по назначению', `<p>Терапевт Марина Владимировна Соколова · 18 ноября</p>${source}
      ${prescriptionRows(prescribedTests)}
      <div class="informer">${icon('info', 20)}<p>В корзину попадут два анализа из трёх. Недоступный анализ останется в назначениях врача.</p></div>
      <div class="sheet-actions">${action('cart', `Добавить в корзину · ${fmt(testTotal(prescribedTests))} ₽`, 'button order-cta tint', 'all')}</div>`);
  },
  cart: kind => {
    const items = prescribedTests.filter((test, index) => test.price && (kind === 'all' || index === 0));
    openSheet('Корзина анализов', `<p>Пациент · ${escape(profiles.self.full)}</p>
      ${prescriptionRows(items)}
      <p>Примерный проспект, 12 · Забор до 19:30</p>
      ${action('lab-slot', `Выбрать время · ${fmt(testTotal(items))} ₽`, 'feed-action book')}`, { items });
  },
  'lab-slot': () => {
    const { items } = state.sheetData;
    chooseSlot({
      type: 'lab', title: 'Заказ анализов', patient: 'self', tests: items.map(test => test.title),
      price: testTotal(items), place: 'Лаборатория «Город»', address: 'Примерный проспект, 12',
      landmark: 'Северная · 1,3 км', collectionUntil: '19:30',
    }, 'Запись на анализы');
  },
  'prescription-item': key => key === 'ent'
    ? chooseSlot({ type: 'doctor', title: 'Приём ЛОРа', patient: 'self', specialty: 'Оториноларинголог', place: 'Клиника «Север»', address: 'Примерный проспект, 8', price: 3000 }, 'Приём ЛОРа')
    : actions.cart('cbc'),
  'upload-source': (key) => { const [source, id] = key.split('/'); uploadForm(id, source); },
  'finish-demo': (id) => { const doc = findDoc(id); state.updated[id] = { ...state.updated[id], status: doc.outcome || 'ready' }; persist(); render(); },
  'edit-menu': (id) => { const doc = findDoc(id); const rows = rowsOf(doc); openSheet('Биомаркеры', `<div class="profile-choices">${rows.map((row) => action('edit', `<span>${markers[row.key].name}<small>${fmt(row.value)} ${unitOf(row)}</small></span>${icon('edit', 18)}`, 'profile-choice edit-choice', `${id}/${row.key}`)).join('')}</div>${rows.length < Object.keys(markers).length ? action('edit', `${icon('plus', 18)} Добавить биомаркер`, 'button secondary full', `${id}/`) : ''}`); },
  edit: openEdit,
  'remove-value': (key) => { const [id, marker] = key.split('/'); openSheet('Удалить значение?', `<p>Оно исчезнет из результата и динамики. Бланк сохранится.</p>${action('do-remove', 'Удалить значение', 'button secondary danger full', `${id}/${marker}`)}`); },
  'do-remove': (key) => { const [id, marker] = key.split('/'); changeValue(id, marker, null); showNote('Значение удалено'); },
  'refresh-ai': (id) => { state.updated[id] = { ...state.updated[id], stale: false }; persist(); render(); showNote('Комментарий обновлён'); },
  'set-date': (id) => openSheet('Дата сдачи', `<form id="date-form" class="form-stack"><label>Дата сдачи<input name="date" type="date" max="2026-12-04" required value="${findDoc(id).date}"></label><button class="button primary full" type="submit">Сохранить</button></form>`, { id }),
  confirm: (id) => openSheet('Статус заявки', `<p>Заявка отправлена в клинику. После подтверждения по телефону запись появится в предстоящих.</p>${action('do-confirm', 'Подтверждение получено', 'button primary full', id)}`),
  'do-confirm': (id) => { setOrder(id, { group: 'upcoming', status: 'Подтверждена' }); showNote('Запись подтверждена'); },
  'cancel-order': (id) => openSheet('Отменить запись?', `<p>Запись переместится в историю.</p>${action('do-cancel', 'Отменить запись', 'button secondary danger full', id)}`),
  'do-cancel': (id) => { setOrder(id, { group: 'history', status: 'Отменена' }); showNote('Запись отменена'); },
  'manage-order': (id) => openSheet('Управление записью', `<div class="button-stack">${action('reschedule', 'Перенести запись', 'button secondary full', id)}${action('cancel-order', 'Отменить запись', 'button quiet danger full', id)}</div>`),
  'order-clinician': (id) => {
    const item = findOrder(id);
    openSheet('Врач', `<p>${item.doctor || item.specialty || item.title}</p><p>${item.specialty || appointmentType[item.type]} · ${item.place}</p>`);
  },
  'order-phone': (id) => openSheet('Телефон клиники', `<p>${findOrder(id).phone}</p><p>Демонстрационный номер</p>`),
  'order-support': () => openSheet('Поддержка', '<p>В приложении здесь открывается чат поддержки по заказу.</p>'),
  'copy-order': async (id) => {
    const reference = recordId(findOrder(id));
    try { await navigator.clipboard.writeText(reference); showNote('Номер записи скопирован'); }
    catch { openSheet('Номер записи', `<p>${reference}</p>`); }
  },
  'attach-visit': (id) => openSheet('Добавить документ', `<p>К записи можно прикрепить изображение в JPEG или PNG.</p>${action('add-visit-sample', 'Добавить пример документа', 'button secondary full', id)}`),
  'add-visit-sample': (id) => { setOrder(id, { attachment: true }); showNote('Пример документа добавлен'); },
  'view-visit-sample': () => openSheet('Пример документа', '<p>Демонстрационное вложение к записи.</p>'),
  reschedule: (id) => openSheet('Перенос записи', `<form id="reschedule-form" class="form-stack"><label>Новая дата<input name="date" type="date" min="2026-12-05" value="${findOrder(id).date}" required></label><label>Время<input name="time" type="time" value="${findOrder(id).time}" required></label><button class="button primary full" type="submit">Сохранить</button></form>`, { id }),
  directions: (id) => openSheet('Адрес клиники', `<p>${findOrder(id).place} · ${findOrder(id).address || 'Примерный проспект, 8'}</p><p>Демонстрационный адрес</p>`),
  'join-online': (id) => openSheet('Онлайн-консультация', `<p>Начало ${dateText(findOrder(id).date)} в ${findOrder(id).time}.</p><p>Это демонстрация входа в консультацию.</p>`),
  'demo-search': () => openSheet('Поиск', '<p>Поиск врачей и клиник находится за пределами этого прототипа.</p>'),
  ask: recordMessage,
  'restart-chat': () => openSheet('Начать обсуждение заново?', `<p>Сообщения в этом обсуждении будут удалены.</p>${action('reset-chat', 'Начать заново', 'button secondary full')}`),
  'reset-chat': () => {
    const [, type, id] = route();
    delete state.chats[discussionKey(type, id)];
    persist();
    sheet.close();
    render();
    document.querySelector('#chat-form input').focus();
  },
  print: () => window.print(),
};

function changeValue(id, marker, value) {
  state.edited[id] = { ...state.edited[id], [marker]: value };
  state.updated[id] = { ...state.updated[id], stale: true };
  persist();
  sheet.close();
  render();
}

history.scrollRestoration = 'manual';

const linksTo = (destination) => [...screen.querySelectorAll('a[href]')].filter((link) => link.getAttribute('href') === destination);

function showRoute() {
  if (sheet.open) sheet.close();
  const { view, editDraft } = history.state || {};
  if (route()[0] === 'records') Object.assign(state, initialFeed(mode(), entryPoint()));
  if (view) {
    if (route()[0] === 'records') {
      if (view.variant === mode()) {
        Object.assign(state, view.feed);
        state.recordPatients = state.recordPatients.filter(id => profiles[id]);
      }
    } else {
      const { patient, query, listMode } = view;
      Object.assign(state, { patient: profiles[patient] ? patient : 'self', query, listMode });
    }
  }
  render(true);
  if (view) {
    const source = linksTo(view.focusHref)[view.focusIndex];
    source?.focus({ preventScroll: true });
    deviceScroll.scrollTop = view.scrollY;
  }
  if (editDraft) {
    const { editDraft: draft, ...entry } = history.state;
    history.replaceState(entry, '');
    openEdit(draft.key, draft.value);
    sheet.querySelector('#edit-form [name="value"]')?.focus({ preventScroll: true });
  }
}

function navigate(hash, anchor) {
  const entry = { ...history.state };
  if (['home', 'records', 'medcard', 'labs', 'marker'].includes(route()[0])) {
    const { patient, query, listMode } = state;
    const feed = Object.fromEntries(Object.keys(initialFeed(mode(), entryPoint())).map(key => [key, state[key]]));
    const focusHref = anchor?.getAttribute('href');
    entry.view = { patient, feed, variant: mode(), query, listMode, scrollY: deviceScroll.scrollTop, focusHref, focusIndex: linksTo(focusHref).indexOf(anchor) };
  }
  if (anchor?.hasAttribute('data-verify-edit')) {
    const { id, marker } = state.sheetData;
    entry.editDraft = { key: `${id}/${marker}`, value: document.querySelector('#edit-form [name="value"]').value };
  }
  history.replaceState(entry, '');
  history.pushState({ prototype: true }, '', hash);
  showRoute();
}

window.addEventListener('hashchange', showRoute);

document.addEventListener('click', (event) => {
  const control = event.target.closest('[data-action]');
  if (control) {
    if (control.getAttribute('aria-haspopup') === 'dialog') control.focus({ preventScroll: true });
    actions[control.dataset.action]?.(control.dataset.value || '');
  }
  const back = event.target.closest('[data-back]');
  if (back && history.state?.prototype) { event.preventDefault(); history.back(); }
  const anchor = event.target.closest('a[href^="#/"]:not([data-back])');
  if (anchor?.hash === '#/records' && anchor.hash === location.hash && tabbar.contains(anchor)) {
    event.preventDefault();
    Object.assign(state, initialFeed(mode(), 'records'));
    render(true);
  }
  if (anchor && !event.defaultPrevented && !event.metaKey && !event.ctrlKey && anchor.hash !== location.hash) {
    event.preventDefault();
    navigate(anchor.hash, anchor);
  }
  if (anchor && sheet.contains(anchor) && sheet.open) sheet.close();
  if (event.target === sheet) sheet.close();
});

document.addEventListener('input', (event) => {
  if (event.target.id === 'record-search') {
    state.recordQuery = event.target.value;
    document.getElementById('record-list').innerHTML = recordList();
    deviceScroll.scrollTop = 0;
  }
  if (event.target.id === 'lab-search') { state.query = event.target.value; document.querySelector('#lab-list').innerHTML = labRows(); }
});

document.addEventListener('submit', (event) => {
  const { id } = event.target;
  if (!['booking-form', 'diary-form', 'record-filter-form', 'add-profile-form', 'chat-form', 'edit-form', 'upload-form', 'medical-document-form', 'date-form', 'reschedule-form'].includes(id)) return;
  event.preventDefault();
  const fields = new FormData(event.target);
  if (id === 'record-filter-form') {
    state.recordKinds = fields.getAll('record-type');
    state.recordPatients = fields.getAll('record-patient');
    state.recordStatuses = fields.getAll('record-status');
    sheet.close();
    render(true);
    screen.querySelector('[data-action="record-filters"]').focus({ preventScroll: true });
    return;
  }
  const data = state.sheetData;
  if (id === 'diary-form') {
    const value = [fields.get('value'), fields.get('lower')].filter(Boolean).join('/');
    state.diary.unshift({ patient: state.patient, kind: data.kind, date: fields.get('date'), value });
    state.diary.sort((a, b) => b.date.localeCompare(a.date));
    persist(); sheet.close(); render();
    return;
  }
  if (id === 'booking-form') {
    const [date, time] = fields.get('slot').split('/');
    const { patient, type, title, listTitle, doctor, specialty, portrait, photo, place, tests, collectionUntil, price, address, landmark } = data.item;
    const booking = {
      id: 'booking-' + Date.now(), patient, type, title, listTitle, doctor, specialty, portrait,
      photo, place, tests, collectionUntil: type === 'lab' ? collectionUntil || '19:30' : undefined,
      price, address, landmark, date, time, group: 'upcoming', status: 'Подтверждена', method: 'Онлайн',
    };
    state.bookings.push(booking);
    persist(); sheet.close(); navigate(href('records'));
    showNote(`Запись добавлена · ${dateText(date)} в ${time}`);
    return;
  }
  if (id === 'add-profile-form') {
    const name = fields.get('name').trim();
    const patientId = `patient-${crypto.getRandomValues(new Uint32Array(2)).join('-')}`;
    const profile = { name, full: name };
    profiles[patientId] = addedProfiles[patientId] = profile;
    chooseProfile(patientId);
    showNote('Пациент добавлен');
    return;
  }
  if (id === 'chat-form') { recordMessage(fields.get('prompt')); return; }
  if (id === 'medical-document-form') {
    const { category } = data;
    const doc = {
      id: `document-${crypto.getRandomValues(new Uint32Array(2)).join('-')}`,
      category,
      patient: fields.get('patient'),
      title: documents[category].title,
      date: new Date(demoToday).toISOString().slice(0, 10),
      source: 'Добавлено вручную',
      type: medicalCollections[category].label,
    };
    state.uploadedDocuments.push(doc);
    persist();
    navigate(href(`document/${doc.id}`));
    return;
  }
  if (id === 'edit-form') {
    const marker = data.marker || fields.get('marker');
    const old = rowsOf(findDoc(data.id)).find((row) => row.key === marker);
    const value = Number(fields.get('value').replace(',', '.'));
    if (!Number.isFinite(value)) return;
    changeValue(data.id, marker, { ...old, key: marker, value, doubt: false });
    showNote('Значение сохранено');
  } else if (id === 'date-form') {
    state.dates[data.id] = fields.get('date');
    persist(); sheet.close(); render(); showNote('Дата сохранена');
  } else if (id === 'reschedule-form') {
    setOrder(data.id, { date: fields.get('date'), time: fields.get('time') });
    showNote('Запись перенесена');
  } else {
    const old = findDoc(data.replace);
    const outcome = fields.get('outcome');
    const rows = [{ key: 'tsh', value: 3.45 }, { key: 'hb', value: 133 }];
    if (old) {
      state.updated[old.id] = { status: 'processing', replacement: { rows, outcome } };
      delete state.edited[old.id];
      persist();
      sheet.close();
      render(true);
      return;
    }
    const patient = fields.get('patient');
    const twin = outcome === 'duplicate' && (docList().find((doc) => doc.patient === patient && doc.source !== 'Ручная загрузка' && doc.status === 'ready'));
    if (twin && !data.force) {
      openSheet('Такой бланк уже есть', `<p>Лаборатория уже прислала этот результат. Повторно добавлять его не нужно.</p><div class="medical-list">${reportRow(twin)}</div>
        <div class="sheet-actions">${button(`report/${twin.id}`, 'Открыть результат', 'primary full')}${action('upload-anyway', 'Всё равно добавить', 'button secondary full', `${patient}/${twin.id}`)}</div>`);
      return;
    }
    const id = `upload-${Date.now()}`;
    state.uploaded.push({ id, patient, title: 'Анализы · ручная загрузка', date: '2026-12-04', source: 'Ручная загрузка', status: twin ? 'ready' : 'processing', outcome: twin ? 'ready' : outcome, rows: twin ? twin.rows : rows, duplicateOf: twin?.id });
    persist();
    navigate(href(`report/${id}`));
  }
});

function syncFamily() {
  syncViewProfiles();
  state.recordPatients = state.recordPatients.filter(id => profiles[id]);
  if (!Object.hasOwn(profiles, state.patient)) { state.patient = 'self'; persist(); }
  if (route()[0] === 'medcard' && route()[1] && !Object.hasOwn(profiles, route()[1])) history.replaceState(history.state, '', href('medcard'));
  render();
  renderDemoPanel();
}
function switchVariant(value) {
  if (!Object.hasOwn(variants, value)) return;
  const url = new URL(location.href);
  url.searchParams.set('variant', value);
  if (route()[0] !== 'records') url.hash = href('records');
  history.replaceState(null, '', url);
  setDemoSheet(false);
  showRoute();
}

const demoScenarios = [
  { id: 'records', title: 'Вход из «Моих записей»', text: 'Ближайшие визиты и история. Поиск по врачу, клинике, услуге и показателю.', go: 'records', match: ['records'] },
  { id: 'from-card', title: 'Вход из Медкарты', text: 'Та же лента с учётом варианта входа из Медкарты.', go: 'records/medcard' },
  { id: 'outside', title: 'Повторный приём', text: 'Заключение из чата с ИИ-врачом. Клиника найдена, можно выбрать время и проверить новую запись в ленте.', go: 'order/outside-visit' },
  { id: 'home', title: 'Врач назначил', text: 'Откройте заключение с Главной и проверьте, какие анализы доступны в вашем городе.', go: 'home', run: 'prescription', cta: 'Открыть назначения' },
  { id: 'lab', title: 'Результаты от лаборатории', text: 'Лаборатория присылает бланк, он сам уходит на расшифровку. Пуш «Пришли результаты», через 6 секунд — «Расшифровка готова».', go: 'order/checkup', run: 'demo-results', value: 'checkup', cta: 'Запустить' },
  { id: 'report', title: 'Анализ и ИИ-комментарий', text: 'Сверьте показатели с бланком и откройте обсуждение результата с врачом.', go: 'report/nov', match: ['report'] },
  { id: 'marker', title: 'Биомаркер и динамика', text: 'ТТГ из всех источников: график с нормой, периоды, история, значения без даты и в других единицах отдельно.', go: 'marker/tsh', match: ['marker'] },
  { id: 'upload', title: 'Загрузка анализа', text: 'Выбор пациента, форматы, информер о приватности. В форме можно выбрать сценарий: читаемый, нечитаемый (остаётся «В обработке») или дубль.', go: 'labs', run: 'upload', cta: 'Добавить анализ', match: ['labs'] },
  { id: 'chat-source', title: 'Анализ из чата с врачом', text: 'Файл, присланный в онлайн-консультации, сам попадает в Медкарту и ссылается на чат.', go: 'report/chat-cbc' },
  { id: 'ai', title: 'ИИ-врач', text: 'Чат в стиле Copilot с контекстом анализа.', go: 'chat/report/nov', match: ['chat'] },
  { id: 'medcard', title: 'Медкарта и семья', text: 'Смените профиль, посмотрите сводку или добавьте измерение в дневник.', go: 'medcard', match: ['medcard', 'collection', 'document'] },
];
function demoPanel() {
  const noSub = localStorage.getItem('medcard-independent-1223-nosub') === '1';
  const [page, id] = route();
  const current = demoScenarios.find((sc) => sc.go === `${page}${id ? `/${id}` : ''}`) || demoScenarios.find((sc) => sc.match?.includes(page));
  const seg = (name, options, value) => `<div class="demo-seg" role="group">${options.map(([v, label]) => `<button type="button" data-demo-mode="${name}" data-value="${v}" aria-pressed="${v === value}">${label}</button>`).join('')}</div>`;
  return `<div class="demo-head"><h2>Сценарии демо</h2><button type="button" class="demo-close" data-demo-close aria-label="Закрыть сценарии">${icon('close', 18)}</button></div>
    <div class="demo-modes">
      <div><span>Лента событий</span>${seg('variant', Object.keys(variants).map(key => [key, key]), mode())}</div>
      <p class="demo-hint">${variants[mode()].label}. Фильтр «С онлайн-записью» показывает события, на которые сейчас можно записаться в приложении.</p>
      <div><span>Пациентов</span>${seg('family', ['1', '2', '3', '4'].map((n) => [n, n]), String(familyCount()))}</div>
      <div><span>Чат с врачом</span>${seg('sub', [['0', 'Был'], ['1', 'Не было']], noSub ? '1' : '0')}</div>
      <div><span>Пациент</span>${seg('patient', Object.entries(profiles).map(([key, p]) => [key, escape(p.full)]), state.patient)}</div>
    </div>
    <p class="demo-hint">Выберите «Не было», чтобы увидеть предложение разовой консультации или подписки.</p>
    <ol class="demo-list">${demoScenarios.map((sc) => `<li class="${sc === current ? 'active' : ''}"><button type="button" data-demo="${sc.id}"><strong>${sc.title}</strong><span>${sc.text}</span><em>${sc.cta || 'Открыть'} →</em></button></li>`).join('')}</ol>
    <button type="button" class="demo-reset" data-demo-reset>Сбросить демо-данные</button>`;
}
const demoAside = document.createElement('aside');
demoAside.className = 'demo-panel';
demoAside.setAttribute('aria-label', 'Сценарии демо');
document.body.append(demoAside);
// Phones and narrow windows: the panel opens as a sheet from a small «Сценарии» button outside the phone UI.
const demoOpen = document.createElement('button');
demoOpen.type = 'button'; demoOpen.className = 'demo-open'; demoOpen.setAttribute('aria-haspopup', 'dialog');
demoOpen.innerHTML = `${icon('sparkle', 14)}<span>Сценарии</span>`;
const demoScrim = document.createElement('div'); demoScrim.className = 'demo-scrim';
document.body.append(demoOpen, demoScrim);
const setDemoSheet = (open) => { document.body.classList.toggle('demo-sheet-open', open); if (open) demoAside.scrollTop = 0; };
demoOpen.addEventListener('click', () => setDemoSheet(true));
demoScrim.addEventListener('click', () => setDemoSheet(false));
document.addEventListener('keydown', (event) => { if (event.key === 'Escape' && document.body.classList.contains('demo-sheet-open')) setDemoSheet(false); });
const renderDemoPanel = () => { demoAside.innerHTML = demoPanel(); };
new MutationObserver(() => renderDemoPanel()).observe(screen, { childList: true });
demoAside.addEventListener('click', (event) => {
  const scenario = demoScenarios.find((sc) => sc.id === event.target.closest('[data-demo]')?.dataset.demo);
  const mode = event.target.closest('[data-demo-mode]');
  if (event.target.closest('[data-demo-close]')) { setDemoSheet(false); return; }
  if (event.target.closest('[data-demo-reset]')) {
    [storageKey, 'medcard-independent-1223-nosub', familyKey].forEach(key => localStorage.removeItem(key));
    history.replaceState(null, '', location.pathname + '#/records');
    location.reload();
    return;
  }
  if (mode?.dataset.demoMode === 'variant') { switchVariant(mode.dataset.value); return; }
  if (mode?.dataset.demoMode === 'family') { localStorage.setItem(familyKey, mode.dataset.value); syncFamily(); showNote(`Пациентов: ${mode.dataset.value}`); return; }
  if (mode?.dataset.demoMode === 'sub') { localStorage.setItem('medcard-independent-1223-nosub', mode.dataset.value); render(); renderDemoPanel(); return; }
  if (mode?.dataset.demoMode === 'patient') { state.patient = mode.dataset.value; persist(); render(); renderDemoPanel(); return; }
  if (!scenario) return;
  setDemoSheet(false);
  if (sheet.open) sheet.close();
  if (scenario.id === 'lab') {
    // replayable: put the order back to «upcoming» before the lab «sends» the blank again
    delete state.orders.checkup; state.uploaded = state.uploaded.filter((doc) => doc.id !== 'checkup-doc'); delete state.updated['checkup-doc']; persist();
  }
  navigate(href(scenario.go));
  if (scenario.run) setTimeout(() => actions[scenario.run](scenario.value || ''), 450);
  renderDemoPanel();
});
document.addEventListener('keydown', (event) => {
  if ((event.key === 'Enter' || event.key === ' ') && event.target.matches?.('[role="button"][data-action]')) { event.preventDefault(); event.target.click(); }
});
if (!location.hash) history.replaceState(null, '', href('records'));
render();
renderDemoPanel();
