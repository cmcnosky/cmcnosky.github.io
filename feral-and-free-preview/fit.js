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
  const save = byId('fit-save'), forget = byId('fit-forget'), savedStatus = byId('fit-saved-status');
  if (save && forget && savedStatus) {
    const storageKey = 'feral-and-free-preview:garment-measurements:v1';
    const restoreFactor = unit.value === 'cm' ? 2.54 : 1;
    const round = n => String(Math.round(n * 100) / 100);
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved && valid(saved.widthIn) && valid(saved.lengthIn)) {
        fields[0].value = round(saved.widthIn * restoreFactor);
        fields[1].value = round(saved.lengthIn * restoreFactor);
        forget.hidden = false;
        savedStatus.textContent = 'Loaded your saved measurements.';
      }
    } catch {}
    save.addEventListener('click', () => {
      const [width, length] = fields.slice(0,2).map(input => input.valueAsNumber);
      if (![width,length].every(valid)) {
        savedStatus.textContent = 'Enter the width and length of your own garment first.';
        fields.slice(0,2).find(input => !valid(input.valueAsNumber))?.focus();
        return;
      }
      const scale = unit.value === 'cm' ? 2.54 : 1;
      try {
        localStorage.setItem(storageKey, JSON.stringify({widthIn: width/scale, lengthIn: length/scale}));
        forget.hidden = false;
        savedStatus.textContent = 'Saved on this device.';
      } catch {
        savedStatus.textContent = 'This browser couldn’t save your measurements. You can still compare them.';
      }
    });
    forget.addEventListener('click', () => {
      try {
        localStorage.removeItem(storageKey);
        fields[0].value = fields[1].value = '';
        forget.hidden = true;
        result.textContent = '';
        savedStatus.textContent = 'Saved measurements removed from this device.';
        fields[0].focus();
      } catch {
        savedStatus.textContent = 'This browser couldn’t remove saved measurements.';
      }
    });
  }
  controls.hidden = false;
  const example = byId('fit-example'), stamp = Date.parse(example.dataset.checked);
  if (Date.now() >= stamp && Date.now() - stamp <= 7 * 86400000) {
    example.hidden = false;
    byId('fit-example-use').addEventListener('click', () => {
      const factor = unit.value === 'cm' ? 2.54 : 1;
      fields[2].value = String(Math.round(21 * factor * 100) / 100);
      fields[3].value = String(Math.round(29 * factor * 100) / 100);
      result.textContent = 'Listing measurements filled in. Enter your hoodie measurements to compare.';
      fields[0].focus();
    });
  }
})();
