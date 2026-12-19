(() => {
  'use strict';
  const el = name => document.getElementById('us-' + name);
  const sheet = el('sheet');
  if (!sheet) return;
  const fields = ['length','width','height','pitch'].map(el);
  const outputs = ['walls','gables','roof'].map(el);
  const format = new Intl.NumberFormat('en-US',{maximumFractionDigits:1});
  const sq = value => value > 0 && value < 0.05 ? '<0.1 sq ft' : format.format(value) + ' sq ft';
  let copyText = '';
  function calculate() {
    const raw = fields.map((field,i) => {
      const entry = field.value.trim();
      // Support grouped dimensions and the two common ways to write roof rise.
      if (i === 3) return entry.replace(/^(\d+(?:\.\d+)?)\s*(?:\/|:|in)\s*12$/i, '$1');
      return /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(entry) ? entry.replace(/,/g,'') : entry;
    });
    const numbers = raw.map(Number);
    const [length,width,height,pitch] = numbers;
    const pitched = raw[3] !== '';
    copyText = '';
    el('copy').disabled = true;
    el('feedback').textContent = '';
    el('next').hidden = true;
    el('output').hidden = true;
    el('output').value = '';
    outputs.forEach(node => node.textContent = '—');
    const invalid = raw.map((input,i) => input !== '' && (!/^(?:[0-9]+\.?[0-9]*|\.[0-9]+)$/.test(input)
      || !Number.isFinite(numbers[i]) || (i===3 ? numbers[i] > 60 : numbers[i] <= 0 || numbers[i] > 10000)));
    fields.forEach((field,i) => field.setAttribute('aria-invalid',String(invalid[i])));
    if (invalid.some(Boolean)) {
      el('status').textContent = invalid.slice(0,3).some(Boolean) ? 'Use positive dimensions up to 10,000 ft. Enter feet as decimals.' : 'Enter the rise per 12 inches, from 0 to 60, or leave blank.';
      return;
    }
    if (raw.slice(0,3).some(value => value === '')) {
      el('status').textContent = 'Enter length, width and wall height to start.';
      return;
    }
    const walls = 2*(length + width)*height;
    const rise = width*pitch/24;
    const gables = width*rise;
    const roof = 2*length*Math.hypot(width/2,rise);
    el('status').textContent = 'Approximate gross areas before openings';
    el('walls').textContent = sq(walls);
    copyText = 'Rectangular building: ' + length + ' ft long × ' + width + ' ft wide × ' + height + ' ft to eaves. Gross walls below eaves: ' + sq(walls) + '.';
    if (pitched) {
      el('gables').textContent = sq(gables);
      el('roof').textContent = sq(roof);
      copyText += ' Roof pitch: ' + pitch + '/12. Both gable ends: ' + sq(gables) + '. Roof to wall line: ' + sq(roof) + '.';
    }
    copyText += ' Approximate areas before opening deductions. Please confirm insulation scope.';
    el('copy').disabled = false;
  }
  fields.forEach(field => field.addEventListener('input',calculate));
  el('example').addEventListener('click',()=>{
    fields.forEach((field,i)=>field.value=['60','40','16','4'][i]);
    calculate();
    el('feedback').textContent = 'Example dimensions loaded. Replace them with yours.';
  });
  el('clear').addEventListener('click',()=>{
    fields.forEach(field => field.value='');
    calculate();
    fields[0].focus();
  });
  el('copy').addEventListener('click',async()=>{
    const value = copyText;
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      if (value!==copyText) return;
      el('feedback').textContent = 'Copied. Nothing has been sent.';
    } catch {
      if (value!==copyText) return;
      el('feedback').textContent = 'Select and copy the text below.';
      const output = el('output');
      output.value = value;
      output.hidden = false;
      output.select();
    }
    el('next').hidden = false;
  });
  sheet.hidden=false;
  calculate();
})();
