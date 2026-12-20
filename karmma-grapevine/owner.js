"use strict";
const form = one("#profit");
const inputs = Array.from(form.querySelectorAll("input"));
const initial = one("#net").textContent;
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
function update() {
  const result = one("#net");
  if (inputs.some(el => !el.validity.valid || Math.abs(el.valueAsNumber) > 999999999)) {
    result.textContent = inputs.some(el => el.validity.badInput || el.validity.rangeUnderflow || el.validity.stepMismatch || Math.abs(el.valueAsNumber) > 999999999)
      ? "Use up to nine digits and two decimal places. Only the first amount can be negative."
      : initial;
    return;
  }
  const [earned,lost,cost] = inputs.map(el => Math.round(el.valueAsNumber * 100));
  const difference = earned - lost - cost;
  result.textContent = difference === 0 ? "Break-even · $0.00" :
    currency.format(Math.abs(difference) / 100) + (difference > 0 ? " above break-even" : " below break-even");
}
form.hidden = false;
form.addEventListener("submit", e => e.preventDefault());
form.addEventListener("input", update);
form.addEventListener("reset", () => { one("#net").textContent = initial; });
one("#print").hidden = false;
one("#print").addEventListener("click", () => window.print());

const score = one("#compare");
const formatter = new Intl.NumberFormat("en-US", {signDisplay:"exceptZero"});
function scoreRows() {
  for (const row of score.querySelectorAll("tbody tr")) {
    const [before, pilot] = row.querySelectorAll("input");
    const delta = row.querySelector("output");
    const bad = !before.validity.valid || !pilot.validity.valid;
    const missing = !before.value || !pilot.value;
    delta.textContent = bad ? "Invalid" : missing ? "—" : formatter.format(pilot.valueAsNumber - before.valueAsNumber);
  }
}
score.hidden = false;
score.addEventListener("submit", e => e.preventDefault());
score.addEventListener("input", scoreRows);
score.addEventListener("reset", () => requestAnimationFrame(scoreRows));
scoreRows();
