'use strict';

const photographs = [
  {file:'berries', group:'closer', source:'Instagram · 2025', title:['Among the berries','Zwischen den Beeren'], cover:'main', focal:'50% 36%', alt:['Shruti faces the camera beside a fruiting branch, wearing a black dress with a colorful neckline.','Shruti blickt neben einem Zweig mit Beeren in die Kamera. Ihr schwarzes Kleid hat einen bunten Ausschnitt.']},
  {file:'seated', group:'wider', fit:'contain', title:['Seated in black','Sitzporträt in Schwarz'], cover:'side', focal:'50% 50%', alt:['Shruti sits sideways on outdoor stone steps in a black dress and ankle-strap heels, looking toward the camera. Her full seated pose is visible.','Shruti sitzt seitlich auf einer Steintreppe und blickt zur Kamera. Das Bild zeigt sie im schwarzen Kleid von Kopf bis Fuß, mit Riemchenschuhen.']},
  {file:'leaves', group:'closer', source:'Instagram · 2025', title:['Through the leaves','Durch die Blätter'], focal:'50% 44%', alt:['Close portrait of Shruti with her eyes closed, one hand above her forehead and green leaves partly framing her face.','Nahaufnahme von Shruti mit geschlossenen Augen. Eine Hand liegt über ihrer Stirn, grüne Blätter umrahmen ihr Gesicht.']},
  {file:'terrace', group:'wider', source:'Instagram · 2025', title:['On the terrace','Auf der Terrasse'], focal:'50% 48%', alt:['Shruti turns toward the camera in a dark dress, resting both hands on a stone balustrade.','Shruti dreht sich im dunklen Kleid zur Kamera. Beide Hände liegen auf einer Steinbrüstung.']},
  {file:'closeup', group:'closer', source:'Instagram · 2025', title:['Over the shoulder','Über die Schulter'], focal:'50% 35%', alt:['Close portrait of Shruti in a dark dress, looking to one side in front of green trees.','Nahaufnahme von Shruti im dunklen Kleid. Vor grünen Bäumen blickt sie zur Seite.']},
  {file:'steps', group:'wider', source:'Instagram · 2025', title:['On the steps','Auf den Stufen'], focal:'50% 47%', alt:['Black-and-white photograph of Shruti sitting on stone steps in a dark dress, with one hand on the step in front of her.','Schwarzweißfoto von Shruti im dunklen Kleid auf einer Steintreppe. Eine Hand liegt vor ihr auf der Stufe.']},
  {file:'bridge', group:'closer', source:'Instagram · 2025', title:['On the bridge','Auf der Brücke'], focal:'50% 34%', alt:['Shruti looks toward the camera on a wooden garden bridge, wearing a gold dress.','Shruti blickt auf einer hölzernen Gartenbrücke im goldenen Kleid in die Kamera.']},
  {file:'blooms', group:'wider', source:'Instagram · 2025', title:['In the garden','Im Garten'], focal:'50% 55%', alt:['Shruti leans toward a bed of pink and yellow flowers, looking down at a bloom in her hand.','Shruti beugt sich über rosa und gelbe Blumen und betrachtet eine Blüte in ihrer Hand.']}
];

const copy = {
  skip:['Skip to photographs','Direkt zu den Fotos'],folio:['Model portfolio','Modelportfolio'],main:['Main navigation','Hauptnavigation'],
  photos:['Photographs','Fotografien'],profile:['Profile','Profil'],contact:['Contact','Kontakt'],focus:['Commercial & lifestyle','Werbung & Lifestyle'],
  location:['Based in','Standort'],langlabel:['On-set language','Sprache am Set'],english:['English','Englisch'],
  filter:['Filter photographs','Fotografien filtern'],all:['All photos','Alle Fotos'],closer:['Closer views','Nahporträts'],wider:['Wider views','Mit Umgebung'],
  about:['About Shruti','Über Shruti'],bio:['Shruti is an author and HR professional based in Frankfurt am Main. For workplace scenes, lifestyle photography, or English-language brand films, please send Shruti your casting brief.','Shruti lebt in Frankfurt am Main, ist Autorin und arbeitet im Personalwesen. Für Motive aus der Arbeitswelt, Lifestyle-Fotografie oder englischsprachige Markenfilme können Sie Shruti Ihr Castingbriefing schicken.'],
  enquiries:['Casting enquiries','Castinganfragen'],contactbody:['Please include the shoot date, location, intended usage, and whether direction will be in English.','Bitte nennen Sie den Fototermin oder Drehtag, den Ort und die geplante Nutzung. Geben Sie auch an, ob die Anweisungen am Set auf Englisch erfolgen.'],
  card:['Download portfolio card (PDF)','Portfoliokarte herunterladen (PDF)'],linkedin:['Message Shruti on LinkedIn','Shruti auf LinkedIn schreiben'],top:['Back to top','Nach oben'],close:['Close','Schließen'],
  portfolio:['Portfolio','Portfolio'], digitals:['Digitals','Polaroids'], viewPortfolio:['View portfolio','Portfolio ansehen'],
  viewDigitals:['Submission checklist','Bewerbungscheckliste'], selectionLabel:['Selected portfolio photographs','Ausgewählte Portfoliofotos'],
  application:['Agency application','Agenturbewerbung'], digitalsTitle:['Digitals to take','Noch benötigte Polaroids'],
  digitalIntro:['The portfolio below shows styled looks. Take these separately so an agency can see how Shruti looks now, without styling or retouching.','Das Portfolio unten zeigt gestylte Aufnahmen. Für die Bewerbung sind separate, aktuelle Fotos ohne Styling und Retusche nötig.'],
  headshot:['Straight-on headshot','Porträt von vorn'], headshotNote:['Look into the camera, face relaxed, hair off the face.','Direkt in die Kamera schauen, Gesicht entspannt, Haare aus dem Gesicht.'],
  sideProfile:['Side profile','Seitenprofil'], sideNote:['Turn 90 degrees so the face is seen directly from the side.','Um 90 Grad drehen, damit das Gesicht genau von der Seite zu sehen ist.'],
  fullLength:['Standing full-length','Ganzkörperfoto im Stehen'], fullNote:['Face forward. Show head to toe in simple fitted clothes, without heels.','Gerade nach vorn blicken. Von Kopf bis Fuß in schlichter, körpernaher Kleidung, ohne Absatzschuhe.'],
  smile:['Smiling headshot','Porträt mit Lächeln'], smileNote:['Same setup as the first shot, with a natural smile.','Wie das erste Porträt, diesmal mit natürlichem Lächeln.'],
  setup:['Use a phone, a plain wall and indirect daylight. No makeup, filters or retouching. Take a waist-up shot in the same setup for agencies that ask for one.','Handy, schlichte Wand und indirektes Tageslicht genügen. Kein Make-up, keine Filter, keine Retusche. Für Agenturen, die es verlangen, zusätzlich ein Foto ab der Taille aufnehmen.'],
  rowOne:['ROW ONE’s Frankfurt photo guide','Foto-Leitfaden von ROW ONE Frankfurt'],
  measureTitle:['Details to confirm','Angaben für die Bewerbung'],
  measures:['Measure height and bust, waist and hips in centimetres. Note EU clothing and shoe sizes, the contact details Shruti wants to use, and when she can take bookings. Enter any private details only on an agency’s official form.','Körpergröße, Brust-, Taillen- und Hüftumfang in Zentimetern messen. EU-Konfektions- und Schuhgröße, gewünschte Kontaktdaten und Verfügbarkeit notieren. Private Angaben nur im offiziellen Bewerbungsformular der Agentur eingeben.'],
  styled:['Styled photographs','Gestylte Aufnahmen'],
  prev:['Previous','Zurück'],next:['Next','Weiter'],jump:['Jump to photograph','Foto auswählen'],enlarge:['Enlarge','Vergrößern'],photo:['Photograph','Foto']
};
const pathFor = (photo) => 'assets/' + photo.file + '.webp';
const select = (s) => document.querySelector(s);
const dialog = select('#viewer');
const requested = new URL(location.href).searchParams.get('lang');
let language = requested === 'de' || (requested !== 'en' && navigator.language.toLowerCase().startsWith('de')) ? 'de' : 'en';
let filter = 'all';
let sequence = [];
let viewing = 0;
let opener;
const word = (pair) => pair[language === 'de' ? 1 : 0];
const label = (key) => word(copy[key]);
const visiblePhotos = () => photographs.filter(photo => filter === 'all' || photo.group === filter);
const pad = (number) => String(number).padStart(2,'0');
function element(tag, className, text){
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function renderViewer(){
  const photo = sequence[viewing], image = select('#large');
  image.src = pathFor(photo); image.alt = word(photo.alt);
  select('#viewer-title').textContent = word(photo.title);
  select('#viewer-meta').textContent = photo.source || '';
  select('#viewer-count').textContent = label('photo') + ' ' + pad(viewing + 1) + ' / ' + pad(sequence.length);
  select('.viewer-nav').hidden = sequence.length < 2;
  select('.viewer-strip').querySelectorAll('button').forEach((btn,i) => {
    btn.setAttribute('aria-pressed',String(i === viewing));
    if(i === viewing && dialog.open) btn.scrollIntoView({block:'nearest',inline:'nearest'});
  });
}
function openViewer(photo, photos, trigger){
  opener = trigger;
  sequence = photos;
  viewing = sequence.indexOf(photo);
  const strip = select('.viewer-strip');
  strip.replaceChildren();
  sequence.forEach((item,i) => {
    const button = element('button','strip-thumb'), img = element('img');
    button.type = 'button';
    button.setAttribute('aria-label',label('photo') + ' ' + (i + 1) + ' · ' + word(item.title));
    img.src = pathFor(item);
    img.alt = '';
    img.style.objectPosition = item.focal;
    if(item.fit) img.style.objectFit = item.fit;
    button.append(img);
    button.addEventListener('click',() => {viewing = i;renderViewer()});
    strip.append(button);
  });
  renderViewer();
  dialog.showModal();
  document.body.classList.add('viewing');
  select('#close').focus();
  strip.children[viewing].scrollIntoView({block:'nearest',inline:'nearest'});
}
function move(delta){
  viewing = (viewing + delta + sequence.length) % sequence.length;
  renderViewer();
}
function updateCover(){
  for(const button of document.querySelectorAll('.cover-photo')){
    const photo = photographs.find(item => 'cover-' + item.cover === button.id);
    const img = button.querySelector('img');
    img.src = pathFor(photo);
    img.alt = word(photo.alt);
    img.style.setProperty('--cover-focal',photo.coverFocal || photo.focal);
    button.setAttribute('aria-label',label('enlarge') + ' · ' + word(photo.title));
    button.setAttribute('aria-haspopup','dialog');
    button.onclick = (event) => {
      if (typeof dialog.showModal !== 'function') return;
      event.preventDefault();
      openViewer(photo, photographs, button);
    };
  }
}
function updateFilters(){
  const filters = select('.filters');
  filters.replaceChildren();
  for(const key of ['all','closer','wider']){
    const count = key === 'all' ? photographs.length : photographs.filter(photo => photo.group === key).length;
    if(!count) continue;
    const button = element('button','filter',label(key));
    button.type = 'button';
    button.dataset.filter = key;
    button.setAttribute('aria-pressed',String(key === filter));
    const total = element('span','filter-count',String(count));
    total.setAttribute('aria-hidden','true');
    button.setAttribute('aria-label',label(key) + ' (' + count + ')');
    button.append(total);
    button.addEventListener('click',() => setFilter(key));
    filters.append(button);
  }
}
function setFilter(key){
  filter = key;
  for(const button of document.querySelectorAll('[data-filter]')){
    button.setAttribute('aria-pressed',String(button.dataset.filter === key));
  }
  updateGrid();
}
function updateGrid(){
  const grid = select('#photo-grid'), photos = visiblePhotos();
  grid.replaceChildren();
  grid.dataset.count = String(photos.length);
  photos.forEach(photo => {
    const button = element('button','photo-link');
    button.type = 'button';
    button.setAttribute('aria-haspopup','dialog');
    button.setAttribute('aria-label',label('enlarge') + ' · ' + word(photo.title));
    const frame = element('span','photo-image'), img = element('img');
    img.src = pathFor(photo); img.alt = word(photo.alt); img.loading = 'lazy';
    img.style.setProperty('--focal', photo.focal);
    if(photo.fit) img.style.objectFit = photo.fit;
    frame.append(img);
    const caption = element('span','photo-caption');
    const title = element('span','photo-title',word(photo.title));
    const enlarge = element('span','expand','⤢');
    enlarge.setAttribute('aria-hidden','true');
    caption.append(title,enlarge);
    button.append(frame,caption);
    button.addEventListener('click',() => openViewer(photo, photos, button));
    grid.append(button);
  });
  select('#collection-status').textContent = language === 'de' ? photos.length + ' Fotos angezeigt.' : photos.length + ' photographs shown.';
}
function render(){
  document.documentElement.lang = language;
  document.title = language === 'de' ? 'Shruti Mishra — Modelportfolio Frankfurt' : 'Shruti Mishra — Frankfurt model portfolio';
  document.querySelectorAll('[data-copy]').forEach(node => {node.textContent = label(node.dataset.copy)});
  document.querySelectorAll('[data-label]').forEach(node => {node.setAttribute('aria-label',label(node.dataset.label))});
  document.querySelectorAll('[data-lang]').forEach(node => {node.setAttribute('aria-pressed',String(node.dataset.lang === language))});
  updateCover();
  updateFilters();
  updateGrid();
}
document.querySelectorAll('[data-lang]').forEach(button => button.addEventListener('click',() => {
  language = button.dataset.lang;
  render();
  const url = new URL(location.href); url.searchParams.set('lang',language);
  try{history.replaceState(null,'',url)}catch{}
}));
select('#browse-label').addEventListener('click',() => setFilter('all'));
select('#close').addEventListener('click',() => dialog.close());
select('#prev').addEventListener('click',() => move(-1));
select('#next').addEventListener('click',() => move(1));
dialog.addEventListener('keydown',event => {
  if(event.key === 'ArrowLeft' || event.key === 'ArrowRight'){
    event.preventDefault();
    move(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
dialog.addEventListener('close',() => {
  document.body.classList.remove('viewing');
  if(opener && opener.isConnected) opener.focus({preventScroll:true});
});
let touchStart;
const stage = select('.viewer-stage');
stage.addEventListener('touchstart',event => {
  touchStart = event.touches.length === 1 ? [event.touches[0].clientX,event.touches[0].clientY] : null;
},{passive:true});
stage.addEventListener('touchend',event => {
  if(!touchStart || !event.changedTouches.length) return;
  const dx = event.changedTouches[0].clientX - touchStart[0], dy = event.changedTouches[0].clientY - touchStart[1];
  if(Math.abs(dx)>55 && Math.abs(dx)>Math.abs(dy)*1.8) move(dx<0 ? 1 : -1);
  touchStart = null;
},{passive:true});
stage.addEventListener('touchcancel',() => {touchStart = null});
render();
