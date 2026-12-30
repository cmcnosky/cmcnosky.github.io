(() => {
  "use strict";
  document.documentElement.classList.add("js");

  const nav = document.querySelector(".nav");
  const menu = document.querySelector(".nav-toggle");
  const menuState = (open) => {
    nav.classList.toggle("opened", open);
    menu.setAttribute("aria-expanded", String(open));
    menu.firstChild.textContent = open ? "Close " : "Menu ";
  };
  menu.addEventListener("click", () =>
    menuState(!nav.classList.contains("opened")),
  );
  nav.addEventListener("click", (event) => {
    if (event.target.closest("a")) menuState(false);
  });
  // Closing the menu must not strand keyboard users behind it.
  for (const event of ["pointerdown", "focusin"])
    document.addEventListener(event, (e) => {
      if (
        nav.classList.contains("opened") &&
        !nav.contains(e.target) &&
        !menu.contains(e.target)
      )
        menuState(false);
    });
  addEventListener("pageshow", () => menuState(false));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && nav.classList.contains("opened")) {
      menuState(false);
      menu.focus();
    }
  });
  window
    .matchMedia("(min-width: 991px)")
    .addEventListener("change", (event) => {
      if (event.matches) menuState(false);
    });
})();
