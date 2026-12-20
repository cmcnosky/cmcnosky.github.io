"use strict";

// Preserve ordinary links and native navigation when scripting is disabled.
const one = selector => document.querySelector(selector);
const navButton = one(".hamb");
const mobileNav = one("#drop");
const narrow = matchMedia("(max-width: 860px)");
function setNav(open) {
  navButton.hidden = !narrow.matches;
  mobileNav.hidden = !open;
  navButton.setAttribute("aria-expanded", String(open));
  navButton.setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
  one(".mast").classList.add("ready");
}
setNav(false);
narrow.addEventListener("change", () => setNav(false));
navButton.addEventListener("click", () => setNav(mobileNav.hidden));
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && !mobileNav.hidden) {
    setNav(false);
    navButton.focus();
  }
});
document.addEventListener("click", e => {
  if (!mobileNav.hidden && !navButton.contains(e.target)) setNav(false);
});
document.addEventListener("focusin", e => {
  if (!mobileNav.hidden && !e.target.closest(".mast")) setNav(false);
});

const quick = one(".quick");
const mainActions = one(".guest .pitch .actions");
if (mainActions && quick && "IntersectionObserver" in window) {
  const dock = new IntersectionObserver(([entry]) => {
    quick.hidden = entry.boundingClientRect.bottom > 0;
  });
  dock.observe(mainActions);
}
