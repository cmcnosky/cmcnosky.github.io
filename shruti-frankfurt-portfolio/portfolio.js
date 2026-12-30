const photographs = {
  berries: {
    name: ["Among the berries","Zwischen den Beeren"],
    description: "Shruti blickt neben einem Zweig mit Beeren in die Kamera. Ihr schwarzes Kleid hat einen bunten Ausschnitt."
  },
  seated: {
    name: ["Seated in black","Sitzporträt in Schwarz"],
    description: "Shruti sitzt seitlich auf einer Steintreppe und blickt zur Kamera. Das Bild zeigt sie im schwarzen Kleid von Kopf bis Fuß, mit Riemchenschuhen."
  },
  leaves: {
    name: ["Through the leaves","Durch die Blätter"],
    description: "Nahaufnahme von Shruti mit geschlossenen Augen. Eine Hand liegt über ihrer Stirn, grüne Blätter umrahmen ihr Gesicht."
  },
  terrace: {
    name: ["On the terrace","Auf der Terrasse"],
    description: "Shruti dreht sich im dunklen Kleid zur Kamera. Beide Hände liegen auf einer Steinbrüstung."
  },
  steps: {
    name: ["On the steps","Auf den Stufen"],
    description: "Schwarzweißfoto von Shruti im dunklen Kleid auf einer Steintreppe. Eine Hand liegt vor ihr auf der Stufe."
  },
  closeup: {
    name: ["Over the shoulder","Über die Schulter"],
    description: "Nahaufnahme von Shruti im dunklen Kleid. Vor grünen Bäumen blickt sie zur Seite."
  },
  blooms: {
    name: ["In the garden","Im Garten"],
    description: "Shruti beugt sich über rosa und gelbe Blumen und betrachtet eine Blüte in ihrer Hand."
  },
  bridge: {
    name: ["On the bridge","Auf der Brücke"],
    description: "Shruti blickt auf einer hölzernen Gartenbrücke im goldenen Kleid in die Kamera."
  }
};

const german = {
  skip: 'Direkt zu den Fotos',
  main: 'Hauptnavigation',
  portfolio: 'Portfolio',
  profile: 'Profil',
  contact: 'Kontakt',
  focus: 'Werbung & Lifestyle',
  language: 'Englisch am Set',
  viewPortfolio: 'Portfolio ansehen',
  card: 'Fotokarte (PDF)',
  filter: 'Fotos filtern',
  all: 'Alle',
  closer: 'Porträts',
  wider: 'Mit Umgebung',
  about: 'Über Shruti',
  bio: 'Shruti ist Autorin und arbeitet im Personalwesen in Frankfurt am Main. Sie interessiert sich für Businessfotos, Lifestyle-Kampagnen und englischsprachige Werbefilme.',
  enquiries: 'Castinganfragen',
  contactbody: 'Bitte nennen Sie Termin, Ort, Budget sowie die geplanten Medien und die Nutzungsdauer. Shruti benötigt Regieanweisungen auf Englisch.',
  linkedin: 'Shruti auf LinkedIn kontaktieren',
  guide: 'Checkliste für die Agenturbewerbung',
  top: 'Nach oben',
  return: 'Zurück zum Portfolio',
  setup: 'Für aktuelle Polaroids reichen eine schlichte Wand und indirektes Tageslicht. Die Haare aus dem Gesicht nehmen und auf Make-up, Filter und Retusche verzichten.',
  headshot: 'Porträt von vorn',
  headshotNote: 'Entspannt direkt in die Kamera blicken.',
  sideProfile: 'Profilaufnahme',
  sideNote: 'Seitlich zur Kamera stehen und geradeaus schauen.',
  fullLength: 'Ganzkörperaufnahme',
  fullNote: 'In körpernaher Kleidung und flachen Schuhen frontal zur Kamera stehen. Die Füße vollständig zeigen.',
  smile: 'Porträt mit Lächeln',
  smileNote: 'Das erste Porträt mit einem natürlichen Lächeln wiederholen.',
  measures: 'Bei Bedarf eine zusätzliche Aufnahme von der Taille aufwärts machen. Körpergröße, Brust-, Taillen- und Hüftumfang in Zentimetern sowie EU-Konfektionsgröße und Schuhgröße bereithalten. Kontaktdaten und Verfügbarkeit prüfen. Persönliche Angaben nur im Bewerbungsformular der Agentur eintragen.',
  rowOne: 'Bewerbung bei ROW ONE in Frankfurt',
  share: 'Fotolink kopieren',
  close: 'Schließen',
  jump: 'Foto auswählen',
  prev: 'Zurück',
  next: 'Weiter'
};

const select = (selector) => document.querySelector(selector);
const gallery = [...document.querySelectorAll('.photo-link')];
const images = [...document.querySelectorAll('a[data-photo]')];
const filters = [...document.querySelectorAll('[data-filter]')];
const languageButtons = [...document.querySelectorAll('[data-lang]')];
const dialog = select('#viewer');
const stage = select('.viewer-stage');
const strip = select('.viewer-strip');
const shareButton = select('#share');
const requestedLanguage = new URL(location.href).searchParams.get('lang');
let inGerman = requestedLanguage === 'de' || (requestedLanguage !== 'en' && navigator.language.startsWith('de'));
let sequence = [];
let position = 0;
let opener = null;
let feedbackTimer;

const translations = [...document.querySelectorAll('[data-copy], [data-label]')].map(node => ({
  node,
  key: node.dataset.copy || node.dataset.label,
  english: node.dataset.copy ? node.textContent : node.getAttribute('aria-label')
}));
const englishDescriptions = new Map(images.map(link => [link, link.querySelector('img').alt]));
const photoName = key => photographs[key].name[inGerman ? 1 : 0];

const description = select('meta[name="description"]');
const englishDescription = description.content;
function translate() {
  description.content = inGerman
    ? 'Shruti Mishras Modelportfolio für Werbung und Lifestyle in Frankfurt am Main. Fotos, Fotokarte und Kontakt für Castinganfragen. Arbeitssprache am Set ist Englisch.'
    : englishDescription;
  document.documentElement.lang = inGerman ? 'de' : 'en';
  document.title = inGerman ? 'Shruti Mishra — Model für Werbung und Lifestyle in Frankfurt' : 'Shruti Mishra — Commercial & lifestyle model in Frankfurt';
  for (const {node, key, english} of translations) {
    const text = inGerman ? german[key] : english;
    if (node.dataset.copy) node.textContent = text;
    else node.setAttribute('aria-label', text);
  }
  for (const button of languageButtons) {
    button.setAttribute('aria-pressed', String(button.dataset.lang === document.documentElement.lang));
  }
  for (const link of images) {
    const key = link.dataset.photo;
    link.querySelector('img').alt = inGerman ? photographs[key].description : englishDescriptions.get(link);
    link.setAttribute('aria-label', (inGerman ? 'Vergrößern · ' : 'Enlarge · ') + photoName(key));
  }
  select('.agency-link').href = inGerman
    ? 'https://rowonemodels.com/de/model-werden/frankfurt-am-main'
    : 'https://rowonemodels.com/en/become-a-model/frankfurt';
}
for (const button of languageButtons) {
  button.addEventListener('click', () => {
    inGerman = button.dataset.lang === 'de';
    translate();
    const url = new URL(location.href);
    url.searchParams.set('lang', button.dataset.lang);
    if (url.protocol !== 'file:') history.replaceState(history.state, '', url);
  });
}

function filterGallery(group) {
  for (const button of filters) button.setAttribute('aria-pressed', String(button.dataset.filter === group));
  for (const link of gallery) link.hidden = group !== 'all' && link.dataset.group !== group;
  const count = gallery.filter(link => !link.hidden).length;
  select('#collection-status').textContent = inGerman ? count + ' Fotos angezeigt' : count + ' photographs shown';
}
for (const button of filters) button.addEventListener('click', () => filterGallery(button.dataset.filter));
select('.filters').hidden = false;
select('#browse-label').addEventListener('click', () => filterGallery('all'));

function clearFeedback() {
  clearTimeout(feedbackTimer);
  shareButton.textContent = inGerman ? german.share : 'Copy photo link';
  select('#copy-status').textContent = '';
  select('#manual-share').hidden = true;
}
function currentKey() {
  return sequence[position].dataset.photo;
}
function showPhoto() {
  const item = sequence[position];
  const large = new Image();
  large.id = 'large';
  large.alt = item.querySelector('img').alt;
  large.src = item.href;
  stage.replaceChildren(large);
  select('#viewer-title').textContent = photoName(currentKey());
  select('#viewer-count').textContent = (position + 1) + ' / ' + sequence.length;
  for (const [index, button] of [...strip.children].entries()) {
    button.setAttribute('aria-pressed', String(index === position));
  }
  // Expose the dialog only once the selected photo and localized title are ready.
  if (!dialog.open) dialog.showModal();
  strip.children[position].scrollIntoView({block: 'nearest', inline: 'nearest', behavior: 'instant'});
  clearFeedback();
}
function changePhoto(nextIndex) {
  position = (nextIndex + sequence.length) % sequence.length;
  history.replaceState(history.state, '', '#photo=' + currentKey());
  showPhoto();
}
function openPhoto(key, trigger) {
  opener = trigger;
  sequence = trigger?.classList.contains('photo-link') ? gallery.filter(item => !item.hidden) : gallery;
  position = sequence.findIndex(link => link.dataset.photo === key);
  strip.replaceChildren();
  sequence.forEach((link,index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'strip-thumb';
    button.dataset.photo = link.dataset.photo;
    button.setAttribute('aria-label', photoName(link.dataset.photo));
    const thumb = link.querySelector('img').cloneNode();
    thumb.alt = '';
    button.append(thumb);
    button.addEventListener('click', () => changePhoto(index));
    strip.append(button);
  });
  showPhoto();
  select('#close').focus({preventScroll:true});
}
function closePhoto() {
  if (history.state?.openedPhoto) {
    history.back();
  } else {
    history.replaceState(null, '', '#photographs');
    dialog.close();
    select('#photographs').scrollIntoView({behavior:'instant'});
  }
}
function updateNavigation() {
  for (const anchor of document.querySelectorAll('.main-nav a')) {
    if (anchor.hash === location.hash) anchor.setAttribute('aria-current', 'location');
    else anchor.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', updateNavigation);
updateNavigation();

function followAddress() {
  const match = location.hash.match(/^#photo=([a-z]+)$/);
  if (match && Object.hasOwn(photographs, match[1])) {
    openPhoto(match[1], null);
  } else if (dialog.open) {
    dialog.close();
  }
}
if (typeof dialog.showModal === 'function') {
  for (const link of images) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      history.pushState({openedPhoto: true}, '', '#photo=' + link.dataset.photo);
      openPhoto(link.dataset.photo, link);
    });
  }
  window.addEventListener('hashchange', followAddress);
}
select('#prev').addEventListener('click', () => changePhoto(position - 1));
select('#next').addEventListener('click', () => changePhoto(position + 1));
select('#close').addEventListener('click', closePhoto);
dialog.addEventListener('cancel', event => {
  event.preventDefault();
  closePhoto();
});
dialog.addEventListener('close', () => {
  clearFeedback();
  if (opener) opener.focus({preventScroll:true});
  else if (location.hash === '#photographs') select('[data-filter="all"]').focus({preventScroll:true});
});
dialog.addEventListener('keydown', event => {
  if (event.target.tagName === 'INPUT') return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    changePhoto(position + (event.key === 'ArrowLeft' ? -1 : 1));
  }
});

shareButton.addEventListener('click', async () => {
  const link = new URL(select('link[rel="canonical"]').href);
  link.searchParams.set('lang', document.documentElement.lang);
  link.hash = 'photo=' + currentKey();
  clearFeedback();
  try {
    await navigator.clipboard.writeText(link.href);
    if (!dialog.open || link.hash !== location.hash) return;
    const message = inGerman ? 'Link kopiert' : 'Link copied';
    select('#copy-status').textContent = message;
    shareButton.textContent = message;
    feedbackTimer = setTimeout(clearFeedback, 2200);
  } catch {
    const field = select('#manual-share input');
    field.value = link.href;
    select('#manual-share').hidden = false;
    field.focus();
    field.select();
  }
});

let touchStart;
stage.addEventListener('touchstart', event => {
  touchStart = event.touches.length === 1 ? event.touches[0] : null;
}, {passive:true});
stage.addEventListener('touchend', event => {
  if (!touchStart || !event.changedTouches.length) return;
  const horizontal = event.changedTouches[0].clientX - touchStart.clientX;
  const vertical = event.changedTouches[0].clientY - touchStart.clientY;
  touchStart = null;
  if (Math.abs(horizontal) > 55 && Math.abs(horizontal) > 1.8 * Math.abs(vertical)) {
    changePhoto(position + (horizontal < 0 ? 1 : -1));
  }
}, {passive:true});
stage.addEventListener('touchcancel', () => { touchStart = null; });
translate();
if (typeof dialog.showModal === 'function') followAddress();
