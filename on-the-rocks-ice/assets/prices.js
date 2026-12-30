// Pickup prices from the company's individual product variants, in USD.
window.iceCatalog = Object.freeze({
  checked: "December 30, 2026",
  products: [
    {
      key: "cube",
      name: "2″ Cube",
      packs: [5, 9],
      slug: "2-cube",
      drink: "Old Fashioned",
      example: "A single clear cube in a rocks glass, lit cobalt and amber.",
    },
    {
      key: "sphere",
      name: "2.4″ Sphere",
      packs: [6, 11],
      slug: "24-sphere",
      drink: "Whiskey on ice",
      example: "Whiskey pouring onto a single sphere.",
    },
    {
      key: "spear",
      name: "Collins Spear",
      packs: [7, 13],
      slug: "collins-spear",
      drink: "Tom Collins",
      example: "One long ice spear in a citrus highball.",
    },
  ],
  readMix(raw) {
    if (!/^\d{1,4}-\d{1,4}-\d{1,4}$/.test(raw || "")) return null;
    const counts = raw.split("-").map(Number);
    return counts.some(Boolean) ? counts : null;
  },
});
for (const row of document.querySelectorAll("[data-pack]")) {
  const item = iceCatalog.products.find((p) => p.key === row.dataset.pack);
  if (!item) continue;
  row.replaceChildren(
    ...item.packs.map((price, index) => {
      const pack = document.createElement("span"),
        amount = document.createElement("b");
      amount.textContent = "$" + price;
      pack.append((index ? "12" : "6") + "-pack ", amount);
      return pack;
    }),
  );
}
document
  .querySelectorAll("[data-price-date]")
  .forEach((label) => (label.textContent = " checked " + iceCatalog.checked));
