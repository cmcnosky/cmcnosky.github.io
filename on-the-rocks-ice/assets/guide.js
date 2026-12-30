(() => {
  "use strict";
  const measure = document.getElementById("measure");
  const widthInput = document.querySelector("#inside"),
    depthInput = document.querySelector("#depth");
  const summary = document.querySelector("#result"),
    reset = document.querySelector("#reset-fit");
  const cards = Array.from(document.querySelectorAll(".cut-card"));
  let metric = false;
  for (const card of cards) {
    const info = document.createElement("span");
    info.className = "clearance";
    card.querySelector(".verdict").append(info);
  }
  // Views from above and from the side, drawn to one scale for all three cuts.
  const profiles = document.querySelector("#profiles");
  function compareShapes(w, d) {
    const ns = "http://www.w3.org/2000/svg";
    const scale = Math.min(58 / Math.max(3, w), 80 / Math.max(5, d));
    profiles.hidden = false;
    profiles.replaceChildren(
      ...cards.map((card, i) => {
        const n = [2, 2.4, 1.5][i] * scale,
          h = [2, 2.4, 5][i] * scale;
        const jump = document.createElement("a");
        jump.href = "#" + card.id;
        jump.dataset.match = card.dataset.fit;
        const svg = document.createElementNS(ns, "svg");
        svg.setAttribute("viewBox", "0 0 150 100");
        svg.setAttribute("aria-hidden", "true");
        function draw(tag, attrs) {
          const node = document.createElementNS(ns, tag);
          for (const [k, v] of Object.entries(attrs))
            node.setAttribute(k, String(v));
          svg.append(node);
        }
        const W = (scale * w) / 2,
          H = 90 - d * scale;
        draw("circle", { cx: 37, cy: 50, r: W });
        draw("path", {
          d: "M" + (111 - W) + " " + H + "V90H" + (111 + W) + "V" + H,
        });
        draw("path", {
          class: "rim",
          d: "M" + (111 - W) + " " + H + "H" + (111 + W),
        });
        for (const [x, y, height] of [
          [37, 50, n],
          [111, 90 - h / 2, h],
        ]) {
          if (i === 1) draw("circle", { class: "ice", cx: x, cy: y, r: n / 2 });
          else
            draw("rect", {
              class: "ice",
              x: x - n / 2,
              y: y - height / 2,
              width: n,
              height,
              rx: 1,
            });
        }
        const title = document.createElement("strong"),
          label = document.createElement("span");
        title.textContent = card.dataset.name;
        label.textContent = card.querySelector(".verdict b").textContent;
        jump.append(svg, title, label);
        return jump;
      }),
    );
  }
  const measures = [widthInput, depthInput];
  function inInches(input) {
    return input.valueAsNumber / (metric ? 25.4 : 1);
  }
  function handoff(w, d) {
    const size = document.getElementById("custom-size");
    size.hidden = !w || cards.some((c) => c.dataset.fit === "yes");
    document
      .querySelectorAll(
        '.buy a[href*="request.html"],.guide-notes a[href*="request.html"],a[href*="cut=custom"],#custom-size',
      )
      .forEach((a) => {
        const url = new URL(a.href);
        if (w) {
          url.searchParams.set("width", Number(w.toFixed(2)));
          url.searchParams.set("depth", Number(d.toFixed(2)));
        } else {
          url.searchParams.delete("width");
          url.searchParams.delete("depth");
        }
        a.href = url.href;
      });
  }
  function clearCheck() {
    profiles.hidden = true;
    handoff();
    cards.forEach((card) => {
      card.removeAttribute("data-fit");
      card.querySelector(".clearance").textContent = "";
      card.querySelector(".verdict b").textContent = "Suggested glass size";
    });
    summary.textContent = "Compare all three cuts or try a sample glass.";
    reset.textContent = metric ? "Try 70 × 76 mm" : "Try 2.75″ × 3″";
  }
  function compareCuts() {
    const w = inInches(widthInput),
      d = inInches(depthInput);
    const matches = [];
    for (const card of cards) {
      const tooNarrow = w + 1e-8 < Number(card.dataset.width),
        tooShort = d + 1e-8 < Number(card.dataset.depth);
      const fits = !(tooNarrow || tooShort);
      const gap = (x) => {
        const mm = metric ? 25.4 : 1;
        const margin = Math.abs(x) * mm;
        const step = metric ? 0.1 : 0.01;
        return (
          (margin > 1e-6 && margin < step
            ? "<" + step
            : String(+margin.toFixed(metric ? 1 : 2))) + (metric ? " mm" : "″")
        );
      };
      const dx = w - Number(card.dataset.width),
        dy = d - Number(card.dataset.depth);
      const label = (x, dimension) =>
        dimension +
        " " +
        (Math.abs(x) < 1e-6
          ? "at minimum"
          : gap(x) + (x < 0 ? " short" : " to spare"));
      card.querySelector(".clearance").textContent =
        label(dx, "Width") + " · " + label(dy, "Depth");
      if (fits) matches.push(card.dataset.name);
      card.dataset.fit = fits ? "yes" : "no";
      card.querySelector(".verdict b").textContent = fits
        ? "✓ Likely fit"
        : tooNarrow && tooShort
          ? "Needs more width and depth"
          : tooNarrow
            ? "Needs more width"
            : "May sit above the rim";
    }
    summary.textContent =
      matches.length === 3
        ? "All three cuts look likely to fit."
        : matches.length
          ? (matches.length === 1
              ? "Likely fit for this glass — "
              : "Likely fits for this glass — ") +
            matches.join(" and ") +
            "."
          : "No standard cut clears both measurements.";
    compareShapes(w, d);
    handoff(w, d);
    reset.textContent = "Clear measurements";
  }
  const tips = document.querySelector("#fit-tips");
  tips.addEventListener("click", () => {
    const el = document.querySelector("#fit-help");
    el.hidden = !el.hidden;
    tips.setAttribute("aria-expanded", String(!el.hidden));
  });
  const inchLabels = cards.map(
    (c) => c.querySelector(".verdict span").textContent,
  );
  const units = document.querySelectorAll("[data-unit]");
  for (const button of units)
    button.addEventListener("click", () => {
      const mm = button.dataset.unit === "mm";
      if (mm === metric) return;
      const sizes = measures.map(inInches),
        wasChecked = cards[0].hasAttribute("data-fit");
      metric = mm;
      units.forEach((b) =>
        b.setAttribute("aria-pressed", String(b === button)),
      );
      document
        .querySelectorAll("[data-unit-label]")
        .forEach((el) => (el.textContent = metric ? "(mm)" : "(in)"));
      measures.forEach((el, i) => {
        el.min = metric ? "6.35" : "0.25";
        el.max = String((i ? 18 : 12) * (metric ? 25.4 : 1));
        el.step = "any";
        el.placeholder = metric
          ? i
            ? "e.g. 76"
            : "e.g. 70"
          : i
            ? "e.g. 3"
            : "e.g. 2.75";
        if (Number.isFinite(sizes[i]))
          el.value = String(+(sizes[i] * (metric ? 25.4 : 1)).toFixed(5));
      });
      cards.forEach((card, i) => {
        const mmSize = (k) =>
          Math.ceil((Number(card.dataset[k]) * 25.4 - 1e-8) * 10) / 10;
        card.querySelector(".verdict span").textContent = metric
          ? mmSize("width") +
            " mm wide × " +
            mmSize("depth") +
            " mm deep or larger"
          : inchLabels[i];
      });
      if (wasChecked) compareCuts();
      else widthInput.dispatchEvent(new Event("input"));
    });
  measure.addEventListener("submit", (e) => {
    e.preventDefault();
    compareCuts();
  });
  measure.addEventListener("input", () => {
    clearCheck();
    if (widthInput.value || depthInput.value) {
      summary.textContent = "Select Compare cuts to check your measurements.";
      reset.textContent = "Clear measurements";
    }
  });
  reset.addEventListener("click", () => {
    if (reset.textContent === "Clear measurements") {
      measure.reset();
      clearCheck();
      widthInput.focus({ preventScroll: true });
    } else {
      widthInput.value = metric ? "70" : "2.75";
      depthInput.value = metric ? "76" : "3";
      compareCuts();
    }
  });
  clearCheck();
})();
