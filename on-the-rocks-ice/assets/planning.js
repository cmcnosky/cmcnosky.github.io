(() => {
  "use strict";
  const integer = (input) =>
    Number.isInteger(input.valueAsNumber) ? input.valueAsNumber : NaN;
  const configurePlanner = ({ formId, resultId, linkId, build }) => {
    const form = document.getElementById(formId);
    if (!form) return;
    const result = document.getElementById(resultId);
    const link = document.getElementById(linkId);
    const update = () => {
      const calculation = build(form);
      const valid =
        form.checkValidity() &&
        Number.isInteger(calculation.pieces) &&
        calculation.pieces >= 1 &&
        calculation.pieces <= 100000;
      result.classList.toggle("long", valid && calculation.pieces >= 10000);
      if (valid) {
        result.textContent = calculation.pieces.toLocaleString("en-US");
        link.href =
          "request.html?" + new URLSearchParams(calculation.params).toString();
        link.textContent = calculation.label;
        link.removeAttribute("aria-disabled");
      } else {
        result.textContent = "—";
        link.removeAttribute("href");
        link.textContent =
          calculation.pieces > 100000
            ? "Contact the company about this volume"
            : "Complete the estimate to continue";
        link.setAttribute("aria-disabled", "true");
      }
    };
    form.addEventListener("input", update);
    form.addEventListener("change", update);
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      update();
      link.focus();
    });
    update();
  };
  configurePlanner({
    formId: "event-planner",
    resultId: "event-pieces",
    linkId: "event-request-link",
    build(form) {
      const guests = integer(form.elements.guests);
      const drinkHundredths = Math.round(
        form.elements.drinks.valueAsNumber * 100,
      );
      const share = integer(form.elements.share);
      const buffer = integer(form.elements.buffer);
      const pieces = Math.ceil(
        (guests * drinkHundredths * share * (100 + buffer)) / 1000000,
      );
      const custom = form.elements.custom.value;
      return {
        pieces,
        label: `Start a request for ${pieces.toLocaleString("en-US")} pieces`,
        params: {
          type: "event",
          guests: String(guests),
          drinks: String(Math.ceil((guests * drinkHundredths * share) / 10000)),
          count: String(pieces),
          cut: form.elements.cut.value,
          custom,
        },
      };
    },
  });
  configurePlanner({
    formId: "trade-planner",
    resultId: "trade-pieces",
    linkId: "trade-request-link",
    build(form) {
      const weekly = integer(form.elements.weekly_drinks);
      const share = integer(form.elements.share);
      const buffer = integer(form.elements.buffer);
      const pieces = Math.ceil((weekly * share * (100 + buffer)) / 10000);
      return {
        pieces,
        label: `Ask about ${pieces.toLocaleString("en-US")} pieces per week`,
        params: {
          type: "trade",
          weekly: String(pieces),
          goal: "standing",
          cut: form.elements.cut.value,
        },
      };
    },
  });
  const monogram = document.getElementById("monogram-form");
  if (monogram) {
    const mark = document.getElementById("monogram-mark");
    const cut = document.getElementById("monogram-cut");
    const request = document.getElementById("monogram-request-link");
    const ice = document.querySelector(".monogram-ice");
    const update = () => {
      const letters = monogram.elements.initials.value
        .toUpperCase()
        .replace(/[^A-Z0-9&]/g, "")
        .slice(0, 3);
      mark.textContent = letters || "A&J";
      mark.classList.toggle(
        "modern",
        monogram.elements.style.value === "modern",
      );
      mark.style.fontSize =
        (letters || "A&J").length > 2 ? "clamp(3.7rem,7vw,6.2rem)" : "";
      const cutValue = cut.value;
      ice.dataset.shape = cutValue;
      ice.closest(".monogram-card").dataset.shape = cutValue;
      mark.classList.toggle("vertical", cutValue === "spear");
      request.href =
        "request.html?" +
        new URLSearchParams({
          type: "event",
          custom: "logo",
          cut: cutValue,
        }).toString();
    };
    monogram.addEventListener("submit", (e) => {
      e.preventDefault();
      update();
      request.focus();
    });
    request.addEventListener("click", () => {
      const trimmed = monogram.elements.initials.value
        .toUpperCase()
        .replace(/[^A-Z0-9&]/g, "")
        .slice(0, 3);
      const url = new URL(request.href);
      url.searchParams.delete("sketch");
      try {
        sessionStorage.setItem(
          "otr:mark",
          JSON.stringify({
            mark: trimmed,
            style: monogram.elements.style.value,
            until: Date.now() + 300000,
          }),
        );
        url.searchParams.set("sketch", "1");
      } catch {}
      const estimate = document.querySelector("#event-request-link");
      if (
        estimate.hasAttribute("href") &&
        document.querySelector("#event-planner").dataset.edited
      ) {
        const from = new URL(estimate.href);
        for (const key of ["count", "guests", "drinks"])
          url.searchParams.set(key, from.searchParams.get(key));
      }
      request.href = url.href;
    });
    document
      .querySelector("#event-planner")
      .addEventListener("input", (e) => (e.currentTarget.dataset.edited = "1"));
    document.querySelector("#event-cut").addEventListener("change", (event) => {
      if (event.target.value !== "custom") {
        cut.value = event.target.value;
        update();
      }
    });
    monogram.addEventListener("input", update);
    monogram.addEventListener("change", update);
    update();
  }
})();
