"use strict";

(() => {
  // Use the actual page's release URL, never somebody's query or form data.
  const shareURL = document.querySelector('meta[property="og:url"]').content;
  const result = document.querySelector("#share-result");
  let timer;
  function announce(message) {
    clearTimeout(timer);
    result.textContent = message;
    timer = setTimeout(() => { result.textContent = ""; }, 3200);
  }
  for (const button of document.querySelectorAll("[data-share]")) {
    button.hidden = false;
    button.addEventListener("click", async () => {
      if (typeof navigator.share === "function") {
        try {
          await navigator.share({ title: document.title, url: shareURL });
          return;
        } catch (error) {
          if (error.name === "AbortError") return;
        }
      }
      try {
        await navigator.clipboard.writeText(shareURL);
        announce("Link copied");
      } catch {
        window.prompt("Copy this link", shareURL);
      }
    });
  }

  const light = document.querySelector("#lighting");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  function syncMotion() {
    light.hidden = motion.matches;
    light.textContent = document.body.hasAttribute("data-steady") ? "Resume glow" : "Pause glow";
  }
  light.addEventListener("click", () => {
    document.body.toggleAttribute("data-steady");
    syncMotion();
  });
  syncMotion();
  motion.addEventListener("change", syncMotion);

  if (typeof HTMLDialogElement === "undefined" || !HTMLDialogElement.prototype.showModal) return;
  const frames = [
    ["thakali-set","thali","Himalayan Thakali Set","Rice, dal, curry and sides on a brass platter","menu.html#thakali-set"],
    ["momo","dumpling","Steamed Momo","Steamed dumplings in a bamboo basket","menu.html#steamed-momo"],
    ["butter-chicken","butter","Butter Chicken","Butter chicken in a copper bowl","menu.html#butter-chicken"],
    ["sekuwa-set","sekuwa","Sekuwa Set","Flame-grilled sekuwa with beaten rice and sides","menu.html#sekuwa-set"],
    ["group","room","Around the table","A group dinner along the red banquette","guest.html#groups","Plan a dinner"],
    ["storefront","store","120 S Main Street","The Grapevine entrance with a flower arch and red carpet","guest.html#visit","Find us"]
  ];
  const icon = name => '<svg class="ico" aria-hidden="true"><use href="#'+name+'"/></svg>';
  const viewer = document.createElement("dialog");
  viewer.className = "folio wine";
  viewer.setAttribute("aria-label", "Karmma & Kocktails in Grapevine");
  viewer.innerHTML = '<div class="folio-top"><span class="eyebrow">Karmma &amp; Kocktails</span><button aria-label="Close gallery" autofocus>'+icon("close")+'</button></div>'+
    '<div class="folio-image"><img alt=""></div>'+
    '<div class="folio-copy" aria-live="polite" aria-atomic="true"><h2></h2><a></a></div>'+
    '<div class="folio-nav"><button aria-label="Previous photo">'+icon("left")+'</button><span></span><button aria-label="Next photo">'+icon("right")+'</button></div>';
  document.body.append(viewer);
  const picture = viewer.querySelector("img");
  const jump = viewer.querySelector("a");
  const [close, previous, next] = viewer.querySelectorAll("button");
  let active, opener, touch;
  function show(index) {
    active = (index + frames.length) % frames.length;
    const [file, theme, title, alt, url, action] = frames[active];
    picture.className = theme;
    picture.alt = alt;
    picture.src = "assets/" + file + ".webp";
    viewer.querySelector("h2").textContent = title;
    viewer.querySelector(".folio-nav span").textContent = (active+1)+"  /  "+frames.length;
    jump.textContent = action || "See menu & price";
    jump.append(" ", document.querySelector(".ico.right")?.cloneNode(true) || "→");
    jump.href = url;
  }
  for (const lens of document.querySelectorAll("[data-photo]")) {
    lens.setAttribute("aria-haspopup","dialog");
    lens.setAttribute("aria-label", "View photo · "+frames[Number(lens.dataset.photo)][2]);
    lens.addEventListener("click", e => {
      if (e.ctrlKey || e.shiftKey || e.altKey || e.metaKey || e.button !== 0) return;
      e.preventDefault();
      opener = lens;
      show(Number(lens.dataset.photo));
      viewer.showModal();
    });
  }
  previous.addEventListener("click", () => show(active-1));
  next.addEventListener("click", () => show(active+1));
  close.addEventListener("click", () => viewer.close());
  viewer.addEventListener("click", e => {
    const r = viewer.getBoundingClientRect();
    if (e.target===viewer && (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)) viewer.close();
  });
  viewer.addEventListener("keydown", e => {
    if (e.key==="ArrowLeft") show(active-1);
    if (e.key==="ArrowRight") show(active+1);
  });
  picture.addEventListener("touchstart", e => { touch = e.touches.length===1 ? e.touches[0] : null; },{passive:true});
  picture.addEventListener("touchend", e => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch.clientX;
    const dy = e.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy)*1.4) show(active+(dx<0 ? 1 : -1));
    touch = null;
  }, {passive:true});
  viewer.addEventListener("close", () => {
    if (opener) opener.focus({preventScroll:true});
    opener=null;
  });
  jump.addEventListener("click", () => { opener=null; viewer.close(); });
})();
