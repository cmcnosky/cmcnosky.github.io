// The static site stays usable if published settings can't be reached.
(() => {
  "use strict";
  const api = "https://on-the-rocks-ice-portal.cmcnosky.chatgpt.site/api/storefront";
  const page = ["index","ice","pickup","trade","events","request"].indexOf(
    location.pathname.split("/").pop().replace(/\.html$/,"") || "index");
  if (page < 0 || location.protocol === "file:") return;
  const one = selector => document.querySelector(selector);
  const all = selector => document.querySelectorAll(selector);
  const write = (selector, value) => { const node = one(selector); if (node) node.textContent = value; };
  const src = key => /^upload-[a-f0-9-]{36}$/.test(key)
    ? api + "/photo?id=" + encodeURIComponent(key) : "assets/" + key + ".webp";
  const setImage = (node, source, alt) => {
    if (!node || !source) return;
    const before = node.getAttribute("src");
    if (source === before) return;
    node.onerror = () => { node.onerror = null; node.src = before; };
    node.src = source;
    if (alt) node.alt = alt;
  };

  let revision = -1;
  const price = n => "$" + (Number.isInteger(n) ? String(n) : n.toFixed(2));
  function render({version, body:edition}) {
    if (!Number.isInteger(version) || version <= revision || !edition || !edition.pages?.[page]) return;
    const c = edition.business, block = edition.pages[page];
    if (![edition.navy, edition.accent].every(color => /^#[a-f\d]{6}$/i.test(color))) return;
    revision = version;
    document.documentElement.dataset.version = String(version);
    if (!version) return;
    window.icePublished = edition;
    if (!page) {
      write(".hero-copy h1 span:first-child",block.title);
      write(".hero-copy .hot",block.accent);
      write(".hero-intro",block.intro);
      write(".hero-fulfillment",c.note);
      setImage(one('[data-pour="cube"] img'),src(edition.hero));
      if (one("#pour")?.dataset.pourKey === "cube") setImage(one("#pour-shot"),src(edition.hero),edition.products[0].name);
    } else {
      write("main h1",block.title);
      write("main .intro",block.intro);
    }
    if (edition.notice) {
      const note = one("#service-note") || document.createElement("div");
      note.id="service-note"; note.textContent=edition.notice;
      one("header.mast").before(note);
    } else one("#service-note")?.remove();
    const spacing = { Compact:"16px", Airy:"56px" }[edition.density];
    const title = { Serif:"Georgia,serif", Sans:"Inter,sans-serif" }[edition.heading];
    const root=document.documentElement;
    root.classList.add("published-ice");
    root.style.setProperty("--brand-header",edition.navy);
    root.style.setProperty("--brand-action",edition.accent);
    root.classList.toggle("custom-spacing",!!spacing);
    root.classList.toggle("custom-type",!!title);
    if(spacing)root.style.setProperty("--brand-space",spacing);
    if(title)root.style.setProperty("--brand-title",title);
    root.classList.toggle("no-story",!edition.about);
    root.classList.toggle("no-faq",!edition.faq);
    all("#main-nav > a").forEach((a,i)=>{if(i<5)a.textContent=edition.nav[i]});
    all(".foot-grid > div:nth-child(2) a").forEach((a,i)=>{if(i<4)a.textContent=edition.nav[i]});
    write(".foot-grid > div:last-child .eyebrow",c.name);
    write("#southlake h2",c.name);
    for(const node of all("#southlake address,footer address")) {
      node.replaceChildren(c.address,document.createElement("br"),c.city,document.createElement("br"),c.hours);
    }
    const map=one('#southlake a[href*="google.com/maps"]');
    if(map)map.href="https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(c.address+", "+c.city);
    const tel=c.phone.replace(/\D/g,"");
    for(const link of all('a[href^="tel:"]')) {
      if(link.closest("#retail"))continue;
      link.href="tel:"+(tel.length===10?"+1":c.phone.startsWith("+")?"+":"")+tel;
      if(link.classList.contains("mobile-only"))link.textContent="Call "+c.phone;
      else if (/^[\d()+ .-]+$/.test(link.textContent.trim())) link.textContent=c.phone;
    }
    const contact=one('.foot-grid a[href*="/contact"],.foot-grid a[data-business-email]');
    if(contact){
      contact.dataset.businessEmail="true";contact.href="mailto:"+c.email;contact.textContent=c.email;
    }
    const escapeVcard=v=>v.replace(/[\\;,]/g,ch=>"\\"+ch).replace(/[\r\n]+/g," ");
    const card=["BEGIN:VCARD","VERSION:3.0","FN:"+escapeVcard(c.name),"ORG:"+escapeVcard(c.name),
       "TEL;TYPE=WORK:"+escapeVcard(c.phone),"EMAIL;TYPE=WORK:"+escapeVcard(c.email),
       "ADR;TYPE=WORK:;;"+escapeVcard(c.address)+";"+escapeVcard(c.city)+";;;USA","END:VCARD",""].join("\r\n");
    for(const a of all("a.vcard")){
      a.href="data:text/vcard;charset=utf-8,"+encodeURIComponent(card);a.download="On The Rocks Ice.vcf";
    }
    edition.products.forEach((item,i)=>{
      const key=["cube","sphere","spear"][i];
      const pack=one('[data-pack="'+key+'"]');
      const article=pack?.closest("article");
      if (article) {
        article.dataset.name=item.name;
        const desc=article.querySelector(".dims + p");
        if(desc)desc.textContent=item.description;
        article.querySelector("h3").textContent=item.name;
        pack.querySelectorAll("b").forEach((el,j)=>el.textContent=price(j?item.twelve:item.six));
        const art = page===0 && item.image===key ? ["hero","pour-sphere","pour-spear"][i] : item.image;
        setImage(article.querySelector("img"),src(art),item.name);
        const zoom=article.querySelector(".cut-zoom");
        if(zoom)zoom.setAttribute("aria-label","Enlarge "+item.name);
        article.querySelector("a.cut-img")?.setAttribute("aria-label","View "+item.name);
      }
      write('[data-pour="'+key+'"] strong',item.name);
      const input=one("#pieces-"+key);
      if(input){
        input.setAttribute("aria-label",item.name+" pieces");
        write('label[for="pieces-'+key+'"]',item.name);
        setImage(input.closest(".list-line").querySelector("img"),src(item.image));
      }
      const product=window.iceCatalog?.products[i];
      if(product){
        product.packs=[item.six,item.twelve];
        product.displayName=item.name;
        product.imageURL=src(item.image);
      }
    });
    for(const date of all("[data-price-date]")) date.textContent=" · Current website rates";
    window.dispatchEvent(new CustomEvent("ice:published",{detail:{edition,src,price}}));
    const nav=one("#main-nav");
    if(nav && innerWidth>990){
      nav.classList.remove("long-labels");
      if([...nav.querySelectorAll("a")].some(a=>a.scrollWidth>a.clientWidth+2 && a.clientWidth>0) ||
          one(".head").scrollWidth>one(".head").clientWidth+1)nav.classList.add("long-labels");
    }
  }
  let busy=false;
  const refresh=async()=>{
    if(busy)return;
    busy=true;
    const stop=new AbortController(),timer=setTimeout(()=>stop.abort(),8000);
    try{
      const result=await fetch(api,{credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer",signal:stop.signal});
      if(!result.ok)throw Error();
      const latest=await result.json();render(latest);
      try{sessionStorage.setItem("otr:published",JSON.stringify(latest))}catch{}
    }catch{
      if(revision<0)try{const last=sessionStorage.getItem("otr:published");if(last)render(JSON.parse(last))}catch{}
      for(const date of all("[data-price-date]"))date.textContent=" · Confirm current rates before ordering";
    }finally{clearTimeout(timer);busy=false}
  };
  refresh();
  addEventListener("pageshow",e=>{if(e.persisted)refresh()});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)refresh()});
})();
