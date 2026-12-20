"use strict";
const controls = one(".tools");
const query = one("#searchbox");
const category = one("#category");
const filters = [...document.querySelectorAll("[data-type]")];
const fold = text => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
  .replace(/momos/g,"momo").replace(/steamed/g,"steam").replace(/chili\b/g,"chilli")
  .replace(/martinis?\b/g,"tini").replace(/\s+/g," ").trim();
const groups = [...document.querySelectorAll(".category")].map(el => ({
  el, id: el.id, rows: [...el.querySelectorAll("li")].map(li => ({
    li, text: fold(li.textContent + " " + el.querySelector("h2").textContent.replace("Non-Vegetarian", "nonveg") + (el.id==="momo" ? " dumplings chicken vegetable" : ""))
  }))
}));
let mode = "all";
// A shared category link should work with HTML anchors even without JS.
function readCategory() {
  const id = location.hash.slice(1);
  const matched = groups.some(group => group.id === id);
  if (!matched) return;
  mode = id === "happy-hour" ? "hour" : "all";
  category.value = mode === "hour" ? "" : id;
  query.value = "";
}
readCategory();
window.addEventListener("hashchange", () => {
  if (location.hash === "#browse") return;
  readCategory();
  showMenu();
});
function showMenu() {
  const request = fold(query.value);
  const wantsVeg = /\b(veg|vegetarian|vegetable)\b/.test(request) && !/\bnon[ -]?veg/.test(request);
  const prices = request.match(/\$\d+(?:\.\d{1,2})?/g) || [];
  const terms = request.replace(/\$\d+(?:\.\d{1,2})?/g, "").replace(/\bnon[ -]?veg(etarian)?\b/g, "nonveg")
    .replace(/\b(veg|vegetarian|vegetable)( options?)?\b/g, "").trim().split(" ");
  let total = 0;
  filters.forEach(b => b.setAttribute("aria-pressed", String(b.dataset.type === mode)));
  for (const {el,id,rows} of groups) {
    const matchesGroup = (!category.value || id === category.value) && (
      mode === "all" || mode === "veg" ||
      (mode === "hour" && id === "happy-hour") ||
      (mode === "bar" && ["wine","cocktails","beer-shots","bar-snacks"].includes(id)) ||
      (mode === "soft" && id === "drinks")
    );
    let shown = 0;
    for (const {li,text} of rows) {
      li.hidden = !matchesGroup || ((mode === "veg" || wantsVeg) && !li.hasAttribute("data-veg")) || !terms.every(item => text.includes(item)) ||
        !prices.every(p => (text.match(/\$\d+(?:\.\d{1,2})?/g)||[]).some(v => Number(v.slice(1)) === Number(p.slice(1))));
      if (!li.hidden) shown++;
    }
    el.hidden = !shown;
    total += shown;
  }
  one("#menu-empty").hidden = total > 0;
  one("#count").textContent = total ? total + (total===1 ? " listing" : " listings") : "No matches. Try a different word or reset the menu.";
}
controls.hidden = false;
query.addEventListener("input", showMenu);
function cancelAnchor() {
  if (location.hash) history.replaceState(null, "", location.href.split("#")[0]);
}
filters.forEach(btn => btn.addEventListener("click", () => {
  cancelAnchor();
  category.value = "";
  mode = btn.dataset.type;
  if (mode === "hour") history.replaceState(null, "", "#happy-hour");
  showMenu();
}));
category.addEventListener("change", () => {
  cancelAnchor();
  mode = "all";
  if (category.value) history.replaceState(null, "", "#" + category.value);
  showMenu();
});
one("#clear").addEventListener("click", () => {
  cancelAnchor();
  query.value = category.value = "";
  mode = "all";
  showMenu();
  query.focus();
});
const backTop = one("#top");
function scrollButton() { backTop.hidden = window.scrollY < 530; }
window.addEventListener("scroll", scrollButton, {passive:true});
showMenu();
scrollButton();
