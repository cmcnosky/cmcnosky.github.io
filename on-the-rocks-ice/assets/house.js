(() => {
  "use strict";
  const $ = (s, e = document) => e.querySelector(s),
    $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const { products, readMix } = window.iceCatalog;
  const sum = (a) => a.reduce((x, y) => x + y, 0),
    money = (n) => "$" + n.toLocaleString("en-US");
  const home = "https://cmcnosky.github.io/on-the-rocks-ice/";
  const bag = $("#bag"),
    gallery = $("#gallery"),
    hero = $("#pour"),
    thumbs = $$("[data-pour]");
  const storage = "otr:list:1";
  let counts = [0, 0, 0];
  try {
    counts = readMix(sessionStorage.getItem(storage)) || counts;
  } catch {}
  const buttonWith = (node, action) => node.addEventListener("click", action);
  async function copy(text, el, label) {
    try {
      await navigator.clipboard.writeText(text);
      el.textContent = label;
    } catch {
      window.prompt("Copy this text", text);
      return;
    }
    if (el._timer) clearTimeout(el._timer);
    el._timer = setTimeout(
      () => (el.textContent = el.dataset.restore || ""),
      3000,
    );
  }
  window.iceCopy = copy;
  function download(value, name) {
    const a = document.createElement("a");
    a.download = name;
    a.href = URL.createObjectURL(value);
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 6000);
  }
  window.iceDownload = download;
  function show(dialog) {
    if (dialog.open) return;
    $("body").classList.add("overlay");
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  for (const dialog of [bag, gallery]) {
    buttonWith($("[data-close]", dialog), () => dialog.close());
    dialog.addEventListener("close", () => {
      if (!document.querySelector("dialog[open]"))
        $("body").classList.remove("overlay");
    });
    dialog.addEventListener("click", (e) => {
      if (e.target !== dialog) return;
      const b = dialog.getBoundingClientRect();
      if (
        e.clientX < b.left ||
        e.clientX > b.right ||
        e.clientY < b.top ||
        e.clientY > b.bottom
      )
        dialog.close();
    });
  }
  for (const btn of $$(".copy-address")) {
    btn.dataset.restore = btn.textContent;
    buttonWith(btn, () =>
      copy(
        $("address", btn.closest("article")).innerText.replace(/\n/g, ", "),
        btn,
        "Address copied",
      ),
    );
  }
  buttonWith($("[data-share]"), async () => {
    const url = $("[rel=canonical]").href;
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url });
        return;
      } catch (e) {
        if (e.name === "AbortError") return;
      }
    }
    copy(url, $(".share-state"), "Link copied");
  });
  const lines = $("#list-lines");
  lines.innerHTML = products
    .map(
      (p, i) =>
        '<div class="list-line"><img alt="" width="64" height="64" src="assets/' +
        p.key +
        '.webp" loading="lazy"><div><label for="pieces-' +
        p.key +
        '">' +
        p.name +
        '</label><a href="https://www.ontherocksicellc.com/shop/p/' +
        p.slug +
        '" target="_blank" rel="noopener noreferrer">Shop packs</a></div><div class="counter"><button type="button" aria-label="Remove six ' +
        p.key +
        's" data-n="' +
        i +
        '" data-delta="-6">−</button><input id="pieces-' +
        p.key +
        '" aria-label="' +
        p.name +
        ' pieces" inputmode="numeric" min="0" max="9999" type="number" step="1"><button type="button" aria-label="Add six ' +
        p.key +
        's" data-n="' +
        i +
        '" data-delta="6">+</button></div><p></p></div>',
    )
    .join("");
  const fields = $$("input", lines);
  let report = "",
    undo = null;
  const restore = $("#undo-list");
  buttonWith(restore, () => {
    if (!undo) return;
    counts = undo;
    undo = null;
    render();
    fields.find((el) => Number(el.value))?.focus();
  });
  function render(sync = true) {
    if (sync) fields.forEach((el, i) => (el.value = counts[i]));
    const valid = fields.every(
      (el) => el.validity.valid && !el.validity.badInput,
    );
    const totals = [0, 0],
      need = sum(counts);
    for (const btn of $$("[data-add]"))
      btn.disabled =
        counts[products.findIndex((p) => p.key === btn.dataset.add)] >
        9999 - Number(btn.dataset.qty || 6);
    let text = [
      (window.icePublished?.business.name || "On The Rocks Ice").toUpperCase()+" • PICKUP",
      window.icePublished ? "Standard pack estimate • Website prices" : "Standard pack estimate • " + iceCatalog.checked,
      "",
    ];
    $$("[data-total]").forEach((el) => {
      el.textContent = String(need);
      el.parentElement.setAttribute(
        "aria-label",
        "Ice list " + need + " pieces requested",
      );
    });
    products.forEach((p, i) => {
      const n = counts[i],
        units = Math.ceil(n / 6),
        dozens = Math.floor(units / 2),
        sixes = units % 2,
        price = dozens * p.packs[1] + sixes * p.packs[0];
      const packs = [
        dozens ? dozens + " × 12-pack" : "",
        sixes ? "1 × 6-pack" : "",
      ]
        .filter(Boolean)
        .join(" + ");
      const row = fields[i].closest(".list-line");
      $("p", row).textContent = fields[i].validity.valid
        ? n
          ? packs + " · " + units * 6 + " pieces · " + money(price)
          : "6 for " + money(p.packs[0]) + " · 12 for " + money(p.packs[1])
        : "Enter 0–9,999 whole pieces";
      $("button", row).disabled = !n;
      $$("button", row)[1].disabled = n > 9993;
      if (n)
        text.push(
          (p.displayName || p.name) + " — " + n + " needed, " + packs + " · " + money(price),
          "https://www.ontherocksicellc.com/shop/p/" + p.slug,
        );
      totals[0] += units * 6;
      totals[1] += price;
    });
    const [total, cost] = totals;
    if (need) undo = null;
    restore.hidden = !undo;
    for (const el of $$("[data-list-subtotal]"))
      el.textContent =
        need && valid
          ? total + " pieces in packs · " + money(cost)
          : "Add a pack to see your subtotal";
    for (const el of $$("[data-total]"))
      el.parentElement.classList.toggle("has-ice", !!need);

    $("#list-result").innerHTML = !valid
      ? "Check the highlighted quantities."
      : !need
        ? "Use + for six pieces or type an exact count."
        : "<div><strong>" +
          total +
          " pieces</strong><span>" +
          need +
          " needed · " +
          (total - need) +
          " extra</span></div><div><strong>" +
          money(cost) +
          "</strong><span>Estimated subtotal</span></div>";
    report = text
      .concat([
        "",
        need +
          " needed · " +
          total +
          " in packs · " +
          (total - need) +
          " extra",
        "Estimated pickup subtotal " + money(cost) + " before tax.",
        "Confirm prices, stock, and pickup time with "+(window.icePublished?.business.name || "On The Rocks Ice")+".",
        window.icePublished ? window.icePublished.business.address+", "+window.icePublished.business.city : "2211 E Continental Blvd, Suite 110, Southlake, TX 76092",
        window.icePublished?.business.phone || "214-930-7691",
        window.icePublished?.business.hours || "Pickup by appointment only.",
      ])
      .join("\n");
    $("#bag-options").hidden = $(".bulk", bag).hidden = !valid || !need;
    $("#bag-status").textContent = "";
    fields.forEach((f) =>
      f.setAttribute("aria-invalid", String(!f.validity.valid)),
    );
    for (const btn of $$("[data-bulk]")) {
      const url = new URL(
        "request.html",
        location.protocol === "file:" ? home : location.href,
      );
      url.searchParams.set("type", btn.dataset.bulk);
      url.searchParams.set("mix", counts.join("-"));
      btn.href = url.href;
    }
    if (valid)
      try {
        sessionStorage.setItem(storage, counts.join("-"));
      } catch {}
    if (valid && bag.open && location.hash.startsWith("#list=")) {
      history.replaceState(
        null,
        "",
        location.pathname +
          location.search +
          (need ? "#list=" + counts.join("-") : ""),
      );
    }
  }
  fields.forEach((field, i) => {
    field.addEventListener("input", () => {
      if (field.validity.valid) counts[i] = Number(field.value);
      render(false);
    });
    field.addEventListener("focus", () => field.select());
    field.addEventListener("blur", () => {
      if (field.value === "" && !field.validity.badInput)
        field.value = counts[i];
    });
  });
  for (const btn of $$("[data-delta]"))
    buttonWith(btn, () => {
      const i = +btn.dataset.n;
      counts[i] = Math.max(
        0,
        Math.min(9999, counts[i] + Number(btn.dataset.delta)),
      );
      render();
    });
  for (const btn of $$("[data-list]")) buttonWith(btn, () => show(bag));
  for (const btn of $$("[data-add]"))
    buttonWith(btn, () => {
      const i = products.findIndex((p) => p.key === btn.dataset.add);
      const delta = Number(btn.dataset.qty || 6);
      if (counts[i] + delta <= 9999) counts[i] += delta;
      render();
      show(bag);
    });
  // Edit a list without leaving a partly completed request.
  document.addEventListener("ice:edit", (e) => {
    if (e.detail) counts = e.detail.slice();
    render();
    show(bag);
  });
  const apply = $("#apply-list");
  if (apply) {
    buttonWith(apply, () => {
      if (!sum(counts) || fields.some((f) => !f.validity.valid)) return;
      bag.close();
      document.dispatchEvent(
        new CustomEvent("ice:apply", { detail: counts.slice() }),
      );
    });
    for (const a of $$("[data-bulk]"))
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const mode = $("[name=type][value=" + a.dataset.bulk + "]");
        if (!mode.checked) mode.click();
        if (a.dataset.bulk === "trade") {
          const goal = $("#goal");
          goal.value = "standing";
          goal.dispatchEvent(new Event("change", { bubbles: true }));
        }
        apply.click();
      });
  }
  buttonWith($("#empty-list"), () => {
    undo = counts.slice();
    counts = [0, 0, 0];
    render();
    fields[0].focus();
  });
  buttonWith($("#copy-list"), () =>
    copy(
      home + "pickup.html#list=" + counts.join("-"),
      $("#bag-status"),
      "Link copied with just the three quantities.",
    ),
  );
  buttonWith($("#save-list"), () =>
    download(
      new Blob([report], { type: "text/plain;charset=utf-8" }),
      "Southlake ice list.txt",
    ),
  );
  const paper = document.createElement("pre");
  paper.id = "print-copy";
  document.body.appendChild(paper);
  addEventListener("beforeprint", () => {
    paper.textContent = bag.open ? report : "";
  });
  buttonWith($("#print-list"), () => window.print());
  render();
  const set = products.concat({
    key: "stamp",
    name: "Custom stamp",
    example: "Illustrated J and M monogram on a cocktail cube.",
  });
  const shots = set.map((p, i) => ({
    ...p,
    img: ["hero", "pour-sphere", "pour-spear", "pour-cube"][i],
    label: i === 3 ? "Try your initials" : p.name + " · From $" + p.packs[0],
    link: i === 3 ? "events.html#monogram-studio" : "#" + p.key,
  }));
  const photos = shots.concat(
    products.map((p) => ({
      ...p,
      key: p.key + "-catalog",
      img: p.key,
      example: p.name + " · Company catalog photo",
      name: p.name + " · Catalog",
      link: "ice.html#" + p.key,
    })),
  );
  let selected = 0,
    active = 0;
  function local(s) {
    return location.protocol === "file:" && !s.startsWith("#") ? home + s : s;
  }
  window.addEventListener("ice:published", ({detail:{edition,src,price}}) => {
    edition.products.forEach((item,i) => {
      const shot=shots[i],catalog=photos[i+4];
      shot.name=item.name;shot.label=item.name+" · From "+price(item.six);
      catalog.source=src(item.image);catalog.example=item.name+" · Catalog photo";
      catalog.name=item.name+" · Catalog";
    });
    shots[0].source=src(edition.hero);
    if(hero){$("#pour-caption").textContent=shots[selected].label;}
    if(gallery.open)step(active);
    render(false);
  });
  function select(i) {
    selected = (i + 4) % 4;
    const p = shots[selected];
    thumbs.forEach((btn, j) =>
      btn.setAttribute("aria-pressed", String(j === selected)),
    );
    const image = $("#pour-shot");
    image.src = p.source || "assets/" + p.img + ".webp";
    image.alt = p.example;
    hero.dataset.pourKey = p.key;
    $("#pour-caption").textContent = p.label;
    $(".shot-tag").href = local(p.link);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
      image.animate(
        [
          { opacity: 0.65, transform: "scale(1.032)" },
          { opacity: 1, transform: "scale(1)" },
        ],
        { duration: 480, easing: "ease-out" },
      );
  }
  function step(i) {
    active = (i + photos.length) % photos.length;
    const item = photos[active];
    const image = $("img", gallery);
    if (gallery.open && location.hash.startsWith("#photo="))
      history.replaceState(null, "", "#photo=" + item.key);
    image.src = item.source || "assets/" + item.img + ".webp";
    image.alt = item.example;
    $(".gal-info p").textContent =
      active +
      1 +
      " / " +
      photos.length +
      "  ·  " +
      item.name +
      (active < 4 ? " · Illustration" : "");
    $("#gallery-link").href = local(
      active === 3
        ? "events.html#monogram-studio"
        : "ice.html#" + item.key.split("-")[0],
    );
    $("#gallery-link").textContent =
      active === 3 ? "Try your initials" : "See cut & prices";
    $("#gallery-copy").textContent = "Copy photo link";
  }
  buttonWith($("#gallery-link"), () => gallery.close());
  function view(i) {
    step(i);
    show(gallery);
  }
  function swipe(el, fn) {
    let start;
    el.addEventListener(
      "touchstart",
      (e) => {
        start = e.touches.length === 1 ? e.touches[0] : null;
      },
      { passive: true },
    );
    el.addEventListener(
      "touchend",
      (e) => {
        if (!start) return;
        const end = e.changedTouches[0],
          x = end.clientX - start.clientX,
          y = end.clientY - start.clientY;
        start = null;
        if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y) * 1.6)
          fn(x < 0 ? 1 : -1);
      },
      { passive: true },
    );
  }
  if (hero) {
    thumbs.forEach((btn, i) => {
      buttonWith(btn, () => select(i));
      btn.addEventListener("keydown", (e) => {
        if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
          e.preventDefault();
          select(i + (e.key === "ArrowLeft" ? -1 : 1));
          thumbs[selected].focus();
        }
      });
    });
    buttonWith($("#enlarge"), () => view(selected));
    buttonWith($("#pour-shot"), () => view(selected));
    const sheen = document.createElement("span");
    sheen.className = "specular";
    hero.append(sheen);
    hero.addEventListener("pointermove", (e) => {
      if (
        e.pointerType === "touch" ||
        matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      const b = hero.getBoundingClientRect();
      sheen.style.setProperty(
        "--light",
        ((e.clientX - b.left) / b.width) * 100 + "%",
      );
      sheen.style.setProperty(
        "--height",
        ((e.clientY - b.top) / b.height) * 100 + "%",
      );
    });
    swipe(hero, (delta) => select(selected + delta));
    select(0);
  }
  swipe(gallery, (delta) => step(active + delta));
  for (const btn of $$("[data-photo]"))
    buttonWith(btn, () =>
      view(
        photos.findIndex((p) => p.key === btn.dataset.photo) +
          ($("body").classList.contains("page-ice") ? 4 : 0),
      ),
    );
  for (const btn of $$("[data-shift]"))
    buttonWith(btn, () => step(active + Number(btn.dataset.shift)));
  gallery.addEventListener("keydown", (e) => {
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      step(active + (e.key === "ArrowLeft" ? -1 : 1));
    }
  });
  const sharePhoto = $("#gallery-copy");
  sharePhoto.dataset.restore = "Copy photo link";
  buttonWith(sharePhoto, () =>
    copy(
      home + "ice.html#photo=" + photos[active].key,
      sharePhoto,
      "Link copied",
    ),
  );
  function route() {
    const hash = location.hash.slice(1);
    if (hash.startsWith("list=")) {
      const list = readMix(hash.slice(5));
      if (list) {
        counts = list;
        render();
        show(bag);
      }
    }
    if (hash.startsWith("photo=")) {
      const i = photos.findIndex((p) => p.key === hash.slice(6));
      if (i >= 0) view(i);
    }
  }
  for (const d of [bag, gallery])
    d.addEventListener("close", () => {
      if (/^#(list|photo)=/.test(location.hash))
        history.replaceState(null, "", location.pathname + location.search);
    });
  window.addEventListener("hashchange", route);
  route();
  for (const field of fields)
    field.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && field.reportValidity()) {
        e.preventDefault();
        field.blur();
      }
    });
  window.addEventListener("pageshow", (e) => {
    if (e.persisted)
      try {
        counts = readMix(sessionStorage.getItem(storage)) || [0, 0, 0];
        render();
      } catch {}
  });
  const dock = $(".dock");
  if (dock) {
    const toggle = () =>
      (dock.hidden =
        window.scrollY < 280 ||
        !!document.querySelector(
          "input:focus,textarea:focus,select:focus,dialog[open]",
        ) ||
        $(".foot").getBoundingClientRect().top < innerHeight - 60);
    addEventListener("scroll", toggle, { passive: true });
    document.addEventListener("focusin", toggle);
    document.addEventListener("focusout", () => setTimeout(toggle));
    for (const dialog of [bag, gallery])
      dialog.addEventListener("close", toggle);
    window.addEventListener("resize", toggle);
    toggle();
  }
})();
