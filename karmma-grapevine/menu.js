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
let mode = location.hash === "#happy-hour" ? "hour" : "all";
function showMenu() {
  const request = fold(query.value);
  const wantsVeg = /\b(veg|vegetarian|vegetable)\b/.test(request) && !/\bnon[ -]?veg/.test(request);
  const terms = request.replace(/\bnon[ -]?veg(etarian)?\b/g, "nonveg")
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
      li.hidden = !matchesGroup || ((mode === "veg" || wantsVeg) && !li.hasAttribute("data-veg")) || !terms.every(item => text.includes(item));
      if (!li.hidden) shown++;
    }
    el.hidden = !shown;
    total += shown;
  }
  one("#count").textContent = total ? total + (total===1 ? " listing" : " listings") : "No matches. Try a different word or reset the menu.";
}
controls.hidden = false;
query.addEventListener("input", showMenu);
function cancelAnchor() {
  if (location.hash) history.replaceState(null, "", location.pathname + location.search);
}
filters.forEach(btn => btn.addEventListener("click", () => {
  cancelAnchor();
  category.value = "";
  mode = btn.dataset.type;
  showMenu();
}));
category.addEventListener("change", () => {
  cancelAnchor();
  mode = "all";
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
