(() => {
  const $ = (s) => document.querySelector(s);
  const eventPage = !!$("#event-planner"),
    form = $(".planner"),
    fields = [...form.querySelectorAll("input,select")],
    cta = $(".planner-actions a");
  const breakdown = $("#breakdown"),
    copy = $("#copy-plan"),
    print = $("#print-plan"),
    note = $("#plan-status");
  const section = eventPage ? "event-estimator" : "weekly-estimator";
  const number = (n) => n.toLocaleString("en-US");
  function describe() {
    const invalid = !cta.hasAttribute("href");
    note.textContent = "";
    copy.disabled = print.disabled = invalid;
    const chart = $("#allocation");
    chart.hidden = invalid;
    if (invalid) {
      breakdown.textContent =
        "Check the highlighted fields. Enter a quantity that gives 1 to 100,000 pieces.";
      return;
    }
    const params = new URL(cta.href).searchParams;
    const drinks = eventPage
      ? +params.get("drinks")
      : Math.ceil(
          (form.elements.weekly_drinks.valueAsNumber *
            form.elements.share.valueAsNumber) /
            100,
        );
    const pieces = +(params.get("count") || params.get("weekly"));
    const extra = pieces - drinks;
    chart.querySelector("meter").max = pieces;
    chart.querySelector("meter").value = drinks;
    chart.querySelector("b").textContent = number(drinks) + " for service";
    chart.querySelector("strong").textContent = number(extra) + " extra";
    breakdown.textContent =
      number(drinks) +
      " specialty drinks + " +
      number(extra) +
      " extra pieces" +
      (eventPage ? "" : " per week");
    note.textContent = "";
  }
  form.addEventListener("input", describe);
  form.addEventListener("change", describe);
  function sync() {
    form.dispatchEvent(new Event("input"));
    if (eventPage)
      $("#event-cut").dispatchEvent(new Event("change", { bubbles: true }));
  }
  function restore() {
    const plan = new URLSearchParams(location.hash.split("?")[1] || "");
    if (
      !location.hash.startsWith("#" + section + "?") ||
      plan.get("plan") !== "1"
    )
      return;
    for (const field of fields) {
      const raw = plan.get(field.name),
        before = field.value;
      if (!raw || raw.length > 12) continue;
      field.value = raw;
      if (!field.value || !field.validity.valid) field.value = before;
    }
    sync();
    document.getElementById(section).scrollIntoView({ behavior: "instant" });
  }
  restore();
  describe();
  addEventListener("hashchange", restore);
  copy.addEventListener("click", () => {
    const url = new URL($("[rel=canonical]").href);
    const opts = new URLSearchParams({ plan: "1" });
    for (const f of fields) opts.set(f.name, f.value);
    url.hash = section + "?" + opts;
    iceCopy(url.href, note, "Copied a link with the calculator settings only.");
  });
  print.addEventListener("click", () => window.print());
  $("#reset-plan").addEventListener("click", () => {
    form.reset();
    sync();
    delete form.dataset.edited;
    if (location.hash.includes("?plan="))
      history.replaceState(null, "", "#" + section);
  });
  if (!eventPage) return;
  const monogram = $("#monogram-form"),
    letters = $("#monogram-initials"),
    shape = $("#monogram-cut"),
    style = $("#monogram-style"),
    mark = $("#monogram-mark"),
    picture = $(".stamp-bg");
  const styleName = () =>
    style.value === "serif"
      ? 'Georgia, "Times New Roman", serif'
      : style.value === "modern"
        ? "Inter, sans-serif"
        : "Barlow,sans-serif";
  function render() {
    mark.classList.toggle("serif", style.value === "serif");
    const count = mark.textContent.length;
    mark.dataset.letters = count;
    mark.style.setProperty(
      "--size",
      count === 3 ? "15cqw" : count === 2 ? "19cqw" : "23cqw",
    );
    $("#monogram-note").textContent =
      letters.value && !/^[a-z0-9&]{1,3}$/i.test(letters.value)
        ? "Only letters A–Z, digits, and & appear on the preview."
        : letters.value
          ? "Initials stay out of shared links."
          : "A&J is an example. Enter up to three letters, digits, or an ampersand.";
  }
  monogram.addEventListener("input", render);
  monogram.addEventListener("change", render);
  render();
  $(".link-studio").addEventListener("click", () => {
    form.dataset.edited = "1";
    if (form.elements.cut.value !== "custom")
      shape.value = form.elements.cut.value;
    monogram.dispatchEvent(new Event("input"));
  });
  $("#save-sketch").addEventListener("click", async () => {
    const save = $("#save-sketch");
    try {
      save.disabled = true;
      const c = document.createElement("canvas");
      c.width = 1080;
      c.height = 1190;
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#08152a";
      ctx.fillRect(0, 0, 1080, 1190);
      const cube = shape.value === "cube",
        spear = shape.value === "spear";
      if (cube) {
        picture.loading = "eager";
        await picture.decode();
        ctx.drawImage(picture, 0, 0, 1080, 1080);
      } else {
        const bg = ctx.createRadialGradient(490, 420, 10, 490, 420, 840);
        bg.addColorStop(0, "#284fcf");
        bg.addColorStop(1, "#08152a");
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, 1080, 1080);
      }
      await document.fonts.ready;
      ctx.save();
      ctx.translate(cube ? 526 : 540, cube ? 524 : 540);
      ctx.rotate(0.15);
      if (!cube) {
        const ice = ctx.createLinearGradient(-220, -340, 180, 330);
        ice.addColorStop(0, "#ebfbff");
        ice.addColorStop(0.47, "#829ddd");
        ice.addColorStop(0.84, "#c8dbff");
        ice.addColorStop(1, "#769ade");
        ctx.fillStyle = ice;
        ctx.lineWidth = 6;
        ctx.strokeStyle = "white";
        ctx.beginPath();
        if (spear) ctx.roundRect(-132, -450, 264, 900, 30);
        else ctx.arc(0, 0, 410, 0, 2 * Math.PI);
        ctx.fill();
        ctx.stroke();
      }
      const label = mark.textContent;
      const fontSize = spear
        ? 176
        : label.length === 3
          ? 162
          : label.length === 2
            ? 205
            : 248;
      ctx.font =
        (style.value === "serif" ? "400 " : "700 ") +
        fontSize +
        "px " +
        styleName();
      ctx.fillStyle = cube ? "#ffebc3" : "#0b1c38";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      if (cube) {
        ctx.shadowColor = "#400e0c";
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 5;
      }
      if (spear)
        [...label].forEach((l, i) =>
          ctx.fillText(l, 0, (i - (label.length - 1) / 2) * 204, 220),
        );
      else ctx.fillText(label, 0, 8, 486);
      ctx.restore();
      ctx.font = "700 50px Barlow, sans-serif";
      ctx.fillStyle = "#fff";
      ctx.fillText("ON THE ROCKS ICE", 42, 1116);
      ctx.font = "400 26px Inter, sans-serif";
      ctx.fillStyle = "#c8d5ed";
      ctx.fillText(
        shape.selectedOptions[0].text +
          "   /   " +
          style.selectedOptions[0].text +
          "   /   Illustrated concept",
        42,
        1160,
      );
      const blob = await new Promise((resolve) =>
        c.toBlob(resolve, "image/jpeg", 0.94),
      );
      if (!blob) throw Error();
      iceDownload(blob, "Ice monogram concept.jpg");
    } catch {
      $("#monogram-note").textContent =
        "The preview could not be saved. You can still include the initials in your request.";
    } finally {
      save.disabled = false;
    }
  });
})();
