import { profiles as demoProfiles, appointments, markers, reports, documents, markerFaq, clinicalNotes, diaryTypes, diaries } from './prototype-data.js?v=tz-1223-2';
import { preparationContent } from './preparation.js?v=tz-1223-2';
import './patient-folders.js?v=folders-1';
import { homeScreen } from './home-screen.js?v=tz-1223-2';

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
// Own storage: the demo never touches what the original prototype saved in the same browser.
const storageKey = 'medcard-demo-tz-1223';
const saved = (() => { try { return JSON.parse(localStorage.getItem(storageKey)) || {}; } catch { return {}; } })();
const addedProfiles = saved.addedProfiles || {};
const profiles = { ...addedProfiles };
// «Мои записи» view: 'folders' = family folders (variant A, default since Artem 2026-12-06), 'tabs' = Записи/Медкарта segment (variant B).
// Demo by «Мои записи + Медкарта» (2026-12-18): one section split into two tabs, so 'tabs' opens by default here. Folders stay in the switch.
const viewKey = 'medcard-demo-tz-view';
const recordsView = () => localStorage.getItem(viewKey) === 'folders' ? 'folders' : 'tabs';
// Demo family size (Artem 2026-12-07): «Пациентов» 1–4 in the scenario panel, default 3, same in both views.
// Members beyond the count disappear with their records and documents; profiles the user added stay.
const familyKey = 'medcard-demo-tz-family';
const noSubKey = 'medcard-demo-tz-nosub';
// Team chat, 9 December: one timeline of all visits, whichever way they were booked, and four defaults for an A/B test.
const feedKey = 'medcard-demo-tz-feed';
const feedVariants = {
  A: ['all', 'Всегда открываем все события.'],
  B: ['own', 'Всегда открываем с фильтром «Через НаПоправку».'],
  C: ['entry', 'Из «Моих записей» открываем с фильтром «Через НаПоправку», из Медкарты без фильтра.'],
  D: ['online', 'Всегда открываем с фильтром «С онлайн-записью».'],
};
const feedVariant = () => Object.hasOwn(feedVariants, localStorage.getItem(feedKey) || '') ? localStorage.getItem(feedKey) : 'A';
const recordScopes = { all: 'Все события', own: 'Через НаПоправку', online: 'С онлайн-записью' };
let sectionEntry = 'records';
function defaultScope() {
  const [scope] = feedVariants[feedVariant()];
  return scope === 'entry' ? (sectionEntry === 'records' ? 'own' : 'all') : scope;
}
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
  patient: Object.hasOwn(profiles, saved.patient) ? saved.patient : 'self', recordKinds: [], recordPatients: [], recordQuery: '', recordSearch: false, recordPeriod: 'all', recordSpecialties: [], recordScope: 'all', showCancelled: false,
  medQuery: '', markerOrder: 'out', viewed: saved.viewed || {}, diaries: saved.diaries || {}, listMode: 'markers', reportOrder: 'status', period: '6', query: '',
  edited: saved.edited || {}, uploaded: saved.uploaded || [], updated: saved.updated || {},
  orders: saved.orders || {}, dates: saved.dates || {}, uploadedDocuments: saved.uploadedDocuments || [],
  chats: saved.chats || {}, sheetData: null,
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
const uiIcon = (name) => `<img class="icon ui-icon" src="../assets/ui-${name}.svg" width="24" height="24" alt="">`;
// NP Icons: 24/Outlined/Chevron-Left and 24/Outlined/Plus.
const headerIconPaths = {
  back: 'M14 7L9 12L14 17',
  plus: 'M12 6V12M12 12L12 18M12 12H6M12 12L18 12',
};
const headerIcon = (name) => `<svg class="icon" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${headerIconPaths[name]}"/></svg>`;
const avatar = (id) => `<img class="avatar" src="../assets/np-avatars/${demoProfiles[id]?.avatar || 'unisex.svg'}" alt="">`;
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
  const item = appointments.find((order) => order.id === (id === 'request' ? 'clinic-request' : id));
  return item && { ...item, ...state.orders[item.id] };
};
const rowsOf = (doc) => Object.entries({ ...Object.fromEntries(doc.rows.map((row) => [row.key, row])), ...state.edited[doc.id] }).map(([key, row]) => typeof row === 'number' ? { key, value: row } : row).filter(Boolean);
const refOf = (row) => row.incomparable ? null : row.range || markers[row.key].range;
const unitOf = (row) => row.unit || markers[row.key].unit;
const stateOf = (row) => { const ref = refOf(row); return !ref ? ['Нет нормы', 'neutral'] : row.value < ref[0] ? ['Ниже нормы', 'warn'] : row.value > ref[1] ? ['Выше нормы', 'warn'] : ['В норме', 'good']; };
const patientDocs = (patient = state.patient) => docList().reverse().filter((doc) => doc.patient === patient).sort((a, b) => b.date.localeCompare(a.date));
// ТЗ: статусы «В обработке» и «Готово»; при ошибке расшифровка перезапускается сама, статус не меняется.
const statusMap = { ready: ['Готово', 'good'], processing: ['В обработке', 'pending'], error: ['В обработке', 'pending'] };

function persist() {
  try { localStorage.setItem(storageKey, JSON.stringify({ patient: state.patient, addedProfiles, edited: state.edited, uploaded: state.uploaded, updated: state.updated, orders: state.orders, dates: state.dates, uploadedDocuments: state.uploadedDocuments, chats: state.chats, viewed: state.viewed, diaries: state.diaries })); } catch { /* The current session still works. */ }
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
  if (recordsView() === 'folders') {
    if (section === 'records') return `<header class="main-head folder-page-title"><h1>Мои записи</h1></header>`;
    // Same glass top bar as other inner screens (round back button), chips in the pinned island.
    return `<div class="pinned-head">${titleBar('Медкарта', 'records')}${patientChipRow()}${medSearch()}</div>`;
  }
  const sections = [['records', 'Записи'], ['medcard', 'Медкарта']].map(([key, title]) =>
    key === section ? `<h1><a href="${href(key)}" aria-current="page">${title}</a></h1>` : `<a href="${href(key)}">${title}</a>`
  ).join('');
  return `<header class="main-head family-head">
    <nav class="section-switch" aria-label="Разделы">${sections}</nav>
    ${section === 'medcard' ? patientChipRow() + medSearch() : recordTools()}
  </header>`;
}

const mainTabItems = [['home', 'Главная', 'home'], ['records', 'Мои записи', 'records'], ['online', 'Онлайн-<br>консультации', 'chat'], ['tracker', 'Трекер<br>здоровья', 'tracker'], ['profile', 'Профиль', 'profile']];
function footer(active) {
  tabbar.innerHTML = '<div class="tabbar-pill">' + mainTabItems.map(([id, title, asset]) => {
    const selected = active === id;
    const variant = id === 'home' && selected ? '-active' : id === 'records' && !selected ? '-inactive' : '';
    return `<a href="${href(id)}"${selected ? ' aria-current="page"' : ''}><span class="tab-icon"><img src="../assets/tab-${asset}${variant}.svg" width="24" height="24" alt=""></span><span>${title}</span></a>`;
  }).join('') + '</div>';
}

const recordTypes = [['doctor', 'Приёмы'], ['online', 'Онлайн'], ['lab', 'Анализы']];
const appointmentType = { doctor: 'Очный приём', lab: 'Анализы', online: 'Онлайн-консультация' };
const timelineDate = new Intl.DateTimeFormat('ru', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
function orderStatusLabel(item) {
  if (item.type !== 'lab') return item.status;
  return { 'Результаты готовы': 'Бланки получены', 'Часть результатов готова': 'Часть бланков получена' }[item.status] || item.status;
}

function orderTone(item) {
  if (item.status === 'Отменена') return 'negative';
  if (item.group === 'requests' || item.labState === 'partial') return 'progress';
  return item.doc || item.group === 'upcoming' ? 'good' : 'neutral';
}
const recordSymbol = '<span class="icon record-symbol" aria-hidden="true"></span>';
// Demo record IDs: stable 11-digit numbers derived from the record id.
const recordId = (item) => item.reference && /^\d+$/.test(item.reference) ? item.reference : String(90897620000 + [...item.id].reduce((sum, ch) => (sum * 31 + ch.charCodeAt(0)) % 9973, 7));
const plural = (n, one, few, many) => `${n} ${n % 10 === 1 && n % 100 !== 11 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? few : many}`;
function relativeDay(item) {
  const days = Math.round((Date.parse(item.date) - demoToday) / 864e5);
  return days === 0 ? 'Сегодня' : days === 1 ? 'Завтра' : days === 2 ? 'Послезавтра' : dateText(item.date);
}
const metro = (item) => item.landmark ? `м. ${item.landmark.replace(' · ', ', ')}` : '';

// ---- Records feed by «Мои записи + Медкарта» (2026-12-18): Заявки → Актуальные → История ----
const daysSince = (date) => (demoToday - Date.parse(date)) / 864e5;
// A lab order stays current for 7 days after the results, a finished online visit for 3 days or until the conclusion is opened.
function recordStage(item) {
  if (item.group === 'requests') return 'requests';
  if (item.status === 'Отменена' || item.external) return 'history';
  if (item.group === 'upcoming') return 'actual';
  if (item.type === 'lab' && item.readyAt && daysSince(item.readyAt) <= 7) return 'actual';
  if (item.type === 'online' && item.conclusion && !state.viewed[item.conclusion] && daysSince(item.date) <= 3) return 'actual';
  return 'history';
}
const shortName = (full) => { const [first, middle, last] = String(full || '').split(' '); return last ? `${first[0]}. ${middle[0]}. ${last}` : full; };
// What the patient wants to know about a result: is everything fine, not whether the file is processed (ТЗ, ОС 3.3).
function answerOf(doc) {
  if (!doc) return null;
  if (doc.status !== 'ready') return ['В обработке', 'pending', 'clock'];
  const rows = rowsOf(doc); const rated = rows.filter(refOf);
  const out = rated.filter((row) => stateOf(row)[1] === 'warn');
  if (out.length) return [`${out.length} вне нормы`, 'warn', 'alert'];
  return rated.length ? [rated.length === 1 ? 'В норме' : 'Всё в норме', 'good', 'check'] : ['Без нормы', 'neutral', 'info'];
}
// A value without the lab's reference is never called normal.
function rowsNorm(rows) {
  const unrated = rows.filter((row) => !refOf(row)).length;
  if (unrated === rows.length) return 'норма не указана';
  if (unrated) return `${rows.length - unrated} в норме, ${unrated} без нормы`;
  return rows.length === 2 ? 'оба в норме' : rows.length === 1 ? 'в норме' : 'все в норме';
}
const answerBadge = (doc) => { const answer = answerOf(doc); return answer ? badge(`${icon(answer[2], 14)}${answer[0]}`, answer[1]) : ''; };
function answerText(doc) {
  const rows = rowsOf(doc); const out = rows.filter((row) => stateOf(row)[1] === 'warn');
  if (rows.some((row) => !refOf(row)) && !out.length) return `${plural(rows.length, 'биомаркер', 'биомаркера', 'биомаркеров')}, ${rowsNorm(rows)}`;
  if (!out.length) return rows.length === 1 ? 'Биомаркер в норме' : rows.length === 2 ? 'Оба биомаркера в норме' : `Все ${plural(rows.length, 'биомаркер', 'биомаркера', 'биомаркеров')} в норме`;
  return out.length === 1 ? `${markers[out[0].key].short} ${stateOf(out[0])[0].toLocaleLowerCase('ru')}` : `${plural(out.length, 'биомаркер', 'биомаркера', 'биомаркеров')} вне нормы`;
}
const recordPhoto = (item) => item.photo ? `records/${item.photo}` : item.portrait ? 'records/doctor-sokolova.jpg' : 'records/clinic.png';
const labTitle = (item) => item.type === 'lab' && item.tests ? (item.tests.length > 2 ? plural(item.tests.length, 'анализ', 'анализа', 'анализов') : item.tests.join(' и ')) : item.title;
const recordFace = (item) => Object.keys(profiles).length > 1 ? `<span class="rec-patient">${avatar(item.patient)}${escape(profiles[item.patient]?.full || '')}</span>` : '';
const prescribed = (doc) => [doc?.tests?.length ? plural(doc.tests.length, 'анализ', 'анализа', 'анализов') : '', doc?.visit ? doc.visit.title[0].toLocaleLowerCase('ru') + doc.visit.title.slice(1) : ''].filter(Boolean).join(' и ');
// Everything a short card says: status, one bold line, title, who, an optional note and one action.
function recordView(item) {
  const when = `${relativeDay(item)}, ${item.time}`;
  const who = [item.doctor ? shortName(item.doctor) : '', item.type === 'online' ? 'Онлайн' : item.place].filter(Boolean).join(' · ');
  const title = item.listTitle || labTitle(item);
  if (item.group === 'requests') return { status: ['Заявка отправлена', 'progress', 'send'], when, title: item.specialty ? `Приём: ${item.specialty.toLocaleLowerCase('ru')}` : title, who, note: 'Клиника перезвонит, чтобы подтвердить время', cta: ['order-phone', 'Позвонить в клинику', 'tint'] };
  if (item.group === 'upcoming') return {
    online: { status: ['Подтверждена', 'good', 'check'], when, title, who, unread: item.unread, cta: ['join-online', 'Войти в консультацию', 'telemed'] },
    lab: { status: ['Ожидает сдачи', 'good', 'check'], when: `${relativeDay(item)}, до ${item.collectionUntil || item.time}`, title, who: [item.place, item.landmark ? metro(item) : ''].filter(Boolean).join(' · '), cta: ['preparation', 'Как подготовиться', 'tint'] },
    doctor: { status: ['Запись подтверждена', 'good', 'check'], when, title, who: [who, item.landmark ? metro(item) : ''].filter(Boolean).join(' · '), cta: ['directions', 'Как добраться', 'tint'] },
  }[item.type];
  const doc = findDoc(item.doc);
  if (item.type === 'lab') {
    const answer = doc?.status === 'ready';
    return { status: answer ? ['Результаты готовы', 'good', 'check'] : ['Расшифровываем', 'pending', 'clock'], when: answer ? answerText(doc) : 'Бланк получен', alert: answer && answerOf(doc)[1] === 'warn', title, who: `Сдан ${dateText(item.date)} · ${item.place}`, cta: ['open', 'Посмотреть расшифровку', 'brand', `report/${item.doc}`] };
  }
  const conclusion = documents[item.conclusion]; const next = prescribed(conclusion);
  return { status: ['Заключение готово', 'good', 'check'], when: next ? `Назначено: ${next}` : 'Врач ответил', title, who: `${dateText(item.date)} · ${shortName(item.doctor)}`, cta: ['open', 'Открыть заключение', 'brand', `document/${item.conclusion}`] };
}
function orderCard(item) {
  const view = recordView(item);
  const [name, label, tone, value] = view.cta;
  const cta = name === 'open' ? link(value, label, `button order-cta ${tone}`) : action(name, label, `button order-cta ${tone}`, item.id, name === 'preparation');
  return `<li class="rec-card">${link(`order/${item.id}`, `<span class="rec-top">${badge(`${icon(view.status[2], 14)}${view.status[0]}`, view.status[1])}${recordFace(item)}</span>
    <strong class="rec-when${view.alert ? ' alert' : ''}">${view.when}${view.unread ? `<b class="order-unread">${plural(view.unread, 'сообщение', 'сообщения', 'сообщений')}</b>` : ''}</strong>
    <span class="rec-body"><img class="order-photo" src="../assets/${recordPhoto(item)}" width="40" height="40" alt=""><span><strong>${escape(view.title)}</strong><small>${escape(view.who)}</small></span></span>
    ${view.note ? `<span class="rec-note">${view.note}</span>` : ''}`, 'rec-link')}${cta}</li>`;
}
// History is a dense list, but «Записаться ещё раз» stays visible in every row: one booking in five starts from this section.
function historyRow(item) {
  const doc = findDoc(item.doc);
  const outcome = item.status === 'Отменена' ? badge(`${icon('close', 14)}Отменена`, 'negative')
    : doc ? answerBadge(doc)
    : item.labState === 'withheld' ? badge(`${icon('info', 14)}Нет бланка`, 'neutral')
    : item.external ? badge('Вне НаПоправку', 'neutral')
    : item.conclusion ? badge(`${icon('file', 14)}Заключение`, 'progress') : '';
  const [name, label, value] = item.labState === 'withheld' ? ['upload', 'Добавить бланк', '']
    : item.external && !item.bookable ? ['demo-search', 'Найти врача', '']
    : ['repeat', item.type === 'online' ? 'Обратиться повторно' : item.type === 'lab' ? 'Сдать ещё раз' : 'Записаться ещё раз', item.id];
  const title = item.listTitle || labTitle(item);
  const place = item.source ? item.source : item.patient !== 'self' && Object.keys(profiles).length > 1 ? profiles[item.patient].full : item.doctor ? shortName(item.doctor) : item.place;
  return `<li class="hist-row">${link(item.opens || `order/${item.id}`, `<img class="order-photo" src="../assets/${recordPhoto(item)}" width="40" height="40" alt=""><span class="row-text"><strong>${escape(title)}</strong><span>${dateText(item.date)} · ${escape(place)}</span></span>${uiIcon('chevron')}`, 'hist-link')}
    <div class="hist-foot">${outcome}${action(name, label, 'button hist-cta', value)}</div></li>`;
}

// ---- Family folders (Artem's ChatGPT study, navigation-study/): one glass folder per patient opens their Медкарта ----
const folderDocCount = (id) => patientDocs(id).length + [...Object.values(documents), ...state.uploadedDocuments].filter((doc) => doc.patient === id).length;
function patientFolder([id, profile], index) {
  const labs = patientDocs(id);
  const files = [...Object.values(documents), ...state.uploadedDocuments].filter((doc) => doc.patient === id);
  const total = labs.length + files.length;
  const latest = labs.find((doc) => doc.status === 'ready');
  const name = id === 'self' ? profile.full : profile.name;
  const previews = [...(labs.length ? ['lab'] : []), ...files.map((file) => file.category)];
  const types = ['lab', 'conclusion', 'exam', 'document'].filter((type) => previews.includes(type)).slice(0, 3);
  const images = types.map((type) => type === 'lab' && latest?.id === 'child-test' ? 'child-lab' : type);
  // Improvement: a folder says when something needs a look (decoding in progress or a fresh result).
  const pending = labs.filter((doc) => doc.status !== 'ready').length;
  const fresh = labs.filter((doc) => doc.status === 'ready' && doc.date >= '2026-11-27').length;
  // Green counter in the folder corner (Artem 2026-12-05): number of new items (fresh results + results in decoding).
  const fresh_total = pending + fresh;
  const badge = fresh_total ? `<span class="folder-badge">${fresh_total > 99 ? '99+' : fresh_total}</span>` : '';
  const art = `<family-glass-folder aria-hidden="true" data-name="${escape(name)}" data-count="${total}" data-tone="${index % 3}" data-previews="${images.join(' ')}"></family-glass-folder>`;
  const label = `Открыть Медкарту · ${profile.full}. Документов: ${total}${fresh_total ? `. Новых: ${fresh_total}` : ''}`;
  // Our own caption over the widget: name and document count render the same in every browser (the widget's own label is hidden).
  const caption = `<span class="folder-caption" aria-hidden="true"><span><b>${escape(name)}</b><small>${plural(total, 'документ', 'документа', 'документов')}</small></span></span>`;
  return `<li class="folder-item">${link('medcard/' + id, art + caption + badge, 'glass-folder', label)}</li>`;
}
function folderPreview() {
  // Improvement: the last tile adds a family member, same as «+» in the patient chips.
  const add = `<li class="folder-item folder-add-item"><button type="button" class="folder-add" data-action="add-profile" aria-haspopup="dialog"><span class="folder-add-icon">${icon('plus', 22)}</span><span>Добавить<br>члена семьи</span></button></li>`;
  return `<section class="family-cards" aria-labelledby="family-heading"><div class="family-heading"><h2 id="family-heading">Медкарты семьи</h2><div class="folder-controls">${action('folders-prev', icon('back', 16), 'folder-step')}${action('folders-next', icon('chevron', 16), 'folder-step')}</div></div><ul class="folder-rail" aria-label="Папки пациентов">${Object.entries(profiles).map(patientFolder).join('')}${add}</ul></section>`;
}
let folderOffset = 0;
function setupFolderScroll(rail) {
  const prev = screen.querySelector('[data-action="folders-prev"]');
  const next = screen.querySelector('[data-action="folders-next"]');
  prev.setAttribute('aria-label', 'Предыдущие папки');
  next.setAttribute('aria-label', 'Следующие папки');
  const sync = () => {
    folderOffset = rail.scrollLeft;
    prev.disabled = rail.scrollLeft < 1;
    next.disabled = rail.scrollLeft >= rail.scrollWidth - rail.clientWidth - 1;
  };
  rail.scrollLeft = folderOffset;
  sync();
  rail.addEventListener('scroll', sync, { passive: true });
}
function scrollFolders(direction) {
  const rail = screen.querySelector('.folder-rail');
  const step = rail.children[1].offsetLeft - rail.children[0].offsetLeft;
  rail.scrollBy({ left: direction * step, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
}

// Requests and upcoming visits stay visible under any scope: a default filter must never hide a visit the patient has to attend.
const inScope = (item) => state.recordScope === 'all' || recordStage(item) !== 'history' || (state.recordScope === 'own' ? !item.external : !!item.bookable);
// Quick filters over the feed: where the visit was booked (team chat), then its type (ТЗ). The rest lives in the sheet.
function recordTools() {
  const count = state.recordPatients.length + state.recordSpecialties.length + (state.recordPeriod !== 'all') + state.showCancelled;
  const folders = recordsView() === 'folders';
  if (state.recordSearch && !folders) return `<div class="rec-tools searching"><label class="search-field">${icon('search', 20)}<input type="search" id="record-search" placeholder="Врач, услуга или клиника" aria-label="Поиск по записям" value="${escape(state.recordQuery)}"></label>${action('record-search-close', 'Отмена', 'text-button')}</div>`;
  return `<div class="rec-tools" role="group" aria-label="Фильтры записей">
    ${folders ? '' : action('record-search', `<span class="sr-only">Поиск по записям</span>${icon('search', 20)}`, 'tool-round')}
    <button type="button" class="tool-round${count ? ' on' : ''}" data-action="record-filters" aria-haspopup="dialog"><span class="sr-only">Все фильтры${count ? `, выбрано: ${count}` : ''}</span>${icon('filter', 20)}${count ? `<b aria-hidden="true">${count}</b>` : ''}</button>
    ${['own', 'online'].map((key) => `<button type="button" class="tool-chip" data-action="record-scope" data-value="${key}" aria-pressed="${state.recordScope === key}">${recordScopes[key]}</button>`).join('')}
    ${recordTypes.map(([key, label]) => `<button type="button" class="tool-chip" data-action="quick-kind" data-value="${key}" aria-pressed="${state.recordKinds.includes(key)}">${label}</button>`).join('')}
  </div>`;
}
const periodMonths = { 3: '3 месяца', 12: 'Год', all: 'Всё время' };
function recordList() {
  const query = state.recordQuery.trim().toLocaleLowerCase('ru');
  const matches = (item) => !query || [item.listTitle, item.title, item.doctor, item.specialty, item.place, item.status, profiles[item.patient]?.full, ...(item.tests || [])].some((text) => text?.toLocaleLowerCase('ru').includes(query));
  const inPeriod = (item) => state.recordPeriod === 'all' || daysSince(item.date) <= Number(state.recordPeriod) * 30.5;
  const fits = appointments.map((item) => findOrder(item.id)).filter((item) => !item.listHidden && matches(item) && inPeriod(item) &&
    (!state.recordPatients.length || state.recordPatients.includes(item.patient)) &&
    (!state.recordSpecialties.length || state.recordSpecialties.includes(item.specialty)) &&
    (!state.recordKinds.length || state.recordKinds.includes(item.type)));
  const shown = fits.filter(inScope);
  const outside = fits.filter((item) => !inScope(item) && item.status !== 'Отменена').length;
  const cancelled = shown.filter((item) => item.status === 'Отменена').length;
  const list = shown.filter((item) => state.showCancelled || item.status !== 'Отменена');
  const stage = (key) => list.filter((item) => recordStage(item) === key);
  const byDate = (a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time);
  const requests = stage('requests').sort(byDate);
  // Fresh outcomes go after today's visit and before later ones: they need an action now.
  const actual = stage('actual').sort((a, b) => (relativeDay(a) === 'Сегодня' ? 0 : a.group === 'history' ? 1 : 2) - (relativeDay(b) === 'Сегодня' ? 0 : b.group === 'history' ? 1 : 2) || (a.group === 'history' ? byDate(b, a) : byDate(a, b)));
  const history = stage('history').sort((a, b) => byDate(b, a));
  const hidden = cancelled ? `<p class="hist-hidden">${state.showCancelled ? `Показаны отменённые: ${cancelled}` : `Отменённые скрыты: ${cancelled}`} ${action('toggle-cancelled', state.showCancelled ? 'Скрыть' : 'Показать', 'text-button')}</p>` : '';
  const scoped = outside ? `<p class="hist-hidden">${state.recordScope === 'own' ? 'Скрыты записи вне НаПоправку' : 'Скрыты записи без онлайн-записи'}: ${outside} ${action('record-scope', 'Показать все', 'text-button', 'all')}</p>` : '';
  const group = (key, title, body) => `<section class="record-group" aria-labelledby="records-${key}"><h2 id="records-${key}">${title}</h2>${body}</section>`;
  const parts = [
    requests.length ? group('requests', 'Заявки', `<ol class="rec-list" role="list">${requests.map(orderCard).join('')}</ol>`) : '',
    actual.length ? group('actual', 'Актуальные', `<ol class="rec-list" role="list">${actual.map(orderCard).join('')}</ol>`) : '',
    history.length || cancelled || outside ? group('history', 'История', `${history.length ? `<ol class="hist-list" role="list">${history.map(historyRow).join('')}</ol>` : ''}${scoped}${hidden}`) : '',
  ].join('');
  if (parts) return `<div class="record-timeline">${parts}</div>`;
  return query ? empty('Ничего не нашли', `По запросу «${escape(state.recordQuery.trim())}» записей нет. Попробуйте фамилию врача или название клиники.`, 'search') : empty('Записей нет', 'Измените фильтры или запишитесь к врачу.', 'calendar');
}
function records() {
  const folders = recordsView() === 'folders';
  return `${mainHead('records')}<div class="content records">${folders ? folderPreview() + recordTools() : ''}<div id="record-list">${recordList()}</div></div>`;
}

const medcardIllustration = (kind) => `<span class="medcard-illustration"><img src="../assets/medcard-${kind}.webp" width="68" height="68" alt=""></span>`;

function fileRow(dest, title, detail, glyph = 'file', { extra = '', illustration } = {}) {
  const glyphMarkup = glyph === 'flask' ? flaskIcon(16) : ['pdf', 'download'].includes(glyph) ? uiIcon(glyph) : icon(glyph, 22);
  const leading = illustration ? medcardIllustration(illustration) : glyph ? `<span class="row-icon ${glyph}">${glyphMarkup}</span>` : '';
  return link(dest, `${leading}<span class="row-text"><strong>${title}</strong><span>${detail}</span></span>${extra}${uiIcon('chevron')}`, 'file-row');
}

const medicalCollections = {
  document: { title: 'Документы', label: 'Документ', detail: 'Справки, выписки и другие файлы', glyph: 'folder' },
  conclusion: { title: 'Заключения', label: 'Заключение', detail: 'После приёмов и консультаций', glyph: 'clipboard' },
  exam: { title: 'Обследования', label: 'Результат обследования', detail: 'ЭКГ, УЗИ и другие обследования', glyph: 'file' },
  media: { title: 'Фото и снимки', label: 'Фото или снимок', detail: 'Фото для врача, рентген, КТ и МРТ', glyph: 'image' },
};
const filesOf = (category, patient = state.patient) => [...state.uploadedDocuments, ...Object.entries(documents).map(([id, doc]) => ({ id, ...doc }))]
  .filter((doc) => doc.category === category && doc.patient === patient).sort((a, b) => b.date.localeCompare(a.date));

// ---- Медкарта: search → summary → Анализы → Заключения → compact tiles ----
const medSearch = () => `<div class="med-search"><label class="search-field">${icon('search', 20)}<input type="search" id="med-search" placeholder="Анализ, биомаркер, документ" aria-label="Поиск по медкарте" value="${escape(state.medQuery)}"></label></div>`;
const aliases = { оак: 'общий анализ крови', щитовидка: 'тиреотропный', сахар: 'глюкоза', железо: 'ферритин' };
const normalQuery = (text) => { const query = text.trim().toLocaleLowerCase('ru'); return aliases[query] || query; };
const readyDocs = (patient = state.patient) => patientDocs(patient).filter((doc) => doc.status === 'ready' && doc.date);
// Latest comparable value of every biomarker of the selected patient.
function latestValues() {
  const latest = new Map();
  for (const doc of readyDocs()) for (const row of rowsOf(doc)) if (!row.incomparable && !latest.has(row.key)) latest.set(row.key, { doc, row });
  return [...latest.values()];
}
const chatCta = () => { const chat = pastTelemed(); return chat ? `Обсудить с ${chat.specialty === 'Терапевт' ? 'терапевтом' : 'врачом'}` : 'Консультация онлайн · 1 290 ₽'; };
function summaryCard() {
  const values = latestValues();
  const head = (title, tone) => `<div class="ai-head">${robot(48)}<div><span class="ai-kicker">${icon('sparkle', 14)} Сводка ИИ-врача</span><h2 id="summary-title"${tone ? ` class="${tone}"` : ''}>${title}</h2></div></div>`;
  if (!values.length) return `<section class="medical-island ai-card" aria-labelledby="summary-title">${head('Пока нет данных')}<p class="ai-text">Добавьте анализ. Покажем, что в норме, на что обратить внимание и что делать дальше.</p>${action('upload', 'Добавить анализ', 'button order-cta tint')}</section>`;
  const out = values.filter(({ row }) => stateOf(row)[1] === 'warn');
  const rest = values.length - out.length;
  if (!out.length) return `<section class="medical-island ai-card" aria-labelledby="summary-title">${head('Всё в норме', 'ok')}<p class="ai-text">${values.length === 1 ? 'Биомаркер' : values.length === 2 ? 'Оба биомаркера' : `Все ${plural(values.length, 'биомаркер', 'биомаркера', 'биомаркеров')}`} в пределах нормы лаборатории. Последняя сдача ${dateText(values[0].doc.date)}. Повторите на плановом осмотре.</p>${action('repeat-plan', 'Напомнить о сдаче', 'button order-cta tint', values[0].row.key)}</section>`;
  const [{ doc, row }] = out;
  const title = out.length === 1 ? `${markers[row.key].short} ${stateOf(row)[0].toLocaleLowerCase('ru')}` : `${plural(out.length, 'биомаркер', 'биомаркера', 'биомаркеров')} вне нормы`;
  const list = out.length > 1 ? `${out.map((item) => `${markers[item.row.key].short} ${fmt(item.row.value)}`).join(', ')}. ` : `${fmt(row.value)} ${unitOf(row)} при норме ${refOf(row).map(fmt).join('–')}, ${dateText(doc.date)}. `;
  return `<section class="medical-island ai-card" aria-labelledby="summary-title">${head(title)}
    <p class="ai-text">${list}${rest ? `${rest === 1 ? 'Ещё один биомаркер' : `Остальные ${plural(rest, 'биомаркер', 'биомаркера', 'биомаркеров')}`} в норме.` : ''}</p>
    <p class="summary-next"><b>Что дальше.</b> ${stepsFor(row.key, row)[0]}</p>
    ${action('upsell-chat', chatCta(), 'button order-cta telemed', `marker/${row.key}`)}
    <div class="ai-links">${link(`marker/${row.key}`, `${icon('trend', 18)} Динамика`, 'text-button ai-link')}${link(`chat/marker/${row.key}`, `${icon('sparkle', 16)} Спросить ИИ-врача`, 'text-button ai-link')}</div>
    <p class="ai-note">Сводка не диагноз. Решение о лечении принимает врач.</p></section>`;
}
function labsBlock() {
  const ready = readyDocs(); const pending = patientDocs().filter((doc) => doc.status !== 'ready');
  const last = ready[0];
  return `<section class="medical-island med-block" aria-labelledby="analyzes-title">
    <h2 id="analyzes-title">${link('labs', `${medcardIllustration('labs')}<span class="row-text"><strong>Анализы</strong><span>${last ? `Последняя сдача ${dateText(last.date)}` : 'Загрузите бланк, мы его расшифруем'}</span></span>${icon('chevron', 20)}`, 'file-row')}</h2>
    ${last ? reportRow(last) : ''}
    ${pending.length ? action('open-reports', `<span class="row-text"><strong>${pending.length === 1 ? 'Расшифровываем бланк' : `Расшифровываем ${plural(pending.length, 'бланк', 'бланка', 'бланков')}`}</strong><span>Пришлём уведомление, когда всё будет готово</span></span>${uiIcon('chevron')}`, 'file-row') : ''}
  </section>`;
}
const basketOf = (doc) => (doc?.tests || []).filter(([, , ok]) => ok);
const basketSum = (doc) => fmt(basketOf(doc).reduce((sum, [, price]) => sum + price, 0));
function conclusionsBlock() {
  const [last, ...older] = filesOf('conclusion');
  const next = prescribed(last);
  return `<section class="medical-island med-block" aria-labelledby="conclusions-title">
    <h2 id="conclusions-title">${link('collection/conclusion', `${medcardIllustration('conclusion')}<span class="row-text"><strong>Заключения</strong><span>${last ? plural(older.length + 1, 'заключение', 'заключения', 'заключений') : 'Появятся после приёма или консультации'}</span></span>${icon('chevron', 20)}`, 'file-row')}</h2>
    ${last ? fileRow(`document/${last.id}`, escape(last.title), `${dateText(last.date)} · ${last.source}${next ? `<br>Назначено: ${next}` : ''}`, null) : ''}
    ${basketOf(last).length ? action('prescription', `Собрать корзину · ${basketSum(last)} ₽`, 'button order-cta tint', last.id) : ''}
  </section>`;
}
const diaryEntries = (key, patient = state.patient) => [...(state.diaries[patient]?.[key] || []), ...(diaries[patient]?.[key] || [])];
function lastDiary() {
  const found = Object.keys(diaryTypes).map((key) => [key, diaryEntries(key)[0]]).filter(([, entry]) => entry).sort((a, b) => b[1][0].localeCompare(a[1][0]))[0];
  return found ? `${diaryTypes[found[0]].title} ${found[1][1]}` : 'Давление, вес, сахар';
}
const aiChats = () => Object.keys(state.chats).filter((key) => { const [type, id, marker] = key.split('/'); return type === 'report' ? findDoc(id)?.patient === state.patient : id === state.patient && markers[marker]; });
function medTiles() {
  const files = (key) => { const count = filesOf(key).length; return count ? plural(count, 'файл', 'файла', 'файлов') : 'Пока пусто'; };
  const [done, total] = aboutProgress(state.patient);
  const chats = aiChats().length;
  const tile = (dest, title, detail, image) => link(dest, `<img src="../assets/${image}" width="48" height="48" alt=""><strong>${title}</strong><span>${detail}</span>`, 'med-tile');
  return `<div class="med-tiles">
    ${tile('about', 'О пациенте', `${done} из ${total} разделов`, 'medcard-about.webp')}
    ${tile('diaries', 'Дневники', lastDiary(), 'home/health-tracker.png')}
    ${tile('collection/exam', 'Обследования', files('exam'), 'medcard-exam.webp')}
    ${tile('collection/document', 'Документы', files('document'), 'medcard-document.webp')}
    ${tile('collection/media', 'Фото и снимки', files('media'), 'home/diagnostics.png')}
    ${tile('ai-chats', 'Чаты с ИИ-врачом', chats ? plural(chats, 'чат', 'чата', 'чатов') : 'Задайте вопрос', 'home/ai-doctor.png')}
  </div>`;
}
function medSearchResults(query) {
  const has = (...texts) => texts.some((text) => text?.toLocaleLowerCase('ru').includes(query));
  const found = latestValues().filter(({ row }) => has(markers[row.key].name, markers[row.key].short, markers[row.key].group));
  const labs = patientDocs().filter((doc) => has(doc.title, doc.source, ...rowsOf(doc).flatMap((row) => [markers[row.key].name, markers[row.key].short, markers[row.key].group])));
  const files = Object.keys(medicalCollections).flatMap((key) => filesOf(key)).filter((doc) => has(doc.title, doc.source, doc.type, doc.doctor, doc.visit?.title, ...(doc.tests || []).map(([name]) => name)));
  const block = (title, rows) => rows.length ? `<section class="medical-island medical-list"><h2 class="search-head">${title}</h2>${rows.join('')}</section>` : '';
  return block('Биомаркеры', found.map(({ row }) => markerRow(row.key))) + block('Анализы', labs.slice(0, 5).map(reportRow)) + block('Документы и заключения', files.map((doc) => fileRow(`document/${doc.id}`, escape(doc.title), `${dateText(doc.date)} · ${doc.source}`, null)))
    || empty('Ничего не нашли', 'Попробуйте название анализа, врача или документа.', 'search');
}
function medcardBody() {
  const query = normalQuery(state.medQuery);
  return query ? medSearchResults(query) : `${summaryCard()}${labsBlock()}${conclusionsBlock()}${medTiles()}`;
}
function medcard() {
  return `${mainHead('medcard')}<div class="content medical-islands" id="medcard-body">${medcardBody()}</div><div class="medcard-add">${action('add-medical-item', `${icon('plus', 20)} Добавить документ`, 'button primary full')}</div>`;
}
function diariesPage() {
  const blocks = Object.entries(diaryTypes).map(([key, type]) => {
    const entries = diaryEntries(key);
    return `<section class="medical-island diary-block"><div class="section-head"><h2>${type.title}</h2>${action('add-diary', 'Добавить', 'text-button', key)}</div>
      ${entries.length ? `<p class="diary-last"><strong>${escape(entries[0][1])}</strong> ${type.unit}<small>${dateText(entries[0][0])}</small></p>${entries.length > 1 ? `<ul>${entries.slice(1, 4).map(([date, value]) => `<li><span>${dateText(date)}</span><b>${escape(value)}</b></li>`).join('')}</ul>` : ''}` : '<p class="ai-text">Замеров пока нет.</p>'}</section>`;
  }).join('');
  return `${titleBar('Дневники', 'medcard')}<div class="content medical-islands">${blocks}<div class="medical-island medical-list">${fileRow('tracker', 'Трекер здоровья', 'Сон, питание и другие дневники', 'trend')}</div></div>`;
}
function aiChatsPage() {
  const rows = aiChats().map((key) => { const [type, a, b] = key.split('/'); const last = state.chats[key].filter(({ from }) => from === 'user').at(-1);
    return fileRow(type === 'report' ? `chat/report/${a}` : `chat/marker/${b}`, type === 'report' ? contentTitle(findDoc(a)) : markers[b].name, escape(last?.text || ''), 'sparkle'); });
  const start = latestValues().find(({ row }) => stateOf(row)[1] === 'warn') || latestValues()[0];
  return `${titleBar('Чаты с ИИ-врачом', 'medcard')}<div class="content medical-islands">${rows.length ? `<section class="medical-island medical-list">${rows.join('')}</section>` : empty('Чатов пока нет', 'Откройте анализ или биомаркер и задайте вопрос. Разговор сохранится здесь.', 'sparkle')}${start ? `<div class="medical-island">${button(`chat/marker/${start.row.key}`, `Спросить про ${markers[start.row.key].short}`, 'secondary full')}</div>` : ''}</div>`;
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
  return fileRow(`report/${doc.id}`, contentTitle(doc), `${dateText(doc.date, !!doc.date && doc.date.slice(0,4) !== '2026')} · <span class="nowrap">${doc.source}</span>`, null, { extra: doc.duplicateOf ? badge(`${icon('copy', 14)}Дубль`, 'warn') : answerBadge(doc) });
}
// Biomarker row: the latest value is the loudest thing in it (ТЗ: «сделать позаметнее, чем в текущем прототипе»).
function markerRow(key) {
  const marker = markers[key];
  const point = series(key).find(({ doc, row }) => doc.date && !row.incomparable);
  if (!point) return link(`marker/${key}`, `<span class="row-text"><strong>${marker.name}</strong><span>Нет сопоставимых значений</span></span>${uiIcon('chevron')}`, 'file-row marker-row');
  const [label, tone] = stateOf(point.row);
  return link(`marker/${key}`, `<span class="row-text"><strong>${marker.name}${key === 'tsh' ? ' (ТТГ)' : ''}</strong><span>${dateText(point.doc.date, point.doc.date.slice(0, 4) !== '2026')}</span></span>${sparkline(key)}<span class="marker-value ${tone}"><b>${fmt(point.row.value)}</b><small>${unitOf(point.row)}</small></span>${statusShape(point.row)}${uiIcon('chevron')}`, 'file-row marker-row', `${marker.name}: ${fmt(point.row.value)} ${unitOf(point.row)}, ${label.toLocaleLowerCase('ru')}`);
}

function labRows() {
  const query = normalQuery(state.query);
  if (state.listMode === 'markers') {
    const all = [...new Set(patientDocs().filter((doc) => doc.status === 'ready').flatMap((doc) => rowsOf(doc).map((row) => row.key)))];
    const found = all.filter((id) => `${markers[id].name} ${markers[id].short} ${markers[id].group}`.toLocaleLowerCase('ru').includes(query));
    if (!found.length) return empty(query ? 'Ничего не найдено' : 'Биомаркеров пока нет', query ? 'Попробуйте другое название.' : 'Они появятся после расшифровки.', 'search');
    const isOut = (id) => { const point = series(id).find(({ doc, row }) => doc.date && !row.incomparable); return point && stateOf(point.row)[1] === 'warn'; };
    const out = state.markerOrder === 'out' ? found.filter(isOut) : [];
    const rest = found.filter((id) => !out.includes(id));
    const groups = [...(out.length ? [['Вне нормы', out]] : []), ...Map.groupBy(rest, (id) => markers[id].group)];
    return `${query ? '' : `<button type="button" class="tool-chip order-chip" data-action="marker-order" aria-pressed="${state.markerOrder === 'out'}">Сначала вне нормы</button>`}<section class="medical-list" aria-label="Биомаркеры">${groups.map(([title, ids]) => `<h3 class="marker-group">${escape(title)}</h3>${ids.map(markerRow).join('')}`).join('')}</section>`;
  }
  const docs = patientDocs().filter((doc) => `${doc.title} ${doc.source} ${rowsOf(doc).map((row) => `${markers[row.key].name} ${markers[row.key].short} ${markers[row.key].group}`).join(' ')}`.toLocaleLowerCase('ru').includes(query));
  return docs.length ? `<section class="medical-island medical-list" aria-label="Результаты анализов">${docs.map(reportRow).join('')}</section>` : empty(query ? 'Ничего не найдено' : 'Анализов пока нет', query ? 'Попробуйте другое название.' : 'Добавьте файл с результатами.', 'search');
}

// «+ Добавить» inside each Медкарта section, pinned to the bottom like the Медкарта button.
const sectionAdd = (name, value) => `<div class="section-add">${action(name, `${icon('plus', 20)} Добавить`, 'button primary full', value)}</div>`;
function labs() {
  // Artem 2026-12-05: the switch lives in the pinned header, the search opens the list island.
  return `<div class="pinned-head lab-head">${titleBar(`Анализы ${titlePatient()}`, 'medcard')}<div class="lab-controls"><div class="segmented" aria-label="Как показать анализы">${[['markers', 'Биомаркеры'], ['reports', 'Результаты']].map(([key, label]) => action('lab-mode', label, state.listMode === key ? 'selected' : '', key)).join('')}</div></div></div><div class="content medical-islands">
    <section class="medical-island lab-list-island"><label class="search-field">${icon('search', 20)}<input type="search" id="lab-search" placeholder="Название или панель, например ОАК" aria-label="Поиск по анализам и биомаркерам" value="${escape(state.query)}"></label><div id="lab-list">${labRows()}</div></section>
  </div>${sectionAdd('upload', '', 'Добавить анализ')}`;
}

function orderAsset(name) {
  return `<img class="icon" src="../assets/${name}.svg" alt="">`;
}

function orderHeader() {
  return `<header class="topbar order-topbar"><div class="topbar-leading"><a href="${href('records')}" data-back class="circle order-back" aria-label="Назад">${headerIcon('back')}</a></div><h1>Детали записи</h1><div></div></header>`;
}

function orderStatus(item, showDate = false) {
  const tone = orderTone(item);
  const glyph = item.group === 'requests' ? icon('send', 16) : tone === 'good' ? orderAsset('order-check') : tone === 'negative' ? icon('close', 16) : ['warn', 'progress'].includes(tone) ? orderAsset('order-clock') : icon('info', 16);
  return `<div class="order-status ${tone}">${glyph}<div>${showDate ? `<strong>${dateText(item.date)}${item.time ? `, ${item.time}` : ''}</strong><span>${item.status === 'Подтверждена' ? 'Запись подтверждена' : orderStatusLabel(item)}</span>` : `<strong>${orderStatusLabel(item)}</strong>`}</div></div>`;
}

function orderPlace(item) {
  return `<section class="order-place" aria-label="Место и контакты"><div class="order-place-main"><h3>${item.place}</h3>${item.address ? `<div class="order-address"><div><span>${item.address}</span>${item.landmark ? `<div class="order-landmark"><i></i>${item.landmark}</div>` : ''}</div>${action('directions', `<span class="sr-only">Адрес на карте</span>${orderAsset('order-map-icon')}`, 'order-icon-button', item.id)}</div>` : ''}${item.collectionUntil ? `<div class="order-landmark">${orderAsset('order-clock')} Забор до ${item.collectionUntil}</div>` : ''}</div>${item.phone ? `<div class="order-phone"><span>${item.phone}</span>${action('order-phone', 'Позвонить', 'text-button', item.id)}</div>` : ''}</section>`;
}

function orderMap(item) {
  return item.address ? `<div class="order-map">${action('directions', `<img src="../assets/order-map.png" alt="Иллюстрация расположения клиники">`, 'order-map-preview', item.id)}${action('directions', `${orderAsset('order-route')} Построить маршрут`, 'order-route text-button', item.id)}</div>` : '';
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
  const visitTitle = item.listTitle || item.title;
  const conclusion = documents[item.conclusion];
  const doctor = item.doctor || item.specialty || item.title;
  const portrait = item.portrait ? `<img class="visit-doctor" src="../assets/${item.photo ? `records/${item.photo}` : 'visit-doctor.jpg'}" alt="">` : `<span class="visit-doctor visit-avatar">${icon('person')}</span>`;
  const documentsList = conclusion ? fileRow(`document/${item.conclusion}`, escape(conclusion.title), prescribed(conclusion) ? `Назначено: ${prescribed(conclusion)}` : 'После приёма', 'clipboard') : '';
  const attachment = item.attachment ? action('view-visit-sample', `${uiIcon('pdf')} Пример документа ${uiIcon('chevron')}`, 'visit-attachment', item.id) : '';
  return `${orderHeader()}<div class="content order-content visit-details">
    ${orderStatus(item, true)}
    <section class="order-visit-summary">
      <div class="order-title"><h2>${visitTitle}</h2>${item.price ? `<span>${fmt(item.price)} ₽</span>` : ''}</div>
      ${action('order-clinician', `${portrait}<span>${doctor}${item.doctor && item.specialty ? `<small>${item.specialty}</small>` : ''}</span>${uiIcon('chevron')}`, 'visit-provider', item.id)}
    </section>
    ${orderPlace(item)}${online || item.group === 'history' ? '' : orderMap(item)}
    <div class="button-stack order-actions">
      ${item.group === 'requests' ? orderButton('confirm', 'Уточнить статус заявки', 'secondary', item) : ''}
      ${online && item.group === 'upcoming' ? orderButton('join-online', 'Войти в консультацию', 'primary', item) : ''}
      ${manageOrder(item)}
      ${item.group === 'history' ? (item.external && !item.bookable ? orderButton('demo-search', 'Найти врача', 'primary', item) : orderButton('repeat', online ? 'Обратиться повторно' : 'Записаться ещё раз', 'primary', item)) : ''}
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
  const tests = item.tests || [doc.title];
  const ready = doc.status === 'ready';
  // The answer goes first, the file second (ТЗ: «дополнительно продумать, как подсветить ценность»).
  return `<section class="lab-answer" aria-label="Результаты анализов">
    <div class="lab-answer-head">${answerBadge(doc)}<h3>${ready ? answerText(doc) : 'Расшифровываем бланк'}</h3><p>${ready ? 'Покажем значения, динамику и что делать дальше' : 'Обычно это занимает пару минут. Пришлём уведомление'}</p></div>
    ${ready ? button(`report/${doc.id}`, 'Посмотреть расшифровку', 'order-cta brand') : ''}
    <ul class="lab-tests">${tests.map((test) => `<li>${icon(item.labState === 'partial' ? 'clock' : 'check', 16)}${escape(test)}</li>`).join('')}</ul>
    ${item.labState === 'partial' ? '<p class="ai-text">Часть бланков ещё в лаборатории.</p>' : ''}
    ${fileRow(`original/${doc.id}`, 'Бланк лаборатории', 'PDF, можно скачать', 'pdf')}
  </section>`;
}

function labOrderDetails(item) {
  const doc = findDoc(item.doc);
  const prices = item.price ? `<div class="lab-order-price"><span>${fmt(item.price)} ₽</span>${item.originalPrice ? `<del>${fmt(item.originalPrice)} ₽</del>` : ''}${item.pointsUsed ? `<small>${orderAsset('order-points')} −${fmt(item.pointsUsed)} баллов</small>` : ''}</div>` : '';
  return `${orderHeader()}<div class="content order-content lab-order-details">
    ${orderStatus(item, item.group !== 'history')}
    <div class="order-title"><h2>${item.title}</h2>${prices}</div>
    ${labOrderResults(item, doc)}
    ${item.group !== 'upcoming' ? '' : action('preparation', '<span class="order-prep-art"><img src="../assets/order-preparation.png" alt=""></span><span>Подготовка к анализам</span>' + uiIcon('chevron'), 'order-prep', item.id, true)}
    ${orderPlace(item)}${orderRewards(item.reward)}${item.group !== 'upcoming' ? '' : orderMap(item)}
    <div class="button-stack order-actions">
      ${manageOrder(item)}
      ${item.group === 'history' ? orderButton('repeat', 'Сдать ещё раз', item.doc ? 'secondary' : 'primary', item) : ''}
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
  return `<div class="result-summary"><p><strong>${plural(rows.length, 'биомаркер', 'биомаркера', 'биомаркеров')}, ${out ? `<span class="summary-out">${out} вне нормы</span>` : rowsNorm(rows)}</strong></p>${doubt ? `<p class="summary-doubt">${icon('alert', 16)} ${doubt === 1 ? 'Одно значение стоит сверить с бланком' : `${plural(doubt, 'значение', 'значения', 'значений')} стоит сверить с бланком`}</p>` : ''}</div>`;
}
function measureList(doc) {
  const rows = rowsOf(doc);
  if (!rows.length) return '<p>В этом результате пока нет значений.</p>';
  if (state.reportOrder === 'blank') {
    // «Как в бланке»: порядок и группы лаборатории, чтобы ОАК читался целиком.
    return [...Map.groupBy(rows, (row) => markers[row.key].group)].map(([group, list]) => `<section class="measure-group"><h3>${group}</h3>${list.map((row) => measureRow(doc, row)).join('')}</section>`).join('');
  }
  const groups = [['Вне нормы', rows.filter((row) => stateOf(row)[1] === 'warn')], ['Нет нормы', rows.filter((row) => stateOf(row)[1] === 'neutral')], ['В норме', rows.filter((row) => stateOf(row)[1] === 'good')]];
  return groups.filter(([, list]) => list.length).map(([title, list]) => `<section class="measure-group"><h3>${title} <span class="group-count">${list.length}</span></h3>${list.map((row) => measureRow(doc, row)).join('')}</section>`).join('');
}

function reportPage(doc) {
  const [status, tone] = statusMap[doc.status];
  const meta = `<div class="report-meta"><span>${escape(profiles[doc.patient].full)}</span><span>${dateText(doc.date, !!doc.date && doc.date.slice(0,4) !== '2026')}</span></div>`;
  const stale = state.updated[doc.id]?.stale;
  const orderSwitch = `<div class="segmented measure-order" aria-label="Порядок биомаркеров">${[['status', 'Сначала отклонения'], ['blank', 'Как в бланке']].map(([key, label]) => action('report-order', label, state.reportOrder === key ? 'selected' : '', key)).join('')}</div>`;
  const result = doc.status === 'ready' ? `<section class="medical-island measure-island"><div class="section-head"><h2>Все биомаркеры</h2>${action('edit-menu', 'Изменить', 'text-button', doc.id)}</div>${rowsOf(doc).length ? orderSwitch : ''}${measureList(doc)}</section>` : `<section class="medical-island medical-copy"><h2>${doc.status === 'error' ? 'Расшифровываем ещё раз' : 'Извлекаем биомаркеры'}</h2><p>${doc.status === 'error' ? 'С первого раза бланк прочитать не удалось, мы уже запустили повторную расшифровку. Если файл нечёткий, его можно заменить.' : 'Бланк уже можно открыть. Биомаркеры появятся после расшифровки.'}</p>${doc.status === 'error' ? action('upload', 'Заменить файл', 'button secondary full', doc.id) : action('finish-demo', 'Проверить расшифровку', 'button secondary full', doc.id)}</section>`;
  const ready = doc.status === 'ready' && rowsOf(doc).length;
  return `${titleBar('Результат анализа', 'labs')}<div class="content medical-islands">
    <section class="medical-island medical-copy result-head">${ready ? '' : badge(`${icon('clock', 15)}${status}`, tone)}<h2>${escape(doc.title)}</h2>${meta}<p>${doc.source}</p>${ready ? reportSummary(rowsOf(doc)) : ''}</section>
    ${duplicateInformer(doc)}${ready ? aiComment(doc, stale) : ''}
    ${result}
    <section class="medical-island medical-list" aria-label="Бланк и запись">${fileRow(`original/${doc.id}`, 'Исходный бланк', 'Бланк получен · PDF', 'pdf')}${doc.appointment ? (findOrder(doc.appointment)?.type === 'online' ? fileRow(`order/${doc.appointment}`, 'Из чата с врачом', `${findOrder(doc.appointment).listTitle} · ${dateText(findOrder(doc.appointment).date)}`, 'online') : fileRow(`order/${doc.appointment}`, 'К записи', 'Связанный заказ в лаборатории', 'calendar')) : ''}</section>
    ${ready && !stale ? otherOptions(`report/${doc.id}`, rowsOf(doc)) : ''}
  </div>${reportCta(doc, stale)}`;
}

// ---- ИИ-комментарий (ТЗ: что требует внимания + что делать дальше + апсейл) ----
const specialists = { tsh: ['эндокринологу', 'эндокринолог'], ferritin: ['терапевту', 'терапевт'], hb: ['терапевту', 'терапевт'], wbc: ['терапевту', 'терапевт'], rbc: ['терапевту', 'терапевт'] };
const nextSteps = {
  tsh: { high: ['Сдайте свободный Т4 и покажите оба результата эндокринологу.', 'Если Т4 в норме, ТТГ обычно проверяют повторно через 2–3 месяца.'], low: ['Пересдайте ТТГ вместе со свободными Т4 и Т3.', 'Покажите результат эндокринологу, особенно если есть сердцебиение или потеря веса.'] },
  ferritin: { low: ['Обсудите с терапевтом запасы железа. Не начинайте приём железа без назначения.', 'Вместе с ферритином врач может назначить общий анализ крови.'], high: ['Ферритин повышается и при воспалении. Покажите результат терапевту.'] },
  vitd: { low: ['Покажите результат терапевту: он подберёт дозу витамина D. Не начинайте высокие дозы сами.'] },
  hb: { low: ['Покажите результат терапевту: врач оценит причину и назначит ферритин и ОАК.'], high: ['Пейте достаточно воды перед повторной сдачей и покажите результат терапевту.'] },
};
const stepsFor = (key, row) => {
  const dir = stateOf(row)[0] === 'Ниже нормы' ? 'low' : 'high';
  return nextSteps[key]?.[dir] || [`Покажите результат ${specialists[key]?.[0] || 'терапевту'}, чтобы он оценил отклонение.`];
};
const robot = (size = 56) => `<img class="ai-robot" src="../assets/robot-ai-doctor.png" width="${size}" height="${Math.round(size * 240 / 206)}" alt="">`;
const flagRow = (row) => {
  const [label] = stateOf(row); const ref = refOf(row);
  return link(`marker/${row.key}`, `<span class="ai-flag-arrow ${label === 'Ниже нормы' ? 'low' : 'high'}" aria-hidden="true">${label === 'Ниже нормы' ? '↓' : '↑'}</span><span class="ai-flag-copy"><strong>${markers[row.key].short}</strong><small>${ref ? `Норма лаборатории ${fmt(ref[0])}–${fmt(ref[1])}` : ''}</small></span><b>${fmt(row.value)} <small>${unitOf(row)}</small></b>${icon('chevron', 16)}`, 'ai-flag');
};
const pastTelemed = () => localStorage.getItem(noSubKey) === '1' ? null : appointments.find((item) => item.group === 'history' && item.type === 'online' && item.patient === state.patient);
// ТЗ, ОС 3.6: one sticky button, its action depends on what is on the screen.
const stickyCta = (content) => content ? `<div class="section-add">${content}</div>` : '';
function reportCta(doc, stale) {
  if (doc.status !== 'ready' || !rowsOf(doc).length) return '';
  if (!doc.date) return stickyCta(action('set-date', 'Указать дату сдачи', 'button primary full', doc.id));
  if (stale) return stickyCta(action('refresh-ai', `${icon('refresh', 18)} Обновить комментарий`, 'button primary full', doc.id));
  return valueCta(`report/${doc.id}`, rowsOf(doc));
}
function valueCta(subject, rows) {
  if (rows.some((row) => stateOf(row)[1] === 'warn')) return stickyCta(action('upsell-chat', chatCta(), 'button full telemed-fill', subject));
  return stickyCta(action('repeat-plan', `${icon('calendar', 20)} Напомнить о сдаче`, 'button primary full', rows[0].key));
}
function otherOptions(subject, rows) {
  const lead = rows.find((row) => stateOf(row)[1] === 'warn');
  const who = lead ? specialists[lead.key]?.[0] || 'терапевту' : '';
  const row = (name, glyph, title, detail, value) => action(name, `<span class="row-icon">${icon(glyph, 22)}</span><span class="row-text"><strong>${title}</strong><span>${detail}</span></span>${uiIcon('chevron')}`, 'file-row', value);
  return `<section class="medical-island medical-list" aria-label="Другие варианты">
    ${lead ? row('upsell-book', 'doctor', `Записаться к ${who}`, 'Очный приём рядом с вами', specialists[lead.key]?.[1] || 'терапевт') : ''}
    ${fileRow(`chat/${subject}`, 'Спросить ИИ-врача', 'Ответит сразу и объяснит простыми словами', 'sparkle')}
    ${lead ? row('repeat-plan', 'calendar', 'Сдавать регулярно', `Напомним про ${markers[lead.key].short} и сохраним корзину`, lead.key) : ''}
  </section>`;
}
// The AI comment is long only when there is something to explain; normal results get one line (ТЗ, ОС 3.5).
function aiShell(title, body, stale) {
  return `<section class="medical-island ai-card" aria-label="Комментарий ИИ-врача">
    <div class="ai-head">${robot(48)}<div><span class="ai-kicker">${icon('sparkle', 14)} ИИ-врач</span><h2>${title}</h2></div></div>
    ${stale ? '<p class="ai-text">Значения изменились. Обновите комментарий с учётом правок.</p>' : body}
    <p class="ai-note">ИИ может ошибаться. Комментарий не диагноз, решение о лечении принимает врач.</p>
  </section>`;
}
const aiLine = (text) => `<section class="medical-island ai-line" aria-label="Комментарий ИИ-врача">${icon('sparkle', 20)}<p>${text}</p></section>`;
const stepList = (steps) => `<h3 class="ai-sub">Что дальше</h3><ol class="ai-steps">${steps.map((step) => `<li>${step}</li>`).join('')}</ol>`;
function aiComment(doc, stale) {
  const rows = rowsOf(doc);
  const flagged = rows.filter((row) => stateOf(row)[1] === 'warn');
  if (stale) return aiShell('Нужно обновить', '', true);
  if (!flagged.length) {
    const rated = rows.filter(refOf);
    return aiLine(rated.length ? 'Отклонений нет. Повторите анализ на плановом осмотре.' : 'Лаборатория не указала норму. Спросите врача, как оценить этот результат.');
  }
  const steps = [...new Set(flagged.flatMap((row) => stepsFor(row.key, row)))].slice(0, 3);
  return aiShell(answerText(doc), `<p class="ai-text">Небольшое отклонение бывает из-за подготовки к сдаче, поэтому важна динамика.</p>${stepList(steps)}`);
}
function markerComment(key, recent, comparable, stale) {
  const [label, tone] = stateOf(recent.row);
  if (stale) return aiShell('Нужно обновить', '', true);
  if (tone !== 'warn') return '';
  const [, ...before] = comparable;
  const calm = before.length > 1 && before.every(({ row }) => stateOf(row)[1] === 'good');
  return aiShell(`${markers[key].short} ${label.toLocaleLowerCase('ru')}`, `${calm ? `<p class="ai-text">Прошлые ${plural(before.length, 'значение', 'значения', 'значений')} были в норме. Одно отклонение ещё не повод для выводов.</p>` : ''}${stepList(stepsFor(key, recent.row))}`);
}
function trendLine(comparable) {
  const [now, prev] = comparable;
  if (!prev) return 'Пока одно измерение. Динамика появится после следующей сдачи.';
  const diff = now.row.value - prev.row.value;
  return !diff ? `Не изменился с ${dateText(prev.doc.date)}` : `${diff > 0 ? 'Вырос' : 'Снизился'} на ${fmt(Number(Math.abs(diff).toPrecision(3)))} с ${dateText(prev.doc.date)}`;
}
function markerReference(key, value) {
  const faq = markerFaq[key]; if (!faq) return '';
  const dir = value && stateOf(value)[0] === 'Ниже нормы' ? 'low' : 'high';
  const items = [[dir === 'high' ? 'Почему бывает выше нормы' : 'Почему бывает ниже нормы', faq[dir]], [dir === 'high' ? 'Почему бывает ниже нормы' : 'Почему бывает выше нормы', faq[dir === 'high' ? 'low' : 'high']], ['Когда проверяют', faq.when], ['К какому врачу обратиться', `Покажите результат ${faq.doctor}.`]];
  return `<section class="medical-island marker-faq"><h2>О биомаркере</h2><p class="ai-text">${markers[key].about}</p>${items.map(([question, text]) => `<details><summary>${question}${icon('down', 20)}</summary><p>${text}</p></details>`).join('')}</section>`;
}
function duplicateInformer(doc) {
  if (!doc.duplicateOf) return '';
  const original = findDoc(doc.duplicateOf);
  return `<div class="informer warn">${icon('copy', 20)}<p>Похоже, этот бланк уже есть: «${escape(original.title)}», ${original.source}. ${link(`report/${original.id}`, 'Открыть', 'text-button')}</p></div>`;
}
const privacyInformer = () => `<div class="informer">${icon('shield', 20)}<p><strong>Перед расшифровкой скрываем ваше имя и контакты.</strong> ИИ получает результаты без этих данных.</p></div>`;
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
  const names = rows.slice(0, take).map((row, i) => { const n = markers[row.key].short; return i && n !== n.toUpperCase() ? n[0].toLocaleLowerCase('ru') + n.slice(1) : n; });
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
  const stale = data.find(({ doc }) => state.updated[doc.id]?.stale);
  const historyRow = ({ doc, row }) => `<div class="history-row">${link(`report/${doc.id}`, `<span><strong>${dateText(doc.date, !!doc.date && doc.date.slice(0,4) !== '2026')}</strong><small>${doc.source}${row.incomparable ? ' · Другие единицы' : ''}</small></span><b>${fmt(row.value)} ${unitOf(row)}</b>${icon('chevron', 16)}`, 'history-link')}${action('edit', `<span class="sr-only">Изменить измерение</span>${uiIcon('edit')}`, 'icon-button', `${doc.id}/${key}`)}${!doc.date ? action('set-date', 'Указать дату', 'text-button', doc.id) : ''}</div>`;
  const note = clinicalNotes[key];
  const periods = `<div class="segmented" aria-label="Период динамики">${[['6', '6 месяцев'], ['12', '1 год'], ['all', 'Всё время']].map(([id, label]) => action('period', label, state.period === id ? 'selected' : '', id)).join('')}</div>`;
  return `${titleBar('Биомаркер', 'labs')}<div class="content medical-islands">
    <section class="medical-island medical-copy marker-head"><h2>${marker.name}${key === 'tsh' ? ' (ТТГ)' : ''}</h2>${recent ? `<div class="marker-now"><div class="big-number">${fmt(recent.row.value)} <small>${unitOf(recent.row)}</small></div>${badge(...stateOf(recent.row))}</div><p>${escape(profiles[state.patient].full)} · ${dateText(recent.doc.date)} · ${recent.doc.source}</p>${ref ? `<div class="ref-line"><span>Норма лаборатории</span><strong>${fmt(ref[0])}–${fmt(ref[1])} ${unitOf(recent.row)}</strong></div>` : ''}${note ? `<div class="clinical-note">${icon('info', 18)}<p><b>По клиническим рекомендациям.</b> ${note}</p></div>` : ''}` : '<p>Нет измерений с датой и сопоставимыми единицами.</p>'}</section>
    <section class="medical-island medical-copy graph-card"><h2>Динамика</h2>${recent ? `<p>${trendLine(comparable)}</p>` : ''}${comparable.length > 1 ? `${periods}${chart(filtered, ref)}${ref && filtered.length ? '<div class="chart-legend"><i></i> Норма лаборатории из последнего бланка</div>' : ''}` : ''}</section>
    ${recent ? markerComment(key, recent, comparable, stale) : ''}
    <section class="medical-island medical-history">${sectionHead('История измерений')}${filtered.length ? filtered.map(historyRow).join('') : '<p class="panel-note">В этом периоде нет измерений.</p>'}</section>${others.length ? `<section class="medical-island medical-history">${sectionHead('Вне графика')}${others.map(historyRow).join('')}</section>` : ''}
    ${recent && !stale ? otherOptions(`marker/${key}`, [recent.row]) : ''}
    ${markerReference(key, recent?.row)}
  </div>${recent ? (stale ? stickyCta(action('refresh-ai', `${icon('refresh', 18)} Обновить комментарий`, 'button primary full', stale.doc.id)) : valueCta(`marker/${key}`, [recent.row])) : ''}`;
}

function findMedicalDocument(id) {
  if (Object.hasOwn(documents, id)) return { category: id, ...documents[id] };
  return state.uploadedDocuments.find((doc) => doc.id === id);
}

function collection(key) {
  const entries = filesOf(key);
  return `${titleBar(medicalCollections[key].title, 'medcard')}<div class="content medical-islands">${entries.length ? `<div class="medical-island medical-list">${entries.map((doc) => fileRow(`document/${doc.id}`, escape(doc.title), `${dateText(doc.date)} · ${doc.source}${prescribed(doc) ? `<br>Назначено: ${prescribed(doc)}` : ''}`, 'file')).join('')}</div>` : empty('Здесь пока пусто', 'Документы появятся в профиле этого пациента.')}</div>${sectionAdd('add-medical-document', key, `Добавить: ${medicalCollections[key].label.toLocaleLowerCase('ru')}`)}`;
}

function documentPage(doc, id, original = false) {
  if (!original && doc.advice) return conclusionPage(doc, id);
  const back = original ? `document/${id}` : `collection/${doc.category}`;
  return `${titleBar(original ? 'Исходный документ' : doc.type, back)}<div class="content medical-islands"><div class="medical-island medical-copy"><h2>${escape(doc.title)}</h2><p>${dateText(doc.date, true)} · ${doc.source}</p><p>Пациент · ${escape(profiles[doc.patient].full)}</p>${original ? '<p class="panel-note">Демонстрационный документ</p>' : button(`document/${id}/original`, 'Открыть исходный документ', 'secondary full')}</div>${!original && doc.appointment ? `<div class="medical-island medical-list">${fileRow(`order/${doc.appointment}`, 'К записи', 'Связанный приём', 'calendar')}</div>` : ''}</div>`;
}

// Conclusion with one sticky action by priority (ТЗ): basket → in-person doctor → repeat visit.
function testRow([name, price, ok]) {
  return `<div class="presc-row${ok ? '' : ' unavailable'}">${icon(ok ? 'check' : 'alert', 18)}<span><strong>${name}</strong><small>${ok ? 'Есть в Лаборатории «Город», 1,3 км' : 'Пока нет в лабораториях вашего города'}</small></span><b>${ok ? `${fmt(price)} ₽` : '—'}</b></div>`;
}
function conclusionPage(doc, id) {
  const basket = basketOf(doc);
  const cta = basket.length ? action('prescription', `Собрать корзину · ${basketSum(doc)} ₽`, 'button primary full', id)
    : doc.visit ? action('prescription-item', `Записаться к ${doc.visit.to}`, 'button primary full', 'ent')
    : action('repeat', 'Записаться ещё раз', 'button primary full', doc.appointment);
  return `${titleBar('Заключение', 'collection/conclusion')}<div class="content medical-islands">
    <section class="medical-island medical-copy"><h2>${escape(doc.title)}</h2><p>${dateText(doc.date, true)} · ${doc.source}</p><p>${escape(doc.doctor)} · пациент ${escape(profiles[doc.patient].full)}</p></section>
    ${doc.tests?.length ? `<section class="medical-island conclusion-tests"><h2>Врач назначил анализы</h2><div class="presc-list">${doc.tests.map(testRow).join('')}</div></section>` : ''}
    ${doc.visit ? `<section class="medical-island medical-list">${action('prescription-item', `<span class="row-icon">${icon('doctor', 22)}</span><span class="row-text"><strong>${doc.visit.title}</strong><span>Очный приём, от ${fmt(doc.visit.price)} ₽</span></span>${uiIcon('chevron')}`, 'file-row', 'ent')}</section>` : ''}
    <section class="medical-island medical-copy"><h2>Рекомендации</h2><ol class="ai-steps">${doc.advice.map((item) => `<li>${item}</li>`).join('')}</ol></section>
    <section class="medical-island medical-copy"><h2>Жалобы</h2><p>${doc.complaints}</p></section>
    <section class="medical-island medical-list">${fileRow(`document/${id}/original`, 'Исходный документ', 'PDF', 'pdf')}${doc.appointment ? fileRow(`order/${doc.appointment}`, 'К записи', findOrder(doc.appointment)?.listTitle || findOrder(doc.appointment)?.title || '', 'calendar') : ''}</section>
  </div>${stickyCta(cta)}`;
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

let lastPage = '';
function render(move = false) {
  const previousPatientScroll = screen.querySelector('.patient-chips')?.scrollLeft ?? 0;
  const [page, id, sub] = route();
  const record = page === 'order' ? findOrder(id) : ['report', 'original'].includes(page) ? findDoc(id) : null;
  const medicalDocument = page === 'document' ? findMedicalDocument(id) : null;
  const folderPatient = page === 'medcard' && Object.hasOwn(profiles, id) ? id : null;
  if (page === 'document' && medicalDocument?.advice && !state.viewed[id]) { state.viewed[id] = true; persist(); }
  const patient = folderPatient || (page === 'order' ? null : record?.patient) || medicalDocument?.patient;
  if (patient && patient !== state.patient) { state.patient = patient; state.query = ''; state.medQuery = ''; persist(); }
  // The section starts with its default filter when it is entered from outside, not when the patient comes back from a visit.
  const inSection = ['records', 'medcard'].includes(page);
  if (inSection && (!lastPage || lastPage === 'home' || Object.hasOwn(outerPages, lastPage))) { sectionEntry = page; state.recordScope = defaultScope(); }
  lastPage = page;
  const views = {
    home: homeScreen, records, medcard, labs, about: aboutPage,
    order: () => record ? orderPage(record) : unavailable(),
    report: () => record ? reportPage(record) : unavailable(),
    original: () => record ? original(record) : unavailable(),
    marker: () => markers[id] ? markerPage(id) : unavailable(),
    collection: () => Object.hasOwn(medicalCollections, id) ? collection(id) : unavailable(),
    document: () => medicalDocument ? documentPage(medicalDocument, id, sub === 'original') : unavailable(),
    chat: () => chat(id, sub), diaries: diariesPage, 'ai-chats': aiChatsPage,
  };
  const root = ['home', 'records', 'medcard', ...Object.keys(outerPages)].includes(page);
  tabbar.hidden = !root;
  shell.classList.toggle('has-tabbar', root);
  shell.classList.toggle('has-medcard-add', page === 'medcard');
  shell.classList.toggle('paper-home-active', page === 'home');
  shell.classList.toggle('records-folders', recordsView() === 'folders');
  if (root) footer(page === 'medcard' ? 'records' : page);
  screen.innerHTML = views[page]?.() || (outerPages[page] ? outerPage(page) : unavailable());
  shell.classList.toggle('has-section-add', !!screen.querySelector('.section-add'));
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
  const rail = screen.querySelector('.folder-rail');
  if (rail) setupFolderScroll(rail);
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
  state.query = ''; state.medQuery = '';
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
  'folders-prev': () => scrollFolders(-1),
  'folders-next': () => scrollFolders(1),
  'add-profile': () => {
    openSheet('Добавить пациента', `<form id="add-profile-form" class="form-stack"><label>Имя<input name="name" autocomplete="off" maxlength="60" pattern=".*\\S.*" required autofocus></label><button class="button primary full" type="submit">Добавить</button></form>`);
    sheet.querySelector('[name="name"]').focus();
  },
  'record-filters': () => {
    const pick = (type, name, options, selected) => `<div class="pick-row">${options.map(([value, label]) => `<label class="pick"><input class="sr-only" type="${type}" name="${name}" value="${escape(value)}"${selected.includes(value) ? ' checked' : ''}><span>${escape(label)}</span></label>`).join('')}</div>`;
    const patients = Object.entries(profiles).map(([id, profile]) => [id, id === 'self' ? `${profile.full} (Я)` : profile.name]);
    const specialties = [...new Set(appointments.filter((item) => !item.listHidden && item.specialty).map((item) => item.specialty))].sort().map((name) => [name, name]);
    const toggle = (name, label, on) => `<label class="sheet-option"><span>${label}</span><input type="checkbox" name="${name}"${on ? ' checked' : ''}></label>`;
    openSheet('Фильтры', `<form id="record-filter-form" class="record-filter-form">
      ${patients.length > 1 ? `<fieldset><legend>Пациент</legend>${pick('checkbox', 'record-patient', patients, state.recordPatients)}</fieldset>` : ''}
      <fieldset><legend>Какие записи</legend>${pick('radio', 'record-scope', Object.entries(recordScopes), [state.recordScope])}</fieldset>
      <fieldset><legend>Период</legend>${pick('radio', 'record-period', Object.entries(periodMonths), [state.recordPeriod])}</fieldset>
      <fieldset><legend>Специализация</legend>${pick('checkbox', 'record-specialty', specialties, state.recordSpecialties)}</fieldset>
      <fieldset class="sheet-options">${toggle('record-cancelled', 'Показывать отменённые', state.showCancelled)}</fieldset>
      <div class="record-filter-actions">
        <button type="submit" class="button primary full">Применить</button>
        ${action('clear-record-filters', 'Сбросить', 'text-button record-filter-reset')}
      </div>
    </form>`);
  },
  'clear-record-filters': () => {
    for (const option of sheet.querySelectorAll('#record-filter-form input')) option.checked = option.type === 'radio' && option.value === 'all';
  },
  'quick-kind': (kind) => {
    state.recordKinds = state.recordKinds.includes(kind) ? state.recordKinds.filter((item) => item !== kind) : [...state.recordKinds, kind];
    render(); screen.querySelector(`[data-action="quick-kind"][data-value="${kind}"]`).focus({ preventScroll: true });
  },
  'record-scope': (scope) => {
    state.recordScope = state.recordScope === scope ? 'all' : scope;
    render(); (screen.querySelector(`[data-action="record-scope"][aria-pressed][data-value="${scope}"]`) || screen.querySelector('[data-action="record-filters"]')).focus({ preventScroll: true });
  },
  'toggle-cancelled': () => { state.showCancelled = !state.showCancelled; render(); },
  'record-search': () => { state.recordSearch = true; render(); screen.querySelector('#record-search').focus({ preventScroll: true }); },
  'record-search-close': () => { state.recordSearch = false; state.recordQuery = ''; render(); },
  'marker-order': () => { state.markerOrder = state.markerOrder === 'out' ? 'group' : 'out'; render(); screen.querySelector('[data-action="marker-order"]').focus({ preventScroll: true }); },
  'open-reports': () => { state.listMode = 'reports'; navigate(href('labs')); },
  'add-diary': (key) => {
    const type = diaryTypes[key];
    openSheet(type.title, `<form id="diary-form" class="form-stack"><label>Замер, ${type.unit}<input name="value" autocomplete="off" required placeholder="${type.placeholder}" pattern="${type.pattern}"></label><p>${type.hint}</p><button class="button primary full" type="submit">Сохранить</button></form>`, { key });
    sheet.querySelector('[name="value"]').focus();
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
    if (!state.uploaded.some((doc) => doc.id === docId)) state.uploaded.push({ id: docId, patient: item.patient, date: '2026-12-04', source: item.place, title: `Анализы от ${dateText('2026-12-04')}`, appointment: id, status: 'processing', readyAt: Date.now() + 6000, rows: [{ key: 'glucose', value: 5.1 }, { key: 'vitd', value: 22 }] });
    setOrder(id, { group: 'history', status: 'Результаты готовы', doc: docId, date: '2026-12-04', readyAt: '2026-12-04' });
    showPush('Пришли результаты анализов', `${item.place} прислала бланк. Расшифровываем`, `order/${id}`);
    setTimeout(() => {
      if (['records', 'order', 'report', 'labs', 'medcard', 'marker'].includes(route()[0])) render();
      showPush('Расшифровка готова', 'Витамин D ниже нормы. Посмотрите, что делать дальше', `report/${docId}`);
    }, 6000);
  },
  // «Врач назначил» (ТЗ: из заключения в корзину; если анализа нет в городе — прямо сказать и оставить его в корзине)
  prescription: (id) => {
    const docId = documents[id] ? id : 'conclusion-telemed';
    const doc = documents[docId]; const basket = basketOf(doc);
    openSheet('Анализы по назначению', `<p>${doc.doctor}, терапевт, ${dateText(doc.date)}.</p>
      ${route()[0] === 'document' ? '' : link(`document/${docId}`, `${icon('clipboard', 20)}<span>Открыть заключение</span>${uiIcon('chevron')}`, 'source-link')}
      <div class="presc-list">${doc.tests.map(testRow).join('')}</div>
      ${basket.length < doc.tests.length ? `<div class="informer">${icon('info', 20)}<p>Недоступный анализ останется в корзине. Сообщим, когда его можно будет сдать.</p></div>` : ''}
      <div class="sheet-actions">${action('upsell-done', `Добавить в корзину · ${basketSum(doc)} ₽`, 'button order-cta brand', `В корзине ${plural(basket.length, 'анализ', 'анализа', 'анализов')}`)}</div>`);
  },
  'prescription-item': (key) => {
    const source = route()[0] === 'document' ? '' : link('document/conclusion-telemed', `${icon('clipboard', 20)}<span>Открыть заключение</span>${uiIcon('chevron')}`, 'source-link');
    if (key === 'ent') openSheet('Приём ЛОРа', `<p>Назначен в заключении терапевта от 2 декабря. Покажем врачей рядом со свободными окнами.</p>${source}<div class="sheet-actions">${action('upsell-done', 'Выбрать врача и время', 'button order-cta brand', 'Открываем запись к ЛОРу')}</div>`);
    else openSheet('Общий анализ крови', `<p>Назначен в заключении терапевта от 2 декабря. Стоит от 690 ₽, результат завтра.</p>${source}<div class="sheet-actions">${action('upsell-done', 'Добавить в корзину', 'button order-cta brand', 'Анализ в корзине')}</div>`);
  },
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
  repeat: (id) => openSheet('Повторная запись', `<p>${findOrder(id).title} · ${findOrder(id).place}</p>${button('home', 'Перейти к поиску', 'primary full')}`),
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
  if (view) {
    if (route()[0] === 'records') {
      const { recordKinds, recordPatients = [], recordScope = state.recordScope, kind } = view;
      Object.assign(state, { recordKinds: recordKinds ?? (kind && kind !== 'all' ? [kind] : []), recordPatients, recordScope });
    } else {
      const { patient, query, listMode } = view;
      Object.assign(state, { patient, query, listMode });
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
    const { patient, recordKinds, recordPatients, recordScope, query, listMode } = state;
    const focusHref = anchor?.getAttribute('href');
    entry.view = { patient, recordKinds, recordPatients, recordScope, query, listMode, scrollY: deviceScroll.scrollTop, focusHref, focusIndex: linksTo(focusHref).indexOf(anchor) };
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
  if (anchor && !event.defaultPrevented && !event.metaKey && !event.ctrlKey && anchor.hash !== location.hash) {
    event.preventDefault();
    navigate(anchor.hash, anchor);
  }
  if (anchor && sheet.contains(anchor) && sheet.open) sheet.close();
  if (event.target === sheet) sheet.close();
});

document.addEventListener('input', (event) => {
  if (event.target.id === 'lab-search') { state.query = event.target.value; document.querySelector('#lab-list').innerHTML = labRows(); }
  if (event.target.id === 'med-search') { state.medQuery = event.target.value; document.querySelector('#medcard-body').innerHTML = medcardBody(); }
  if (event.target.id === 'record-search') { state.recordQuery = event.target.value; document.querySelector('#record-list').innerHTML = recordList(); }
});

document.addEventListener('submit', (event) => {
  const { id } = event.target;
  if (!['record-filter-form', 'diary-form', 'add-profile-form', 'chat-form', 'edit-form', 'upload-form', 'medical-document-form', 'date-form', 'reschedule-form'].includes(id)) return;
  event.preventDefault();
  const fields = new FormData(event.target);
  if (id === 'record-filter-form') {
    state.recordPatients = fields.getAll('record-patient');
    state.recordSpecialties = fields.getAll('record-specialty');
    state.recordPeriod = fields.get('record-period') || 'all';
    state.showCancelled = fields.has('record-cancelled');
    state.recordScope = fields.get('record-scope') || 'all';
    sheet.close();
    render();
    screen.querySelector('[data-action="record-filters"]').focus({ preventScroll: true });
    return;
  }
  const data = state.sheetData;
  if (id === 'add-profile-form') {
    const name = fields.get('name').trim();
    const patientId = `patient-${crypto.getRandomValues(new Uint32Array(2)).join('-')}`;
    const profile = { name, full: name };
    profiles[patientId] = addedProfiles[patientId] = profile;
    chooseProfile(patientId);
    showNote('Пациент добавлен');
    return;
  }
  if (id === 'diary-form') {
    const own = state.diaries[state.patient] ??= {};
    own[data.key] = [[new Date(demoToday).toISOString().slice(0, 10), fields.get('value').trim()], ...(own[data.key] || [])];
    persist(); sheet.close(); render(); showNote('Замер сохранён');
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
  if (route()[0] === 'medcard' && route()[1] && !Object.hasOwn(profiles, route()[1])) history.replaceState(history.state, '', href('medcard'));
  render();
  renderDemoPanel();
}
function setRecordsView(view) {
  localStorage.setItem(viewKey, view);
  syncFamily();
  showNote(view === 'folders' ? 'Экран: папки семьи' : 'Экран: вкладки Записи и Медкарта');
}

// ---- Demo panel (desktop, right of the phone): scenarios with a short description, entry points and modes ----
// Each card says what changed and which remark it answers («ОС» = блок «ОС по прототипу» в ТЗ, «М» = страница «Мои записи + Медкарта»).
const demoScenarios = [
  { id: 'home', title: 'Главная', note: 'ОС 1', text: 'Медкарта и Анализы стоят в «Инструментах здоровья». Из «Врач назначил» можно открыть исходное заключение.', go: 'home' },
  { id: 'records', title: 'Записи: короткие карточки', note: 'ОС 2, М', text: 'Заявки, Актуальные, История. Готовые результаты и заключение ждут наверху, повторная запись видна в каждой строке истории.', go: 'records', view: 'tabs', match: ['records', 'order'] },
  { id: 'feed', title: 'Единая лента', note: 'Чат, 9 декабря', text: 'В истории видны и визиты вне НаПоправку, на них тоже можно записаться ещё раз. Варианты A–D переключаются выше.', go: 'records' },
  { id: 'filters', title: 'Быстрые фильтры', note: 'ОС 2.3, 2.5, 2.6', text: 'Чипы «Через НаПоправку», «С онлайн-записью» и по типам, поиск, в шторке период и специализация. Отменённые скрыты, пока их не попросят показать.', go: 'records', view: 'tabs', run: 'record-filters', cta: 'Открыть фильтры' },
  { id: 'medcard', title: 'Медкарта: сводка', note: 'ОС 3.1, 3.2, М', text: 'Сначала ответ: что не так и что делать дальше. Ниже анализы, заключения, дневники и остальное плитками.', go: 'medcard', match: ['medcard', 'collection', 'diaries', 'ai-chats'] },
  { id: 'labs', title: 'Анализы', note: 'ОС 3.3, М', text: 'По умолчанию биомаркеры, крупные значения, отклонения наверху. Вместо «Готово» пишем «1 вне нормы» или «Всё в норме».', go: 'labs', match: ['labs'] },
  { id: 'marker', title: 'Биомаркер вне нормы', note: 'ОС 3.4, 3.6', text: 'Динамика сразу под значением, комментарий ИИ ниже. Главная кнопка закреплена внизу.', go: 'marker/tsh', match: ['marker'] },
  { id: 'marker-ok', title: 'Биомаркер в норме', note: 'ОС 3.5', text: 'Без длинного комментария ИИ. Кнопка внизу меняется на напоминание о сдаче.', go: 'marker/hb' },
  { id: 'report', title: 'Результат анализа', note: 'ОС 3.6', text: 'Комментарий ИИ короче, отклонения сразу под ним. После правки значения кнопка предложит обновить комментарий.', go: 'report/nov', match: ['report'] },
  { id: 'conclusion', title: 'Заключение и корзина', note: 'ТЗ, связка с B2C', text: 'Кнопка внизу по приоритету: корзина, очный врач, повторная запись. Анализ, которого нет в городе, отмечен.', go: 'document/conclusion-telemed', match: ['document'] },
  { id: 'lab', title: 'Результаты от лаборатории', note: 'ТЗ, связка с B2C', text: 'Приходит бланк, через 6 секунд готова расшифровка. Второй пуш сразу говорит, что вне нормы.', go: 'order/checkup', run: 'demo-results', value: 'checkup', cta: 'Запустить' },
  { id: 'upload', title: 'Загрузка анализа', note: 'ТЗ', text: 'Выбор пациента, форматы, скрытие личных данных. Можно выбрать нечитаемый бланк или дубль.', go: 'labs', run: 'upload', cta: 'Добавить анализ' },
  { id: 'folders', title: 'Папки семьи', note: 'для сравнения', text: 'Папки с новыми короткими карточками и чипами под ними.', go: 'records', view: 'folders', cta: 'Показать папки' },
];
function demoPanel() {
  const noSub = localStorage.getItem(noSubKey) === '1';
  const [page, id] = route();
  const current = demoScenarios.find((sc) => sc.go === `${page}${id ? `/${id}` : ''}` && (!sc.view || sc.view === recordsView())) || demoScenarios.find((sc) => sc.match?.includes(page));
  const seg = (name, options, value) => `<div class="demo-seg" role="group">${options.map(([v, label]) => `<button type="button" data-demo-mode="${name}" data-value="${v}" aria-pressed="${v === value}">${label}</button>`).join('')}</div>`;
  return `<div class="demo-head"><h2>Что изменилось</h2><button type="button" class="demo-close" data-demo-close aria-label="Закрыть сценарии">${icon('close', 18)}</button></div>
    <div class="demo-modes">
      <div><span>Экран</span>${seg('view', [['tabs', 'Вкладки'], ['folders', 'Папки']], recordsView())}</div>
      <div><span>Лента, А/Б-тест</span>${seg('feed', Object.keys(feedVariants).map((key) => [key, key]), feedVariant())}</div>
      <div><span>Пациентов</span>${seg('family', ['1', '2', '3', '4'].map((n) => [n, n]), String(familyCount()))}</div>
      <div><span>Чат с врачом</span>${seg('sub', [['0', 'Был'], ['1', 'Не было']], noSub ? '1' : '0')}</div>
      <div><span>Пациент</span>${seg('patient', Object.entries(profiles).map(([key, p]) => [key, p.full]), state.patient)}</div>
    </div>
    <p class="demo-hint">Лента ${feedVariant()}. ${feedVariants[feedVariant()][1]}</p>
    <p class="demo-hint">«Не было» показывает апсейл без подписки: разовая консультация или подписка.</p>
    <ol class="demo-list">${demoScenarios.map((sc) => `<li class="${sc === current ? 'active' : ''}"><button type="button" data-demo="${sc.id}"><strong>${sc.title}</strong><small class="demo-note">${sc.note}</small><span>${sc.text}</span><em>${sc.cta || 'Открыть'} →</em></button></li>`).join('')}</ol>
    <a class="demo-original" href="../">Открыть исходный прототип</a>
    <button type="button" class="demo-reset" data-demo-reset>Сбросить демо-данные</button>`;
}
const demoAside = document.createElement('aside');
demoAside.className = 'demo-panel';
demoAside.setAttribute('aria-label', 'Сценарии демо');
document.body.append(demoAside);
// Phones and narrow windows: the panel opens as a sheet from a small «Сценарии» button outside the phone UI.
const demoOpen = document.createElement('button');
demoOpen.type = 'button'; demoOpen.className = 'demo-open'; demoOpen.setAttribute('aria-haspopup', 'dialog');
demoOpen.innerHTML = `${icon('sparkle', 14)}<span>Что изменилось</span>`;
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
  if (event.target.closest('[data-demo-reset]')) { localStorage.removeItem(storageKey); localStorage.removeItem(noSubKey); localStorage.removeItem(viewKey); localStorage.removeItem(familyKey); localStorage.removeItem(feedKey); location.hash = href('home'); location.reload(); return; }
  if (mode?.dataset.demoMode === 'view') { setRecordsView(mode.dataset.value); return; }
  if (mode?.dataset.demoMode === 'feed') { localStorage.setItem(feedKey, mode.dataset.value); state.recordScope = defaultScope(); render(); renderDemoPanel(); return; }
  if (mode?.dataset.demoMode === 'family') { localStorage.setItem(familyKey, mode.dataset.value); syncFamily(); showNote(`Пациентов: ${mode.dataset.value}`); return; }
  if (mode?.dataset.demoMode === 'sub') { localStorage.setItem(noSubKey, mode.dataset.value); render(); renderDemoPanel(); return; }
  if (mode?.dataset.demoMode === 'patient') { state.patient = mode.dataset.value; persist(); render(); renderDemoPanel(); return; }
  if (!scenario) return;
  setDemoSheet(false);
  if (sheet.open) sheet.close();
  if (scenario.view && recordsView() !== scenario.view) setRecordsView(scenario.view);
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
render();
renderDemoPanel();
