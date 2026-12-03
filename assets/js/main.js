document.addEventListener("DOMContentLoaded", function () {
  IH_CART.renderAll();
  IH_SEARCH.init();
  IH_CHECKOUT.init();
  IH_PRODUCT_DETAIL.init();

  function resolveAsset(src) {
    if (!src) return "";
    if (typeof window.ihAssetPath === "function") {
      return window.ihAssetPath(src);
    }
    return String(src).replace(/^\/+/, "");
  }

  function getDetailUrl(slug) {
    const inProducts = window.location.pathname.replace(/\\/g, "/").includes("/products/");
    const prefix = inProducts ? "" : "products/";
    return `${prefix}index.html?slug=${encodeURIComponent(slug)}`;
  }

  document.querySelectorAll(".ih-wa-direct").forEach((el) => {
    const clean = window.IH_CONFIG.whatsappNumber.replace(/[^0-9]/g, "");
    el.href = `https://wa.me/${clean}?text=${encodeURIComponent("Hello Impression House, I would like to inquire about your fragrances.")}`;
  });

  const backTopBtn = document.getElementById("ihBackToTop");
  if (backTopBtn) {
    window.addEventListener("scroll", () => {
      backTopBtn.classList.toggle("show", window.scrollY > 400);
    });
    backTopBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  const slides = document.querySelectorAll(".ih-hero-slide");
  const dots = document.querySelectorAll(".ih-hero-dot");
  if (slides.length) {
    let slideIdx = 0;
    let paused = false;
    let touchStartX = 0;

    function showSlide(n) {
      slideIdx = (n + slides.length) % slides.length;
      slides.forEach((s, i) => s.classList.toggle("active", i === slideIdx));
      dots.forEach((d, i) => d.classList.toggle("active", i === slideIdx));
    }

    setInterval(() => { if (!paused) showSlide(slideIdx + 1); }, 5000);

    document.getElementById("ihHeroPrev")?.addEventListener("click", () => { paused = true; showSlide(slideIdx - 1); });
    document.getElementById("ihHeroNext")?.addEventListener("click", () => { paused = true; showSlide(slideIdx + 1); });
    dots.forEach((dot, i) => dot.addEventListener("click", () => { paused = true; showSlide(i); }));

    const heroWrap = document.getElementById("ihHeroSlider");
    heroWrap?.addEventListener("mouseenter", () => (paused = true));
    heroWrap?.addEventListener("mouseleave", () => (paused = false));
    heroWrap?.addEventListener("touchstart", (e) => { paused = true; touchStartX = e.changedTouches[0].screenX; });
    heroWrap?.addEventListener("touchend", (e) => {
      const diff = e.changedTouches[0].screenX - touchStartX;
      if (Math.abs(diff) > 40) showSlide(diff < 0 ? slideIdx + 1 : slideIdx - 1);
    });
  }

  function createProductCard(p) {
    const detailHref = getDetailUrl(p.slug);
    const imgSrc = resolveAsset(p.images[0]);

    return `
      <div class="ih-product-card">
        <a href="${detailHref}" class="ih-card-img-wrap">
          ${!p.inStock ? `<span class="ih-stock-tag">Out of Stock</span>` : ""}
          <img src="${imgSrc}" alt="${p.name}" loading="lazy">
        </a>
        <div class="ih-card-body">
          <div class="ih-card-cat">${p.category}</div>
          <a href="${detailHref}" class="ih-card-title">${p.name}</a>
          <p class="ih-card-desc">${p.shortDescription}</p>
          <div class="ih-stars mb-2">★★★★★ <span class="text-dark small">${p.rating}/5</span></div>
          <div class="d-flex align-items-center justify-content-between mt-auto pt-2 border-top">
            <span class="ih-price">${IH_CART.formatPKR(p.prices["50ml"])}</span>
            <a href="${detailHref}" class="ih-btn-outline-dark py-1 px-3">View Details</a>
          </div>
        </div>
      </div>`;
  }

  const bestTrack = document.getElementById("ihBestSellersTrack");
  if (bestTrack) {
    const bestSellers = window.IH_PRODUCTS.filter((p) => p.bestSeller).slice(0, 12);
    bestTrack.innerHTML = bestSellers.map((p) => `<div class="ih-carousel-item">${createProductCard(p)}</div>`).join("");

    let bestPaused = false;
    bestTrack.addEventListener("mouseenter", () => (bestPaused = true));
    bestTrack.addEventListener("mouseleave", () => (bestPaused = false));
    setInterval(() => {
      if (bestPaused) return;
      if (bestTrack.scrollLeft + bestTrack.clientWidth >= bestTrack.scrollWidth - 10) {
        bestTrack.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        bestTrack.scrollBy({ left: 290, behavior: "smooth" });
      }
    }, 4200);

    document.getElementById("ihBestPrev")?.addEventListener("click", () => bestTrack.scrollBy({ left: -300, behavior: "smooth" }));
    document.getElementById("ihBestNext")?.addEventListener("click", () => bestTrack.scrollBy({ left: 300, behavior: "smooth" }));
  }

  const featuredGrid = document.getElementById("ihFeaturedGrid");
  if (featuredGrid) {
    const featured = window.IH_PRODUCTS.filter((p) => p.featured).slice(0, 4);
    featuredGrid.innerHTML = featured.map((p) => `<div class="col-6 col-md-4 col-lg-3">${createProductCard(p)}</div>`).join("");
  }

  const signatureGrid = document.getElementById("ihSignatureGrid");
  if (signatureGrid) {
    const sigs = window.IH_PRODUCTS.filter((p) => p.signature).slice(0, 4);
    signatureGrid.innerHTML = sigs.map((p) => `<div class="col-6 col-md-4 col-lg-3">${createProductCard(p)}</div>`).join("");
  }

  const allGrid = document.getElementById("ihAllProductsGrid");
  if (allGrid) {
    const catFilter = document.getElementById("ihFilterCategory");
    const priceFilter = document.getElementById("ihFilterPrice");
    const stockFilter = document.getElementById("ihFilterStock");
    const sortSelect = document.getElementById("ihSortProducts");

    function renderAllProducts() {
      let list = [...window.IH_PRODUCTS];
      const cat = catFilter.value;
      const price = priceFilter.value;
      const stock = stockFilter.value;
      const sort = sortSelect.value;

      if (cat !== "all") list = list.filter((p) => p.category === cat);
      if (stock === "in-stock") list = list.filter((p) => p.inStock);
      if (stock === "out-of-stock") list = list.filter((p) => !p.inStock);
      if (price === "under-2500") list = list.filter((p) => p.prices["50ml"] < 2500);
      if (price === "2500-2800") list = list.filter((p) => p.prices["50ml"] >= 2500 && p.prices["50ml"] <= 2800);
      if (price === "above-2800") list = list.filter((p) => p.prices["50ml"] > 2800);

      switch (sort) {
        case "best-selling": list.sort((a, b) => Number(b.bestSeller) - Number(a.bestSeller)); break;
        case "az": list.sort((a, b) => a.name.localeCompare(b.name)); break;
        case "za": list.sort((a, b) => b.name.localeCompare(a.name)); break;
        case "price-asc": list.sort((a, b) => a.prices["50ml"] - b.prices["50ml"]); break;
        case "price-desc": list.sort((a, b) => b.prices["50ml"] - a.prices["50ml"]); break;
        case "newest": list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)); break;
        default: list.sort((a, b) => Number(b.featured) - Number(a.featured));
      }

      document.getElementById("ihProductCount").textContent = `Showing ${list.length} fragrances`;
      allGrid.innerHTML = list.length
        ? list.map((p) => `<div class="col-6 col-md-4 col-lg-3">${createProductCard(p)}</div>`).join("")
        : `<div class="col-12 text-center py-5 text-muted">No fragrances match your selected filters.</div>`;
    }

    [catFilter, priceFilter, stockFilter, sortSelect].forEach((el) => el?.addEventListener("change", renderAllProducts));
    renderAllProducts();
  }

  const reviewTrack = document.getElementById("ihReviewsTrack");
  if (reviewTrack && window.IH_REVIEWS) {
    reviewTrack.innerHTML = window.IH_REVIEWS.map((r) => `
      <div class="ih-carousel-item">
        <div class="p-4 bg-white border rounded h-100 d-flex flex-column">
          <div class="ih-stars mb-2">★★★★★ <span class="text-muted small">(Sample Review)</span></div>
          <h6 class="fw-bold mb-2">${r.title}</h6>
          <p class="small text-muted flex-grow-1">"${r.comment}"</p>
          <div class="pt-2 border-top small"><strong>${r.customerName}</strong> · <span class="text-muted">${r.productName}</span></div>
        </div>
      </div>`).join("");

    document.getElementById("ihRevPrev")?.addEventListener("click", () => reviewTrack.scrollBy({ left: -300, behavior: "smooth" }));
    document.getElementById("ihRevNext")?.addEventListener("click", () => reviewTrack.scrollBy({ left: 300, behavior: "smooth" }));
    setInterval(() => {
      if (reviewTrack.scrollLeft + reviewTrack.clientWidth >= reviewTrack.scrollWidth - 10) {
        reviewTrack.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        reviewTrack.scrollBy({ left: 290, behavior: "smooth" });
      }
    }, 4800);
  }

  const contactForm = document.getElementById("ihContactForm");
  if (contactForm) {
    contactForm.addEventListener("submit", function (e) {
      e.preventDefault();
      const name = document.getElementById("contactName").value.trim();
      const phone = document.getElementById("contactPhone").value.trim();
      const msg = document.getElementById("contactMessage").value.trim();
      if (!name || !phone || !msg) {
        contactForm.classList.add("was-validated");
        return;
      }
      const clean = window.IH_CONFIG.whatsappNumber.replace(/[^0-9]/g, "");
      const text = `IMPRESSION HOUSE – CUSTOMER INQUIRY\nName: ${name}\nPhone: ${phone}\nMessage: ${msg}`;
      window.open(`https://wa.me/${clean}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    });
  }

  const notifyBtn = document.getElementById("ihEnableNotificationsBtn");
  const notifyStatus = document.getElementById("ihNotificationStatus");
  if (notifyBtn && notifyStatus) {
    notifyBtn.addEventListener("click", async () => {
      if (!("Notification" in window)) {
        notifyStatus.textContent = "Browser notifications are not supported on this device.";
        return;
      }
      const perm = await Notification.requestPermission();
      if (perm === "granted") {
        notifyStatus.textContent = "Browser permission granted. Note: Background promotional alerts while you are away require connecting a future push-notification backend service.";
      } else {
        notifyStatus.textContent = "Notification permission was not granted.";
      }
    });
  }
});foud