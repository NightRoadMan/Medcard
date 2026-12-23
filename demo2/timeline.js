// One feed. A document can describe a visit without being a booking.
export const variants = {
  A: 'Все события при любом входе.',
  B: 'Только записи через НаПоправку при любом входе.',
  C: 'Из «Моих записей» — через НаПоправку. Из Медкарты — все события.',
  D: 'Только события, для которых доступна онлайн-запись.',
};

export function filtersFor(variant, entry) {
  return {
    own: variant === 'B' || (variant === 'C' && entry === 'records'),
    online: variant === 'D',
    patients: [], kinds: [], specialties: [], statuses: [], period: 'all', query: '',
  };
}

export const statusOf = (item) => item.status === 'Отменена' ? 'cancelled' : item.group;

export function timeline(orders, reports, documents) {
  const events = [...orders];
  const linked = new Set(orders.map((order) => order.doc).filter(Boolean));
  const conclusions = new Set(orders.map((order) => order.conclusion).filter(Boolean));
  const external = (file, type, route) => ({
    id: route + '-' + file.id, patient: file.patient, type, title: file.title,
    group: 'history', external: true, source: file.source, date: file.date, time: '',
    opens: route + '/' + file.id,
  });
  for (const file of reports) {
    // A report shared in a chat is its own lab event. Only an actual lab order absorbs it.
    if (!linked.has(file.id) && !file.duplicateOf) {
      events.push({ ...external(file, 'lab', 'report'), doc: file.id });
    }
  }
  for (const file of documents) {
    if ((file.category === 'exam' && !orders.some((item) => item.exam === file.id)) || (file.category === 'conclusion' && !conclusions.has(file.id))) {
      events.push(external(file, file.category === 'exam' ? 'exam' : 'doctor', 'document'));
    }
  }
  return events;
}

const normalize = (s) => String(s || '').toLocaleLowerCase('ru').replaceAll('ё', 'е');
export function filterEvents(events, filters, today, keywords) {
  const query = normalize(filters.query).trim().split(/\s+/);
  const from = new Date(today);
  if (filters.period !== 'all') from.setUTCMonth(from.getUTCMonth() - Number(filters.period));
  const accepts = (values, value) => !values.length || values.includes(value);
  return events.filter((item) => {
    if (filters.own && item.external || filters.online && !item.bookable) return false;
    if (!accepts(filters.patients, item.patient) || !accepts(filters.kinds, item.type)
      || !accepts(filters.specialties, item.specialty) || !accepts(filters.statuses, statusOf(item))) return false;
    if (filters.period !== 'all' && !(Date.parse(item.date) >= from.getTime())) return false;
    if (!filters.query) return true;
    const terms = normalize([item.title, item.listTitle, item.doctor, item.specialty, item.place,
      item.source, item.status, ...(item.tests || []), ...keywords(item)].join(' '));
    return query.every((q) => terms.includes(q));
  });
}

export function groupEvents(events) {
  const compare = (a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time);
  const groups = { requests: [], upcoming: [], history: [] };
  for (const event of events) groups[event.group].push(event);
  groups.requests.sort(compare);
  groups.upcoming.sort(compare);
  groups.history.sort((a, b) => compare(b, a));
  return groups;
}
