import { profiles as demoProfiles, appointments, recordStatuses, markers, reports, documents, diaryTypes, diaries, clinicalNotes, markerGuide } from './prototype-data.js?v=meet-2';
import { preparationContent } from './preparation.js';
import { homeScreen } from './home-screen.js?v=meet-2';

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
const storageKey = 'medcard-prototype-v1';
const saved = (() => { try { return JSON.parse(localStorage.getItem(storageKey)) || {}; } catch { return {}; } })();
const addedProfiles = saved.addedProfiles || {};
const profiles = { ...addedProfiles };
// Scenario panel: a tiny patient avatar on the record card (on by default) and the rarer record statuses.
const cardPatientKey = 'medcard-demo-card-patient';
const statusesKey = 'medcard-demo-all-statuses';
// Demo family size (Artem 2026-12-07): «Пациентов» 1–4 in the scenario panel, default 3.
// Members beyond the count disappear with their records and documents; profiles the user added stay.
const familyKey = 'medcard-demo-family';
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
  patient: Object.hasOwn(profiles, saved.patient) ? saved.patient : 'self', historyPatient: '', recordKinds: [], recordSpecialties: [], recordScopes: [], recordPeriod: '', reportOrder: 'status', onlyOut: false, period: '6', query: '',
  edited: saved.edited || {}, uploaded: saved.uploaded || [], updated: saved.updated || {},
  orders: saved.orders || {}, dates: saved.dates || {}, uploadedDocuments: saved.uploadedDocuments || [],
  chats: saved.chats || {}, diaries: saved.diaries || {}, addedVisits: saved.addedVisits || [], favorites: saved.favorites || { self: ['tsh'] }, sheetData: null,
};

const paths = {
  star: 'm12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8L12 3.5Z',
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
  clip: 'm20 11-8.6 8.6a5 5 0 0 1-7-7L13 4a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.5a1.7 1.7 0 0 1-2.4-2.4l7.9-7.8',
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
const starIcon = '<svg class="icon" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="m6 .8 1.6 3.3 3.6.5-2.6 2.6.6 3.6L6 9.1l-3.2 1.7.6-3.6L.8 4.6l3.6-.5L6 .8Z" fill="currentColor"/></svg>';
const uiIcon = (name) => `<img class="icon ui-icon" src="./assets/ui-${name}.svg" width="24" height="24" alt="">`;
// NP Icons: 24/Outlined/Chevron-Left and 24/Outlined/Plus.
const headerIconPaths = {
  back: 'M14 7L9 12L14 17',
  plus: 'M12 6V12M12 12L12 18M12 12H6M12 12L18 12',
};
const headerIcon = (name) => `<svg class="icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${headerIconPaths[name]}"/></svg>`;
const avatar = (id) => `<img class="avatar" src="./assets/np-avatars/${demoProfiles[id]?.avatar || 'unisex.svg'}" alt="">`;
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
const findDoc = (id) => docList().find((item) => item.id === id);
const findOrder = (id) => {
  const item = [...appointments, ...state.addedVisits].find((order) => order.id === (id === 'request' ? 'clinic-request' : id));
  return item && { ...item, ...state.orders[item.id] };
};
const rowsOf = (doc) => Object.entries({ ...Object.fromEntries(doc.rows.map((row) => [row.key, row])), ...state.edited[doc.id] }).map(([key, row]) => typeof row === 'number' ? { key, value: row } : row).filter(Boolean);
// `range: null` = the patient typed the value in and the blank had no norm.
const refOf = (row) => row.incomparable || row.range === null ? null : row.range || markers[row.key].range;
const unitOf = (row) => row.unit || markers[row.key].unit;
const stateOf = (row) => { const ref = refOf(row); return !ref ? ['Нет нормы', 'neutral'] : row.value < ref[0] ? ['Ниже нормы', 'warn'] : row.value > ref[1] ? ['Выше нормы', 'warn'] : ['В норме', 'good']; };
const patientDocs = (patient = state.patient) => docList().reverse().filter((doc) => doc.patient === patient).sort((a, b) => b.date.localeCompare(a.date));
// ТЗ: статусы «В обработке» и «Готово»; при ошибке расшифровка перезапускается сама, статус не меняется.
const statusMap = { ready: ['Готово', 'good'], processing: ['В обработке', 'pending'], error: ['В обработке', 'pending'] };

function persist() {
  try { localStorage.setItem(storageKey, JSON.stringify({ patient: state.patient, addedProfiles, edited: state.edited, uploaded: state.uploaded, updated: state.updated, orders: state.orders, dates: state.dates, uploadedDocuments: state.uploadedDocuments, chats: state.chats, diaries: state.diaries, addedVisits: state.addedVisits, favorites: state.favorites })); } catch { /* The current session still works. */ }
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

// «История посещений» starts with «Все», «Медданные» always belongs to one person; the two choices do not affect each other (sync 23 December).
function patientChipRow(section) {
  const history = section === 'records';
  const people = Object.entries(profiles);
  if (history && people.length === 1) return '';
  const current = history ? state.historyPatient : state.patient;
  const name = history ? 'history-patient' : 'choose-profile';
  const all = history ? `<button type="button" class="patient-chip patient-all" aria-pressed="${!current}" data-action="${name}" data-value="">Все</button>` : '';
  const patients = people.map(([id, profile]) => {
    const label = id === 'self' ? `${profile.full} (Я)` : profile.name;
    return `<button type="button" class="patient-chip" aria-pressed="${id === current}" data-action="${name}" data-value="${escape(id)}" title="${escape(label)}">${avatar(id)}<span class="patient-name">${escape(label)}</span></button>`;
  }).join('');
  return `<div class="hub-patients"><div class="patient-chips" role="group" aria-label="Пациент">
    ${all}${patients}<button type="button" class="patient-chip patient-add" data-action="add-profile" aria-haspopup="dialog" aria-label="Добавить пациента">${icon('plus', 20)}</button>
  </div></div>`;
}

// The whole screen is «Медкарта» with two tabs. Only the tabs stay pinned, the title, patients and filters scroll away.
const hubTabs = [['records', 'История посещений'], ['medcard', 'Медданные']];
function mainHead(section) {
  const tabs = hubTabs.map(([key, title]) => `<a href="${href(key)}"${key === section ? ' aria-current="page"' : ''}>${title}</a>`).join('');
  return `<header class="hub-title"><h1>Медкарта</h1>${section === 'records' ? action('add-visit', `${icon('plus', 18)}Посещение`, 'hub-add', '', true) : ''}</header>
    <div class="hub-tabs"><nav class="section-switch" aria-label="Разделы Медкарты">${tabs}</nav></div>
    ${patientChipRow(section)}${section === 'records' ? recordTools() : ''}`;
}

const mainTabItems = [['home', 'Главная', 'home'], ['records', 'Мои записи', 'records'], ['online', 'Онлайн-<br>консультации', 'chat'], ['tracker', 'Трекер<br>здоровья', 'tracker'], ['profile', 'Профиль', 'profile']];
function footer(active) {
  tabbar.innerHTML = '<div class="tabbar-pill">' + mainTabItems.map(([id, title, asset]) => {
    const selected = active === id;
    const variant = id === 'home' && selected ? '-active' : id === 'records' && !selected ? '-inactive' : '';
    return `<a href="${href(id)}"${selected ? ' aria-current="page"' : ''}><span class="tab-icon"><img src="./assets/tab-${asset}${variant}.svg" width="24" height="24" alt=""></span><span>${title}</span></a>`;
  }).join('') + '</div>';
}

const recordTypes = [['doctor', 'Приёмы'], ['online', 'Онлайн-консультации'], ['lab', 'Анализы']];
const appointmentType = { doctor: 'Очный приём', lab: 'Анализы', online: 'Онлайн-консультация' };
const timelineDate = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const plural = (n, one, few, many) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? few : many}`;
// Demo record IDs: stable 11-digit numbers derived from the record id.
const recordId = (item) => item.reference && /^\d+$/.test(item.reference) ? item.reference : String(90897620000 + [...item.id].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) % 9973, 7));
const metro = (item) => item.landmark ? `м. ${item.landmark.replace(' · ', ', ')}` : '';

// ---- What a record is right now. The demo clock is 4 December, 10:10, as in the status bar ----
const demoNow = '2026-12-04T10:10';
const statusOf = (item) => recordStatuses[item.status] || { stage: 'record', tone: 'neutral', glyph: 'info' };
const statusText = (item) => statusOf(item).label || item.status;
const daysFromToday = (date) => Math.round((Date.parse(date) - demoToday) / 864e5);
const beforeVisit = (item) => `${item.date}T${item.time || '00:00'}` > demoNow;
const isOver = (item) => ['failed', 'cancelled'].includes(statusOf(item).stage);
// «Актуальное» lasts until the end of the visit day; a cancelled or failed record also leaves it 7 days after the change (ТЗ).
const isCurrent = (item) => daysFromToday(item.date) >= 0 && !(isOver(item) && item.changed && daysFromToday(item.changed) < -7);
// Failed requests disappear after 30 days, cancelled records stay (sync 23 December). A request that became a record is not shown twice.
const inFeed = (item) => !item.mergedInto && (!item.extra || showAllStatuses()) && !(statusOf(item).stage === 'failed' && daysFromToday(item.changed || item.date) < -30);
const showAllStatuses = () => localStorage.getItem(statusesKey) === '1';
const showCardPatient = () => localStorage.getItem(cardPatientKey) !== '0';
const recordList = () => [...appointments, ...state.addedVisits.filter((item) => Object.hasOwn(profiles, item.patient))].map((item) => findOrder(item.id));

function relativeDay(item) {
  const days = daysFromToday(item.date);
  return days === 0 ? 'Сегодня' : days === 1 ? 'Завтра' : days === 2 ? 'Послезавтра' : dateText(item.date);
}
const visitTime = (item) => `${relativeDay(item)}${item.time ? ` в ${item.time}` : ''}`;
const hasDocuments = (item) => !!(item.conclusion || item.attachment || item.receipt || statusOf(item).results);
const conclusionId = (item) => item.conclusion === true ? 'conclusion' : item.conclusion;

// Buttons by status, one list for the card and the detail page: [action, label, tone] and [action, label, icon].
const repeatPoints = 100;
function recordActions(item) {
  const { stage, cta, results, again } = statusOf(item);
  const ahead = beforeVisit(item);
  if (item.type === 'online') return { main: [cta[0], cta[1], 'telemed'], quick: [] };
  if (item.type === 'lab') {
    const waiting = item.status === 'Ожидает сдачи';
    const repeat = ['repeat', 'Повторить заказ', results ? 'tint' : 'brand'];
    return {
      main: results ? ['open-results', 'Посмотреть результаты', 'brand'] : again ? repeat : waiting ? ['preparation', 'Как подготовиться', 'tint'] : null,
      second: results && again ? repeat : null,
      quick: [...(waiting ? [['directions', 'Маршрут', 'pin']] : []), ['order-support', 'Поддержка', 'chat']],
    };
  }
  if (stage === 'outside' && item.bookable === false) return { main: ['demo-search', 'Найти врача', 'tint'], quick: item.place ? [] : [['edit-visit', 'Указать клинику', 'edit']] };
  const quick = stage !== 'record' ? [] : ahead ? [['directions', 'Маршрут', 'pin'], ['order-phone', 'Позвонить', 'phone']]
    : item.status !== 'Подтверждена' ? [] : [...(item.reviewed ? [] : [['review', 'Оставить отзыв', 'edit']]), ...(item.promo && !item.receipt ? [['add-receipt', 'Добавить чек', 'plus']] : [])];
  // Before the visit «Записаться ещё раз» stays, but second: every fifth click on it comes before the visit (ТЗ).
  if (stage === 'record' && ahead && item.status === 'Подтверждена') return { main: ['reschedule', 'Перенести запись', 'brand'], second: ['repeat', 'Записаться ещё раз', 'tint'], quick };
  return { main: ['repeat', 'Записаться ещё раз', stage === 'request' || ahead && stage === 'record' ? 'tint' : 'brand'], quick };
}

const chatGlyph = (size) => `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" aria-hidden="true">${tagGlyphs.chat}</svg>`;
const quickIcon = (glyph) => glyph === 'chat' ? chatGlyph(18) : icon(glyph, 18);
const pointsBadge = (item, name) => name === 'repeat' && item.type === 'doctor' ? `<span class="cta-points" aria-label="Начислим ${repeatPoints} баллов">+${repeatPoints} ${orderAsset('order-points')}</span>` : '';
const hasSheet = (name) => name !== 'open-results' && name !== 'open-conclusion';

function recordWho(item) {
  const online = item.type === 'online';
  if (online && !item.doctor) return `<div class="order-who"><span class="order-photo order-photo-empty">${item.status === 'Подбираем врача' ? '<i class="match-spinner" aria-hidden="true"></i>' : icon('person', 22)}</span><span><strong>${item.status === 'Подбираем врача' ? 'Ищем свободного врача' : 'Врач ещё не выбран'}</strong><small>${item.forecast || 'Подберём после опроса'}</small></span></div>`;
  const photo = item.photo ? `records/${item.photo}` : item.portrait ? 'records/doctor-sokolova.jpg' : 'records/clinic.png';
  const place = item.place || 'Клиника не указана';
  const name = item.type === 'lab' ? place : item.doctor || (item.place ? place : 'Врач и клиника не указаны');
  const sub = online ? `${item.specialty} · <span class="order-rating">${starIcon} ${item.rating}</span> · ${plural(item.reviews, 'отзыв', 'отзыва', 'отзывов')}`
    : item.type === 'lab' ? `${escape(item.address)}</small><small>Заказ от ${dateText(item.ordered)}`
    : escape([item.specialty, item.doctor ? place : item.external && item.place ? 'врач не указан' : ''].filter(Boolean).join(' · ').replace(/^./, (ch) => ch.toLocaleUpperCase('ru')));
  return `<div class="order-who"><img class="order-photo" src="./assets/${photo}" width="40" height="40" alt=""><span><strong>${escape(name)}</strong>${sub ? `<small>${sub}</small>` : ''}</span></div>`;
}
// When and where: the place is needed only on the way to the visit.
function recordContext(item) {
  const line = (glyph, text, extra = '') => `<div>${glyph === 'vial' ? flaskIcon(16) : icon(glyph, 16)}<span>${text}</span>${extra}</div>`;
  const { stage } = statusOf(item);
  const ahead = beforeVisit(item);
  const unread = item.unread ? `<b class="order-unread">${plural(item.unread, 'новое сообщение', 'новых сообщения', 'новых сообщений')}</b>` : '';
  if (item.type === 'online') return item.doctor ? line('clock', item.status === 'Ждём врача' ? `Врач подключится ${visitTime(item).toLocaleLowerCase('ru')}` : visitTime(item), unread) : unread ? line('clock', 'Опрос не закончен', unread) : '';
  if (item.type === 'lab') {
    const left = daysFromToday(item.date);
    if (item.status === 'Ожидает сдачи') return line('calendar', left > 0 ? `Осталось ${plural(left, 'день', 'дня', 'дней')} для сдачи` : 'Сдать можно сегодня') + line('clock', `Забор до ${item.collectionUntil} · ${metro(item)}`);
    return (item.status === 'Заказ выполнен частично' ? line('check', `Выполнено ${item.ready} из ${item.tests.length}`) : '') + (item.refund ? line('refresh', item.refund) : '');
  }
  return line('clock', visitTime(item)) + (stage === 'record' && ahead ? line('pin', escape([item.address, metro(item)].filter(Boolean).join(' · '))) : '')
    + (item.reward && !ahead && item.status === 'Подтверждена' ? line('check', `Начислено ${plural(item.reward, 'балл', 'балла', 'баллов')}`) : '');
}
// Card (sync 23 December): the content depends on the status, the record ID and the documents live on the detail page.
function orderCard(item) {
  const { tone, glyph, stage, note } = statusOf(item);
  const patient = profiles[item.patient];
  const priced = item.price && (item.type !== 'doctor' || stage === 'record');
  const face = showCardPatient() && Object.keys(profiles).length > 1 && !state.historyPatient ? `<span class="order-patient" title="${escape(patient.full)}">${avatar(item.patient)}<span class="sr-only">Пациент: ${escape(patient.full)}</span></span>` : '';
  const clip = hasDocuments(item) ? `<span class="order-docs" title="Есть документы">${icon('clip', 18)}<span class="sr-only">Есть документы</span></span>` : '';
  const context = recordContext(item);
  const body = `<div class="order-top">${badge(`${icon(glyph, 14)}${statusText(item)}`, `${tone} order-state`)}<span class="order-marks">${clip}${face}${uiIcon('chevron')}</span></div>
    <div class="order-title"><h3>${escape(item.title)}</h3>${priced ? `<span>${fmt(item.price)} ₽</span>` : ''}</div>
    ${item.type === 'lab' ? `<p class="order-tests">${item.tests.join(', ')}</p>` : ''}
    ${recordWho(item)}${context ? `<div class="order-context">${context}</div>` : ''}${note ? `<div class="order-attention">${icon('info', 16)}<span>${note}</span></div>` : ''}`;
  const { main, second, quick } = recordActions(item);
  const cta = (entry) => entry ? action(entry[0], `${entry[1]}${pointsBadge(item, entry[0])}`, `button order-cta ${entry[2]}`, item.id, hasSheet(entry[0])) : '';
  const quickRow = quick.length ? `<div class="order-quick">${quick.map(([name, label, art]) => action(name, `${quickIcon(art)}${label}`, 'order-quick-button', item.id, true)).join('')}</div>` : '';
  return `<div class="order-card order-card-cta">${link(`order/${item.id}`, body, 'order-card-link')}${quickRow}${cta(main)}${cta(second)}</div>`;
}

function recordDays(items, newestFirst) {
  const key = (item) => `${item.date}T${item.time || ''}`;
  const ordered = items.sort((a, b) => (newestFirst ? -1 : 1) * key(a).localeCompare(key(b)));
  return [...Map.groupBy(ordered, (item) => item.date)].map(([day, entries]) => {
    const label = timelineDate.format(new Date(day)).replace(/\sг\.$/, '');
    return `<li class="record-day"><time class="record-date" datetime="${day}">${label}</time>${entries.map(orderCard).join('')}</li>`;
  }).join('');
}

// Quick filter tags of «Поиск в МП» (Figma 14404:119421): exact 16px glyphs from NP Icons, coloured by CSS.
const tagGlyphs = {
  calendar: '<path d="M10.8136 1.06563C11.2277 1.0657 11.5636 1.40146 11.5636 1.81563V2.30586H11.8634L12.0177 2.30977C13.6027 2.3902 14.8634 3.70084 14.8634 5.30586V11.5617L14.8595 11.716C14.7817 13.2499 13.5516 14.48 12.0177 14.5578L11.8634 14.5617H4.13684L3.98254 14.5578C2.44857 14.4801 1.21858 13.25 1.14075 11.716L1.13684 11.5617V5.30586C1.13684 3.70076 2.3974 2.39008 3.98254 2.30977L4.13684 2.30586H4.43665V1.81563C4.43665 1.40141 4.77243 1.06563 5.18665 1.06563C5.60083 1.06566 5.93665 1.40143 5.93665 1.81563V2.30586H10.0636V1.81563C10.0636 1.40141 10.3994 1.06563 10.8136 1.06563ZM2.63684 11.5617C2.63696 12.39 3.30849 13.0617 4.13684 13.0617H11.8634C12.6916 13.0616 13.3633 12.39 13.3634 11.5617V8.04512H2.63684V11.5617ZM4.13684 3.80586C3.30841 3.80586 2.63684 4.47744 2.63684 5.30586V6.54512H13.3634V5.30586C13.3634 4.47752 12.6917 3.80599 11.8634 3.80586H11.5636V4.2668C11.5636 4.68095 11.2277 5.01673 10.8136 5.0168C10.3994 5.0168 10.0636 4.68099 10.0636 4.2668V3.80586H5.93665V4.2668C5.93662 4.68097 5.60082 5.01677 5.18665 5.0168C4.77245 5.0168 4.43667 4.68099 4.43665 4.2668V3.80586H4.13684Z" fill="currentColor"/>',
  chevron: '<path d="M5.46584 7.74741L7.33564 9.40945C7.65181 9.6905 7.8099 9.83102 8 9.83102C8.1901 9.83102 8.34819 9.6905 8.66436 9.40945L10.5342 7.74741C11.3613 7.01222 11.7748 6.64462 11.6523 6.32231C11.5297 6 10.9764 6 9.8698 6H6.1302C5.02359 6 4.47028 6 4.34774 6.32231C4.2252 6.64462 4.63874 7.01222 5.46584 7.74741Z" fill="currentColor"/>',
  doctor: '<path d="M7.33062 13.8981L6.79357 14.2643V14.2643L7.33062 13.8981ZM8.65406 13.896L9.1923 14.2604H9.1923L8.65406 13.896ZM10.3599 1.62814L10.5272 1.00005V1.00005L10.3599 1.62814ZM7.97942 1.23005L7.97796 0.580052L7.97942 1.23005ZM5.66845 1.63306L5.84227 2.25939L5.66845 1.63306ZM4.87371 2.54082L4.23095 2.44413L4.87371 2.54082ZM11.1779 2.58334L10.5325 2.66079V2.66079L11.1779 2.58334ZM10.6779 8.80381L10.1433 8.43406V8.43406L10.6779 8.80381ZM5.36972 8.79968L5.90431 8.42993H5.90431L5.36972 8.79968ZM8.65146 2.90917C8.65146 2.55018 8.36045 2.25917 8.00146 2.25917C7.64248 2.25917 7.35146 2.55018 7.35146 2.90917H8.00146H8.65146ZM7.35146 5.08221C7.35146 5.4412 7.64248 5.73221 8.00146 5.73221C8.36045 5.73221 8.65146 5.4412 8.65146 5.08221H8.00146H7.35146ZM9.08799 4.64569C9.44697 4.64569 9.73798 4.35468 9.73798 3.99569C9.73798 3.63671 9.44697 3.34569 9.08799 3.34569V3.99569V4.64569ZM6.91494 3.34569C6.55595 3.34569 6.26494 3.63671 6.26494 3.99569C6.26494 4.35468 6.55595 4.64569 6.91494 4.64569V3.99569V3.34569ZM12.0759 14.77V14.12H3.92672V14.77V15.42H12.0759V14.77ZM2.46413 12.8729L3.00555 13.2325C3.6555 12.2542 5.18981 11.5439 8.00158 11.5439V10.8939V10.2439C5.06732 10.2439 2.94643 10.9722 1.92271 12.5132L2.46413 12.8729ZM8.00158 10.8939V11.5439C10.8017 11.5439 12.3385 12.2621 12.9925 13.2373L13.5324 12.8752L14.0722 12.5132C13.0465 10.984 10.9323 10.2439 8.00158 10.2439V10.8939ZM5.43037 11.1111L4.89332 11.4773L6.79357 14.2643L7.33062 13.8981L7.86766 13.532L5.96741 10.745L5.43037 11.1111ZM8.65406 13.896L9.1923 14.2604L11.0777 11.4755L10.5394 11.1111L10.0012 10.7467L8.11581 13.5316L8.65406 13.896ZM7.33062 13.8981L6.79357 14.2643C7.37032 15.1102 8.61834 15.1081 9.1923 14.2604L8.65406 13.896L8.11581 13.5316C8.05643 13.6193 7.92733 13.6195 7.86766 13.532L7.33062 13.8981ZM10.3599 1.62814L10.5272 1.00005C9.86503 0.823657 8.80635 0.578188 7.97796 0.580052L7.97942 1.23005L7.98088 1.88005C8.62066 1.87861 9.5316 2.08017 10.1926 2.25624L10.3599 1.62814ZM7.97942 1.23005L7.97796 0.580052C7.15771 0.581898 6.13037 0.830298 5.49462 1.00674L5.66845 1.63306L5.84227 2.25939C6.47432 2.08398 7.35241 1.88146 7.98088 1.88005L7.97942 1.23005ZM4.87371 2.54082L4.23095 2.44413C4.0801 3.44687 3.82524 5.39017 3.90924 6.70985L4.55793 6.66856L5.20661 6.62727C5.13271 5.46623 5.36342 3.65496 5.51648 2.63752L4.87371 2.54082ZM4.55793 6.66856V7.31856H11.4549V6.66856V6.01856H4.55793V6.66856ZM11.4549 6.66856L12.1045 6.69023C12.1467 5.42779 11.9456 3.5257 11.8232 2.50588L11.1779 2.58334L10.5325 2.66079C10.6562 3.69187 10.8436 5.49859 10.8053 6.64689L11.4549 6.66856ZM11.4549 6.66856L10.8053 6.64689C10.7937 6.99209 10.5804 7.80216 10.1433 8.43406L10.6779 8.80381L11.2125 9.17355C11.7854 8.34528 12.0844 7.29522 12.1045 6.69023L11.4549 6.66856ZM10.6779 8.80381L10.1433 8.43406C9.85768 8.84708 9.54353 9.06837 9.21342 9.19565C8.86873 9.32856 8.47273 9.37201 8.00641 9.37201V10.022V10.672C8.5382 10.672 9.11902 10.6253 9.6811 10.4086C10.2577 10.1863 10.7803 9.79847 11.2125 9.17355L10.6779 8.80381ZM8.00641 10.022V9.37201C7.54113 9.37201 7.15596 9.32767 6.82201 9.19562C6.50229 9.06919 6.19348 8.84803 5.90431 8.42993L5.36972 8.79968L4.83513 9.16943C5.26384 9.78927 5.77432 10.1793 6.34396 10.4045C6.89936 10.6242 7.47359 10.672 8.00641 10.672V10.022ZM5.36972 8.79968L5.90431 8.42993C5.68748 8.11644 5.50851 7.75305 5.38487 7.4152C5.25659 7.06464 5.20793 6.79665 5.20793 6.66856H4.55793H3.90793C3.90793 7.01575 4.01267 7.44828 4.16405 7.86194C4.32007 8.28831 4.54699 8.75284 4.83513 9.16943L5.36972 8.79968ZM5.66845 1.63306L5.49462 1.00674C4.81619 1.19503 4.33321 1.76433 4.23095 2.44413L4.87371 2.54082L5.51648 2.63752C5.54494 2.44836 5.67397 2.3061 5.84227 2.25939L5.66845 1.63306ZM10.3599 1.62814L10.1926 2.25624C10.3708 2.3037 10.5081 2.45745 10.5325 2.66079L11.1779 2.58334L11.8232 2.50588C11.7379 1.79484 11.239 1.18964 10.5272 1.00005L10.3599 1.62814ZM8.00146 2.90917H7.35146V3.99569H8.00146H8.65146V2.90917H8.00146ZM8.00146 3.99569H7.35146V5.08221H8.00146H8.65146V3.99569H8.00146ZM8.00146 3.99569V4.64569H9.08799V3.99569V3.34569H8.00146V3.99569ZM8.00146 3.99569V3.34569H6.91494V3.99569V4.64569H8.00146V3.99569ZM12.0759 14.77V15.42C12.8066 15.42 13.5112 15.1009 13.9459 14.5858C14.1672 14.3235 14.3304 13.9947 14.3667 13.6211C14.4036 13.2404 14.3038 12.8586 14.0722 12.5132L13.5324 12.8752L12.9925 13.2373C13.0685 13.3506 13.0786 13.435 13.0727 13.4955C13.0662 13.5632 13.0339 13.6507 12.9523 13.7474C12.7811 13.9504 12.4498 14.12 12.0759 14.12V14.77ZM3.92672 14.77V14.12C3.55281 14.12 3.22064 13.9504 3.04823 13.7466C2.966 13.6494 2.93311 13.5612 2.92623 13.4925C2.92006 13.431 2.93009 13.3461 3.00555 13.2325L2.46413 12.8729L1.92271 12.5132C1.69256 12.8596 1.59455 13.2419 1.63272 13.6223C1.67018 13.9957 1.83404 14.3242 2.05579 14.5863C2.49132 15.1011 3.19606 15.42 3.92672 15.42V14.77Z" fill="currentColor"/>',
  chat: '<path d="M5.66667 6.99996H10.6667M5.66667 9.66663H7.66667M14 7.99996C14 10.9455 11.3137 13.3333 8 13.3333C7.09939 13.3333 6.24512 13.1569 5.47853 12.8409C4.93709 12.6177 4.66667 14 2 14C3 12.6666 3.44748 11.5473 3 10.9491C2.36815 10.1044 2 9.09039 2 7.99996C2 5.05444 4.68629 2.66663 8 2.66663C11.3137 2.66663 14 5.05444 14 7.99996Z" stroke="currentColor" stroke-width="1.336" stroke-linecap="round" stroke-linejoin="round"/>',
  check: '<path d="M3 8L6 11L13 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
  close: '<path d="M4.46424 4.46447L11.5353 11.5355M4.46424 11.5355L11.5353 4.46447" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>',
};
const tagIcon = (name) => name === 'flask' ? flaskIcon(16) : name === 'filter' ? icon('filter', 16) : `<svg class="icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">${tagGlyphs[name]}</svg>`;
function filterTag(name, key, label, glyph, pressed) {
  return `<button type="button" class="filter-tag" data-action="${name}" data-value="${key}" aria-pressed="${pressed}"><span class="tag-lead">${tagIcon(glyph)}</span>${label}${pressed ? `<span class="tag-trail">${tagIcon('close')}</span>` : ''}</button>`;
}
// Quick tags are the three kinds of records; everything else is inside «Фильтры» (ТЗ 4574445575). The patient has the chips above.
const recordScopes = { own: 'Только записи через НаПоправку', online: 'Только с онлайн-записью' };
const recordPeriods = [['', 'Всё время'], ['30', 'Последний месяц'], ['182', 'Последние полгода'], ['365', 'Последний год']];
// Period and scope narrow only past visits: a filter must never hide a visit the patient still has to attend.
const inScope = (item) => isCurrent(item)
  || (!state.recordScopes.includes('own') || !item.external) && (!state.recordScopes.includes('online') || item.bookable !== false)
  && (!state.recordPeriod || daysFromToday(item.date) >= -Number(state.recordPeriod));
const recordSpecialties = () => [...new Set(recordList().filter((item) => inFeed(item) && item.specialty).map((item) => item.specialty))].sort((a, b) => a.localeCompare(b, 'ru'));
function recordTools() {
  const count = state.recordSpecialties.length + state.recordScopes.length + (state.recordPeriod ? 1 : 0);
  const typeGlyphs = { doctor: 'doctor', online: 'chat', lab: 'flask' };
  return `<div class="rec-tools" role="group" aria-label="Фильтры записей">
    ${recordTypes.map(([key, label]) => filterTag('quick-kind', key, label, typeGlyphs[key], state.recordKinds.includes(key))).join('')}
    <button type="button" class="filter-tag${count ? ' on' : ''}" data-action="record-filters" aria-haspopup="dialog"><span class="tag-lead">${tagIcon('filter')}</span>Фильтры${count ? `<span class="sr-only">, выбрано:</span> ${count}` : ''}<span class="tag-trail">${tagIcon('chevron')}</span></button>
  </div>`;
}
function records() {
  const { recordKinds, historyPatient, recordSpecialties } = state;
  const list = recordList().filter((item) => inFeed(item) && inScope(item) &&
    (!historyPatient || item.patient === historyPatient) &&
    (!recordKinds.length || recordKinds.includes(item.type)) &&
    (!recordSpecialties.length || recordSpecialties.includes(item.specialty)));
  // One feed without headings: what is ahead by visit date, then the past from new to old.
  const feed = recordDays(list.filter(isCurrent)) + recordDays(list.filter((item) => !isCurrent(item)), true);
  const filtered = recordKinds.length || recordSpecialties.length || state.recordScopes.length || state.recordPeriod;
  return `${mainHead('records')}<div class="content records">${feed
    ? `<h2 class="sr-only">Список записей</h2><ol class="record-days" role="list">${feed}</ol>`
    : empty('Записей нет', filtered ? 'Выберите другой фильтр или пациента.' : 'Запишитесь к врачу или добавьте прошедшее посещение.', 'calendar')}</div>`;
}

const medcardIllustration = (kind) => `<span class="medcard-illustration"><img src="./assets/medcard-${kind}.webp" width="68" height="68" alt=""></span>`;

function fileRow(dest, title, detail, glyph = 'file', { extra = '', illustration } = {}) {
  const glyphMarkup = glyph === 'flask' ? flaskIcon(16) : ['pdf', 'download'].includes(glyph) ? uiIcon(glyph) : icon(glyph, 22);
  const leading = illustration ? medcardIllustration(illustration) : glyph ? `<span class="row-icon ${glyph}">${glyphMarkup}</span>` : '';
  return link(dest, `${leading}<span class="row-text"><strong>${title}</strong><span>${detail}</span></span>${extra}${uiIcon('chevron')}`, 'file-row');
}

const medicalCollections = {
  conclusion: { title: 'Заключения', label: 'Заключение', detail: 'После приёмов и консультаций', glyph: 'clipboard' },
  exam: { title: 'Обследования', label: 'Результат обследования', detail: 'ЭКГ, УЗИ и другие обследования', glyph: 'file' },
  document: { title: 'Другие документы', label: 'Документ', detail: 'Справки, выписки и другие файлы', glyph: 'folder' },
};

const diaryEntries = (key) => [...(state.diaries[state.patient]?.[key] || []), ...(diaries[state.patient]?.[key] || [])];
function diariesPage() {
  const blocks = Object.entries(diaryTypes).map(([key, type]) => {
    const [last, ...rest] = diaryEntries(key);
    const older = rest.slice(0, 3).map(([date, value]) => `<li><span>${dateText(date)}</span><b>${escape(value)}</b></li>`).join('');
    return `<section class="medical-island diary-block"><div class="section-head"><h2>${type.title}</h2>${action('add-diary', `Добавить<span class="sr-only"> замер: ${type.title}</span>`, 'text-button', key, true)}</div>
      ${last ? `<p class="diary-last"><strong>${escape(last[1])}</strong> ${type.unit}<small>${dateText(last[0])}</small></p>` : '<p class="diary-none">Замеров пока нет</p>'}${older ? `<ul>${older}</ul>` : ''}</section>`;
  }).join('');
  return `${titleBar(`Дневники ${titlePatient()}`, 'medcard')}<div class="content medical-islands">${blocks}</div>`;
}

// Tiles, two per row (sync 23 December): the profile and the diaries first, «Другие документы» last.
const medicalDocuments = (patient = state.patient) => [...state.uploadedDocuments].reverse().concat(Object.keys(documents).map(findMedicalDocument)).filter((doc) => doc.patient === patient);
function medcardTiles() {
  const [done, total] = aboutProgress(state.patient);
  const count = (key) => medicalDocuments().filter((doc) => doc.category === key).length;
  const filled = (number, words) => number ? plural(number, ...words) : 'Пока пусто';
  return [
    ['about', 'about', 'О пациенте', `Заполнено ${done} из ${total}`],
    ['diaries', 'diary', 'Дневники', 'Давление, вес, сахар'],
    ['collection/conclusion', 'conclusion', 'Заключения', filled(count('conclusion'), ['заключение', 'заключения', 'заключений'])],
    ['labs', 'labs', 'Анализы', filled(knownMarkers().length, ['биомаркер', 'биомаркера', 'биомаркеров'])],
    ['collection/exam', 'exam', 'Обследования', filled(count('exam'), ['результат', 'результата', 'результатов'])],
    ['collection/document', 'document', 'Другие документы', filled(count('document'), ['документ', 'документа', 'документов'])],
  ];
}
function medcardBody() {
  if (state.query.trim()) return searchResults(true);
  return `<nav class="medcard-tiles" aria-label="Разделы">${medcardTiles().map(([dest, art, title, detail]) => link(dest, `${medcardIllustration(art)}<strong>${title}</strong><small>${detail}</small>`, 'medcard-tile')).join('')}</nav>`;
}
const searchField = (id, placeholder) => `<label class="search-field">${icon('search', 20)}<input type="search" id="${id}" placeholder="${placeholder}" aria-label="${placeholder}" value="${escape(state.query)}"></label>`;
function medcard() {
  return `${mainHead('medcard')}<div class="content medical-islands"><div class="medcard-search">${searchField('medcard-search', 'Поиск по Медкарте')}</div><div id="medcard-body" class="medcard-body">${medcardBody()}</div></div>${addFab('add-medical-item')}`;
}

// The add button: spelled out for the first visits, then a round plus (sync 23 December).
const fabKey = 'medcard-fab-visits';
const fabIntro = 3;
const fabVisits = () => Number(localStorage.getItem(fabKey)) || 0;
const fabOpen = () => fabVisits() <= fabIntro;
function countFabVisit() {
  if (route()[0] === 'medcard' && fabOpen()) localStorage.setItem(fabKey, fabVisits() + 1);
}
const addFab = (name, value = '') => `<div class="fab-dock">${action(name, `${icon('plus', 24)}<span${fabOpen() ? '' : ' class="sr-only"'}>Добавить</span>`, `button primary fab${fabOpen() ? ' open' : ''}`, value, true)}</div>`;

const aboutSections = {
  self: [['Параметры тела', 2, 2], ['Аллергические реакции', 1, 1], ['Хронические заболевания', 0, 1], ['Наследственные заболевания', 0, 1], ['Тип питания', 1, 1], ['Группа крови', 1, 1], ['Группа инвалидности', 0, 1], ['Прививки', 0, 1], ['Женское здоровье', 2, 5]],
  child: [['Параметры тела', 2, 2], ['Аллергические реакции', 1, 1], ['Хронические заболевания', 0, 1], ['Наследственные заболевания', 0, 1], ['Тип питания', 1, 1], ['Группа крови', 0, 1], ['Группа инвалидности', 0, 1], ['Развитие', 0, 1], ['Прививки', 1, 1], ['Состояние при рождении', 3, 5]],
};
const aboutOf = (patient) => aboutSections[patient] || aboutSections.self.map(([title, , total]) => [title, 0, total]);
function aboutProgress(patient) {
  const sections = aboutOf(patient);
  return [sections.filter(([, done, total]) => done === total).length, sections.length];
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

// The list answers the patient's question, is everything fine, instead of naming the processing status (ТЗ, ОС 3.3).
function answerBadge(doc) {
  if (doc.status !== 'ready') return badge(...statusMap[doc.status]);
  const rated = rowsOf(doc).filter(refOf);
  const out = rated.filter((row) => stateOf(row)[1] === 'warn').length;
  if (out) return badge(`${icon('alert', 14)}${out} вне нормы`, 'warn');
  if (!rated.length) return badge(`${icon('info', 14)}Нет нормы`, 'neutral');
  return badge(`${icon('check', 14)}${rated.length === 1 ? 'В норме' : 'Всё в норме'}`, 'good');
}
function reportRow(doc) {
  return fileRow(`report/${doc.id}`, contentTitle(doc), `${dateText(doc.date, !!doc.date && doc.date.slice(0,4) !== '2026')} · <span class="nowrap">${doc.source}</span>`, null, { extra: doc.duplicateOf ? badge(`${icon('copy', 14)}Дубль`, 'warn') : answerBadge(doc) });
}

const markerTitle = (key) => `${markers[key].name}${key === 'tsh' ? ' (ТТГ)' : ''}`;
const knownMarkers = () => [...new Set(patientDocs().filter((doc) => doc.status === 'ready').flatMap((doc) => rowsOf(doc).map((row) => row.key)))];
const datedPoints = (key) => series(key).filter(({ doc, row }) => doc.date && !row.incomparable);
const shortDate = (date) => dateText(date, !!date && date.slice(0, 4) !== '2026');
function markerRow(key) {
  const [last] = datedPoints(key);
  return link(`marker/${key}`, `<span class="row-text"><strong>${markerTitle(key)}</strong><span>${last ? shortDate(last.doc.date) : 'Нет сопоставимых значений'}</span></span>${last ? `<span class="marker-last"><b>${fmt(last.row.value)} <small>${unitOf(last.row)}</small></b>${badge(...stateOf(last.row))}</span>` : ''}${uiIcon('chevron')}`, 'file-row marker-line');
}
const listIsland = (title, rows) => rows.length ? `<section class="medical-island medical-list"><h2 class="list-title">${title}</h2>${rows.join('')}</section>` : '';

// ТЗ, «Поиск»: «ферритин» and «ТТГ» lead to the biomarker, «ОАК» to a particular analysis by date.
const searchable = (...parts) => parts.filter(Boolean).join(' ').toLocaleLowerCase('ru').replaceAll('ё', 'е');
function searchResults(everything) {
  const words = searchable(state.query).trim().split(/\s+/);
  const found = (...parts) => { const text = searchable(...parts); return words.every((word) => text.includes(word)); };
  const biomarkers = knownMarkers().filter((key) => found(markers[key].name, markers[key].short, markers[key].aliases));
  const analyses = patientDocs().filter((doc) => found(doc.title, doc.title.includes('Общий анализ крови') ? 'ОАК' : '', doc.source, dateText(doc.date)));
  const files = everything ? medicalDocuments().filter((doc) => found(doc.title, doc.type, doc.doctor, doc.source, dateText(doc.date))) : [];
  const sections = everything ? medcardTiles().filter(([, , title, detail]) => found(title, title === 'Дневники' ? detail : '')) : [];
  const result = listIsland('Разделы', sections.map(([dest, art, title, detail]) => fileRow(dest, title, detail, null, { illustration: art })))
    + listIsland('Биомаркеры', biomarkers.map(markerRow)) + listIsland('Анализы', analyses.map(reportRow)) + listIsland('Документы', files.map(documentRow));
  return result || empty('Ничего не найдено', 'Попробуйте другое название или дату, например «28 ноября».', 'search');
}

const uploadBanner = () => `<section class="medical-island upload-banner">${medcardIllustration('labs')}<div><h2>Загрузите свои анализы</h2><p>Расшифруем бланк и покажем, как меняются биомаркеры.</p></div>${action('upload', 'Загрузить', 'button secondary full', '', true)}</section>`;
const markerGroups = ['Общий анализ крови', 'Биохимия крови', 'Гормоны'];
function labsBody() {
  if (state.query.trim()) return searchResults(false);
  const known = knownMarkers();
  const favorites = known.filter((key) => (state.favorites[state.patient] || []).includes(key));
  const rest = known.filter((key) => !favorites.includes(key));
  return listIsland('В обработке', patientDocs().filter((doc) => doc.status !== 'ready').map(reportRow))
    + listIsland(`${icon('star', 16)} Избранные`, favorites.map(markerRow))
    + markerGroups.map((group) => listIsland(group, rest.filter((key) => markers[key].group === group).map(markerRow))).join('')
    + (known.length ? '' : empty('Биомаркеров пока нет', 'Они появятся после расшифровки бланка.', 'search'));
}
// Biomarkers only (sync 23 December): an analysis opens from a biomarker's history, from a visit or from the search.
function labs() {
  return `${titleBar(`Анализы ${titlePatient()}`, 'medcard')}<div class="content medical-islands">${uploadBanner()}
    <div class="medcard-search">${searchField('lab-search', 'Поиск: ТТГ, ферритин, ОАК')}</div><div id="lab-list" class="medcard-body">${labsBody()}</div>
  </div>${addFab('upload')}`;
}

function orderAsset(name) {
  return `<img class="icon" src="./assets/${name}.svg" alt="">`;
}

function orderHeader() {
  return `<header class="topbar order-topbar"><div class="topbar-leading"><a href="${href('records')}" data-back class="circle order-back" aria-label="Назад">${headerIcon('back')}</a></div><h1>Детали записи</h1><div></div></header>`;
}

// ---- Detail page: the fields never change, an unknown one says so; only the buttons depend on the status ----
const orFallback = (value, fallback = 'Не указано') => value ? escape(value) : `<span class="order-none">${fallback}</span>`;

function orderStatus(item) {
  const { tone, glyph, note, stage } = statusOf(item);
  const when = item.type === 'lab' ? (item.status === 'Ожидает сдачи' ? `Сдать до ${dateText(item.date)}` : `Заказ от ${dateText(item.ordered)}`) : `${dateText(item.date)}${item.time ? `, ${item.time}` : ''}`;
  const image = tone === 'good' && glyph === 'check' ? orderAsset('order-check') : icon(glyph, 16);
  return `<div class="order-status ${tone}">${image}<div><strong>${when}</strong><span>${stage === 'outside' ? `${statusText(item)} · ${item.external.toLocaleLowerCase('ru')}` : statusText(item)}</span>${note ? `<span>${note}</span>` : ''}${item.refund ? `<span>${item.refund}</span>` : ''}</div></div>`;
}

function orderPlace(item) {
  const online = item.type === 'online';
  const address = item.address
    ? `<div class="order-address"><div><span>${escape(item.address)}</span>${item.landmark ? `<div class="order-landmark"><i></i>${item.landmark}</div>` : ''}</div>${action('directions', `<span class="sr-only">Адрес на карте</span>${orderAsset('order-map-icon')}`, 'order-icon-button', item.id)}</div>`
    : `<div class="order-address"><span class="order-none">${online ? 'Консультация проходит в чате' : 'Адрес не указан'}</span></div>`;
  return `<section class="order-place" aria-label="Место и контакты"><div class="order-place-main"><h3>${orFallback(item.place, 'Клиника не указана')}</h3>${address}${item.collectionUntil ? `<div class="order-landmark">${orderAsset('order-clock')} Забор до ${item.collectionUntil}</div>` : ''}</div>
    ${item.type === 'doctor' ? `<div class="order-phone"><span>${orFallback(item.phone, 'Телефон не указан')}</span>${item.phone ? action('order-phone', 'Позвонить', 'text-button', item.id) : ''}</div>` : ''}</section>`;
}

function orderMap(item) {
  return item.address ? `<div class="order-map">${action('directions', `<img src="./assets/order-map.png" alt="Иллюстрация расположения клиники">`, 'order-map-preview', item.id)}${action('directions', `${orderAsset('order-route')} Построить маршрут`, 'order-route text-button', item.id)}</div>` : '';
}

function orderRewards(points) {
  return points ? `<div class="order-rewards"><span>За эту запись вам начислены баллы.</span><strong>${fmt(points)} ${orderAsset('order-points')}</strong></div>` : '';
}

function orderMeta(item) {
  const id = item.external ? orFallback('', 'нет, запись не через НаПоправку') : `${recordId(item)}`;
  return `<footer class="order-meta"><div><b>Пациент:</b> ${escape(profiles[item.patient].full)}</div><div><b>${item.type === 'lab' ? 'Заказ' : 'Запись'} от:</b> ${orFallback(item.created || (item.ordered && dateText(item.ordered, true)), 'дата не указана')}</div>
    <div class="order-reference"><span><b>ID записи:</b> ${id}</span>${item.external ? '' : action('copy-order', `<span class="sr-only">Скопировать номер записи</span>${orderAsset('order-copy')}`, 'order-icon-button', item.id)}</div></footer>`;
}

function orderActions(item) {
  const { main, second, quick } = recordActions(item);
  const { stage } = statusOf(item);
  const row = (entry) => {
    if (!entry || entry[0] === 'preparation') return '';
    const tone = ['cancel-order', 'remove-visit'].includes(entry[0]) ? 'quiet danger' : { brand: 'primary', telemed: 'telemed' }[entry[2]] || 'secondary';
    return action(entry[0], `${entry[1]}${pointsBadge(item, entry[0])}`, `button order-button ${tone}`, item.id, hasSheet(entry[0]));
  };
  // «Маршрут» and «Позвонить» have their own places above.
  const extra = quick.filter(([name]) => !['directions', 'order-phone'].includes(name) && !(item.manual && name === 'edit-visit')).map(row);
  const cancel = stage === 'record' && beforeVisit(item) ? ['cancel-order', 'Отменить запись'] : ['Оформляем заказ', 'Ожидает сдачи'].includes(item.status) ? ['cancel-order', 'Отменить заказ'] : null;
  const again = item.type === 'online' && !beforeVisit(item) && (item.conclusion || item.status === 'Консультация завершена') ? ['repeat', 'Обратиться повторно'] : null;
  const own = item.manual ? [['edit-visit', 'Изменить посещение'], ['remove-visit', 'Удалить посещение']] : [];
  return `<div class="button-stack order-actions">${[row(main), row(second), row(again), ...extra, row(cancel), ...own.map(row)].join('')}</div>`;
}

function orderDocuments(item) {
  const files = [
    item.conclusion ? fileRow(`document/${conclusionId(item)}`, documents[conclusionId(item)]?.title || 'Заключение', 'После приёма', 'clipboard') : '',
    item.attachment ? action('view-visit-sample', `${uiIcon('pdf')} Пример документа ${uiIcon('chevron')}`, 'visit-attachment', item.id) : '',
    item.receipt ? action('view-visit-sample', `${uiIcon('pdf')} Чек ${uiIcon('chevron')}`, 'visit-attachment', item.id) : '',
  ].join('');
  return `<section class="visit-documents"><div class="section-head"><h2>Документы</h2>${action('attach-visit', 'Добавить', 'text-button', item.id)}</div>${files || '<small>Здесь появятся заключения, чеки и снимки</small>'}</section>`;
}

function visitDetails(item) {
  const online = item.type === 'online';
  const name = item.doctor || (item.type === 'doctor' && item.specialty) || '';
  const portrait = item.portrait ? `<img class="visit-doctor" src="./assets/records/${item.photo || 'doctor-sokolova.jpg'}" alt="">` : `<span class="visit-doctor visit-avatar">${icon('person')}</span>`;
  const provider = `${portrait}<span>${orFallback(name, online ? 'Врач ещё не выбран' : 'Врач не указан')}${item.doctor && item.specialty ? `<small>${item.specialty}</small>` : name ? '<small>Врач не указан</small>' : ''}</span>`;
  return `${orderHeader()}<div class="content order-content visit-details">
    ${orderStatus(item)}
    <section class="order-visit-summary">
      <div class="order-title"><h2>${escape(item.title)}</h2>${item.price ? `<span>${fmt(item.price)} ₽</span>` : ''}</div>
      ${item.doctor ? action('order-clinician', `${provider}${uiIcon('chevron')}`, 'visit-provider', item.id) : `<div class="visit-provider">${provider}${item.external ? action('edit-visit', 'Указать', 'text-button', item.id) : ''}</div>`}
    </section>
    ${orderPlace(item)}${orderMap(item)}
    ${orderActions(item)}
    ${orderDocuments(item)}
    ${orderRewards(item.reward)}${orderMeta(item)}
  </div>`;
}

function labOrderResults(item) {
  const doc = findDoc(item.doc);
  if (!statusOf(item).results || !doc) {
    const withheld = item.status === 'Бланк не передан';
    const pending = ['Оформляем заказ', 'Ожидает сдачи', 'Анализы в работе'].includes(item.status);
    const [title, text] = withheld ? ['Лаборатория не передала бланк', 'Запросите результат в личном кабинете или на стойке лаборатории. Затем его можно добавить в Медкарту.']
      : pending ? ['Бланк ожидается', 'Он появится в деталях заказа после получения из лаборатории. Расшифруем его автоматически.'] : ['Результатов нет', 'По этому заказу анализы не выполнялись.'];
    return `<section class="order-lab-empty"><h3>${title}</h3><p>${text}</p>${withheld ? action('upload', `${icon('plus', 18)} Добавить в Медкарту`, 'button secondary full') : ''}</section>`;
  }
  const [status, tone] = statusMap[doc.status];
  const ready = item.ready ?? item.tests.length;
  const rows = item.tests.map((test, index) => index < ready ? `<div class="lab-order-row">
    ${link(`report/${doc.id}`, `<span><strong>${test}</strong>${badge(status, tone)}</span>`, 'lab-order-result')}
    ${link(`original/${doc.id}`, 'Открыть бланк', 'text-button lab-order-blank', `Открыть бланк: ${test}`)}
  </div>` : `<div class="lab-order-row"><div class="lab-order-result"><span><strong>${test}</strong>${item.status === 'Заказ выполнен частично' ? badge('Не выполнен', 'neutral') : badge('Ждём бланк', 'pending')}</span></div></div>`).join('');
  return `<section class="lab-order-results" aria-label="Результаты анализов">${rows}</section>`;
}

function labOrderDetails(item) {
  const prices = item.price ? `<div class="lab-order-price"><span>${fmt(item.price)} ₽</span>${item.originalPrice ? `<del>${fmt(item.originalPrice)} ₽</del>` : ''}${item.pointsUsed ? `<small>${orderAsset('order-points')} −${fmt(item.pointsUsed)} баллов</small>` : ''}</div>` : '';
  return `${orderHeader()}<div class="content order-content lab-order-details">
    ${orderStatus(item)}
    <div class="order-title"><div><h2>${item.title}</h2><p class="order-tests">${item.tests.join(', ')}</p></div>${prices}</div>
    ${item.pointsUsed ? `<div class="lab-order-paid">${orderAsset('order-points')} Оплачено частично баллами</div>` : ''}
    ${labOrderResults(item)}
    ${action('preparation', '<span class="order-prep-art"><img src="./assets/order-preparation.png" alt=""></span><span>Подготовка к анализам</span>' + uiIcon('chevron'), 'order-prep', item.id, true)}
    ${orderPlace(item)}${orderMap(item)}
    ${orderActions(item)}
    ${orderRewards(item.reward)}${orderMeta(item)}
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
const normText = (row) => { const ref = refOf(row); return ref ? `Норма лаборатории ${fmt(ref[0])}–${fmt(ref[1])} ${unitOf(row)}` : 'Лаборатория не указала норму'; };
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
  const out = rows.filter((row) => stateOf(row)[1] === 'warn').length;
  const doubt = rows.filter((row) => row.doubt).length;
  return `<div class="result-summary"><p><strong>${plural(rows.length, 'биомаркер', 'биомаркера', 'биомаркеров')}, ${out ? `<span class="summary-out">${out} вне нормы</span>` : rows.length === 2 ? 'оба в норме' : rows.length === 1 ? 'в норме' : 'все в норме'}</strong></p>${doubt ? `<p class="summary-doubt">${icon('alert', 16)} ${doubt === 1 ? 'Одно значение стоит сверить с бланком' : `${plural(doubt, 'значение', 'значения', 'значений')} стоит сверить с бланком`}</p>` : ''}</div>`;
}
const isOut = (row) => stateOf(row)[1] === 'warn';
function measureList(doc) {
  const all = rowsOf(doc);
  if (!all.length) return '<p>В этом результате пока нет значений.</p>';
  const rows = state.onlyOut && all.some(isOut) ? all.filter(isOut) : all;
  if (state.reportOrder === 'blank') {
    // «Как в бланке»: порядок и группы лаборатории, чтобы ОАК читался целиком.
    return [...Map.groupBy(rows, (row) => markers[row.key].group)].map(([group, list]) => `<section class="measure-group"><h3>${group}</h3>${list.map((row) => measureRow(doc, row)).join('')}</section>`).join('');
  }
  const groups = [['Вне нормы', rows.filter((row) => stateOf(row)[1] === 'warn')], ['Нет нормы', rows.filter((row) => stateOf(row)[1] === 'neutral')], ['В норме', rows.filter((row) => stateOf(row)[1] === 'good')]];
  return groups.filter(([, list]) => list.length).map(([title, list]) => `<section class="measure-group"><h3>${title} <span class="group-count">${list.length}</span></h3>${list.map((row) => measureRow(doc, row)).join('')}</section>`).join('');
}

function reportPage(doc) {
  const [status, tone] = statusMap[doc.status];
  const meta = `<div class="report-meta">${link('medcard', escape(profiles[doc.patient].full), 'report-patient')}<span>${dateText(doc.date, !!doc.date && doc.date.slice(0,4) !== '2026')}</span></div>`;
  const rows = rowsOf(doc);
  const out = rows.filter(isOut).length;
  const onlyOut = out && out < rows.length ? `<label class="only-out"><input type="checkbox" data-toggle="only-out"${state.onlyOut ? ' checked' : ''}><span>Только отклонения</span></label>` : '';
  const orderSwitch = `<div class="segmented measure-order" aria-label="Порядок биомаркеров">${[['status', 'Сначала отклонения'], ['blank', 'Как в бланке']].map(([key, label]) => action('report-order', label, state.reportOrder === key ? 'selected' : '', key)).join('')}</div>`;
  const result = doc.status === 'ready' ? `<section class="medical-island measure-island"><div class="section-head"><h2>Все биомаркеры</h2>${action('edit-menu', 'Изменить', 'text-button', doc.id)}</div>${rows.length ? orderSwitch : ''}${onlyOut}${measureList(doc)}</section>` : `<section class="medical-island medical-copy"><h2>${doc.status === 'error' ? 'Расшифровываем ещё раз' : 'Извлекаем биомаркеры'}</h2><p>${doc.status === 'error' ? 'С первого раза бланк прочитать не удалось, мы уже запустили повторную расшифровку. Если файл нечёткий, его можно заменить.' : 'Бланк уже можно открыть. Биомаркеры появятся после расшифровки.'}</p>${doc.status === 'error' ? `${action('upload', 'Заменить файл', 'button secondary full', doc.id)}${action('edit', 'Ввести значения вручную', 'button quiet full', `${doc.id}/`)}` : action('finish-demo', 'Проверить расшифровку', 'button secondary full', doc.id)}</section>`;
  return `${titleBar('Результат анализа', 'labs')}<div class="content medical-islands">
    <section class="medical-island medical-copy result-head">${badge(`${icon(doc.status === 'ready' ? 'check' : 'clock', 15)}${status}`, tone)}<h2>${escape(doc.title)}</h2>${meta}${!doc.date ? action('set-date', 'Указать дату сдачи', 'text-button', doc.id) : ''}<p>${doc.source}</p>${doc.status === 'ready' && rowsOf(doc).length ? reportSummary(rowsOf(doc)) : ''}</section>
    ${duplicateInformer(doc)}${doc.status === 'ready' ? reportTalk(doc) : ''}
    <section class="medical-island medical-list"${doc.manual ? ' hidden' : ''} aria-label="Бланк и запись">${doc.manual ? '' : fileRow(`original/${doc.id}`, 'Исходный бланк', 'Бланк получен · PDF', 'pdf')}${doc.appointment ? (findOrder(doc.appointment)?.type === 'online' ? fileRow(`order/${doc.appointment}`, 'Из чата с врачом', `${findOrder(doc.appointment).listTitle} · ${dateText(findOrder(doc.appointment).date)}`, 'online') : fileRow(`order/${doc.appointment}`, 'К записи', 'Связанный заказ в лаборатории', 'calendar')) : ''}</section>
    ${result}
  </div>`;
}

// ---- Discussing a result. No personal comment until the patient has talked to the AI doctor (sync 23 December) ----
const specialists = { tsh: ['эндокринологу', 'эндокринолог'], ferritin: ['терапевту', 'терапевт'], hb: ['терапевту', 'терапевт'], wbc: ['терапевту', 'терапевт'], rbc: ['терапевту', 'терапевт'] };
// ТТГ, high: «Гипотиреоз» 2024, recommendation 5 (first raised ТТГ with normal free Т4). DRAFT, to be approved by the medical editor.
const nextSteps = {
  tsh: { high: ['Сдайте свободный Т4 и покажите оба результата эндокринологу.', 'Если свободный Т4 в норме, ТТГ проверяют повторно через 2–3 месяца.'], low: ['Пересдайте ТТГ вместе со свободными Т4 и Т3.', 'Покажите результат эндокринологу, особенно если есть сердцебиение или потеря веса.'] },
  ferritin: { low: ['Обсудите с терапевтом запасы железа. Не начинайте приём железа без назначения.', 'Вместе с ферритином врач может назначить общий анализ крови.'], high: ['Ферритин повышается и при воспалении. Покажите результат терапевту.'] },
  hb: { low: ['Покажите результат терапевту: врач оценит причину и назначит ферритин и ОАК.'], high: ['Пейте достаточно воды перед повторной сдачей и покажите результат терапевту.'] },
};
const specialistFor = (key) => state.patient === 'child' ? ['педиатру', 'педиатр'] : specialists[key] || ['терапевту', 'терапевт'];
const stepsFor = (key, row) => {
  if (state.patient === 'child') return ['Покажите результат педиатру, чтобы он оценил отклонение.'];
  const dir = stateOf(row)[0] === 'Ниже нормы' ? 'low' : 'high';
  return nextSteps[key]?.[dir] || [`Покажите результат ${specialists[key]?.[0] || 'терапевту'}, чтобы он оценил отклонение.`];
};
const robot = (size = 56) => `<img class="ai-robot" src="./assets/robot-ai-doctor.png" width="${size}" height="${Math.round(size * 240 / 206)}" alt="">`;
const pastTelemed = () => localStorage.getItem('medcard-demo-nosub') === '1' ? null : appointments.find((item) => item.type === 'online' && item.conclusion && item.patient === state.patient);
function upsell(subject, specialist) {
  const chat = pastTelemed();
  // ТЗ: основная аудитория без подписки → разовая консультация или подписка; с прошлым чатом → возобновить его.
  return `<div class="ai-actions">
    ${action('upsell-chat', chat ? `Обсудить в чате с ${chat.specialty === 'Терапевт' ? 'терапевтом' : 'врачом'}` : 'Консультация онлайн · 1 290 ₽', 'button order-cta telemed', subject)}
    ${action('upsell-book', `Записаться к ${specialist}у`, 'button order-cta tint', specialist)}</div>`;
}
const markerSubject = (key) => `marker/${key}`;
const flaggedRows = (doc) => rowsOf(doc).filter(isOut);
// One doctor for several deviations: the shared specialist, otherwise the general practitioner.
function doctorOf(keys) {
  const names = [...new Set(keys.map((key) => specialistFor(key)[1]))];
  return names.length === 1 ? names[0] : state.patient === 'child' ? 'педиатр' : 'терапевт';
}
function subjectState(subject) {
  const [type, id] = subject.split('/');
  const rows = type === 'marker' ? datedPoints(id).slice(0, 1).map(({ row }) => row) : rowsOf(findDoc(id));
  const out = rows.filter(isOut);
  return { rows, out, doctor: doctorOf(out.map((row) => row.key)) };
}
const outText = (rows) => rows.length === 1 ? `${markers[rows[0].key].short} ${stateOf(rows[0])[0].toLocaleLowerCase('ru')}` : `${plural(rows.length, 'биомаркер', 'биомаркера', 'биомаркеров')} вне нормы`;
// Out of the norm: name the doctor. In the norm: only a quiet question to the AI doctor.
function discussCard(subject) {
  const { out, doctor } = subjectState(subject);
  if (!out.length) return '';
  return `<section class="medical-island discuss-card"><h2>Рекомендуем консультацию ${doctor}а</h2><p>${outText(out)}. Врач оценит результат и подскажет, что делать дальше.</p>${action('discuss', 'Обсудить с врачом', 'button order-cta telemed', subject, true)}</section>`;
}
const askQuietly = (subject) => `<div class="medical-island medical-list">${fileRow(`chat/${subject}`, 'Спросить ИИ-врача', 'Объяснит результат простыми словами', 'sparkle')}</div>`;
function verdict(subject) {
  const [type, id] = subject.split('/');
  const { rows, out } = subjectState(subject);
  if (!rows.length) return null;
  if (type === 'marker') {
    const [recent, prev] = datedPoints(id);
    const ref = refOf(recent.row);
    const value = `${fmt(recent.row.value)} ${unitOf(recent.row)}`;
    const trend = !prev ? '' : recent.row.value === prev.row.value ? 'Как в прошлый раз.' : `${recent.row.value > prev.row.value ? 'Выше' : 'Ниже'}, чем ${dateText(prev.doc.date)} (${fmt(prev.row.value)}).`;
    if (!ref) return { title: `${markers[id].short}: норма не указана`, text: `${value}. Лаборатория не указала норму, оценить результат может врач. ${trend}`, steps: [] };
    return { title: out.length ? outText(out) : `${markers[id].short} в норме`, text: `${value} при норме лаборатории ${fmt(ref[0])}–${fmt(ref[1])}. ${trend}`, steps: out.length ? stepsFor(id, recent.row) : [] };
  }
  const rated = rows.filter(refOf).length;
  return {
    title: out.length ? outText(out) : rated ? 'Отклонений нет' : 'Норма не указана',
    text: out.length ? `Вне нормы лаборатории ${out.length} из ${rows.length}: ${out.map((row) => markers[row.key].short).join(', ')}.`
      : rated === rows.length ? 'Все значения в пределах нормы лаборатории.' : `В пределах нормы лаборатории ${rated} из ${rows.length}, у остальных лаборатория норму не указала.`,
    steps: [...new Set(out.flatMap((row) => stepsFor(row.key, row)))].slice(0, 3),
  };
}
const hasVerdict = (subject) => (state.chats[discussionKey(...subject.split('/'))] || []).some((message) => message.verdict);
// Docs whose values changed after the conclusion was made.
const staleDocs = (subject) => {
  const [type, id] = subject.split('/');
  return (type === 'marker' ? series(id).map(({ doc }) => doc.id) : [id]).filter((doc) => state.updated[doc]?.stale);
};
function verdictCard(subject) {
  const result = hasVerdict(subject) && verdict(subject);
  if (!result) return '';
  const stale = staleDocs(subject).length;
  return `<section class="medical-island ai-card" aria-label="Вывод ИИ-врача">
    <div class="ai-head">${robot()}<div><span class="ai-kicker">${icon('sparkle', 14)} По итогам чата с ИИ-врачом</span><h2>${stale ? 'Значения изменились' : result.title}</h2></div></div>
    ${stale ? `<p class="ai-text">Обновите вывод с учётом правок.</p>${action('refresh-ai', `${icon('refresh', 18)} Обновить вывод`, 'button order-cta tint', subject)}`
      : `<p class="ai-text">${result.text}</p>${result.steps.length ? `<ol class="ai-steps">${result.steps.map((step) => `<li>${step}</li>`).join('')}</ol>` : ''}`}
    <p class="ai-note">ИИ может ошибаться. Это не диагноз, решение о лечении принимает врач.</p>
    <div class="ai-links">${link(`chat/${subject}`, 'Вернуться в чат', 'text-button ai-link')}</div></section>`;
}
function reportTalk(doc) {
  const subject = `report/${doc.id}`;
  const uploaded = !doc.manual && !doc.appointment && !doc.duplicateOf && state.uploaded.some(({ id }) => id === doc.id);
  const out = flaggedRows(doc);
  const done = uploaded && rowsOf(doc).length ? `<section class="medical-island discuss-card upload-done"><h2>${icon('check', 20)} Анализ добавлен</h2><p>${plural(rowsOf(doc).length, 'биомаркер появился', 'биомаркера появились', 'биомаркеров появились')} в динамике${out.length ? `, ${outText(out)}` : ''}. Врач посмотрит результат и ответит на вопросы.</p>${action('discuss', 'Обсудить с врачом', 'button order-cta telemed', subject, true)}</section>` : '';
  return verdictCard(subject) + (done || discussCard(subject) || (hasVerdict(subject) ? '' : askQuietly(subject)));
}
// «Что ещё сдать»: tests usually ordered together with this one.
function alsoTest(key) {
  const tests = markerGuide[key]?.also || [];
  return tests.length ? `<section class="medical-island also-test"><h2>Что ещё сдать</h2><p>Эти анализы часто назначают вместе с биомаркером «${markers[key].short}».</p><div class="also-list">${tests.map(([name, why]) => `<article><h3>${name}</h3><p>${why}</p>${action('upsell-done', 'В корзину', 'button secondary full', `Добавили в корзину: ${name}`)}</article>`).join('')}</div></section>` : '';
}
const outerLink = ([title, url], cls = '') => `<a href="${url}" target="_blank" rel="noopener"${cls ? ` class="${cls}"` : ''}>${title}</a>`;
// ТЗ, «Референсные значения»: the lab norm stays the main one, the guideline is a note next to it.
function clinicalNote(key) {
  const note = clinicalNotes[key];
  return note && state.patient !== 'child' ? `<div class="clinical-note">${icon('info', 18)}<p><b>Норма лаборатории шире, чем ориентир врачей.</b> ${note.text} <small>Клинические рекомендации «${outerLink(note.source)}»</small></p></div>` : '';
}
// ТЗ, «Справочная информация»: causes, which doctor to see, articles.
function markerReference(key, row) {
  const guide = markerGuide[key];
  if (!guide) return `<section class="medical-island medical-copy"><h2>О биомаркере</h2><p>${markers[key].about}</p></section>`;
  const causes = [['Почему бывает выше нормы', guide.high], ['Почему бывает ниже нормы', guide.low]];
  if (row && stateOf(row)[0] === 'Ниже нормы') causes.reverse();
  const [doctor] = specialistFor(key);
  const items = [...causes, ['К какому врачу идти', `Покажите результат ${doctor}. ${key === 'tsh' && state.patient !== 'child' ? 'Анализ может назначить и терапевт.' : 'При необходимости он направит к другому специалисту.'}`]];
  return `<section class="medical-island marker-faq"><h2>О биомаркере</h2><p>${markers[key].about}</p>${row && refOf(row) ? clinicalNote(key) : ''}${items.map(([title, text]) => `<details><summary>${title}${icon('down', 20)}</summary><p>${text}</p></details>`).join('')}
    <h3>Статьи по теме</h3><ul>${guide.articles.map((item) => `<li>${outerLink([`<span>${item[0]}</span>${icon('chevron', 16)}`, item[1]], 'faq-article')}</li>`).join('')}</ul>
    <small class="faq-sources">Источники: ${guide.sources.map((item) => outerLink(item)).join(', ')}</small></section>`;
}
function duplicateInformer(doc) {
  if (!doc.duplicateOf) return '';
  const original = findDoc(doc.duplicateOf);
  return `<div class="informer warn">${icon('copy', 20)}<p>Похоже, этот бланк уже есть: «${escape(original.title)}», ${original.source}. ${link(`report/${original.id}`, 'Открыть', 'text-button')}</p></div>`;
}
const privacyInformer = () => `<div class="informer">${icon('shield', 20)}<p><strong>Перед расшифровкой скрываем ваше имя и контакты.</strong> Бланк видите только вы и врачи, которым вы его покажете.</p></div>`;
const uploadFormats = '<p class="upload-formats">PDF, JPG, PNG или HEIC · до 50 МБ · до 10 страниц</p>';

// Report title by what is inside («ТТГ, ферритин и ещё 3»), like Ornament's documents.
function contentTitle(doc) {
  const rows = rowsOf(doc); if (!rows.length || doc.status !== 'ready') return escape(doc.title);
  const take = rows.length === 3 ? 3 : 2;
  const names = rows.slice(0, take).map((row, i) => { const n = markers[row.key].short; return i && n !== n.toUpperCase() ? n.toLocaleLowerCase('ru') : n; });
  const rest = rows.length - take;
  return escape((rest > 0 ? names.join(', ') : names.slice(0, -1).join(', ') + (names.length > 1 ? ' и ' : '') + names[names.length - 1]) + (rest > 0 ? ` и ещё ${rest}` : ''));
}

function series(key) {
  return patientDocs().filter((doc) => doc.status === 'ready').flatMap((doc) => rowsOf(doc).filter((row) => row.key === key).map((row) => ({ doc, row })));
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
  const subject = markerSubject(key);
  const favorite = (state.favorites[state.patient] || []).includes(key);
  const star = `<button type="button" class="circle favorite" data-action="favorite" data-value="${key}" aria-pressed="${favorite}" aria-label="В избранном">${icon('star', 22)}</button>`;
  const change = recent && comparable[1] ? recent.row.value - comparable[1].row.value : 0;
  // The date opens the source analysis, the value opens editing (sync 23 December: no pencil, a status instead).
  const historyRow = ({ doc, row }) => {
    const [label, tone] = stateOf(row);
    return `<div class="value-row">${link(`report/${doc.id}`, `<strong>${shortDate(doc.date)}</strong><small>${doc.source}${row.incomparable ? ' · Другие единицы' : ''}</small>`, 'value-source')}${action('edit', `<span class="sr-only">Изменить: </span><b>${fmt(row.value)} <small>${unitOf(row)}</small></b><small class="value-state ${tone}">${label}</small>`, 'value-edit', `${doc.id}/${key}`, true)}${!doc.date ? action('set-date', 'Указать дату', 'text-button', doc.id) : ''}</div>`;
  };
  const rows = (list) => list.map(historyRow).join('');
  return `${titleBar('Биомаркер', 'labs', star)}<div class="content medical-islands"><section class="medical-island medical-copy marker-head"><h2>${markerTitle(key)}</h2><p class="marker-patient">Пациент · ${escape(profiles[state.patient].full)}</p>${recent ? `<div class="marker-now"><div class="big-number">${fmt(recent.row.value)} <small>${unitOf(recent.row)}</small></div>${badge(...stateOf(recent.row))}</div>${change ? `<p>${change > 0 ? 'Выше' : 'Ниже'} на ${fmt(Math.abs(Number(change.toPrecision(3))))}, чем ${shortDate(comparable[1].doc.date)}</p>` : ''}<p>${shortDate(recent.doc.date)} · ${recent.doc.source}</p>${ref ? `<div class="ref-line"><span>Норма лаборатории</span><strong>${fmt(ref[0])}–${fmt(ref[1])} ${unitOf(recent.row)}</strong></div>` : ''}` : '<p>Нет измерений с датой и сопоставимыми единицами.</p>'}</section>
    <section class="medical-island medical-copy graph-card"><h2>Динамика</h2><div class="segmented" aria-label="Период динамики">${[['6', '6 месяцев'], ['12', '1 год'], ['all', 'Всё время']].map(([id, label]) => action('period', label, state.period === id ? 'selected' : '', id)).join('')}</div>${chart(filtered, ref)}${ref && filtered.length ? '<div class="chart-legend"><i></i> Норма лаборатории из последнего бланка</div>' : ''}${action('add-value', `${icon('plus', 20)} Добавить значение`, 'button secondary full', key, true)}</section>
    ${verdictCard(subject)}${discussCard(subject)}
    <section class="medical-island medical-history">${sectionHead('История измерений')}${filtered.length ? `<p class="value-hint">Нажмите на значение, чтобы исправить его, или на дату, чтобы открыть анализ.</p>${rows(filtered)}` : '<p class="panel-note">В этом периоде нет измерений.</p>'}</section>${others.length ? `<section class="medical-island medical-history">${sectionHead('Вне графика')}${rows(others)}</section>` : ''}
    ${alsoTest(key)}${markerReference(key, recent?.row)}${recent && !isOut(recent.row) && !hasVerdict(subject) ? askQuietly(subject) : ''}</div>
    <div class="section-add">${action('retest', 'Сдать ещё раз', 'button primary full', key)}</div>`;
}

function findMedicalDocument(id) {
  if (Object.hasOwn(documents, id)) return { category: id, ...documents[id], id };
  return state.uploadedDocuments.find((doc) => doc.id === id);
}

const documentRow = (doc) => fileRow(`document/${doc.id}`, escape(doc.title), `${dateText(doc.date)} · ${doc.source}${prescribed(doc) ? `<br>Назначено: ${prescribed(doc)}` : ''}`, 'file');
function collection(key) {
  const entries = medicalDocuments().filter((doc) => doc.category === key);
  return `${titleBar(medicalCollections[key].title, 'medcard')}<div class="content medical-islands">${entries.length ? `<div class="medical-island medical-list">${entries.map(documentRow).join('')}</div>` : empty('Здесь пока пусто', 'Документы появятся в профиле этого пациента.')}</div>${addFab('add-medical-document', key)}`;
}

const basketOf = (doc) => (doc.tests || []).filter(([, , ok]) => ok);
const basketSum = (doc) => fmt(basketOf(doc).reduce((sum, [, price]) => sum + price, 0));
const lowerFirst = (text) => text[0].toLocaleLowerCase('ru') + text.slice(1);
const prescribed = (doc) => [doc.tests ? plural(doc.tests.length, 'анализ', 'анализа', 'анализов') : '', doc.visit ? lowerFirst(doc.visit.title) : '', ...(doc.procedures || []).map(([name]) => lowerFirst(name))].filter(Boolean).join(', ');
const sourceLink = (id) => route()[0] === 'document' ? '' : link(`document/${id}`, `${icon('clipboard', 20)}<span>Открыть заключение</span>${uiIcon('chevron')}`, 'source-link');
const testRow = ([name, price, ok]) => `<div class="presc-row${ok ? '' : ' unavailable'}">${icon(ok ? 'check' : 'alert', 18)}<span><strong>${name}</strong><small>${ok ? 'Есть в Лаборатории «Город», 1,3 км' : 'Пока нет в лабораториях вашего города'}</small></span><b>${ok ? `${fmt(price)} ₽` : '—'}</b></div>`;
// One main button by priority (ТЗ, «Переход из заключения»): basket, then an in-person doctor, then procedures.
function conclusionCta(doc, id) {
  if (basketOf(doc).length) return action('prescription', `Собрать корзину · ${basketSum(doc)} ₽`, 'button primary full', id);
  if (doc.visit) return action('prescribed-visit', `Записаться к ${doc.visit.to}`, 'button primary full', id);
  if (doc.procedures) return action('prescribed-procedure', 'Записаться на процедуры', 'button primary full', id);
  return '';
}
function conclusionPage(doc, id) {
  const cta = conclusionCta(doc, id);
  const row = (name, glyph, title, detail) => action(name, `<span class="row-icon">${icon(glyph, 22)}</span><span class="row-text"><strong>${title}</strong><span>${detail}</span></span>${uiIcon('chevron')}`, 'file-row', id);
  const other = `${doc.visit ? row('prescribed-visit', 'person', doc.visit.title, 'Очный приём') : ''}${(doc.procedures || []).map(([name, detail]) => row('prescribed-procedure', 'calendar', name, detail)).join('')}`;
  return `${titleBar(doc.type, 'collection/conclusion')}<div class="content medical-islands">
    <section class="medical-island medical-copy"><h2>${escape(doc.title)}</h2><p>${dateText(doc.date, true)} · ${doc.source}</p><p>${escape(doc.doctor)}</p><p>Пациент · ${escape(profiles[doc.patient].full)}</p></section>
    ${doc.tests ? `<section class="medical-island conclusion-tests"><h2>Назначенные анализы</h2><div class="presc-list">${doc.tests.map(testRow).join('')}</div></section>` : ''}
    ${other ? `<section class="medical-island medical-list" aria-label="Назначено">${other}</section>` : ''}
    <section class="medical-island medical-copy"><h2>Рекомендации</h2><ol class="ai-steps">${doc.advice.map((item) => `<li>${item}</li>`).join('')}</ol></section>
    <section class="medical-island medical-copy"><h2>Жалобы</h2><p>${doc.complaints}</p></section>
    <section class="medical-island medical-list" aria-label="Документ и запись">${fileRow(`document/${id}/original`, 'Исходный документ', 'PDF', 'pdf')}${doc.appointment ? fileRow(`order/${doc.appointment}`, 'К записи', 'Связанный приём', 'calendar') : ''}</section>
  </div>${cta ? `<div class="section-add">${cta}</div>` : ''}`;
}

function documentPage(doc, id, original = false) {
  if (!original && doc.advice) return conclusionPage(doc, id);
  const back = original ? `document/${id}` : `collection/${doc.category}`;
  return `${titleBar(original ? 'Исходный документ' : doc.type, back)}<div class="content medical-islands"><div class="medical-island medical-copy"><h2>${escape(doc.title)}</h2><p>${dateText(doc.date, true)} · ${doc.source}</p><p>Пациент · ${escape(profiles[doc.patient].full)}</p>${original ? '<p class="panel-note">Демонстрационный документ</p>' : button(`document/${id}/original`, 'Открыть исходный документ', 'secondary full')}</div>${!original && doc.appointment ? `<div class="medical-island medical-list">${fileRow(`order/${doc.appointment}`, 'К записи', 'Связанный приём', 'calendar')}</div>` : ''}</div>`;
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
    <div class="messages" aria-live="polite">${bot('Для чего сдавали анализ? Так я отвечу точнее.')}${messages.map(({ text, from }) => from === 'user' ? `<div class="message user">${escape(text)}</div>` : bot(escape(text))).join('')}${hasVerdict(dest) && subjectState(dest).out.length ? upsell(dest, subjectState(dest).doctor) : ''}</div>
    ${!messages.length ? `<div class="suggestions">${['Плановая проверка', 'Есть симптомы', 'Назначил врач', 'Слежу за лечением'].map((text) => action('ask', text, 'tag', text)).join('')}</div>` : action('restart-chat', 'Начать заново', 'tag chat-restart')}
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
  const toolsScroll = screen.querySelector('.rec-tools')?.scrollLeft ?? 0;
  const previousPatientScroll = screen.querySelector('.patient-chips')?.scrollLeft ?? 0;
  const [page, id, sub] = route();
  const record = page === 'order' ? findOrder(id) : ['report', 'original'].includes(page) ? findDoc(id) : null;
  const medicalDocument = page === 'document' ? findMedicalDocument(id) : null;
  const patient = (page === 'order' ? null : record?.patient) || medicalDocument?.patient;
  if (patient && patient !== state.patient) { state.patient = patient; persist(); }
  const views = {
    home: homeScreen, records, medcard, labs, about: aboutPage,
    order: () => record ? orderPage(record) : unavailable(),
    report: () => record ? reportPage(record) : unavailable(),
    original: () => record ? original(record) : unavailable(),
    marker: () => markers[id] ? markerPage(id) : unavailable(),
    collection: () => Object.hasOwn(medicalCollections, id) ? collection(id) : unavailable(),
    document: () => medicalDocument ? documentPage(medicalDocument, id, sub === 'original') : unavailable(),
    chat: () => chat(id, sub), diaries: diariesPage,
  };
  const root = ['home', 'records', 'medcard', ...Object.keys(outerPages)].includes(page);
  tabbar.hidden = !root;
  shell.classList.toggle('has-tabbar', root);
  shell.classList.toggle('has-fab', ['medcard', 'labs', 'collection'].includes(page));
  shell.classList.toggle('has-section-add', page === 'marker');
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
  const tools = screen.querySelector('.rec-tools');
  if (tools) {
    tools.scrollLeft = toolsScroll;
    // A tag grows by its close icon or counter when selected; keep a cut-off one fully in view.
    const edge = tools.getBoundingClientRect();
    const cut = [...tools.querySelectorAll('.filter-tag:is([aria-pressed="true"], .on)')].map((tag) => tag.getBoundingClientRect()).find((box) => box.left < edge.right && box.right + 16 > edge.right);
    if (cut) tools.scrollLeft += cut.right + 16 - edge.right;
  }
  if (move) { screen.focus({ preventScroll: true }); deviceScroll.scrollTop = 0; }
  pinTabs();
}
// Pinned tabs get their own shadow once the title has scrolled away.
function pinTabs() {
  const title = screen.querySelector('.hub-title');
  title?.nextElementSibling.classList.toggle('pinned', deviceScroll.scrollTop >= title.offsetHeight);
}
deviceScroll.addEventListener('scroll', pinTabs, { passive: true });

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
    ${row && !doc.manual ? `<a href="${href(`original/${id}`)}" class="text-button" data-verify-edit>${icon('file', 18)} Сверить с бланком</a>` : ''}
    <button class="button primary full" type="submit">Сохранить</button>
    ${row ? action('remove-value', 'Удалить значение', 'button quiet danger full', key) : ''}
  </form>`, { id, marker });
}
// A visit made outside НаПоправку (sync 23 December): what it was and when is enough, the clinic and the doctor can stay empty.
const bookableClinics = [...new Set(appointments.filter((item) => item.type === 'doctor' && !item.external).map((item) => item.place))];
function visitForm(id = '') {
  const item = id ? findOrder(id) : null;
  const value = (key) => escape(item?.[key] || '');
  openSheet(item ? 'Изменить посещение' : 'Добавить посещение', `<form id="visit-form" class="form-stack">
    <label>Что это было<input name="title" autocomplete="off" maxlength="80" pattern=".*\\S.*" required placeholder="Приём у кардиолога, УЗИ, прививка" value="${value('title')}"></label>
    <label>Дата<input name="date" type="date" max="${demoNow.slice(0, 10)}" required value="${value('date')}"></label>
    ${item ? '' : patientSelect(state.historyPatient || 'self')}
    <label>Клиника, если помните<input name="place" autocomplete="off" maxlength="80" list="visit-clinics" value="${value('place')}"></label>
    <datalist id="visit-clinics">${bookableClinics.map((name) => `<option value="${escape(name)}">`).join('')}</datalist>
    <label>Врач, если помните<input name="doctor" autocomplete="off" maxlength="80" value="${value('doctor')}"></label>
    <button class="button primary full" type="submit">${item ? 'Сохранить' : 'Добавить'}</button>
  </form>`, { id });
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
  const subject = `${type}/${id}`;
  const canned = /референс|норм/i.test(text) ? 'Референс — диапазон из бланка лаборатории. В карточке биомаркера видны его границы и источник.'
    : /динамик/i.test(text) ? 'В динамике собраны измерения с датой и сопоставимыми единицами. Из любой точки истории можно открыть бланк, из которого взято значение.' : '';
  const result = !canned && !messages.some((message) => message.verdict) && verdict(subject);
  // The first answer about the purpose brings the short personal conclusion, later shown on the page itself.
  if (result) staleDocs(subject).forEach((doc) => { state.updated[doc].stale = false; });
  messages.push({ text: text.trim(), from: 'user' }, result
    ? { text: [`${result.title}.`, result.text, ...result.steps].join(' '), from: 'reply', verdict: true }
    : { text: canned || 'Точнее ответит врач: он увидит все ваши результаты. Можно продолжить с ним в чате или записаться на приём.', from: 'reply' });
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
  'history-patient': (id) => {
    state.historyPatient = id;
    render(); screen.querySelector('.patient-chips [aria-pressed="true"]').focus({ preventScroll: true });
  },
  'add-profile': () => {
    openSheet('Добавить пациента', `<form id="add-profile-form" class="form-stack"><label>Имя<input name="name" autocomplete="off" maxlength="60" pattern=".*\\S.*" required autofocus></label><button class="button primary full" type="submit">Добавить</button></form>`);
    sheet.querySelector('[name="name"]').focus();
  },
  'record-filters': () => {
    const option = (type, name, value, label, checked) => `<label class="sheet-option"><span>${escape(label)}</span><input type="${type}" name="${name}" value="${escape(value)}"${checked ? ' checked' : ''}></label>`;
    const group = (title, rows) => `<fieldset class="sheet-options"><legend>${title}</legend>${rows}</fieldset>`;
    openSheet('Фильтры', `<form id="record-filter-form" class="record-filter-form">
      ${group('Период', recordPeriods.map(([value, label]) => option('radio', 'record-period', value, label, state.recordPeriod === value)).join(''))}
      ${group('Запись', Object.entries(recordScopes).map(([value, label]) => option('checkbox', 'record-scope', value, label, state.recordScopes.includes(value))).join(''))}
      ${group('Специализация', recordSpecialties().map((name) => option('checkbox', 'record-specialty', name, name, state.recordSpecialties.includes(name))).join(''))}
      <div class="record-filter-actions">
        <button type="submit" class="button primary full">Применить</button>
        ${action('clear-record-filters', 'Сбросить', 'text-button record-filter-reset')}
      </div>
    </form>`);
  },
  'quick-kind': (kind) => {
    state.recordKinds = state.recordKinds.includes(kind) ? state.recordKinds.filter((item) => item !== kind) : [...state.recordKinds, kind];
    render(); screen.querySelector(`[data-action="quick-kind"][data-value="${kind}"]`).focus({ preventScroll: true });
  },
  'clear-record-filters': () => {
    for (const option of sheet.querySelectorAll('#record-filter-form input')) option.checked = option.type === 'radio' && !option.value;
  },
  'report-order': (id) => { state.reportOrder = id; render(); document.querySelector(`[data-action="report-order"][data-value="${id}"]`).focus({preventScroll:true}); },
  favorite: (key) => {
    const own = state.favorites[state.patient] || [];
    const added = !own.includes(key);
    state.favorites[state.patient] = added ? [...own, key] : own.filter((item) => item !== key);
    persist(); render(); screen.querySelector('.favorite').focus({ preventScroll: true });
    showNote(added ? 'Теперь он вверху списка анализов' : 'Убрали из избранного');
  },
  retest: (key) => showNote(`Открываем Витрину анализов: ${markers[key].short} в корзине`),
  'add-value': (key) => {
    const [last] = datedPoints(key);
    const ref = last && refOf(last.row);
    const input = (name, label, value, required = '') => `<label>${label}<input name="${name}" inputmode="decimal" autocomplete="off" value="${value}" ${required} pattern="[0-9]+([.,][0-9]+)?" title="Число, например 3,2"></label>`;
    openSheet('Добавить значение', `<form id="value-form" class="form-stack">
      <dl class="form-context"><div><dt>Биомаркер</dt><dd>${markerTitle(key)}</dd></div><div><dt>Пациент</dt><dd>${escape(profiles[state.patient].full)}</dd></div></dl>
      ${input('value', `Значение, ${markers[key].unit}`, '', 'required')}
      <label>Дата сдачи<input name="date" type="date" max="2026-12-04" required value="2026-12-04"></label>
      <div class="value-range">${input('low', 'Норма от', ref ? fmt(ref[0]) : '')}${input('high', 'до', ref ? fmt(ref[1]) : '')}</div>
      <p>${ref ? 'Норма из последнего бланка. Если в новом другая, исправьте.' : 'Норму перепишите из бланка.'} Поля можно оставить пустыми.</p>
      <button class="button primary full" type="submit">Сохранить</button></form>`, { key });
    sheet.querySelector('[name="value"]').focus();
  },
  // ТЗ, «Обсудить»: the AI doctor first, then a doctor online or in person.
  discuss: (subject) => {
    const { out, doctor } = subjectState(subject);
    const chat = pastTelemed();
    const text = (title, detail) => `<span><strong>${title}</strong><small>${detail}</small></span>${icon('chevron', 20)}`;
    openSheet('Обсудить результат', `<div class="sheet-options discuss-options">
      ${link(`chat/${subject}`, `<span class="glyph soft">${icon('sparkle', 22)}</span>${text('С ИИ-врачом', 'Бесплатно, ответит сразу')}`, 'sheet-option')}
      ${action('upsell-chat', `<span class="glyph soft">${icon('online', 22)}</span>${text('В чате с врачом', chat ? `Продолжить с ${chat.specialty === 'Терапевт' ? 'терапевтом' : 'врачом'}, у которого вы были` : 'Консультация онлайн, 1 290 ₽')}`, 'sheet-option', subject)}
      ${out.length ? action('upsell-book', `<span class="glyph soft">${icon('calendar', 22)}</span>${text(`Записаться к ${doctor}у`, 'Приём в клинике рядом')}`, 'sheet-option', doctor) : ''}</div>`);
  },
  period: (id) => { state.period = id; render(); document.querySelector(`[data-action="period"][data-value="${id}"]`).focus({preventScroll:true}); },
  'add-diary': (key) => {
    const type = diaryTypes[key];
    openSheet(type.title, `<form id="diary-form" class="form-stack"><label>Замер, ${type.unit}<input name="value" autocomplete="off" required placeholder="${type.placeholder}" pattern="${type.pattern}" title="Например, ${type.placeholder}"></label><p>${type.hint}</p><button class="button primary full" type="submit">Сохранить</button></form>`, { key });
    sheet.querySelector('[name="value"]').focus();
  },
  'add-medical-item': addMedicalItem,
  'add-medical-document': addMedicalDocument,
  upload: (id) => openSheet(id ? 'Заменить файл' : 'Добавить анализ', `<p>${id ? 'Выберите новый бланк.' : 'Выберите, откуда добавить результат.'}</p><div class="sheet-options">${action('upload-source', `${icon('file', 24)} <span>Выбрать файл</span>${uiIcon('chevron')}`, 'sheet-option', `file/${id}`)}${action('upload-source', `${icon('image', 24)} <span>Добавить фото</span>${uiIcon('chevron')}`, 'sheet-option', `photo/${id}`)}</div>${uploadFormats}`),
  'upload-anyway': (key) => {
    const [patient, twinId] = key.split('/'); const twin = findDoc(twinId);
    const id = `upload-${Date.now()}`;
    state.uploaded.push({ id, patient, title: 'Анализы · ручная загрузка', date: '2026-12-04', source: 'Ручная загрузка', status: 'ready', rows: twin.rows, duplicateOf: twin.id });
    persist(); sheet.close(); navigate(href(`report/${id}`));
  },
  'upsell-chat': (subject) => {
    const chat = pastTelemed();
    const attached = `<div class="informer">${icon('file', 20)}<p>${subject.startsWith('marker/') ? `${markers[subject.split('/')[1]].name}: динамика за всё время` : escape(findDoc(subject.split('/')[1])?.title || 'Результаты')}</p></div>`;
    if (chat) return openSheet('Продолжить чат с врачом', `<p>Вернём вас в чат с врачом, у которого вы были ${dateText(chat.date)}: ${escape(chat.doctor)}, ${chat.specialty.toLocaleLowerCase('ru')}. Результаты приложим к первому сообщению.</p>${attached}<div class="sheet-actions">${action('upsell-done', 'Перейти в чат', 'button order-cta telemed', 'Чат открыт, результаты приложены')}</div>`);
    openSheet('Обсудить с врачом онлайн', `<p>Врач посмотрит результаты и ответит в чате в течение 15 минут. Результаты приложим автоматически.</p>${attached}
      <div class="plan-options">${action('upsell-done', '<span><strong>Разовая консультация</strong><small>Один врач, чат 24 часа</small></span><b>1 290 ₽</b>', 'plan-option', 'Оплата разовой консультации')}${action('upsell-done', '<span><strong>Подписка на онлайн-врачей</strong><small>Консультации без ограничений, любые специалисты</small></span><b>Подробнее</b>', 'plan-option', 'Открываем подписку')}</div>`);
  },
  'upsell-book': (specialist) => openSheet(`Запись: ${specialist}`, `<p>Ближайшие окна в клиниках рядом. Результаты анализов врач увидит в вашей Медкарте.</p><div class="slot-row">${['Сегодня, 18:30', 'Завтра, 10:00', 'Завтра, 16:15'].map((slot) => action('upsell-done', slot, 'tag', `Заявка отправлена: ${slot}`)).join('')}</div><div class="sheet-actions">${action('upsell-done', 'Все врачи и клиники', 'button order-cta tint', 'Открываем каталог врачей')}</div>`),
  'upsell-done': (text) => { sheet.close(); showNote(text); },
  'demo-results': (id) => {
    const item = findOrder(id);
    const docId = `${id}-doc`;
    if (!state.uploaded.some((doc) => doc.id === docId)) state.uploaded.push({ id: docId, patient: item.patient, date: '2026-12-04', source: item.place, title: `Анализы от ${dateText('2026-12-04')}`, appointment: id, status: 'processing', readyAt: Date.now() + 6000, rows: [{ key: 'tsh', value: 4.31 }, { key: 'hb', value: 126 }, { key: 'wbc', value: 5.4 }] });
    setOrder(id, { status: 'Результаты готовы', doc: docId, date: '2026-12-04' });
    showPush('Пришли результаты анализов', `${item.place} прислала бланк. Расшифровываем`, `order/${id}`);
    setTimeout(() => {
      if (['records', 'order', 'report', 'labs', 'medcard'].includes(route()[0])) render();
      showPush('Расшифровка готова', 'ТТГ выше нормы. Результат можно обсудить с врачом', `report/${docId}`);
    }, 6000);
  },
  // «Врач назначил» (ТЗ: из заключения в корзину; если анализа нет в городе — прямо сказать и оставить его в корзине)
  prescription: (value) => {
    const id = documents[value]?.tests ? value : 'conclusion-telemed';
    const doc = documents[id]; const basket = basketOf(doc);
    openSheet('Анализы по назначению', `<p>Назначил терапевт ${doc.doctor} в заключении от ${dateText(doc.date)}.</p>${sourceLink(id)}
      <div class="presc-list">${doc.tests.map(testRow).join('')}</div>
      ${basket.length < doc.tests.length ? `<div class="informer">${icon('info', 20)}<p>Недоступный анализ останется в корзине. Сообщим, когда его можно будет сдать.</p></div>` : ''}
      <div class="sheet-actions">${action('upsell-done', `Добавить в корзину · ${basketSum(doc)} ₽`, 'button order-cta brand', `В корзине ${plural(basket.length, 'анализ', 'анализа', 'анализов')}`)}</div>`);
  },
  'prescription-item': (key) => key === 'ent'
    ? actions['prescribed-visit']('conclusion-telemed')
    : openSheet('Общий анализ крови', `<p>Назначен в заключении терапевта от 18 ноября. От 1 200 ₽, результат завтра.</p>${sourceLink('conclusion-telemed')}<div class="sheet-actions">${action('upsell-done', 'Добавить в корзину', 'button order-cta brand', 'Анализ в корзине')}</div>`),
  'prescribed-visit': (id) => {
    const { visit, date } = documents[id];
    openSheet(visit.title, `<p>Назначен в заключении терапевта от ${dateText(date)}. Покажем врачей рядом со свободными окнами.</p>${sourceLink(id)}<div class="sheet-actions">${action('upsell-done', 'Выбрать врача и время', 'button order-cta brand', `Открываем запись к ${visit.to}`)}</div>`);
  },
  'prescribed-procedure': (id) => {
    const [name, detail] = documents[id].procedures[0];
    openSheet(name, `<p>${detail}. Назначено в заключении от ${dateText(documents[id].date)}. Покажем клиники рядом, где делают эту процедуру.</p>${sourceLink(id)}<div class="sheet-actions">${action('upsell-done', 'Выбрать клинику и время', 'button order-cta brand', 'Открываем запись на процедуру')}</div>`);
  },
  'upload-source': (key) => { const [source, id] = key.split('/'); uploadForm(id, source); },
  'finish-demo': (id) => { const doc = findDoc(id); state.updated[id] = { ...state.updated[id], status: doc.outcome || 'ready' }; persist(); render(); },
  'edit-menu': (id) => { const doc = findDoc(id); const rows = rowsOf(doc); openSheet('Биомаркеры', `<div class="profile-choices">${rows.map((row) => action('edit', `<span>${markers[row.key].name}<small>${fmt(row.value)} ${unitOf(row)}</small></span>${icon('edit', 18)}`, 'profile-choice edit-choice', `${id}/${row.key}`)).join('')}</div>${rows.length < Object.keys(markers).length ? action('edit', `${icon('plus', 18)} Добавить биомаркер`, 'button secondary full', `${id}/`) : ''}`); },
  edit: openEdit,
  'remove-value': (key) => { const [id, marker] = key.split('/'); openSheet('Удалить значение?', `<p>Оно исчезнет из результата и динамики. Бланк сохранится.</p>${action('do-remove', 'Удалить значение', 'button secondary danger full', `${id}/${marker}`)}`); },
  'do-remove': (key) => {
    const [id, marker] = key.split('/');
    // A value typed in by hand has no blank to keep.
    if (findDoc(id).manual && rowsOf(findDoc(id)).length === 1) {
      state.uploaded = state.uploaded.filter((doc) => doc.id !== id);
      persist(); sheet.close();
      if (route()[0] === 'report') navigate(href('labs')); else render();
    } else changeValue(id, marker, null);
    showNote('Значение удалено');
  },
  'refresh-ai': (subject) => { staleDocs(subject).forEach((id) => { state.updated[id].stale = false; }); persist(); render(); showNote('Вывод обновлён'); },
  'set-date': (id) => openSheet('Дата сдачи', `<form id="date-form" class="form-stack"><label>Дата сдачи<input name="date" type="date" max="2026-12-04" required value="${findDoc(id).date}"></label><button class="button primary full" type="submit">Сохранить</button></form>`, { id }),
  'cancel-order': (id) => findOrder(id).type === 'lab'
    ? openSheet('Отменить заказ?', `<p>Отправим отмену в лабораторию. Если она её подтвердит, вернём деньги.</p>${action('do-cancel', 'Отменить заказ', 'button secondary danger full', id)}`)
    : openSheet('Отменить запись?', `<p>Запись останется в истории, к этому врачу можно будет записаться ещё раз.</p>${action('do-cancel', 'Отменить запись', 'button secondary danger full', id)}`),
  'do-cancel': (id) => {
    const lab = findOrder(id).type === 'lab';
    setOrder(id, { status: lab ? 'Отменяем заказ' : 'Отменена', changed: demoNow.slice(0, 10) });
    showNote(lab ? 'Отмена отправлена в лабораторию' : 'Запись отменена');
  },
  'open-results': (id) => navigate(href(`report/${findOrder(id).doc}`)),
  'open-conclusion': (id) => navigate(href(`document/${conclusionId(findOrder(id))}`)),
  'open-chat': (id) => { const item = findOrder(id); openSheet('Чат консультации', `<p>${item.doctor ? `${escape(item.doctor)}, ${item.specialty.toLocaleLowerCase('ru')}.` : 'Опрос перед консультацией.'}</p><p>В приложении здесь открывается чат.</p>`); },
  review: (id) => openSheet('Оставить отзыв', `<p>${escape(findOrder(id).doctor || findOrder(id).title)} · ${escape(findOrder(id).place)}</p><p>В приложении здесь открывается форма отзыва.</p>${action('do-review', 'Отзыв отправлен', 'button primary full', id)}`),
  'do-review': (id) => { setOrder(id, { reviewed: true }); showNote('Спасибо за отзыв'); },
  'add-receipt': (id) => openSheet('Добавить чек', `<p>Приложите чек о визите, чтобы получить 500 ₽ по акции.</p>${action('do-receipt', 'Добавить пример чека', 'button primary full', id)}`),
  'do-receipt': (id) => { setOrder(id, { receipt: true }); showNote('Чек добавлен, он лежит в деталях записи'); },
  'add-visit': () => visitForm(),
  'edit-visit': visitForm,
  'remove-visit': (id) => openSheet('Удалить посещение?', `<p>Оно исчезнет из истории вместе с приложенными документами.</p>${action('do-remove-visit', 'Удалить посещение', 'button secondary danger full', id)}`),
  'do-remove-visit': (id) => {
    state.addedVisits = state.addedVisits.filter((item) => item.id !== id);
    delete state.orders[id];
    persist(); sheet.close(); history.replaceState(history.state, '', href('records')); render(true); showNote('Посещение удалено');
  },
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
  repeat: (id) => openSheet('Повторная запись', `<p>${findOrder(id).title} · ${findOrder(id).place}</p>${button('home', 'Перейти к поиску', 'primary full')}`),
  directions: (id) => openSheet('Адрес клиники', `<p>${findOrder(id).place} · ${findOrder(id).address}</p><p>Демонстрационный адрес</p>`),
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
  if (view) {
    if (route()[0] === 'records') {
      const { patient, historyPatient = '', recordKinds = [], recordSpecialties = [], recordScopes = [], recordPeriod = '' } = view;
      Object.assign(state, { patient, historyPatient: Object.hasOwn(profiles, historyPatient) ? historyPatient : '', recordKinds, recordSpecialties, recordScopes, recordPeriod });
    } else {
      const { patient, query } = view;
      Object.assign(state, { patient, query });
    }
  }
  countFabVisit();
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
    const { patient, historyPatient, recordKinds, recordSpecialties, recordScopes, recordPeriod, query } = state;
    const focusHref = anchor?.getAttribute('href');
    entry.view = { patient, historyPatient, recordKinds, recordSpecialties, recordScopes, recordPeriod, query, scrollY: deviceScroll.scrollTop, focusHref, focusIndex: linksTo(focusHref).indexOf(anchor) };
  }
  if (anchor?.hasAttribute('data-verify-edit')) {
    const { id, marker } = state.sheetData;
    entry.editDraft = { key: `${id}/${marker}`, value: document.querySelector('#edit-form [name="value"]').value };
  }
  history.replaceState(entry, '');
  history.pushState({ prototype: true }, '', hash);
  state.query = '';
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
  if (anchor && !event.defaultPrevented && !event.metaKey && !event.ctrlKey && anchor.hash !== location.hash) {
    event.preventDefault();
    navigate(anchor.hash, anchor);
  }
  if (anchor && sheet.contains(anchor) && sheet.open) sheet.close();
  if (event.target === sheet) sheet.close();
});

document.addEventListener('input', (event) => {
  if (event.target.id === 'lab-search') { state.query = event.target.value; document.querySelector('#lab-list').innerHTML = labsBody(); }
  if (event.target.id === 'medcard-search') { state.query = event.target.value; document.querySelector('#medcard-body').innerHTML = medcardBody(); }
  if (event.target.dataset.toggle === 'only-out') { state.onlyOut = event.target.checked; render(); screen.querySelector('[data-toggle="only-out"]').focus({ preventScroll: true }); }
});

document.addEventListener('submit', (event) => {
  const { id } = event.target;
  if (!['record-filter-form', 'visit-form', 'diary-form', 'value-form', 'add-profile-form', 'chat-form', 'edit-form', 'upload-form', 'medical-document-form', 'date-form', 'reschedule-form'].includes(id)) return;
  event.preventDefault();
  const fields = new FormData(event.target);
  if (id === 'record-filter-form') {
    state.recordPeriod = fields.get('record-period') || '';
    state.recordScopes = fields.getAll('record-scope');
    state.recordSpecialties = fields.getAll('record-specialty');
    sheet.close();
    render();
    screen.querySelector('[data-action="record-filters"]').focus({ preventScroll: true });
    return;
  }
  const data = state.sheetData;
  if (id === 'visit-form') {
    const text = (name) => fields.get(name).trim();
    const place = text('place');
    const clinic = appointments.find((item) => item.type === 'doctor' && !item.external && item.place === place);
    const { address = '', landmark = '', phone = '' } = clinic || {};
    const values = { title: text('title'), date: fields.get('date'), doctor: text('doctor'), place, address, landmark, phone, bookable: !!clinic };
    if (data.id) { setOrder(data.id, values); showNote('Посещение сохранено'); return; }
    const visit = { id: `visit-${Date.now()}`, manual: true, external: 'Добавлено вручную', type: 'doctor', status: 'Вне НаПоправку', patient: fields.get('patient'), ...values };
    state.addedVisits.push(visit);
    persist();
    sheet.close();
    navigate(href(`order/${visit.id}`));
    showNote('Посещение добавлено в историю');
    return;
  }
  if (id === 'diary-form') {
    const own = state.diaries[state.patient] ??= {};
    own[data.key] = [[new Date(demoToday).toISOString().slice(0, 10), fields.get('value').trim()], ...(own[data.key] || [])];
    persist(); sheet.close(); render(); showNote('Замер сохранён');
    return;
  }
  if (id === 'value-form') {
    const number = (name) => fields.get(name).trim() ? Number(fields.get(name).replace(',', '.')) : null;
    const [low, high] = [number('low'), number('high')];
    if (low !== null && high !== null && low >= high) {
      const field = event.target.elements.high;
      field.setCustomValidity('Верхняя граница нормы должна быть больше нижней'); field.reportValidity();
      field.addEventListener('input', () => field.setCustomValidity(''), { once: true });
      return;
    }
    const date = fields.get('date');
    state.uploaded.push({ id: `value-${Date.now()}`, manual: true, patient: state.patient, date, source: 'Введено вручную', title: markerTitle(data.key), status: 'ready', rows: [{ key: data.key, value: number('value'), range: low !== null && high !== null ? [low, high] : null }] });
    const oldest = new Date(demoToday); oldest.setUTCMonth(oldest.getUTCMonth() - Number(state.period));
    if (state.period !== 'all' && Date.parse(date) < oldest.getTime()) state.period = 'all';
    persist(); sheet.close(); render(); showNote('Значение добавлено');
    return;
  }
  if (id === 'add-profile-form') {
    const name = fields.get('name').trim();
    const patientId = `patient-${crypto.getRandomValues(new Uint32Array(2)).join('-')}`;
    const profile = { name, full: name };
    profiles[patientId] = addedProfiles[patientId] = profile;
    if (route()[0] === 'records') { state.historyPatient = patientId; persist(); sheet.close(); render(); } else chooseProfile(patientId);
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
    if (findDoc(data.id).status === 'error') state.updated[data.id] = { ...state.updated[data.id], status: 'ready' };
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
    const twin = outcome === 'duplicate' && (docList().find((doc) => doc.patient === patient && doc.source !== 'Ручная загрузка' && doc.status === 'ready') || docList().find((doc) => doc.status === 'ready'));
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
  if (!Object.hasOwn(profiles, state.patient)) { state.patient = 'self'; persist(); }
  if (!Object.hasOwn(profiles, state.historyPatient) || Object.keys(profiles).length === 1) state.historyPatient = '';
  render();
  renderDemoPanel();
}
// ---- Demo panel (desktop, right of the phone): scenarios with a short description, entry points and modes ----
const demoScenarios = [
  { id: 'home', title: 'Главная: «Врач назначил»', text: 'Назначения из заключения врача. Тап по карточке собирает корзину; анализ, которого нет в городе, остаётся в ней с пометкой. Из шторки открывается исходное заключение.', go: 'home', run: 'prescription', cta: 'Открыть назначения' },
  { id: 'records', title: 'История посещений', text: 'Все визиты одной лентой: сначала ближайшие, потом прошедшие. Состав карточки и кнопки зависят от статуса.', go: 'records', match: ['records', 'order'] },
  { id: 'visit', title: 'Посещение вне НаПоправку', text: 'Добавить визит вручную. Клинику и врача можно не указывать и дописать позже.', go: 'records', run: 'add-visit', cta: 'Добавить посещение' },
  { id: 'lab', title: 'Результаты от лаборатории', text: 'Лаборатория присылает бланк, он сам уходит на расшифровку. Пуш «Пришли результаты», через 6 секунд — «Расшифровка готова».', go: 'order/checkup', run: 'demo-results', value: 'checkup', cta: 'Запустить' },
  { id: 'report', title: 'Анализ', text: 'Фильтр «Только отклонения», исходный бланк и правка значений. При отклонении предлагаем обсудить результат с нужным врачом.', go: 'report/nov', match: ['report'] },
  { id: 'marker', title: 'Биомаркер', text: 'Сверху значение, динамика и кнопки, общие тексты внизу. Нажмите на значение в истории, чтобы исправить его.', go: 'marker/tsh', match: ['marker'] },
  { id: 'upload', title: 'Загрузка анализа', text: 'После расшифровки предлагаем обсудить результат с врачом. В форме можно выбрать бланк: читаемый, нечитаемый или дубль.', go: 'labs', run: 'upload', cta: 'Добавить анализ', match: ['labs'] },
  { id: 'chat-source', title: 'Анализ из чата с врачом', text: 'Файл, присланный в онлайн-консультации, сам попадает в Медкарту и ссылается на чат.', go: 'report/chat-cbc' },
  { id: 'ai', title: 'ИИ-врач', text: 'Спрашивает, для чего сдавали анализ, и даёт личный вывод. После чата вывод появляется на странице биомаркера или анализа.', go: 'chat/marker/tsh', match: ['chat'] },
  { id: 'medcard', title: 'Медданные', text: 'Разделы плитками, поиск по биомаркерам, анализам и документам. Кнопка «Добавить» через несколько визитов сворачивается в плюс.', go: 'medcard', match: ['medcard', 'about', 'diaries', 'collection', 'document'] },
];
function demoPanel() {
  const noSub = localStorage.getItem('medcard-demo-nosub') === '1';
  const [page, id] = route();
  const current = demoScenarios.find((sc) => sc.go === `${page}${id ? `/${id}` : ''}`) || demoScenarios.find((sc) => sc.match?.includes(page));
  const seg = (name, options, value) => `<div class="demo-seg" role="group">${options.map(([v, label]) => `<button type="button" data-demo-mode="${name}" data-value="${v}" aria-pressed="${v === value}">${label}</button>`).join('')}</div>`;
  return `<div class="demo-head"><h2>Сценарии демо</h2><button type="button" class="demo-close" data-demo-close aria-label="Закрыть сценарии">${icon('close', 18)}</button></div>
    <div class="demo-modes">
      <div><span>Записи</span>${seg('statuses', [['0', 'Обычные'], ['1', 'Все статусы']], showAllStatuses() ? '1' : '0')}</div>
      <div><span>Пациент на карточке</span>${seg('card-patient', [['1', 'Аватар'], ['0', 'Скрыт']], showCardPatient() ? '1' : '0')}</div>
      <div><span>Кнопка «Добавить»</span>${seg('fab', [['0', 'Первые визиты'], ['1', 'Плюс']], fabOpen() ? '0' : '1')}</div>
      <div><span>Пациентов</span>${seg('family', ['1', '2', '3', '4'].map((n) => [n, n]), String(familyCount()))}</div>
      <div><span>Чат с врачом</span>${seg('sub', [['0', 'Был'], ['1', 'Не было']], noSub ? '1' : '0')}</div>
      <div><span>Пациент</span>${seg('patient', Object.entries(profiles).map(([key, p]) => [key, p.full]), state.patient)}</div>
    </div>
    <p class="demo-hint">«Не было» показывает апсейл без подписки: разовая консультация или подписка.</p>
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
  if (event.target.closest('[data-demo-reset]')) { localStorage.removeItem(storageKey); localStorage.removeItem('medcard-demo-nosub'); localStorage.removeItem(statusesKey); localStorage.removeItem(cardPatientKey); localStorage.removeItem(familyKey); localStorage.removeItem(fabKey); location.hash = href('home'); location.reload(); return; }
  if (['statuses', 'card-patient'].includes(mode?.dataset.demoMode)) { localStorage.setItem(mode.dataset.demoMode === 'statuses' ? statusesKey : cardPatientKey, mode.dataset.value); render(); renderDemoPanel(); return; }
  if (mode?.dataset.demoMode === 'fab') { localStorage.setItem(fabKey, mode.dataset.value === '1' ? fabIntro + 1 : 0); render(); renderDemoPanel(); return; }
  if (mode?.dataset.demoMode === 'family') { localStorage.setItem(familyKey, mode.dataset.value); syncFamily(); showNote(`Пациентов: ${mode.dataset.value}`); return; }
  if (mode?.dataset.demoMode === 'sub') { localStorage.setItem('medcard-demo-nosub', mode.dataset.value); render(); renderDemoPanel(); return; }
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
if (!location.hash) history.replaceState(null, '', href('home'));
countFabVisit();
render();
renderDemoPanel();
