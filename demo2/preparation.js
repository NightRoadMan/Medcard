const rules = [
  ['clock', 'Натощак', 'Уточните, нужно ли сдавать кровь натощак. Если да, обычно нужно воздержаться от еды 8–12 часов. В это время можно пить только обычную негазированную воду.'],
  ['calendar', 'Накануне', 'Избегайте жирной пищи, алкоголя, интенсивных тренировок и сильного стресса.'],
  ['check', 'В день сдачи', 'По возможности сдавайте кровь утром. Не курите хотя бы за час до анализа. Перед забором крови спокойно посидите 10–15 минут.'],
  ['clipboard', 'Лекарства и добавки', 'Заранее скажите врачу, что вы принимаете, и уточните, нужно ли менять время приёма. Не отменяйте лекарства самостоятельно.'],
  ['calendar', 'День цикла', 'Некоторые гормональные анализы нужно сдавать в определённый день менструального цикла. Если это важно для вашего анализа, день сдачи назначит врач.'],
];

const bloodCount = 'Сам по себе этот анализ обычно не требует голодания. Уточните условия для остальных анализов в заказе.';
const thyroid = 'Если принимаете препараты для щитовидной железы или биотин, сообщите об этом врачу до сдачи крови.';
const testAdvice = new Map([
  ['Общий анализ крови', bloodCount],
  ['Клинический анализ крови с лейкоформулой', bloodCount],
  ['ТТГ', thyroid],
  ['Тиреотропный гормон (ТТГ)', thyroid],
  ['Свободный Т4', thyroid],
  ['Глюкоза', 'Сдавайте натощак. Сладкое и плотный ужин накануне могут изменить результат.'],
  ['Витамин D (25-OH)', 'Скажите врачу, если уже принимаете витамин D. Не меняйте дозу сами.'],
  ['Ферритин', 'Уточните, нужно ли сдавать анализ натощак, и сообщите врачу, если принимаете препараты железа.'],
]);

export function preparationContent(tests, icon, escape) {
  const general = rules.map(([glyph, title, copy]) => `<section class="medical-island preparation-row">
    ${icon(glyph, 20)}<div><h3>${title}</h3><p>${copy}</p></div>
  </section>`).join('');
  const ordered = tests?.length ? `<section class="medical-island preparation-row">
    ${icon('vial', 20)}<div><h3>Анализы в заказе</h3>
      <ul>${tests.map((test) => {
        const advice = testAdvice.get(test);
        return `<li><strong>${escape(test)}</strong>${advice ? `<p>${advice}</p>` : ''}</li>`;
      }).join('')}</ul>
    </div>
  </section>` : '';
  return `<div class="content medical-islands preparation-content" tabindex="0" role="region" aria-labelledby="sheet-title">
    ${general}
    ${ordered}
    <div class="medical-island"><aside class="informer preparation-note">
      ${icon('info', 16)}<p>Следуйте указаниям врача или лаборатории по вашему анализу. Они важнее общих правил.</p>
    </aside></div>
  </div>`;
}
