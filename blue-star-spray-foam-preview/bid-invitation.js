(() => {
  const root = document.querySelector('[data-bid-invitation]');
  if (!root) return;

  const workspace = document.querySelector('.biddesk-workspace');
  const fields = [...workspace.querySelectorAll('[data-bid-field]')];
  const manual = workspace.querySelector('.biddesk-select');
  const output = key => workspace.querySelector(`[data-bid-output="${key}"]`);
  const status = workspace.querySelector('[data-bid-status]');
  const field = key => workspace.querySelector(`[data-bid-field="${key}"]`)?.value.trim() || '';

  const invitationText = () => [
    'INVITATION TO BID — SPRAY FOAM INSULATION', '',
    ...Array.from(workspace.querySelectorAll('.biddesk-letter p'), p =>
      p.querySelector('strong') ? p.querySelector('strong').textContent + ': ' + p.querySelector('span').textContent : p.textContent)
  ].join('\n');
  const nextStep = workspace.querySelector('[data-bid-next]');
  const nextHelp = nextStep.querySelector('p').textContent;
  let generation = 0;
  const update = () => {
    generation++;
    nextStep.hidden = true;
    manual.hidden = true;
    manual.value = '';
    const due = field('deadline') || field('timezone')
      ? (field('deadline') || 'Deadline to be confirmed') + ' · ' + (field('timezone') || 'Time zone to be confirmed') : '';
    output('project').textContent = field('project') || 'Project name to be confirmed';
    output('location').textContent = field('location') || 'Project location to be confirmed';
    output('due').textContent = due || 'Deadline and time zone to be confirmed';
    output('schedule').textContent = field('schedule') || 'Installation window to be confirmed';
    output('documents').textContent = field('documents')
      ? `Current document issue and addenda: ${field('documents')}.`
      : 'Please confirm the current drawing, specification and addendum issue before pricing.';
    output('notes').textContent = field('notes')
      ? `Scope notes and open questions: ${field('notes')}`
      : 'Please identify inclusions, exclusions, assumptions, alternates and information still needed for pricing.';
    status.textContent = 'Draft updated. Nothing has been saved or sent.';
  };

  for (const control of fields) {
    control.addEventListener(control.type === 'checkbox' ? 'change' : 'input', update);
  }

  workspace.querySelector('[data-bid-copy]').addEventListener('click', async () => {
    const text = invitationText();
    const revision = generation;
    try {
      await navigator.clipboard.writeText(text);
      if (revision !== generation) return;
      status.textContent = 'Copied. Nothing has been sent.';
    } catch {
      if (revision !== generation) return;
      manual.value = text;
      manual.hidden = false;
      manual.select();
      status.textContent = 'Select and copy the invitation text above, or use Print.';
    }
    nextStep.hidden = false;
    if (text.length > 4000) {
      nextStep.querySelector('p').textContent = 'This draft exceeds the 4,000-character notes limit. Use Print to save it as a PDF, then attach it on the bid form.';
    } else {
      nextStep.querySelector('p').textContent = nextHelp;
    }
  });

  workspace.querySelector('[data-bid-print]').addEventListener('click', () => window.print());
  workspace.querySelector('[data-bid-reset]').addEventListener('click', () => {
    for (const control of fields) control.value = '';

    update();
    status.textContent = 'Fields reset. The standard invitation is ready to copy.';
    fields[0].focus();
  });

  const checklist = [...document.querySelectorAll('.biddesk-checklist input')];
  const count = document.querySelector('[data-check-count]');
  const bar = document.querySelector('[data-check-progress]');
  const updateChecklist = () => {
    const complete = checklist.filter(input => input.checked).length;
    count.textContent = `${complete} of ${checklist.length} checked`;
    bar.style.width = `${complete / checklist.length * 100}%`;
  };
  for (const item of checklist) item.addEventListener('change', updateChecklist);

  update();
  updateChecklist();
})();
