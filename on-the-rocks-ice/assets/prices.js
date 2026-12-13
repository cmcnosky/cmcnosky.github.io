(() => {
  // Standard pickup packs only. Verify each 6- and 12-pack variant in the linked shop before updating.
  const checked = "December 13, 2026";
  const packs = { cube: [5, 9], sphere: [6, 11], spear: [7, 13] };
  for (const row of document.querySelectorAll("[data-pack]")) {
    const amounts = packs[row.dataset.pack];
    if (!amounts) continue;
    row.replaceChildren(
      ...amounts.map((amount, index) => {
        const pack = document.createElement("span");
        const price = document.createElement("b");
        price.textContent = "$" + amount;
        pack.append(index === 0 ? "6-pack " : "12-pack ", price);
        return pack;
      }),
    );
  }
  document
    .querySelectorAll("[data-price-date]")
    .forEach((label) => (label.textContent = " checked " + checked));
})();
