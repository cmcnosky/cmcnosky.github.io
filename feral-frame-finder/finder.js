'use strict'
const filters=document.querySelector('.filters'), count=document.querySelector('#count'), empty=document.querySelector('#empty'), cards=[...document.querySelectorAll('[data-sizes]')];
const buttons=[...filters.querySelectorAll('button[data-size]')];
const allowed=new Set(buttons.map(b=>b.dataset.size));
function apply(size,save=false){
  if(!allowed.has(size)) size='all';
  for(const b of buttons) b.setAttribute('aria-pressed', String(b.dataset.size===size));
  let n=0;
  const now=Date.now(), day=86400000;
  for(const c of cards){const check=Date.parse(c.dataset.checked); c.hidden=!Number.isFinite(check)||now<check||now-check>7*day||(size!=='all'&&!c.dataset.sizes.split(' ').includes(size)); if(!c.hidden) n++}
  count.textContent=n+(n===1?' listing':' listings');
  empty.hidden=n>0;
  if(save){const u=new URL(location.href); if(size==='all')u.searchParams.delete('size'); else u.searchParams.set('size',size);history.replaceState(null,'',u)}
}
filters.hidden=false;
filters.addEventListener('click',e=>{const b=e.target.closest('button[data-size]'); if(b)apply(b.dataset.size,true)});
apply(new URL(location.href).searchParams.get('size')||'all');
