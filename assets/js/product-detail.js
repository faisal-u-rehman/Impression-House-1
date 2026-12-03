window.IH_PRODUCT_DETAIL = (function () {
  let selectedSize = "50ml";
  let qty = 1;
  let currentProduct = null;
  let currentImageIdx = 0;

  function getSlugFromUrl() {
    const pathParts = window.location.pathname.replace(/\/+$/, "").split("/");
    const last = pathParts[pathParts.length - 1];
    if (last && last !== "products" && last !== "index.html") {
      return decodeURIComponent(last);
    }
    const params = new URLSearchParams(window.location.search);
    return params.get("slug") || "";
  }

  function init() {
    const container = document.getElementById("ihProductDetailContainer");
    if (!container) return;
    const slug = getSlugFromUrl();
    currentProduct = window.IH_PRODUCTS.find((p) => p.slug === slug);

    if (!currentProduct) {
      document.title = "Fragrance Not Found | IMPRESSION HOUSE";
      container.innerHTML = `
        <div class="text-center py-5 my-4">
          <span class="badge bg-dark text-warning mb-2">404 — FRAGRANCE NOT FOUND</span>
          <h1 class="display-5 mb-3">We Could Not Find That Fragrance</h1>
          <p class="text-muted mb-4">The perfume link may have changed or is no longer listed.</p>
          <a href="/" class="ih-btn-gold">Return to Homepage</a>
        </div>`;
      return;
    }

    document.title = `${currentProduct.name} | IMPRESSION HOUSE`;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", currentProduct.shortDescription);

    renderProduct(container);
    renderRelated();
  }

  function renderProduct(container) {
    const p = currentProduct;
    container.innerHTML = `
      <div class="row g-4 g-lg-5 align-items-start">
        <div class="col-lg-6">
          <div class="border rounded overflow-hidden position-relative bg-light mb-3" style="aspect-ratio:4/4.3;cursor:zoom-in;" onclick="IH_PRODUCT_DETAIL.openLightbox()">
            <img id="ihMainProductImg" src="${p.images[0]}" alt="${p.name}" class="w-100 h-100 object-fit-cover">
            <span class="position-absolute bottom-0 end-0 m-3 badge bg-dark text-light opacity-75">Click to Zoom</span>
          </div>
          <div class="d-flex gap-2">
            ${p.images.map((img, idx) => `
              <button type="button" class="p-0 border rounded overflow-hidden ${idx === 0 ? "border-dark border-2" : ""}" style="width:78px;height:86px;" onclick="IH_PRODUCT_DETAIL.selectImage(${idx}, this)">
                <img src="${img}" alt="${p.name} view ${idx + 1}" class="w-100 h-100 object-fit-cover">
              </button>`).join("")}
          </div>
        </div>

        <div class="col-lg-6">
          <div class="ih-card-cat mb-1">${p.category}</div>
          <h1 class="display-5 fw-bold mb-2">${p.name}</h1>
          <div class="d-flex align-items-center gap-2 mb-3">
            <span class="ih-stars">★★★★★</span>
            <span class="fw-semibold">${p.rating}/5</span>
            <span class="text-muted small">(Sample Rating)</span>
            <span class="ms-2 badge ${p.inStock ? "bg-success-subtle text-success border border-success-subtle" : "bg-danger-subtle text-danger"}">
              ${p.inStock ? "In Stock" : "Out of Stock"}
            </span>
          </div>

          <div id="ihDynamicPrice" class="fs-3 fw-bold mb-3">${IH_CART.formatPKR(p.prices[selectedSize])}</div>
          <p class="text-muted mb-4">${p.detailedDescription}</p>

          <div class="p-3 rounded ih-section-cream border mb-4">
            <div class="small fw-bold text-uppercase mb-2">Olfactory Pyramid (Sample Notes)</div>
            <div class="small mb-1"><strong>Top Notes:</strong> ${p.notes.top.join(", ")}</div>
            <div class="small mb-1"><strong>Middle Notes:</strong> ${p.notes.middle.join(", ")}</div>
            <div class="small"><strong>Base Notes:</strong> ${p.notes.base.join(", ")}</div>
          </div>

          <div class="mb-4">
            <label class="form-label fw-semibold small text-uppercase">Select Bottle Size</label>
            <div class="d-flex gap-2 flex-wrap">
              ${["30ml", "50ml", "100ml"].map((sz) => `
                <button type="button" class="ih-size-btn ${sz === selectedSize ? "active" : ""}" onclick="IH_PRODUCT_DETAIL.selectSize('${sz}', this)">
                  ${sz}
                </button>`).join("")}
            </div>
          </div>

          <div class="d-flex align-items-center gap-3 mb-4">
            <div class="input-group" style="width:136px;">
              <button class="btn btn-outline-dark" type="button" onclick="IH_PRODUCT_DETAIL.changeQty(-1)">−</button>
              <input type="text" id="ihDetailQty" class="form-control text-center fw-bold" value="1" readonly>
              <button class="btn btn-outline-dark" type="button" onclick="IH_PRODUCT_DETAIL.changeQty(1)">+</button>
            </div>
            <button type="button" class="ih-btn-gold flex-grow-1" ${!p.inStock ? "disabled" : ""} onclick="IH_PRODUCT_DETAIL.addCurrentToCart()">
              ${p.inStock ? "Add to Cart" : "Currently Out of Stock"}
            </button>
          </div>
        </div>
      </div>`;
  }

  function selectImage(idx, btn) {
    currentImageIdx = idx;
    document.getElementById("ihMainProductImg").src = currentProduct.images[idx];
    btn.parentElement.querySelectorAll("button").forEach((b) => b.classList.remove("border-dark", "border-2"));
    btn.classList.add("border-dark", "border-2");
  }

  function selectSize(sz, btn) {
    selectedSize = sz;
    document.getElementById("ihDynamicPrice").textContent = IH_CART.formatPKR(currentProduct.prices[sz]);
    btn.parentElement.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
  }

  function changeQty(delta) {
    qty = Math.max(1, qty + delta);
    document.getElementById("ihDetailQty").value = qty;
  }

  function addCurrentToCart() {
    if (!currentProduct || !currentProduct.inStock) return;
    IH_CART.addItem(currentProduct.id, selectedSize, qty);
  }

  function openLightbox() {
    const modalEl = document.getElementById("ihLightboxModal");
    if (!modalEl) return;
    document.getElementById("ihLightboxImg").src = currentProduct.images[currentImageIdx];
    bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }

  function stepLightbox(dir) {
    currentImageIdx = (currentImageIdx + dir + currentProduct.images.length) % currentProduct.images.length;
    document.getElementById("ihLightboxImg").src = currentProduct.images[currentImageIdx];
  }

  function renderRelated() {
    const track = document.getElementById("ihRelatedTrack");
    if (!track || !currentProduct) return;
    const pool = window.IH_PRODUCTS.filter((p) => p.id !== currentProduct.id).sort(() => 0.5 - Math.random()).slice(0, 8);
    track.innerHTML = pool.map((p) => `
      <div class="ih-carousel-item">
        <div class="ih-product-card">
          <a href="/products/${p.slug}" class="ih-card-img-wrap">
            <img src="${p.images[0]}" alt="${p.name}" loading="lazy">
          </a>
          <div class="ih-card-body">
            <div class="ih-card-cat">${p.category}</div>
            <a href="/products/${p.slug}" class="ih-card-title">${p.name}</a>
            <div class="ih-stars mb-1">★★★★★ <span class="text-dark small">${p.rating}/5</span></div>
            <div class="ih-price mt-auto">${IH_CART.formatPKR(p.prices["50ml"])}</div>
          </div>
        </div>
      </div>`).join("");
  }

  return { init, selectImage, selectSize, changeQty, addCurrentToCart, openLightbox, stepLightbox };
})();
