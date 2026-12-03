window.IH_SEARCH = (function () {
  function init() {
    const input = document.getElementById("ihLiveSearchInput");
    const resultsBox = document.getElementById("ihLiveSearchResults");
    if (!input || !resultsBox) return;

    input.addEventListener("input", function () {
      const q = input.value.trim().toLowerCase();
      if (!q) {
        resultsBox.innerHTML = `<p class="text-muted small mb-0">Start typing a perfume name (e.g., Oud Sovereign, Velvet Silk, Amber Nocturne)...</p>`;
        return;
      }
      const matches = window.IH_PRODUCTS.filter(
        (p) => p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
      );
      if (!matches.length) {
        resultsBox.innerHTML = `<p class="text-muted small mb-0">No fragrances matched "${input.value}".</p>`;
        return;
      }
      resultsBox.innerHTML = matches.map((p) => `
        <a href="/products/${p.slug}" class="d-flex align-items-center gap-3 p-2 border-bottom text-decoration-none text-dark">
          <img src="${p.images[0]}" alt="${p.name}" width="54" height="60" class="rounded object-fit-cover border">
          <div class="flex-grow-1">
            <div class="fw-bold">${p.name}</div>
            <div class="small text-muted">${p.category}</div>
          </div>
          <div class="fw-bold">${IH_CART.formatPKR(p.prices["50ml"])}</div>
        </a>`).join("");
    });
  }
  return { init };
})();
