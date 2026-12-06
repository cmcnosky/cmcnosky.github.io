'use strict';
(() => {
  const byId = id => document.getElementById(id);
  const controls = byId('fit-controls'), button = byId('compare-fit'), result = byId('fit-result'), unit = byId('fit-unit');
  const fields = ['my-width','my-length','listing-width','listing-length'].map(byId);
  const valid = v => Number.isFinite(v) && v > 0;
  const explain = (delta, plus, minus, u) => {
    const amount = Math.round(Math.abs(delta) * 100) / 100;
    return amount === 0 ? 'the same' : amount + ' ' + u + ' ' + (delta > 0 ? plus : minus);
  };
  button.addEventListener('click', () => {
    const [mw,ml,lw,ll] = fields.map(input => input.valueAsNumber);
    if (![mw,ml,lw,ll].every(valid)) {
      result.textContent = 'Enter all four measurements as positive numbers.';
      fields.find(input => !valid(input.valueAsNumber))?.focus();
      return;
    }
    const u = unit.value === 'cm' ? 'cm' : 'in';
    result.textContent = 'Compared with your garment: flat width is ' + explain(lw-mw,'wider','narrower',u) + '; length is ' + explain(ll-ml,'longer','shorter',u) + '.';
  });
  for (const input of fields) input.addEventListener('input', () => {result.textContent='';});
  let previousUnit = unit.value;
  unit.addEventListener('change', () => {
    const next = unit.value;
    if (next === previousUnit) return;
    const factor = next === 'cm' ? 2.54 : 1 / 2.54;
    for (const field of fields) if (valid(field.valueAsNumber)) field.value = String(Math.round(field.valueAsNumber * factor * 100) / 100);
    previousUnit = next;
    result.textContent = '';
  });
  controls.hidden = false;
  const example = byId('fit-example'), stamp = Date.parse(example.dataset.checked);
  if (Date.now() >= stamp && Date.now() - stamp <= 7 * 86400000) {
    example.hidden = false;
    byId('fit-example-demo')?.addEventListener('click', () => {
      const factor = unit.value === 'cm' ? 2.54 : 1;
      [20,27,21,29].forEach((value,i) => {fields[i].value = String(Math.round(value * factor * 100) / 100);});
      button.click();
      result.textContent = 'Example only. ' + result.textContent;
      result.focus();
    });
    byId('fit-example-use').addEventListener('click', () => {
      const factor = unit.value === 'cm' ? 2.54 : 1;
      fields[2].value = String(Math.round(21 * factor * 100) / 100);
      fields[3].value = String(Math.round(29 * factor * 100) / 100);
      result.textContent = 'Listing measurements filled in. Enter your hoodie measurements to compare.';
      fields[0].focus();
    });
  }
})();
