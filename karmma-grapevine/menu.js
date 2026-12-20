"use strict";
const controls = one(".tools");
const query = one("#searchbox");
const category = one("#category");
const filters = [...controls.querySelectorAll("[data-type]")];
const selection = one("#selection");
const fold = value => value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"")
  .replace(/\bmomos\b/g,"momo").replace(/\bsteamed\b/g,"steam").replace(/\bchili\b/g,"chilli")
  .replace(/\bmartinis?\b/g,"tini").replace(/\bveggies?\b/g,"veg").replace(/\s+/g," ").trim();

// Index the priced options separately. Add-ons are never the dish price.
function indexItem(li, group) {
  const name = fold(li.querySelector("div").firstChild.textContent + " " + group);
  const note = fold(li.querySelector("small")?.textContent || "");
  const label = li.querySelector("strong").textContent;
  const veg = li.hasAttribute("data-veg");
  const variants = label.startsWith("from ") ? note.split(" · ").map(part => {
    const option = part.split("$")[0].trim();
    return {text:name+" "+option, price:Number(part.split("$")[1]), veg:veg && (!note.includes("veg") || /\bveg(etable)?\b/.test(option))};
  }) : [{text:name+" "+note,price:Number(label.slice(1)),veg}];
  return {li, variants};
}
const groups = [...document.querySelectorAll(".category")].map(el => {
  const heading = el.querySelector("h2").textContent.replace("Non-Vegetarian","nonveg");
  return {el, id:el.id, rows:[...el.querySelectorAll("li")].map(li=>indexItem(li,heading))};
});
let mode = "all";
let linked = false;

function matches(item, terms, prices, veg) {
  return (!veg || item.veg) && prices.every(price => item.price === price) &&
    terms.every(term => term === "glass" ? /\bglass\b/.test(item.text) : item.text.includes(term));
}
function showMenu() {
  const request = fold(query.value);
  const veg = mode === "veg" || (/\b(veg|vegetarian|vegetable)\b/.test(request) && !/\bnon[ -]?veg/.test(request));
  const prices = [...request.matchAll(/\$\s*(\d+(?:\.\d+)?)/g)].map(m=>Number(m[1]));
  const terms = request.replace(/\$\s*\d+(?:\.\d+)?/g," ").replace(/\bnon[ -]?veg(etarian)?\b/g,"nonveg")
    .replace(/\b(veg|vegetarian|vegetable)( options?)?\b/g,"").trim().split(/\s+/);
  let total = 0;
  filters.forEach(b => b.setAttribute("aria-pressed",String(b.dataset.type === mode)));
  for (const {el,id,rows} of groups) {
    const visible = (!category.value || id === category.value) && (
      mode === "all" || mode === "veg" ||
      (mode === "hour" && id === "happy-hour") ||
      (mode === "bar" && ["wine","cocktails","beer-shots","bar-snacks"].includes(id)) ||
      (mode === "soft" && id === "drinks")
    );
    let shown = 0;
    for (const {li,variants} of rows) {
      li.hidden = !visible || !variants.some(v=>matches(v,terms,prices,veg));
      if (!li.hidden) shown++;
    }
    el.hidden = !shown;
    total += shown;
  }
  selection.hidden = !linked;
  one("#menu-empty").hidden = total > 0;
  one("#count").textContent = total ? total + (total===1 ? " listing" : " listings") : "No matches";
}
function changeAnchor(id="") {
  history.replaceState(null,"",location.href.split("#")[0]+(id ? "#"+id : ""));
}
function resetScope() {
  category.value="";
  linked=false;
  mode="all";
}
function resetMenu(event) {
  resetScope();
  query.value="";
  changeAnchor();
  showMenu();
  const focusTarget = event.currentTarget.id==="clear" ? query : one("#browse");
  focusTarget.focus({preventScroll:true});
  one("#browse").scrollIntoView();
}
function openLink() {
  const target = document.getElementById(location.hash.slice(1));
  const group = target?.closest(".category");
  if (!group) return;
  resetScope();
  query.value="";
  linked=true;
  if (group.id==="happy-hour") mode="hour";
  else category.value=group.id;
  selection.querySelector("strong").textContent="Dine-in prices";
  showMenu();
  // Position the category controls above the price on direct links.
  requestAnimationFrame(()=>selection.scrollIntoView({behavior:"instant"}));
}
controls.hidden = false;
query.addEventListener("input", () => {
  if (linked) {
    resetScope();
    changeAnchor();
  }
  showMenu();
});
filters.forEach(btn => btn.addEventListener("click", () => {
  resetScope();
  mode=btn.dataset.type;
  changeAnchor(mode==="hour" ? "happy-hour" : "");
  showMenu();
}));
category.addEventListener("change", () => {
  linked=false;
  mode="all";
  changeAnchor(category.value);
  showMenu();
});
one("#clear").addEventListener("click", resetMenu);
selection.querySelector("button").addEventListener("click",resetMenu);
one(".quick a").addEventListener("click",e=>{
  e.preventDefault();
  query.focus({preventScroll:true});
  one("#browse").scrollIntoView();
});
showMenu();
window.addEventListener("hashchange",openLink);
window.addEventListener("load",openLink,{once:true});
