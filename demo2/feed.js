// The entry point selects a default. Explicit changes belong to that history entry.
export const variants = {
  A: { records: '', medcard: '', label: 'Все события с обоих входов' },
  B: { records: 'own', medcard: 'own', label: 'С обоих входов только записи через НаПоправку' },
  C: { records: 'own', medcard: '', label: 'Из «Моих записей» через НаПоправку, из Медкарты все события' },
  D: { records: 'online', medcard: 'online', label: 'С обоих входов только события с онлайн-записью' },
};
export const recordTypes = [['lab', 'Анализы'], ['doctor', 'Приёмы'], ['online', 'Онлайн-консультации'], ['exam', 'Обследования'], ['document', 'Документы']];
export const recordStatuses = [['upcoming', 'Подтверждённые'], ['requests', 'Заявки'], ['history', 'Прошедшие'], ['cancelled', 'Отменённые']];

export function initialFeed(variant, entry) {
  return {
    recordScope: variants[variant][entry], recordPatients: [], recordKinds: [],
    recordStatuses: [], recordQuery: '', searchOpen: false,
  };
}

export function buildEvents(orders, reports, documents) {
  // A file attached to a visit is discoverable in the same card, including in lab search.
  const events = orders.map(order => ({
    ...order, dest: 'order/' + order.id, types: [order.type], files: [],
    own: !order.external, bookable: order.bookable !== false,
    phase: order.status === 'Отменена' ? 'cancelled' : order.group,
  }));
  const byId = new Map(events.map(item => [item.id, item]));
  for (const file of [...reports, ...documents]) {
    const type = file.rows ? 'lab' : file.category === 'conclusion' ? 'doctor' : file.category;
    const dest = (file.rows ? 'report/' : 'document/') + file.id;
    const attachment = { ...file, dest };
    const parent = byId.get(file.appointment);
    if (parent?.patient === file.patient) {
      parent.files.push(attachment);
      if (!parent.types.includes(type)) parent.types.push(type);
    } else {
      events.push({
        ...file, type, dest, files: [attachment], types: [type], own: false, bookable: false,
        standalone: true, external: true, phase: 'history', group: 'history',
      });
    }
  }
  return events;
}

const normalize = text => text.toLocaleLowerCase('ru').replaceAll('ё', 'е');
export function filterEvents(events, state, profiles, reportTerms) {
  const { recordScope, recordPatients, recordStatuses, recordKinds, recordQuery } = state;
  const words = normalize(recordQuery.trim()).split(/\s+/).filter(Boolean);
  return events.filter(item => {
    if (!profiles[item.patient]) return false;
    if (recordScope === 'own' && !item.own) return false;
    if (recordScope === 'online' && !item.bookable) return false;
    if (recordPatients.length && !recordPatients.includes(item.patient)) return false;
    if (recordStatuses.length && !recordStatuses.includes(item.phase)) return false;
    if (recordKinds.length && !recordKinds.some(kind => item.types.includes(kind))) return false;
    if (!words.length) return true;
    const patient = profiles[item.patient];
    const haystack = normalize([item.title, item.listTitle, item.doctor, item.specialty, item.place,
      item.source, item.status, item.address, patient.name, patient.full, ...(item.tests || []),
      ...item.files.flatMap(file => [file.title, file.source, ...(file.rows ? reportTerms(file) : [])]),
    ].join(' '));
    return words.every(word => haystack.includes(word));
  });
}

export function chronology(events) {
  const byDate = (a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || '');
  const active = events.filter(item => item.group !== 'history').sort(byDate);
  const past = events.filter(item => item.group === 'history').sort((a, b) => byDate(b, a));
  return { active, past };
}
