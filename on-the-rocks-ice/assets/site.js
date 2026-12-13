(() => {
  "use strict";
  document.documentElement.classList.add("js");
  const nav = document.querySelector(".nav");
  const menu = document.querySelector(".nav-toggle");
  const menuState = (open) => {
    nav.classList.toggle("opened", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.firstChild.textContent = open ? "Close " : "Menu ";
  };
  menu.addEventListener("click", () => menuState(!nav.classList.contains("opened")));
  nav.addEventListener("click", (ev) => { if (ev.target.closest("a")) menuState(false); });
  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && nav.classList.contains("opened")) { menuState(false); menu.focus(); }
  });
  window.matchMedia("(min-width: 871px)").addEventListener("change", (ev) => { if (ev.matches) menuState(false); });
  const params = new URLSearchParams(location.search);
  const selectValue = (input, v) => { if (v && Array.from(input.options).some(o => o.value === v)) input.value = v; };
  const fit = document.querySelector("#fit-form");
  if (fit) {
    fit.hidden = false;
    const cut = document.querySelector("#fit-cut");
    const result = document.querySelector("#fit-result");
    selectValue(cut,params.get("cut"));
    const specs = {
      cube: {width: Math.sqrt(8) + .125, depth: 2, name: "cube"},
      sphere: {width: 2.4 + .125, depth: 2.4, name: "sphere"},
      spear: {width: Math.sqrt(4.5) + .125, depth: 5, name: "spear"}
    };
    fit.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const width = document.querySelector("#glass-width").valueAsNumber;
      const depth = document.querySelector("#glass-depth").valueAsNumber;
      if (!Number.isFinite(width) || !Number.isFinite(depth)) return;
      const spec = specs[cut.value];
      const room = Math.ceil(spec.width * 100) / 100;
      let verdict;
      if (width < room) verdict = "Tight fit. The inside width is below the suggested clearance.";
      else if (depth < spec.depth) verdict = "Wide enough by this check, but the ice may sit above the measured depth.";
      else verdict = "Likely fit on these measurements. Check a sample in the actual glass before ordering for service.";
      result.textContent = verdict + " For the " + spec.name + ", allow about " + room.toFixed(2) + "″ inside width and " + spec.depth + "″ depth for a fully seated piece.";
    });
    fit.addEventListener("input", () => { result.textContent = "Check the fit to update your result."; });
  }

  const form = document.querySelector("#request-form");
  if (!form) return;
  form.hidden = false;
  const modes = ["trade", "event", "reorder"];
  const draft = document.querySelector("#draft");
  const draftText = document.querySelector("#draft-text");
  const draftState = document.querySelector("#draft-state");
  const openMail = document.querySelector("#open-mail");
  const sendRequest = document.querySelector("#send-request");
  const status = document.querySelector("#copy-result");
  const saveButton = document.querySelector("#save-order");
  const deleteButton = document.querySelector("#discard-order");
  const saveResult = document.querySelector("#save-result");
  const now = new Date();
  const today = [now.getFullYear(), String(now.getMonth()+1).padStart(2,"0"), String(now.getDate()).padStart(2,"0")].join("-");
  for (const el of [form.elements.date, form.elements.wanted]) el.min = today;
  let mode = modes.includes(params.get("type")) ? params.get("type") : "trade";
  let endpoint = null;
  try {
    if (form.dataset.submitUrl) {
      const url = new URL(form.dataset.submitUrl, location.href);
      if ((url.protocol === "https:" || url.origin === location.origin) && !url.username && !url.password && !url.search && !url.hash) endpoint = url;
    }
  } catch {}
  const sourceMap = {ig:"instagram",instagram:"instagram",facebook:"facebook",fb:"facebook",google:"google",qr:"qr",referral:"referral",email:"email"};
  const sourceLabel = (text) => Object.hasOwn(sourceMap,text) ? sourceMap[text] : "other";
  let refSource = "direct";
  if (params.has("utm_source")) refSource = sourceLabel(params.get("utm_source").toLowerCase());
  else if (document.referrer) {
    try {
      const h = new URL(document.referrer).hostname.toLowerCase().replace(/^(www\.|l\.|m\.)/, "");
      if (h !== location.hostname) refSource = sourceLabel(h.split(".")[0]);
    } catch {}
  }
  try {
    const k = "on-the-rocks-ice:source:v1";
    if (refSource !== "direct") sessionStorage.setItem(k,refSource);
    else refSource = sessionStorage.getItem(k) || "direct";
  } catch {}
  const post = (payload) => fetch(endpoint.href, {
    method:"POST", headers:{"Content-Type":"application/json"}, credentials:"omit", redirect:"error", referrerPolicy:"no-referrer",
    body:JSON.stringify(payload), signal:AbortSignal.timeout(12000)
  });
  const liveFields = document.querySelector("[data-live-only]");
  liveFields.hidden = !endpoint;
  form.elements.reply_email.disabled = !endpoint;
  if (endpoint) {
    for (const el of [sendRequest,document.querySelector("#reminder-area")]) el.hidden = false;
    openMail.classList.replace("dark","outline");
  }
  const reminder = document.querySelector("#reminder-form");
  reminder.addEventListener("submit", async ev => {
    ev.preventDefault();
    if (!endpoint) return;
    const input = document.querySelector("#reminder-email");
    const feedback = document.querySelector("#reminder-result");
    const button = reminder.querySelector("button");
    button.disabled = true;
    feedback.textContent = "Requesting your reminder…";
    try {
      const r = await post({action:"reminder",email:input.value.trim(),mode});
      if (!r.ok || (await r.json()).status !== "accepted") throw Error();
      feedback.textContent = "Reminder requested. If you finish the order request with this email, we won’t send it.";
      form.elements.reply_email.value ||= input.value;
      input.value = "";
    } catch { feedback.textContent = "Couldn’t set the reminder. You can try again or save your choices on this device."; }
    finally { button.disabled = false; }
  });
  let started = new Set();
  function metric(event) {
    if (endpoint) post({action:"metric",event,mode,source:refSource}).catch(()=>{});
  }
  const allowed = {
    trade: ["zip","goal","weekly","cut","handoff"],
    event: ["zip","date","count","cut","handoff","custom"],
    reorder: ["reorder_count","wanted"]
  };
  const baseValues = Object.fromEntries([...new Set(Object.values(allowed).flat())].map(k=>[k,form.elements[k].value]));
  const deadline = 24 * 60 * 60 * 1000;
  const key = () => "on-the-rocks-ice:draft:v2:" + mode;
  let expires = 0;
  const readDraft = () => {
    expires = 0;
    try {
      const raw = localStorage.getItem(key());
      if (!raw) return;
      const o = JSON.parse(raw);
      if (!Number.isFinite(o.expires) || o.expires <= Date.now() || o.expires > Date.now()+deadline || !o.values) {
        localStorage.removeItem(key());
        return;
      }
      expires = o.expires;
      for (const k of allowed[mode]) {
        const input = form.elements[k], v = o.values[k];
        if (typeof v !== "string" || v.length > 48) continue;
        if (input.type === "date" && v < today) continue;
        if (input.tagName === "SELECT") selectValue(input,v);
        else input.value = v;
      }
    } catch {}
  };
  const writeDraft = () => {
    if (!expires || expires <= Date.now()) return false;
    try {
      if (!allowed[mode].some(k=>form.elements[k].value && form.elements[k].value!==baseValues[k])) {
        localStorage.removeItem(key());
        expires = 0;
        deleteButton.hidden = true;
        saveResult.textContent = "No order choices saved.";
        return false;
      }
      const values = Object.fromEntries(allowed[mode].map(k=>[k,form.elements[k].value]));
      localStorage.setItem(key(),JSON.stringify({expires,values}));
      deleteButton.hidden = false;
      return true;
    } catch {
      expires = 0;
      deleteButton.hidden = true;
      saveResult.textContent = "This browser won’t save drafts. You can still copy your request.";
      return false;
    }
  };
  const deleteDraft = () => {
    try { localStorage.removeItem(key()); } catch { return false; }
    expires = 0;
    deleteButton.hidden = true;
    return true;
  };
  let review = null;
  const resetDraft = () => { review = null; draft.hidden = true; status.textContent = ""; };
  const modeFields = (initial = false, previous = mode) => {
    for (const group of form.querySelectorAll("[data-mode]")) {
      const enabled = group.dataset.mode.split(" ").includes(mode);
      group.hidden = !enabled;
      for (const control of group.querySelectorAll("input,select,textarea")) control.disabled = !enabled;
    }
    const oldFields = ["notes","art","org","reference", ...Object.keys(baseValues)];
    if (!initial) for (const k of oldFields) {
      if (previous !== "reorder" && mode !== "reorder" && ["org","zip","cut","handoff"].includes(k)) continue;
      form.elements[k].value = baseValues[k] ?? "";
    }
    readDraft();
    deleteButton.hidden = !expires;
    saveResult.textContent = expires ? "Order choices restored from this device." : "";
    resetDraft();
  };
  form.querySelector('input[value="' + mode + '"]').checked = true;
  modeFields(true);
  for (const k of ["goal","cut","custom","handoff"]) selectValue(form.elements[k],params.get(k));
  saveButton.addEventListener("click", () => {
    expires = Date.now() + deadline;
    if (writeDraft()) saveResult.textContent = "Order choices saved on this device. Nothing was sent.";
  });
  deleteButton.addEventListener("click", () => {
    saveResult.textContent = deleteDraft() ? "Saved draft deleted. Nothing was sent." : "Couldn’t remove the saved draft in this browser.";
  });
  const art = form.elements.art;
  art.addEventListener("input", () => art.setCustomValidity(""));
  form.addEventListener("input", ev => {
    resetDraft();
    if (ev.target.name === "type") return;
    if (allowed[mode].includes(ev.target.name) && expires) writeDraft();
    if (ev.isTrusted && !started.has(mode)) { started.add(mode); metric("start"); }
  });
  form.addEventListener("change", ev => {
    if (ev.target.name === "type") { const previous = mode; mode = ev.target.value; modeFields(false,previous); metric("choose"); }
  });
  metric("view");
  const option = (name) => form.elements[name].selectedOptions[0].textContent;
  const val = (name) => (form.elements[name].value || "").trim();
  form.addEventListener("submit", ev => {
    ev.preventDefault();
    if (mode === "event" && val("art")) {
      let safe = false;
      try { const u = new URL(val("art")); safe = (u.protocol === "https:" || u.protocol === "http:") && !u.username && !u.password; } catch {}
      if (!safe) { art.setCustomValidity("Use a public web link beginning with https:// or http://."); art.reportValidity(); return; }
    }
    const org = val("org");
    const subject = {trade:"Craft ice trade inquiry",event:"Custom or event ice inquiry",reorder:"Repeat craft ice order request"}[mode];
    const lines = ["Hi On The Rocks Ice,", ""];
    if (mode === "reorder") {
      lines.push("I’d like to reorder under our existing arrangement.", "", "Previous order or quote: " + val("reference"), "Quantity: " + (val("reorder_count") ? val("reorder_count") + " pieces" : "same as last order"));
      if (val("wanted")) lines.push("Needed by: " + val("wanted"));
    } else {
      lines.push(mode === "trade" ? "I’m planning an order for a beverage program." : "I’d like to ask about ice for an event.", "");
      if (org) lines.push("Business or event: " + org);
      lines.push("Receiving ZIP: " + val("zip"), "Ice cut: " + option("cut"), "Fulfillment: " + option("handoff"));
      if (mode === "trade") lines.push("Request: " + option("goal"), val("weekly") ? "Estimated pieces per week: " + val("weekly") : "Estimated pieces per week: to discuss");
      else {
        lines.push("Event date: " + val("date"), val("count") ? "Estimated pieces: " + val("count") : "Estimated pieces: to discuss","Customization: " + option("custom"));
        if (val("art")) lines.push("Artwork reference: " + val("art"));
      }
    }
    if (val("notes")) lines.push("Additional details: " + val("notes"));
    lines.push("", mode === "reorder" ? "Please confirm whether you can fill this reorder and when." : "Could you confirm availability, minimums, estimated pricing, and timing?", "", "Thanks!");
    const body = lines.join("\n");
    draftText.value = body;
    review = {action:"submit",id:globalThis.crypto?.randomUUID?.(),mode,email:val("reply_email"),body,source:refSource};
    const subjectLink = "mailto:info@ontherocksicellc.com?subject=" + encodeURIComponent(subject);
    const mailWithBody = subjectLink + "&body=" + encodeURIComponent(body);
    const longDraft = mailWithBody.length > 1800;
    openMail.href = longDraft ? subjectLink : mailWithBody;
    openMail.textContent = longDraft ? "Open blank email" : "Open in email";
    draftState.textContent = endpoint ? "Nothing has been sent. Review the details, then choose Send request." : "Nothing has been sent. Open your mail app or copy the draft into your own email.";
    status.textContent = longDraft ? "Long draft: if you use your mail app, copy the full text and paste it into the email." : "";
    sendRequest.hidden = !endpoint;
    draft.hidden = false;
    document.querySelector("#draft-title").focus();
  });
  sendRequest.addEventListener("click", async () => {
    if (!endpoint || !review) return;
    const submitted = review;
    sendRequest.disabled = true;
    status.textContent = "Sending…";
    try {
      const r = await post(submitted);
      if (!r.ok || (await r.json()).status !== "accepted") throw Error();
      if (review?.id === submitted.id) {
        review = null;
        sendRequest.hidden = true;
        openMail.hidden = true;
        deleteDraft();
        draftState.textContent = "Request received. This is not an order confirmation.";
        status.textContent = "";
      }
    } catch { if (review?.id === submitted.id) status.textContent = "Couldn’t confirm delivery. Try again, or use your email app."; }
    finally { sendRequest.disabled = false; }
  });
  form.addEventListener("submit",()=>{openMail.hidden=false;});
  document.querySelector("#copy-draft").addEventListener("click", async () => {
    try {
      if (!navigator.clipboard) throw Error("Clipboard unavailable");
      await navigator.clipboard.writeText(draftText.value);
      status.textContent = "Draft copied.";
    } catch {
      draftText.focus();
      draftText.select();
      status.textContent = "Draft selected. Copy it using your device’s Copy command.";
    }
  });
})();
