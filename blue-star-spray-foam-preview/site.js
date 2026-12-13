'use strict';
(()=>{
  const root=document.documentElement;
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
    explore.addEventListener('focusout', event => {
      if (!explore.contains(event.relatedTarget)) explore.open = false;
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
  if (!localPreview && !navigator.globalPrivacyControl && navigator.doNotTrack !== '1') {
    const stats = 'https://blue-star-spray-foam-rebuild.cmcnosky.chatgpt.site/api/activity';
    document.addEventListener('click', event => {
      const a = event.target.closest?.('a[href]');
      if (!event.isTrusted || event.defaultPrevented || !a) return;
      const url = new URL(a.href);
      let action = url.protocol === 'tel:' ? 'phone' : url.protocol === 'mailto:' ? 'email' : '';
      if (url.origin === location.origin && url.pathname.endsWith('/project.html') && !a.getAttribute('href').startsWith('#')) {
        action = url.searchParams.get('type') === 'bid' ? 'bid' : 'estimate';
      }
      if (action) fetch(stats + '?action=' + action, {method:'POST', mode:'no-cors',
        credentials:'omit', referrerPolicy:'no-referrer', keepalive:true}).catch(()=>{});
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
  const frame=document.querySelector('#project-intake');
  if(!frame)return;
  const loading=document.querySelector('#intake-loading');
  const localNotice = document.getElementById('local-preview-notice');
  if (localNotice && localPreview) localNotice.hidden = false;
  const source = localPreview ? new URL('/intake-embed', localIntakeOrigin) : new URL(frame.dataset.intakeSrc);
  const expectedOrigin = source.origin;
  const bid = new URLSearchParams(location.search).get('type') === 'bid';
  const intro = document.querySelector('.request-head');
  if (bid) {
    source.searchParams.set('type','bid');
    intro.querySelector('.front-kicker').textContent='Commercial projects';
    intro.querySelector('h1').textContent='Send a bid package';
    intro.querySelector('.request-desc').textContent='Send the invitation as you received it. We’ll review the scope and confirm whether we can bid.';
    const change = document.querySelector('.switch-path');
    change.href='project.html';
    change.textContent='Looking for an estimate instead? →';
    frame.title='Send Blue Star a commercial bid package';
    document.title='Send a bid package | Blue Star Spray Foam Insulation';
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
  const loadingTimer = window.setTimeout(() => {
    if (loading && !loading.hidden) {
      loading.textContent = 'Still loading. You can open the form in a new tab below or call (864) 373-4464.';
    }
  }, 8000);
  function dismissLoading() {
    window.clearTimeout(loadingTimer);
    if (loading) loading.hidden = true;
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
    frame.style.height=Math.max(360,Math.min(20004,Math.ceil(d.height)+4))+'px';
    if(d.submitted && !intro.hasAttribute('data-complete')) {
      intro.setAttribute('data-complete','');
      intro.querySelector('h1').textContent='Your confirmation';
      intro.querySelector('.request-desc').hidden=true;
      document.querySelector('.intake-access').hidden=true;
      document.querySelector('.intake-aside').hidden=true;
      frame.closest('.intake-layout').classList.add('confirmed');
      document.querySelectorAll('a[href="#project-form-start"]').forEach(a=>{a.textContent='View receipt';});
      intro.scrollIntoView({block:'start',behavior:'instant'});
    }
    dirty=d.dirty&&!d.submitted;
    if (!receivedState) sendFormTheme();
    receivedState=true;
    dismissLoading();
  });
  frame.src = source.href;
  window.addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue=''}});
  document.addEventListener('click',event=>{
    const a=event.target instanceof Element ? event.target.closest('a') : null;
    if(!dirty||!a||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||a.target==='_blank'||a.hasAttribute('download'))return;
    const href=a.getAttribute('href')||'';
    if(!href||/^(#|tel:|mailto:)/.test(href))return;
    if(!window.confirm('You have an unfinished project. Leaving may lose unsent entries. A request already being sent may still complete. Leave anyway?'))event.preventDefault();
    else dirty=false;
  });
})();
