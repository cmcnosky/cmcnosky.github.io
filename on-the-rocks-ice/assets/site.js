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
  const draft = document.querySelector("#draft");
  const draftText = document.querySelector("#draft-text");
  const openMail = document.querySelector("#open-mail");
  const status = document.querySelector("#copy-result");
  const date = document.querySelector("#date");
  const now = new Date();
  date.min = [now.getFullYear(), String(now.getMonth()+1).padStart(2,"0"), String(now.getDate()).padStart(2,"0")].join("-");
  let mode = params.get("type") === "event" ? "event" : "trade";
  form.querySelector('input[value="' + mode + '"]').checked = true;
  selectValue(form.elements.goal, params.get("goal"));
  selectValue(form.elements.cut, params.get("cut"));
  selectValue(form.elements.custom, params.get("custom"));
  selectValue(form.elements.handoff, params.get("handoff"));
  const resetDraft = () => { draft.hidden = true; status.textContent = ""; };
  const modeFields = () => {
    for (const group of form.querySelectorAll("[data-mode]")) {
      const enabled = group.dataset.mode === mode;
      group.hidden = !enabled;
      for (const control of group.querySelectorAll("input,select,textarea")) control.disabled = !enabled;
    }
    resetDraft();
  };
  modeFields();
  const art = form.elements.art;
  art.addEventListener("input", () => art.setCustomValidity(""));
  form.addEventListener("input", resetDraft);
  form.addEventListener("change", (ev) => {
    if (ev.target.name === "type") { mode = ev.target.value; modeFields(); }
  });
  const option = (name) => form.elements[name].selectedOptions[0].textContent;
  const val = (name) => (form.elements[name].value || "").trim();
  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    if (mode === "event" && val("art")) {
      let safe = false;
      try { const u = new URL(val("art")); safe = (u.protocol === "https:" || u.protocol === "http:") && !u.username && !u.password; } catch {}
      if (!safe) { art.setCustomValidity("Use a public web link beginning with https:// or http://."); art.reportValidity(); return; }
    }
    const org = val("org");
    const subject = mode === "trade" ? "Craft ice trade inquiry" : "Custom or event ice inquiry";
    const lines = ["Hi On The Rocks Ice,", "", mode === "trade" ? "I’m planning an order for a beverage program." : "I’d like to ask about ice for an event.", "", org ? "Business or event: " + org : "", "Receiving ZIP: " + val("zip"), "Ice cut: " + option("cut"), "Fulfillment: " + option("handoff")];
    if (mode === "trade") {
      lines.push("Request: " + option("goal"),val("weekly") ? "Estimated pieces per week: " + val("weekly") : "Estimated pieces per week: to discuss");
    } else {
      lines.push("Event date: " + val("date"),val("count") ? "Estimated pieces: " + val("count") : "Estimated pieces: to discuss","Customization: " + option("custom"));
      if (val("art")) lines.push("Artwork reference: " + val("art"));
    }
    if (val("notes")) lines.push("Additional details: " + val("notes"));
    lines.push("", "Could you confirm availability, minimums, estimated pricing, and timing?", "", "Thanks!");
    const body = lines.filter((line,i) => line || i !== 4).join("\n");
    draftText.value = body;
    const subjectLink = "mailto:info@ontherocksicellc.com?subject=" + encodeURIComponent(subject);
    const mailWithBody = subjectLink + "&body=" + encodeURIComponent(body);
    const longDraft = mailWithBody.length > 1800;
    openMail.href = longDraft ? subjectLink : mailWithBody;
    openMail.textContent = longDraft ? "Open blank email" : "Open in email";
    status.textContent = longDraft ? "Long draft: copy the full text and paste it into your email." : "";
    draft.hidden = false;
    document.querySelector("#draft-title").focus();
  });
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
