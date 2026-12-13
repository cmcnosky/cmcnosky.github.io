(() => {
  "use strict";
  const measure = document.getElementById("measure");
  const widthInput = document.querySelector("#inside"),
    depthInput = document.querySelector("#depth");
  const summary = document.querySelector("#result"),
    reset = document.querySelector("#reset-fit");
  const cards = Array.from(document.querySelectorAll(".cut-card"));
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
          url.searchParams.set("width", w);
          url.searchParams.set("depth", d);
        } else {
          url.searchParams.delete("width");
          url.searchParams.delete("depth");
        }
        a.href = url.href;
      });
  }
  function clearCheck() {
    handoff();
    cards.forEach((card) => {
      card.removeAttribute("data-fit");
      card.querySelector(".verdict b").textContent = "Suggested glass size";
    });
    summary.textContent = "Compare all three cuts or try a sample glass.";
    reset.textContent = "Try 2.75″ × 3″";
  }
  function compareCuts() {
    const w = widthInput.valueAsNumber,
      d = depthInput.valueAsNumber;
    const matches = [];
    for (const card of cards) {
      const tooNarrow = w < Number(card.dataset.width),
        tooShort = d < Number(card.dataset.depth);
      const fits = !(tooNarrow || tooShort);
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
    handoff(w, d);
    reset.textContent = "Clear measurements";
  }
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
      widthInput.value = "2.75";
      depthInput.value = "3";
      compareCuts();
    }
  });
  clearCheck();
})();
