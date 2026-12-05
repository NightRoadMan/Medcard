const variants = {
  sections: {
    title: 'Два раздела', caption: 'Выбор в шапке', icon: 'tiles',
    description: 'Две крупные кнопки показывают, куда можно перейти. Короткая подпись под «Медкартой» объясняет, что хранится внутри.',
    reference: 'В Zocdoc карточки My health подписаны примерами содержимого каждого раздела.',
    sources: [['Zocdoc · My health', '69dd6f42-3764-4309-90f8-10699ee1d624']]
  },
  result: {
    title: 'Последний результат', caption: 'Вход через содержимое', icon: 'paper',
    description: 'В «Моих записях» виден последний готовый анализ. Можно открыть сам результат или всю Медкарту. Вход остаётся на месте и без новых анализов.',
    reference: 'У WHOOP плитка Health Monitor остаётся на месте и с готовыми данными, и в ожидании измерений.',
    sources: [['WHOOP · С данными', '4e7d8b71-ac46-472f-8e31-b619f5e533ae'], ['WHOOP · Ожидание данных','68d0c210-347b-44a2-bb05-07cb31192afd']]
  },
  pocket: {
    title: 'Карман Медкарты', caption: 'Вход у нижнего края', icon: 'drawer',
    description: 'Закреплённый карман над нижней навигацией открывает Медкарту. Попробуйте прокрутить список записей и перейти к документам с того места, где остановились.',
    reference: 'CVS Health выносит Vaccine Records в нижнюю панель. В Bevel из Health Records можно вернуться к исходному экрану.',
    sources: [['CVS Health · Навигация', 'b4ab6b95-50f2-4720-bce3-f9a4353b74da'], ['Bevel · Health Records', '612cbdbc-bc45-4e57-942f-96f2b4741841']]
  },
  original: {
    title: 'Исходный экран', description: 'Текущая версия прототипа. Из «Моих записей» Медкарта открывается через переключатель под заголовком.', sources: []
  }
};
const nav = document.querySelector('#variants');
for (const [key, item] of Object.entries(variants)) {
  if (!item.icon) continue;
  const link = document.createElement('a');
  link.href = '#' + key;
  link.innerHTML = '<span aria-hidden="true" class="glyph '+item.icon+'"><i></i><b></b></span><span class="name"><strong>'+item.title+'</strong><small>'+item.caption+'</small></span><span class="radio" aria-hidden="true"></span>';
  nav.append(link);
}
const notes = document.querySelector('#notes');
const compact = matchMedia('(max-width: 740px)');
function adapt(){ notes.open = !compact.matches; }
adapt();
compact.addEventListener('change', adapt);
function select() {
  const fragment = location.hash.slice(1);
  const key = Object.hasOwn(variants, fragment) ? fragment : 'sections';
  const item = variants[key];
  for (const a of document.querySelectorAll('#variants a, #original')) {
    if (a.hash === '#' + key) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  const url = key + '/index.html#/records';
  document.querySelector('#expand').href = url;
  const frame = document.querySelector('#preview');
  if (frame.dataset.key !== key) {
    frame.dataset.key = key;
    frame.title = 'Мои записи · '+item.title;
    // Replacing the child location keeps prototype selection in the outer page's history.
    frame.contentWindow.location.replace(key + '/index.html?embed=1#/records');
  }
  document.querySelector('#description').textContent = item.description;
  const sources = document.querySelector('#sources');
  sources.replaceChildren();
  if(item.sources.length){
    const label = document.createElement('span');
    label.textContent='Референсы Mobbin';
    sources.append(label);
    const observation = document.createElement('p');
    observation.textContent = item.reference;
    sources.append(observation);
    for (const [name, id] of item.sources) {
      const a=document.createElement('a');
      a.href='https://mobbin.com/screens/'+id;
      a.textContent=name;
      a.target='_blank';
      a.rel='noopener';
      sources.append(a);
    }
  }
}
select();
addEventListener('hashchange', select);
