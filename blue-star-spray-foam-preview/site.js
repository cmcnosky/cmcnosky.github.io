'use strict';
(()=>{
  const root=document.documentElement;
  root.classList.remove('no-js');
  const theme=document.querySelector('.theme-toggle');
  const themeColor = document.querySelector('meta[name="theme-color"]');
  function updateThemeLabel() {
    const label = root.dataset.theme === 'light' ? 'Use dim colors' : 'Use light colors';
    if (theme) {
      theme.setAttribute('aria-label', label);
      theme.title = label;
    }
    if (themeColor) themeColor.content = getComputedStyle(root).getPropertyValue('--mast').trim();
  }
  updateThemeLabel();
  theme?.addEventListener('click',()=>{root.dataset.theme=root.dataset.theme==='light'?'dark':'light';try{localStorage.setItem('bs-main-theme',root.dataset.theme)}catch{}updateThemeLabel()});
  const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('#main-nav'),brand=document.querySelector('.site-header .brand');
  function closeMenu(){if(!menu||!nav)return;menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','Open navigation');nav.classList.remove('open');if(explore)explore.open=false}
  const explore = nav?.querySelector('.nav-explore');
  if (explore) {
    document.addEventListener('click', event => {
      if (!explore.contains(event.target)) explore.open = false;
    });
    // WebKit moves focus to the body on pointer-down. Closing on blur
    // removes the link before its click can fire. Close on a new focus instead.
    document.addEventListener('focusin', event => {
      if (!explore.contains(event.target)) explore.open = false;
    });
    explore.addEventListener('keydown', event => {
      if (event.key === 'Escape' && explore.open) {
        event.stopPropagation();
        explore.open = false;
        explore.querySelector('summary').focus();
      }
    });
  }
  const desktopNav=window.matchMedia('(min-width: 961px)');
  function resetMenuAtBreakpoint(event){
    if(!menu||!nav)return;
    const active=document.activeElement;
    const menuWillHide=event.matches&&active===menu;
    const mobileProjectWillHide=event.matches&&active instanceof Element&&active.matches('.mobile-project');
    const navWillHide=!event.matches&&active instanceof Node&&nav.contains(active);
    closeMenu();
    // Move focus only when the newly selected layout hides its current control.
    if(menuWillHide||mobileProjectWillHide)brand?.focus();
    else if(navWillHide)menu.focus();
  }
  if(desktopNav.addEventListener)desktopNav.addEventListener('change',resetMenuAtBreakpoint);
  else desktopNav.addListener(resetMenuAtBreakpoint);
  menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close navigation':'Open navigation');nav.classList.toggle('open',open);if(open)nav.querySelector('a')?.focus()});
  nav?.addEventListener('click',event=>{if(event.target instanceof Element && event.target.closest('a'))closeMenu()});
  nav?.addEventListener('focusout', event => {
    const next = event.relatedTarget;
    if (next instanceof Node && !nav.contains(next) && next !== menu) closeMenu();
  });
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu?.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}});
  document.addEventListener('click',event=>{if(menu&&nav&&!nav.contains(event.target)&&!menu.contains(event.target))closeMenu()});
  const localPreview = ['127.0.0.1', 'localhost', '[::1]'].includes(location.hostname) || location.protocol === 'file:';
  // Only the production site reports counts. Never send a visitor identifier,
  // the referring URL, form fields, dimensions, filenames or raw query data.
  const signalsEnabled = false; // Enabled only when packaging the marker files for Netlify.
  // Opt our manual test tab out of customer counters, including later pages.
  let internalVisit = false;
  if (signalsEnabled) {
    const qa = new URLSearchParams(location.search).get('bs_qa');
    internalVisit = qa === '1';
    try {
      if (qa === '1') sessionStorage.setItem('bs-internal','1');
      if (qa === '0') sessionStorage.removeItem('bs-internal');
      internalVisit = sessionStorage.getItem('bs-internal') === '1';
    } catch {}
  }
  const reportable = !internalVisit && signalsEnabled && location.origin === 'https://www.bluestarsprayfoam.com'
    && document.querySelector('meta[name="robots"]')?.content.startsWith('index,')
    && !navigator.webdriver && !navigator.globalPrivacyControl
    && navigator.doNotTrack !== '1' && window.doNotTrack !== '1'
    && typeof window.fetch === 'function';
  const bid = new URLSearchParams(location.search).get('type')?.toLowerCase() === 'bid';
  const formKind = bid ? 'bid' : 'estimate';
  const measured = new Set();
  function trafficSource() {
    const allowed = ['maps', 'linkedin', 'google', 'search', 'referral', 'trade', 'directory', 'direct'];
    const hint = new URLSearchParams(location.search).get('utm_source')?.toLowerCase();
    const source = hint === 'google_maps' || hint === 'gbp' ? 'maps'
      : ['linkedin','google','trade','directory'].includes(hint) ? hint : '';
    let host = '';
    try { host = new URL(document.referrer).hostname; } catch {}
    const external = host && host !== location.hostname && host !== 'bluestarsprayfoam.com';
    let channel = source;
    if (!channel && external) {
      const matches = domain => host === domain || host.endsWith('.' + domain);
      channel = matches('linkedin.com') || matches('lnkd.in') ? 'linkedin'
        : ['buildingconnected.com','procore.com','planhub.com','constructconnect.com','thebluebook.com'].some(matches) ? 'trade'
        : ['angi.com','homeadvisor.com','yelp.com','bbb.org','houzz.com'].some(matches) ? 'directory'
        : matches('maps.google.com') ? 'maps' : matches('google.com') ? 'google'
        : ['bing.com','duckduckgo.com','search.yahoo.com','brave.com','ecosia.org'].some(matches) ? 'search'
        : 'referral';
    }
    // Retain only a coarse category between pages in this tab. A new
    // recognizable external visit replaces the prior category.
    try {
      if (!channel) channel = sessionStorage.getItem('bs-source');
      if (!allowed.includes(channel)) channel = 'direct';
      sessionStorage.setItem('bs-source', channel);
    } catch {}
    return allowed.includes(channel) ? channel : 'direct';
  }
  const channel = reportable ? trafficSource() : '';
  function measure(stage) {
    if (!channel || measured.has(stage)) return;
    measured.add(stage);
    // A fixed one-byte, same-origin file appears as a count in the host's
    // request report. No analytics SDK, visitor cookie or form dependency.
    try {
      fetch('/bs-events/' + stage + '-' + channel + '.txt', {
        method:'GET', mode:'same-origin', cache:'no-store', credentials:'omit',
        referrerPolicy:'no-referrer', redirect:'error', keepalive:true
      }).catch(()=>{});
    } catch {}
  }
  const formSignal = step => measure(formKind + '_' + step);
  if (reportable) {
    const section = new Map([
      ['/commercial.html','commercial'], ['/projects.html','gallery'],
      ['/residential.html','residential'], ['/contact.html','contact'],
      ['/upstate-sc.html','upstate'], ['/bid-invitation.html','invitation'],
      ['/metal-building-insulation.html','metal']
    ]).get(location.pathname);
    // Keep a stricter reading signal separate from raw interaction. A page is
    // "qualified" only after it has been visible in the foreground for 12
    // seconds and a real user has interacted with it. This filters ordinary
    // crawlers, background tabs and quick accidental opens without assigning
    // an identifier or retaining activity across pages.
    const qualifiedAfter = 12000;
    let interacted = false, visibleFor = 0;
    let visibleSince = document.visibilityState === 'visible' ? performance.now() : null;
    let qualificationTimer = 0;
    function visibleTime(now = performance.now()) {
      return visibleFor + (visibleSince === null ? 0 : Math.max(0, now - visibleSince));
    }
    function scheduleQualification() {
      window.clearTimeout(qualificationTimer);
      qualificationTimer = 0;
      if (!interacted || document.visibilityState !== 'visible' || measured.has('qualified')) return;
      const remaining = qualifiedAfter - visibleTime();
      if (remaining <= 0) measure('qualified');
      else qualificationTimer = window.setTimeout(scheduleQualification, remaining + 25);
    }
    document.addEventListener('visibilitychange', () => {
      const now = performance.now();
      if (document.visibilityState === 'visible') visibleSince = now;
      else if (visibleSince !== null) {
        visibleFor += Math.max(0, now - visibleSince);
        visibleSince = null;
      }
      scheduleQualification();
    });
    const engage = event => {
      if (interacted || !event.isTrusted || document.visibilityState !== 'visible') return;
      measure('engaged');
      if (section) measure(section);
      interacted = true;
      scheduleQualification();
    };
    for (const type of ['pointerdown','keydown','wheel','touchstart']) {
      document.addEventListener(type, engage, {passive:true});
    }
    const stats = 'https://blue-star-spray-foam-rebuild.cmcnosky.chatgpt.site/api/activity';
    document.addEventListener('click', event => {
      if (!event.isTrusted || event.defaultPrevented) return;
      if (event.target.closest?.('[data-bid-copy]')) measure('invitation_copy');
      if (event.target.closest?.('#us-copy')) measure('area_copy');
      if (event.target.closest?.('a[href^="downloads/blue-star-"][href$=".pdf"]')) measure('guide_click');
      const a = event.target.closest?.('a[href]');
      if (!event.isTrusted || event.defaultPrevented || !a) return;
      const url = new URL(a.href);
      let action = url.protocol === 'tel:' ? 'phone' : url.protocol === 'mailto:' ? 'email' : '';
      if (url.origin === location.origin && url.pathname.endsWith('/project.html') && !a.getAttribute('href').startsWith('#')) {
        action = url.searchParams.get('type')?.toLowerCase() === 'bid' ? 'bid' : 'estimate';
      }
      if (a.matches('.form-fallback a[target="_blank"]')) formSignal('fallback');
      if (!action) return;
      measure(action + '_click');
      try {
        fetch(stats + '?action=' + action, {method:'POST', mode:'no-cors',
          credentials:'omit', referrerPolicy:'no-referrer', keepalive:true}).catch(()=>{});
      } catch {}
    });
  }
  const localIntakeOrigin = 'http://127.0.0.1:5173';
  const privacy = document.querySelector('[data-intake-privacy]');
  if (localPreview && privacy) privacy.href = new URL('/privacy', localIntakeOrigin).href;
  const dock = document.querySelector('.mobile-dock');
  const inquiryActions = document.querySelectorAll('main a.button[href*="project.html"], #project-intake');
  if (dock && inquiryActions.length && 'IntersectionObserver' in window) {
    const visible = new Set();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      dock.classList.toggle('beside-primary-action', visible.size > 0);
    });
    for (const action of inquiryActions) observer.observe(action);
  }
  // Only change the visible selection after the requested image has decoded.
  // A slow request must never replace a more recent selection.
  const views = document.querySelector('.field-views');
  const preview = document.querySelector('.field-image');
  const choices = [...document.querySelectorAll('.field-views button')];
  if (views) {
    let image = document.getElementById('field-photo');
    const caption = document.getElementById('field-caption');
    const buttons = choices;
    let request = 0;
    views.hidden = false;
    document.querySelector('.field-default').hidden = true;
    for (const button of buttons) {
      button.addEventListener('click', async () => {
        const id = ++request;
        const photo = new Image();
        const {image: src, alt, caption: description} = button.dataset;
        photo.alt = alt;
        if (button.dataset.sources && image.sizes) {
          photo.sizes = image.sizes;
          photo.srcset = button.dataset.sources;
        }
        photo.src = src;
        views.setAttribute('aria-busy', 'true');
        try {
          await photo.decode();
          if (request !== id) return;
          // Move the decoded image itself into the frame. Assigning its URL a second
          // time can leave the previous picture on screen with the new caption.
          photo.id = image.id;
          photo.width = photo.naturalWidth;
          photo.height = photo.naturalHeight;
          image.replaceWith(photo);
          image = photo;
          const project = src.split('/').pop().split('.')[0];
          document.querySelector('.field-gallery').href = 'projects.html#' + project;
          preview.href = src;
          preview.setAttribute('aria-label', 'Enlarge ' + button.textContent.toLowerCase() + ' photo');
          caption.textContent = description;
          for (const choice of buttons) choice.setAttribute('aria-pressed', String(choice === button));
        } catch {
          if (request === id) caption.textContent = 'This photo could not load. Try again or open the gallery.';
        } finally {
          if (request === id) views.removeAttribute('aria-busy');
        }
      });
    }
  }
  // Keep the full-size image link usable when native dialogs are unavailable.
  const links = [...document.querySelectorAll('.gallery-project .photo-link')];
  const photos = preview ? choices.map(button => ({
    src: button.dataset.image, alt: button.dataset.alt,
    title: button.textContent, detail: button.dataset.caption,
    tips: document.querySelector('.field-prompts [data-project="' + button.dataset.topic + '"]')
  })) : links.map(link => {
    const caption = link.nextElementSibling;
    return {src: link.href, alt: link.querySelector('img').alt,
            title: caption.querySelector('strong').textContent,
            detail: caption.querySelector('span').textContent,
            tips: caption.querySelector('[data-project]')};
  });
  if (photos.length && typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal) {
    const viewer = document.createElement('dialog');
    viewer.className = 'photo-viewer';
    viewer.setAttribute('aria-labelledby','photo-heading');
    const bidPhoto = location.pathname.endsWith('/commercial.html');
    viewer.innerHTML = `<div class="viewer-bar">
      <strong id="photo-heading" aria-live="polite"></strong>
      <button type="button" data-close autofocus>Close</button></div>
      <div class="viewer-stage">
        <img alt=""><span class="photo-status" role="status"></span>
      </div>
      <div class="viewer-controls">
      <button type="button" data-prev>Previous</button>
      <span aria-live="polite"></span>
      <button type="button" data-next>Next</button></div>
      <div class="viewer-detail"><div><p id="photo-detail"></p>
        <p class="viewer-question" aria-live="polite"><b></b> <span></span></p></div>
        <a href="${bidPhoto ? 'project.html?type=bid' : 'project.html'}">${bidPhoto ? 'Send a bid package' : 'Request an estimate'} <span aria-hidden="true">→</span></a>
      </div>`;
    document.body.append(viewer);
    let current = 0;
    const stage = viewer.querySelector('.viewer-stage');
    const status = stage.querySelector('.photo-status');
    const detail = viewer.querySelector('#photo-detail');
    function showPhoto(index) {
      current = (index + photos.length) % photos.length;
      const item = photos[current];
      const image = new Image();
      image.alt = item.alt;
      image.draggable = false;
      status.textContent = '';
      stage.setAttribute('aria-busy','true');
      // A fast cache hit shouldn't flash a loading indicator.
      const waiting = setTimeout(() => {
        if (stage.contains(image)) status.textContent = 'Loading photo…';
      }, 300);
      function finish(failed) {
        clearTimeout(waiting);
        if (!stage.contains(image)) return;
        stage.removeAttribute('aria-busy');
        image.hidden = failed;
        status.textContent = failed ? 'Photo unavailable. Try another photo or close and reopen this one.' : '';
      }
      image.onload = () => finish(false);
      image.onerror = () => finish(true);
      stage.querySelector('img').replaceWith(image);
      image.src = item.src;
      viewer.querySelector('strong').textContent = item.title;
      // Keep the project notes separate from transient loading and error messages.
      detail.textContent = item.detail;
      const question = viewer.querySelector('.viewer-question');
      question.hidden = !item.tips;
      if (item.tips) {
        question.querySelector('b').textContent = item.tips.querySelector('dt').textContent;
        question.querySelector('span').textContent = item.tips.querySelector('dd').textContent;
        viewer.querySelector('.viewer-detail a').href =
          (bidPhoto ? 'project.html?type=bid&' : 'project.html?') + 'project=' + item.tips.dataset.project;
      }
      viewer.querySelector('.viewer-controls span').textContent = (current + 1) + ' of ' + photos.length;
    }
    (preview ? [preview] : links).forEach((link, i) => {
      link.setAttribute('aria-haspopup','dialog');
      link.addEventListener('click', e => {
        if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey || e.button !== 0) return;
        e.preventDefault();
        showPhoto(preview ? Math.max(0, choices.findIndex(btn => btn.getAttribute('aria-pressed') === 'true')) : i);
        viewer.showModal();
        viewer.scrollTop = 0;
      });
    });
    if (preview) viewer.addEventListener('close', () => {
      const selected = choices[current];
      if (selected.getAttribute('aria-pressed') !== 'true') selected.click();
    });
    let start;
    stage.addEventListener('touchstart', event => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    }, {passive:true});
    stage.addEventListener('touchcancel', () => { start = null; });
    stage.addEventListener('touchend', event => {
      if (!start || event.touches.length) return;
      const end = event.changedTouches[0];
      const dx = end.clientX - start.clientX, dy = end.clientY - start.clientY;
      start = null;
      if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 1.8)) showPhoto(current + (dx < 0 ? 1 : -1));
    }, {passive:true});
    viewer.querySelector('[data-close]').onclick = () => viewer.close();
    viewer.querySelector('[data-prev]').onclick = () => showPhoto(current - 1);
    viewer.querySelector('[data-next]').onclick = () => showPhoto(current + 1);
    viewer.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') showPhoto(current - 1);
      if (e.key === 'ArrowRight') showPhoto(current + 1);
    });
    viewer.addEventListener('click', e => {
      if (e.target !== viewer) return;
      const b = viewer.getBoundingClientRect();
      if(e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) viewer.close();
    });
  }
  // Follow the reader on long guides without rewriting the URL or browser history.
  const guide = document.querySelector('.reading-nav');
  if (guide) {
    const entries = [...guide.querySelectorAll('a[href^="#"]')].map(link => ({
      link, section: document.getElementById(link.hash.slice(1))
    })).filter(entry => entry.section);
    let last, scheduled = false;
    function markSection() {
      scheduled = false;
      const edge = Math.max(parseFloat(getComputedStyle(root).scrollPaddingTop) || 0,
                            Math.min(innerHeight * .28, 260)) + 10;
      let active;
      for (const entry of entries) {
        if (entry.section.getBoundingClientRect().top <= edge) active = entry;
      }
      if (active === last) return;
      last?.link.removeAttribute('aria-current');
      active?.link.setAttribute('aria-current','location');
      last = active;
    }
    function schedule() {
      if (!scheduled) {scheduled = true; requestAnimationFrame(markSection);}
    }
    window.addEventListener('scroll',schedule,{passive:true});
    window.addEventListener('resize',schedule);
    window.addEventListener('pageshow',schedule);
    document.addEventListener('toggle',schedule,true);
    markSection();
  }
  const frame=document.querySelector('#project-intake');
  if(!frame)return;
  const loading=document.querySelector('#intake-loading');
  const localNotice = document.getElementById('local-preview-notice');
  if (localNotice && localPreview) localNotice.hidden = false;
  const source = localPreview ? new URL('/intake-embed', localIntakeOrigin) : new URL(frame.dataset.intakeSrc);
  const expectedOrigin = source.origin;
  const intro = document.querySelector('.request-head');
  if (bid) {
    source.searchParams.set('type','bid');
    intro.querySelector('.front-kicker').textContent='Commercial projects';
    intro.querySelector('h1').textContent='Send a bid package';
    intro.querySelector('.request-desc').textContent='If the plans already answer a question, skip it. Include the time zone with any deadline so we can check availability.';
    const change = document.querySelector('.switch-path');
    change.href='project.html';
    change.textContent='Switch to estimate';
    const guide=document.querySelector('[data-help-guide]');
    guide.href='resources.html#formal-bids';
    guide.textContent='Bid checklist ↗';
    frame.title='Send Blue Star a commercial bid package';
    document.querySelector('[data-next-step]').textContent='We’ll confirm whether we can meet your deadline and bid on the requested scope.';
    document.title='Send a bid package | Blue Star Spray Foam Insulation';
  }
  // Return to the active form without reloading it or discarding files.
  // Keep the opposite path available for intentional estimate/bid switches.
  const sameForm = [...document.querySelectorAll('a[href]')].filter(a => {
    const href = a.getAttribute('href');
    return href === (bid ? 'project.html?type=bid' : 'project.html');
  });
  for (const a of sameForm) {
    a.href = '#project-form-start';
    a.textContent = bid ? 'Back to bid package' : 'Back to estimate form';
  }
  // Topic changes update guidance only. Do not reload the upload frame, add
  // customer details to the URL, or treat viewing a photo as a scope choice.
  const prep = document.querySelector('.job-start');
  const topic = prep?.querySelector('#job-topic');
  if (topic) {
    const hint = intro.querySelector('.request-desc');
    const requested = new URLSearchParams(location.search).get('project');
    const samples = Array.from(prep.querySelectorAll('[data-sample]'));
    const known = samples.some(panel => panel.dataset.sample === requested);
    const defaultTopic = bid ? 'commercial' : 'general';
    prep.querySelectorAll('[data-job-bid]').forEach(el => { el.hidden = !bid; });
    prep.querySelectorAll('[data-job-estimate]').forEach(el => { el.hidden = bid; });
    const otherMode = Array.from(document.querySelectorAll('a[href]')).filter(el =>
      el.getAttribute('href') === (bid ? 'project.html' : 'project.html?type=bid'));
    const originalHint = hint.textContent;
    function showTopic(value, specific) {
      topic.value = value;
      const selected = samples.find(panel => panel.dataset.sample === value);
      if (!selected) return;
      for (const panel of samples) panel.hidden = panel !== selected;
      const label = topic.selectedOptions[0].textContent;
      prep.querySelector('[data-job-label]').textContent = specific
        ? label + ' · Example & tips' : 'Questions and examples';
      // A photo is context, not a chosen scope. Offer a practical first
      // question without putting anything in the customer's notes.
      if (specific && value !== 'commercial') {
        const ask = document.createElement('strong');
        ask.textContent = selected.querySelector('dt').textContent;
        hint.replaceChildren(ask, ' ', selected.querySelector('dd').textContent);
      } else {
        hint.textContent = originalHint;
      }
      const path = bid ? 'project.html' : 'project.html?type=bid';
      for (const link of otherMode) link.href = path + (specific && value !== defaultTopic ? (bid ? '?' : '&') + 'project=' + value : '');
    }
    showTopic(known ? requested : defaultTopic, known || bid);
    topic.addEventListener('change', () => showTopic(topic.value, true));
  }
  if (location.hash === '#measure-surfaces') source.hash = 'measure-surfaces';
  const fallback = document.querySelector('.form-fallback a[target="_blank"]');
  if (fallback) fallback.href = new URL('/estimate' + source.search + source.hash, expectedOrigin).href;
  function sendFormTheme() {
    frame.contentWindow?.postMessage({type: 'blue-star:display-theme', theme: root.dataset.theme === 'light' ? 'light' : 'dim'}, expectedOrigin);
  }
  theme?.addEventListener('click', sendFormTheme);
  let dirty = false;
  let receivedState = false;
  let started = false, confirmed = false;
  formSignal('open');
  window.addEventListener('pagehide', event => {
    if (started && !confirmed && !event.persisted) formSignal('left');
  });
  const access=document.querySelector('.intake-access');
  const loadingTimer = window.setTimeout(() => {
    if (loading && !loading.hidden) {
      formSignal('slow');
      loading.textContent = 'Form taking too long? Open it separately, call, or email us.';
      // Keep these actions in reach even if a privacy filter blocks the frame.
      // Leave the frame mounted so a late response never discards a draft.
      loading.after(access);
      frame.classList.add('slow-intake');
    }
  }, 8000);
  function dismissLoading() {
    window.clearTimeout(loadingTimer);
    if (loading) loading.hidden = true;
    if(frame.classList.contains('slow-intake')) {
      frame.classList.remove('slow-intake');
      frame.after(access);
    }
  }
  frame.addEventListener('load', () => {
    if (frame.src === 'about:blank') return;
    // The verified ready message dismisses loading, including on browsers that block frame DOM access.
    sendFormTheme();
  });
  window.addEventListener('message',event=>{
    if(event.origin!==expectedOrigin||event.source!==frame.contentWindow)return;
    const d=event.data;
    if(!d||typeof d!=='object'||Array.isArray(d))return;
    const keys=Object.keys(d).sort().join(',');
    if(keys!=='dirty,height,submitted,type'||d.type!=='blue-star:intake-state'||typeof d.height!=='number'||!Number.isFinite(d.height)||typeof d.dirty!=='boolean'||typeof d.submitted!=='boolean')return;
    if (!receivedState) formSignal('ready');
    if (d.dirty && !d.submitted && !started && !confirmed) {
      started = true;
      measure('engaged');
      formSignal('started');
    }
    if (d.submitted && !confirmed) {
      confirmed = true;
      formSignal('complete');
    }
    frame.style.height=Math.max(360,Math.min(20004,Math.ceil(d.height)+4))+'px';
    if(d.submitted && !intro.hasAttribute('data-complete')) {
      intro.setAttribute('data-complete','');
      if (prep) prep.hidden = true;
      intro.querySelector('h1').textContent='Your confirmation';
      intro.querySelector('.request-desc').hidden=true;
      intro.querySelector('.switch-path').hidden=true;
      access.hidden=true;
      document.querySelector('.intake-aside').hidden=true;
      frame.closest('.intake-layout').classList.add('confirmed');
      document.querySelectorAll('a[href="#project-form-start"]').forEach(a=>{a.textContent='View receipt';});
      for (const a of sameForm) {
        a.href = bid ? 'project.html?type=bid' : 'project.html';
        a.textContent = bid ? 'Send another bid package' : 'Request another estimate';
      }
      intro.scrollIntoView({block:'start',behavior:'instant'});
    }
    dirty=d.dirty&&!d.submitted;
    // Only after verifying both origin and frame, take ownership of the
    // unsaved-work warning. WebKit can block prompts from an embedded page.
    if (!receivedState) {
      sendFormTheme();
      frame.contentWindow?.postMessage({type:'blue-star:parent-guard'},expectedOrigin);
    }
    receivedState=true;
    dismissLoading();
  });
  frame.src = source.href;
  window.addEventListener('beforeunload', event=>{
    if (dirty) { event.preventDefault(); event.returnValue=''; }
  });
  document.addEventListener('click',event=>{
    const a=event.target instanceof Element ? event.target.closest('a') : null;
    if(!dirty||!a||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||a.target==='_blank'||a.hasAttribute('download'))return;
    const href=a.getAttribute('href')||'';
    if(!href||/^(#|tel:|mailto:)/.test(href))return;
    if(!window.confirm('You have an unfinished project. Leaving may lose unsent entries. A request already being sent may still complete. Leave anyway?'))event.preventDefault();
    else dirty=false;
  },true);
})();
