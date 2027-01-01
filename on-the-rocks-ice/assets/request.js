(() => {
  "use strict";

  const form = document.querySelector("#request-form");
  if (!form) return;
  form.hidden = false;

  const mixes = new Map();
  const modes = ["trade", "event", "reorder"];
  const params = new URLSearchParams(location.search);
  const draft = document.querySelector("#draft");
  const draftText = document.querySelector("#draft-text");
  const draftState = document.querySelector("#draft-state");
  const openMail = document.querySelector("#open-mail");
  const status = document.querySelector("#copy-result");
  const saveButton = document.querySelector("#save-order");
  const deleteButton = document.querySelector("#discard-order");
  const saveResult = document.querySelector("#save-result");

  const now = new Date();
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("-");
  for (const el of [form.elements.date, form.elements.wanted]) el.min = today;

  const allowed = {
    trade: [
      "goal",
      "weekly",
      "locations",
      "receiving_day",
      "frequency",
      "cut",
      "handoff",
      "glass_width",
      "glass_depth",
    ],
    event: [
      "date",
      "guest_count",
      "specialty_drinks",
      "count",
      "cut",
      "handoff",
      "glass_width",
      "glass_depth",
      "custom",
    ],
    reorder: ["reorder_count", "wanted"],
  };
  const limits = {
    weekly: [1, 100000],
    locations: [1, 100],
    guest_count: [1, 100000],
    count: [1, 100000],
    reorder_count: [1, 100000],
    glass_width: [0.25, 12],
    glass_depth: [0.25, 18],
  };
  const choices = {
    goal: ["first", "sample", "standing", "multi"],
    cut: ["unsure", "cube", "sphere", "spear", "custom"],
    handoff: ["delivery", "pickup", "either"],
    custom: ["none", "logo", "shape", "both"],
  };
  const selectValue = (input, value) => {
    if (
      value &&
      Array.from(input.options).some((option) => option.value === value)
    )
      input.value = value;
  };
  const boundedNumber = (name, raw) => {
    if (raw === null || raw === "") return "";
    const number = Number(raw);
    const [minimum, maximum] = limits[name] || [-Infinity, Infinity];
    return Number.isFinite(number) && number >= minimum && number <= maximum
      ? String(number)
      : "";
  };

  let mode = modes.includes(params.get("type")) ? params.get("type") : "trade";
  let review = null;
  let localArtwork = null;
  const storageKey = (selectedMode) =>
    "on-the-rocks-ice:quote:v3:" + selectedMode;
  const loadedModes = new Set();
  const deadline = 24 * 60 * 60 * 1000;
  let expires = 0;
  const restoreSaved = (selectedMode) => {
    if (loadedModes.has(selectedMode)) return;
    loadedModes.add(selectedMode);
    try {
      const raw = localStorage.getItem(storageKey(selectedMode));
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (
        !Number.isFinite(saved.expires) ||
        saved.expires <= Date.now() ||
        saved.expires > Date.now() + deadline ||
        !saved.values
      ) {
        localStorage.removeItem(storageKey(selectedMode));
        return;
      }
      expires = saved.expires;
      const storedMix = iceCatalog.readMix(saved.mix);
      if (
        storedMix &&
        Number(saved.values[selectedMode === "event" ? "count" : "weekly"]) ===
          storedMix.reduce((n, x) => n + x, 0) &&
        selectedMode !== "reorder" &&
        !(
          params.get("type") === selectedMode &&
          ["mix", "weekly", "count", "cut", "sketch"].some((k) => params.has(k))
        )
      )
        mixes.set(selectedMode, storedMix);
      for (const name of allowed[selectedMode]) {
        const input = form.elements[name];
        const value = saved.values[name];
        if (!input || typeof value !== "string" || value.length > 48) continue;
        if (input.type === "date" && value < today) continue;
        if (input.tagName === "SELECT") selectValue(input, value);
        else input.value = value;
      }
      deleteButton.hidden = false;
      saveResult.textContent =
        "Saved non-contact details restored from this device.";
    } catch {}
  };
  const writeSaved = () => {
    try {
      const values = Object.fromEntries(
        allowed[mode].map((name) => [name, form.elements[name]?.value || ""]),
      );
      expires = Date.now() + deadline;
      localStorage.setItem(
        storageKey(mode),
        JSON.stringify({
          expires,
          values,
          mix: activeMix() ? mixes.get(mode).join("-") : null,
        }),
      );
      deleteButton.hidden = false;
      saveResult.textContent =
        "Non-contact details saved on this device for 24 hours. Nothing was sent.";
    } catch {
      saveResult.textContent =
        "This browser could not save the details. You can still review and copy the request.";
    }
  };
  const deleteSaved = () => {
    try {
      localStorage.removeItem(storageKey(mode));
      expires = 0;
      deleteButton.hidden = true;
      saveResult.textContent = "Saved details deleted. Nothing was sent.";
    } catch {
      saveResult.textContent =
        "The saved details could not be deleted in this browser.";
    }
  };

  const direct = document.querySelector("#send-direct"),
    consent = document.querySelector("#direct-consent"),
    receipt = document.querySelector("#receipt"),
    directPanel = document.querySelector("#direct-panel"),
    mailChoices = document.querySelector("#email-options"),
    recipient = () => window.icePublished?.business.email || "info@ontherocksicellc.com";
  let sending=false, lastReceipt=null, frozen=null;
  const resetReview = () => {
    if (sending) return;
    frozen=null;
    direct.disabled=consent.checked=false;
    directPanel.hidden=false;
    mailChoices.hidden=false;
    receipt.textContent="";
    receipt.hidden=true;
    document.querySelector("#draft-title").textContent="Your request is ready.";
    document.querySelector(".request-steps").removeAttribute("data-reviewed");
    review = null;
    draft.hidden = true;
    status.textContent = "";
  };
  // Preserve edits to shared inputs independently when comparing two requests in the same tab.
  const drafts = new Map();
  const shared = [
    "org",
    "cut",
    "handoff",
    "glass_width",
    "glass_depth",
    "notes",
  ];
  let lastMode;
  const setMode = (selectedMode) => {
    if (lastMode && lastMode !== "reorder")
      drafts.set(
        lastMode,
        shared.map((name) => form.elements[name].value),
      );
    if (lastMode && !drafts.has(selectedMode) && selectedMode !== "reorder") {
      for (const name of shared) {
        const field = form.elements[name];
        if (field.tagName === "SELECT") field.selectedIndex = 0;
        else field.value = field.defaultValue;
      }
    }
    if (drafts.has(selectedMode))
      shared.forEach(
        (name, i) => (form.elements[name].value = drafts.get(selectedMode)[i]),
      );
    lastMode = selectedMode;
    mode = selectedMode;
    saveResult.textContent = "";
    deleteButton.hidden = true;
    try {
      const saved = JSON.parse(
        localStorage.getItem(storageKey(mode)) || "null",
      );
      if (saved?.expires > Date.now()) deleteButton.hidden = false;
    } catch {}
    restoreSaved(mode);
    for (const group of form.querySelectorAll("[data-mode]")) {
      const enabled = group.dataset.mode.split(" ").includes(mode);
      group.hidden = !enabled;
      for (const input of group.querySelectorAll("input, select, textarea"))
        input.disabled = !enabled;
    }
    form.querySelector('input[name="type"][value="' + mode + '"]').checked =
      true;
    resetReview();
  };
  setMode(mode);

  for (const name of ["goal", "cut", "custom"]) {
    const value = params.get(name);
    if (choices[name].includes(value)) selectValue(form.elements[name], value);
  }
  const syncSchedule = () => {
    const { goal, frequency } = form.elements;
    if (goal.value === "standing" && frequency.value === "one-time")
      frequency.value = "weekly";
    frequency.querySelector('option[value="one-time"]').disabled =
      goal.value === "standing";
  };
  syncSchedule();
  form.elements.goal.addEventListener("change", () => {
    syncSchedule();
    if (
      form.elements.goal.value === "standing" ||
      form.elements.frequency.value !== "one-time"
    ) {
      document.querySelector("#trade-options").open = true;
    }
  });
  for (const name of ["count", "weekly", "glass_width", "glass_depth"]) {
    const value = boundedNumber(
      name,
      params.get(
        name === "glass_width"
          ? "width"
          : name === "glass_depth"
            ? "depth"
            : name,
      ),
    );
    if (value) form.elements[name].value = value;
  }
  if (mode === "event" && params.get("sketch") === "1") {
    try {
      const item = JSON.parse(sessionStorage.getItem("otr:mark") || "null");
      sessionStorage.removeItem("otr:mark");
      if (
        item &&
        item.until > Date.now() &&
        /^[A-Z0-9&]{1,3}$/.test(item.mark)
      ) {
        form.elements.initials.value = item.mark;
        form.elements.letter_style.value =
          item.style === "modern"
            ? "Modern"
            : item.style === "serif"
              ? "Serif"
              : "Condensed";
      }
    } catch {}
  }
  if (mode === "event" && params.has("guests"))
    form.elements.guest_count.value = boundedNumber(
      "guest_count",
      params.get("guests"),
    );
  if (mode === "event" && params.has("drinks"))
    form.elements.specialty_drinks.value = boundedNumber(
      "count",
      params.get("drinks"),
    );

  form.addEventListener("change", (event) => {
    if (event.target.name === "type") {
      setMode(event.target.value);
      syncSchedule();
    } else resetReview();
  });
  form.addEventListener("input", (event) => {
    if (event.target.name !== "type") resetReview();
  });
  saveButton.addEventListener("click", writeSaved);
  deleteButton.addEventListener("click", deleteSaved);

  const artInput = document.querySelector("#art-file");
  const artPreview = document.querySelector("#art-preview");
  const artImage = artPreview.querySelector("img");
  const artworkNote = document.querySelector("#art-note");
  const blobDataUrl = (blob) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  const canvasBlob = (canvas, type, quality) =>
    new Promise((resolve) => canvas.toBlob(resolve, type, quality));
  const prepareArtwork = async (file) => {
    if (
      !file ||
      !["image/png", "image/jpeg"].includes(file.type) ||
      file.size > 8 * 1024 * 1024
    )
      throw Error("Use a PNG or JPEG no larger than 8 MB.");
    let bitmap;
    if (typeof createImageBitmap === "function")
      bitmap = await createImageBitmap(file);
    else {
      bitmap = new Image();
      bitmap.src = await blobDataUrl(file);
      await bitmap.decode();
    }
    const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    canvas
      .getContext("2d", { alpha: file.type === "image/png" })
      .drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    let blob =
      file.type === "image/png" ? await canvasBlob(canvas, "image/png") : null;
    if (!blob || blob.size > 1024 * 1024) {
      const ctx = canvas.getContext("2d");
      ctx.globalCompositeOperation = "destination-over";
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (const quality of [0.9, 0.8, 0.7, 0.6, 0.5]) {
        blob = await canvasBlob(canvas, "image/jpeg", quality);
        if (blob && blob.size <= 1024 * 1024) break;
      }
    }
    if (!blob || blob.size > 1024 * 1024)
      throw Error("The preview could not be reduced below 1 MB.");
    return blobDataUrl(blob);
  };
  artInput.addEventListener("change", async () => {
    localArtwork = null;
    artPreview.hidden = true;
    artworkNote.textContent = "";
    try {
      if (!artInput.files[0]) return;
      const selected = artInput.files[0];
      const prepared = await prepareArtwork(selected);
      if (artInput.files[0] !== selected) return;
      localArtwork = prepared;
      resetReview();
      artImage.src = localArtwork;
      artPreview.hidden = false;
      artworkNote.textContent =
        "Preview ready. Send it with your request or save it in the email file.";
    } catch (error) {
      artInput.value = "";
      artworkNote.textContent = error.message;
    }
  });
  document.querySelector("#remove-art").addEventListener("click", () => {
    localArtwork = null;
    artInput.value = "";
    resetReview();
    artImage.src = "assets/mark.svg";
    artPreview.hidden = true;
    artworkNote.textContent = "Preview removed.";
  });
  document.querySelector("#download-art").addEventListener("click", () => {
    if (!localArtwork) return;
    const link = document.createElement("a");
    link.href = localArtwork;
    link.download =
      "on-the-rocks-artwork-preview." +
      (localArtwork.startsWith("data:image/png") ? "png" : "jpg");
    link.click();
    artworkNote.textContent =
      "Clean copy downloaded. Attach it manually before you send the company email.";
  });

  const value = (name) => (form.elements[name]?.value || "").trim();
  const option = (name) =>
    form.elements[name]?.selectedOptions[0]?.textContent || "";
  const add = (lines, label, content) => {
    if (content) lines.push(label + ": " + content);
  };
  const buildRequest = () => {
    const subject = {
      trade: "Cocktail ice trade quote request",
      event: "Event or custom ice quote request",
      reorder: "Repeat cocktail ice order request",
    }[mode];
    const lines = ["Hi On The Rocks Ice,", ""];
    if (mode === "reorder") {
      lines.push("I’d like to repeat a previous order.", "");
      add(lines, "Name", value("reorder_name"));
      add(lines, "Reply email", value("reorder_email"));
      add(lines, "Previous order or quote", value("reference"));
      add(lines, "Pieces", value("reorder_count") || "Same quantity as before");
      add(lines, "Needed by", value("wanted") || "To discuss");
      add(lines, "Changes", value("reorder_changes"));
      lines.push(
        "",
        "Please confirm whether you can fill this reorder and the available timing.",
      );
    } else {
      lines.push(
        mode === "trade"
          ? "I’m requesting a quote for a beverage program."
          : "I’m requesting a quote for an event.",
        "",
      );
      add(lines, "Name", value("contact_name"));
      add(lines, "Reply email", value("reply_email"));
      add(lines, "Phone", value("phone"));
      add(
        lines,
        mode === "trade" ? "Business" : "Event or brand",
        value("org"),
      );
      if (mode === "trade") {
        add(lines, "Request", option("goal"));
        add(lines, "Receiving ZIP", value("zip"));
        add(
          lines,
          "Estimated pieces per week",
          value("weekly") || "To discuss",
        );
        add(lines, "Locations", value("locations"));
        add(
          lines,
          "Preferred receiving day",
          option("receiving_day") || "Flexible",
        );
        add(lines, "Supply frequency", option("frequency"));
        add(lines, "Storage or handoff notes", value("storage"));
      } else {
        add(lines, "Event date", value("date"));
        add(lines, "Venue ZIP", value("event_zip"));
        add(lines, "Venue", value("venue"));
        add(lines, "Receiving window", value("receiving_window"));
        add(lines, "Guests", value("guest_count"));
        add(lines, "Drinks using specialty ice", value("specialty_drinks"));
        add(
          lines,
          "Estimated pieces including any extra",
          value("count") || "Help me estimate",
        );
      }
      if (activeMix()) add(lines, "Ice mix", mixLine());
      else add(lines, "Ice cut", option("cut"));
      add(lines, "Fulfillment", option("handoff"));
      if (value("glass_width") || value("glass_depth"))
        add(
          lines,
          "Inside glass measurements",
          (value("glass_width") || "?") +
            "″ wide × " +
            (value("glass_depth") || "?") +
            "″ deep",
        );
      if (mode === "event") {
        add(lines, "Customization", option("custom"));
        add(lines, "Initials or short mark", value("initials"));
        if (value("initials"))
          add(lines, "Preferred letter style", value("letter_style"));
        add(lines, "Public artwork link", value("art"));
        if (localArtwork) lines.push("Artwork preview available on request.");
      }
      add(lines, "Additional details", value("notes"));
      lines.push(
        "",
        "Could you confirm availability, minimums, estimated pricing, timing, and the next step?",
      );
    }
    lines.push("", "Thanks!");
    return { subject, body: lines.join("\n") };
  };
  form.addEventListener(
    "invalid",
    (e) => {
      const parent = e.target.closest("details");
      if (parent) parent.open = true;
    },
    true,
  );
  const activeMix = () => mixes.has(mode);
  const mixLine = () =>
    mixes
      .get(mode)
      .map((qty, i) => (qty ? qty + " × " + iceCatalog.products[i].name : ""))
      .filter(Boolean)
      .join(", ");
  const mixTotal = () => mixes.get(mode).reduce((total, n) => total + n, 0);
  const amount = () =>
    form.elements[
      mode === "trade" ? "weekly" : mode === "event" ? "count" : "reorder_count"
    ];
  const liveUpdate = () => {
    const { handoff, zip, event_zip, cut } = form.elements;
    zip.required = event_zip.required = handoff.value === "delivery";
    for (const elem of [zip, event_zip]) {
      const hint = document.querySelector('label[for="' + elem.id + '"] span');
      if (hint)
        hint.textContent = elem.required
          ? "(required for delivery)"
          : "(optional)";
    }
    if (activeMix() || mode === "reorder" || cut.value !== "unsure")
      document.querySelector("#mix-alert").textContent = "";
    document.querySelector("#mix").hidden = !activeMix();
    if (activeMix())
      document.querySelector("#mix-copy").textContent =
        "Mix from your ice list · " + mixLine();
    cut.parentElement.hidden = activeMix();
    document
      .querySelector("#ice-fields")
      .classList.toggle("is-mixed", activeMix());
    document.querySelector("#build-mix").hidden = activeMix();
    document.querySelector("#apply-list").hidden = mode === "reorder";
    for (const a of document.querySelectorAll("#bag [data-bulk]"))
      a.hidden = a.dataset.bulk === mode && mode === "event";
    document.querySelector("#apply-list").textContent =
      "Apply to current request";
    document.querySelector("#ice-hint").textContent = activeMix()
      ? "Adjust individual counts in your ice list."
      : "Choose a cut, mix several, or ask for a recommendation.";
    cut.disabled = mode === "reorder" || !!activeMix();
    document.querySelector("#summary-title").textContent =
      mode === "trade"
        ? "Bar or restaurant"
        : mode === "event"
          ? "Event or brand"
          : "Repeat order";
    const facts =
      mode === "reorder"
        ? [
            value("reference") ? "Prior order referenced" : "Add a reference",
            value("wanted"),
          ]
        : [
            mode === "trade"
              ? option("goal")
              : value("date") || "Date to discuss",
            activeMix() ? mixLine() : option("cut"),
            option("handoff"),
            mode === "event" ? option("custom") : option("frequency"),
          ];
    if (+amount().value > 0)
      facts.unshift(
        amount().value + (mode === "trade" ? " pieces / week" : " pieces"),
      );
    document.querySelector("#summary-body").replaceChildren(
      ...facts.filter(Boolean).map((t) => {
        const row = document.createElement("div");
        row.textContent = t;
        return row;
      }),
    );
  };
  function removeMix() {
    mixes.delete(mode);
    form.elements.cut.value = "unsure";
    resetReview();
    liveUpdate();
  }
  document.querySelector("#detach").addEventListener("click", () => {
    removeMix();
    form.elements.cut.focus();
  });
  for (const id of ["edit-mix", "build-mix"])
    document.getElementById(id).addEventListener("click", () => {
      document.dispatchEvent(
        new CustomEvent("ice:edit", { detail: mixes.get(mode) }),
      );
    });
  document.addEventListener("ice:apply", (e) => {
    if (mode === "reorder") return;
    mixes.set(mode, e.detail);
    amount().value = mixTotal();
    resetReview();
    liveUpdate();
    document.getElementById("edit-mix").focus();
    document.getElementById("mix").scrollIntoView({ block: "center" });
  });
  form.addEventListener("input", (e) => {
    if (
      activeMix() &&
      e.target === amount() &&
      +amount().value !== mixTotal()
    ) {
      removeMix();
      document.querySelector("#mix-alert").textContent =
        "New total entered. Choose a cut or rebuild the mix below.";
      saveResult.textContent =
        "The total changed, so the original mix was removed. Choose a cut or describe the new mix in the notes.";
    }
    liveUpdate();
  });
  form.addEventListener("change", liveUpdate);
  window.addEventListener("pageshow", liveUpdate);
  document.addEventListener("DOMContentLoaded", () => {
    const mix =
      mode !== "reorder" ? iceCatalog.readMix(params.get("mix")) : null;
    if (mix) {
      mixes.set(mode, mix);
      amount().value = mixTotal();
      form.elements.cut.value = "unsure";
      if (mode === "trade") {
        form.elements.goal.value = "standing";
        syncSchedule();
      }
      form.elements.handoff.value = "pickup";
    }
    for (const [name, shouldOpen] of Object.entries({
      glass: value("glass_width") || value("glass_depth"),
      event: value("guest_count") || value("specialty_drinks"),
      trade: value("goal") === "standing" || value("frequency") !== "one-time",
      art: value("custom") !== "none" || value("initials"),
    })) {
      const section = document.getElementById(name + "-options");
      if (section && shouldOpen) section.open = true;
    }
    liveUpdate();
  });
  const exportPayload = () => ({
    id: review.id,
    format: "otr-2",
    mix: activeMix() ? [...mixes.get(mode)] : null,
    name: mode === "reorder" ? value("reorder_name") : value("contact_name"),
    email: mode === "reorder" ? value("reorder_email") : value("reply_email"),
    phone: mode === "reorder" ? "" : value("phone"),
    mode,
    body: review.body,
    cut: mode === "reorder" || activeMix() ? "unsure" : value("cut"),
    quantity:
      Number(
        value(
          mode === "trade"
            ? "weekly"
            : mode === "event"
              ? "count"
              : "reorder_count",
        ),
      ) || null,
    date: value(mode === "event" ? "date" : mode === "reorder" ? "wanted" : ""),
    artwork: mode === "event" ? localArtwork : null,
  });

  form.addEventListener(
    "invalid",
    (e) => {
      const group = e.target.closest("details");
      if (group) group.open = true;
      e.target.setAttribute("aria-invalid", "true");
    },
    true,
  );
  form.addEventListener("input", (e) =>
    e.target.removeAttribute("aria-invalid"),
  );
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    if (mode === "event" && artInput.files.length && !localArtwork) {
      artworkNote.textContent =
        "The image is still processing. Review again when the preview is ready.";
      artInput.focus();
      return;
    }
    if (sending) return;
    resetReview();
    const built = buildRequest();
    document
      .querySelector(".request-steps")
      .setAttribute("data-reviewed", "true");
    review = {
      id: lastReceipt && lastReceipt.body===built.body && lastReceipt.art===(mode==="event"?localArtwork:null)
        ? lastReceipt.id : globalThis.crypto?.randomUUID?.() || String(Date.now()),
      ...built,
    };
    built.body = built.body.replace(
      "Hi On The Rocks Ice,",
      "Hi On The Rocks Ice,\n\nRequest ID: " + review.id,
    );
    review.original=review.body;
    review.body = built.body;
    frozen = {...exportPayload(), consent:true, website:""};
    document.querySelector("#include-art").textContent=frozen.artwork?" and the attached artwork preview":"";
    document.querySelector("#send-direct").textContent="Send to order desk";
    draftText.value = built.body;
    const subjectOnly =
      "mailto:"+recipient()+"?subject=" +
      encodeURIComponent(built.subject);
    const fullMail = subjectOnly + "&body=" + encodeURIComponent(built.body);
    const isLong = fullMail.length > 1800;
    openMail.href = isLong ? subjectOnly : fullMail;
    openMail.textContent = isLong ? "Open blank email" : "Open in email";
    status.textContent = isLong
      ? "For a long request, save the full email file or copy the text into a blank email."
      : "";
    draftState.textContent =
      "Check your request, then send it directly or use email. Nothing has been sent yet.";
    if (localArtwork && mode==="event")
      draftState.textContent+=" The direct request includes your artwork preview. For email, save the file with artwork or attach it manually.";
    document.querySelector("#save-email").textContent =
      mode === "event" && localArtwork
        ? "Save email with artwork"
        : "Save email file";
    draft.hidden = false;
    if (lastReceipt?.id===review.id) showReceipt(lastReceipt.reference);

    const title = document.querySelector("#draft-title");
    title.focus({ preventScroll: true });
    title.scrollIntoView({ block: "start" });
  });
  function showReceipt(reference){
    document.querySelector("#draft-title").textContent="Request received.";
    draftState.textContent="On The Rocks Ice will review pricing, availability and timing. This is not an order confirmation. No payment has been taken.";
    directPanel.hidden=true;
    mailChoices.hidden=true;
    receipt.hidden=false;
    receipt.className="received";
    receipt.textContent="Your reference is "+reference+". Keep it for follow-up. You don’t need to email this request.";
    receipt.focus();
  }
  direct.addEventListener("click", async () => {
    if (sending || !review || !frozen) return;
    if (!consent.reportValidity()) return;
    const submission = {...frozen,website:document.querySelector("#company-url").value};
    const submitted=review;
    sending=true; direct.disabled=true; consent.disabled=true; form.inert=true; mailChoices.inert=true;
    direct.textContent="Sending…";
    receipt.className="";receipt.hidden=false;receipt.textContent="Waiting for the order desk…";
    const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),25000);
    try {
      const response=await fetch("https://on-the-rocks-ice-portal.cmcnosky.chatgpt.site/api/requests",{
        method:"POST", credentials:"omit", redirect:"error", referrerPolicy:"no-referrer",
        headers:{"Content-Type":"application/json"},body:JSON.stringify(submission),
        signal:controller.signal
      });
      const data=await response.json();
      if (!response.ok || data.status!=="received" || !/^ICE-[0-9A-F]{16}$/.test(data.reference)){
        throw new Error(response.status===429?"limited":"unconfirmed");
      }
      lastReceipt={id:submitted.id,body:submitted.original,art:submission.artwork,reference:data.reference};
      showReceipt(data.reference);
    }catch(e){
      receipt.className="retry";
      receipt.textContent=e.message==="limited" ? "Please wait ten minutes or use the email option below." :
        "Receipt couldn’t be confirmed. Retry here using the same reference or send the reviewed details by email.";
      receipt.focus();direct.textContent="Retry request";
    }finally{
      clearTimeout(timer);sending=false;direct.disabled=false;consent.disabled=false;form.inert=false;mailChoices.inert=false;
    }
  });
  document.querySelector("#edit-request").addEventListener("click", () => {
    resetReview();
    document.querySelector("#review-request").focus();
  });
  document.querySelector("#copy-draft").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(draftText.value);
      status.textContent = "Request copied.";
    } catch {
      draftText.focus();
      draftText.select();
      status.textContent = "Request selected. Use your device’s Copy command.";
    }
  });
  document.querySelector("#save-email").addEventListener("click", () => {
    if (!review) return;
    const crlf = "\r\n",
      separator = "otr_" + review.id.replace(/[^a-zA-Z0-9]/g, "");
    const wrap = (s) => s.match(/.{1,76}/g).join(crlf);
    const encode = (t) =>
      wrap(
        btoa(
          Array.from(new TextEncoder().encode(t), (byte) =>
            String.fromCharCode(byte),
          ).join(""),
        ),
      );
    const art = mode === "event" && localArtwork;
    const body = art
      ? review.body.replace(
          "Artwork preview available on request.",
          "I have included a preview of my artwork.",
        )
      : review.body;
    const rows = [
      "X-Unsent: 1",
      "To: "+recipient(),
      "Subject: " + review.subject,
      "MIME-Version: 1.0",
      'Content-Type: multipart/mixed; boundary="' + separator + '"',
      "",
      "--" + separator,
      "Content-Type: text/plain; charset=utf-8",
      "Content-Transfer-Encoding: base64",
      "",
      encode(body.replaceAll("\n", crlf)),
    ];
    if (art) {
      const png = art.startsWith("data:image/png"),
        name = "artwork." + (png ? "png" : "jpg");
      rows.push(
        "--" + separator,
        "Content-Type: image/" +
          (png ? "png" : "jpeg") +
          '; name="' +
          name +
          '"',
        'Content-Disposition: attachment; filename="' + name + '"',
        "Content-Transfer-Encoding: base64",
        "",
        wrap(art.split(",")[1]),
      );
    }
    rows.push("--" + separator + "--", "");
    window.iceDownload(
      new Blob([rows.join(crlf)], { type: "message/rfc822" }),
      "On the Rocks Ice - Draft.eml",
    );
    status.textContent =
      "Email file prepared. Open it in a compatible mail app and review before sending. Nothing has been sent.";
  });
  document.querySelector("#download-request").addEventListener("click", () => {
    if (!review) return;
    const blob = new Blob([JSON.stringify(exportPayload(), null, 2) + "\n"], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "on-the-rocks-ice-request.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 0);
    status.textContent = "Request downloaded. Downloading does not send it.";
  });
})();
