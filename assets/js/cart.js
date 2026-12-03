window.IH_CART = (function () {
  const STORAGE_KEY = "ih_cart_items_v1";
  const NOTICE_DISMISSED_KEY = "ih_cart_notice_dismissed_v1";

  function isInProductsFolder() {
    return window.location.pathname.replace(/\\/g, "/").includes("/products/");
  }

  function resolveImage(src) {
    if (!src) return "";
    if (typeof window.ihAssetPath === "function") {
      return window.ihAssetPath(src);
    }
    const clean = String(src).replace(/^\/+/, "");
    if (clean.startsWith("../")) return clean;
    return isInProductsFolder() ? `../${clean}` : clean;
  }

  function detailLink(slug) {
    const prefix = isInProductsFolder() ? "" : "products/";
    return `${prefix}index.html?slug=${encodeURIComponent(slug)}`;
  }

  function rootLink(path) {
    const clean = String(path).replace(/^\/+/, "");
    return isInProductsFolder() ? `../${clean}` : clean;
  }

  function getItems() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch (e) { return []; }
  }

  function saveItems(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    renderAll();
  }

  function formatPKR(amount) {
    return `${window.IH_CONFIG.currencySymbol} ${Number(amount).toLocaleString("en-PK")}`;
  }

  function addItem(productId, size = "50ml", qty = 1) {
    const product = window.IH_PRODUCTS.find((p) => p.id === productId);
    if (!product || !product.inStock) return false;
    const items = getItems();
    const existing = items.find((i) => i.productId === productId && i.size === size);
    if (existing) {
      existing.qty += Math.max(1, Number(qty));
      existing.image = product.images[0];
    } else {
      items.push({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        image: product.images[0],
        size: size,
        unitPrice: product.prices[size],
        qty: Math.max(1, Number(qty))
      });
    }
    saveItems(items);
    const drawerEl = document.getElementById("ihCartDrawer");
    if (drawerEl && window.bootstrap) {
      bootstrap.Offcanvas.getOrCreateInstance(drawerEl).show();
    }
    return true;
  }

  function updateQty(productId, size, delta) {
    const items = getItems();
    const idx = items.findIndex((i) => i.productId === productId && i.size === size);
    if (idx === -1) return;
    items[idx].qty += delta;
    if (items[idx].qty <= 0) items.splice(idx, 1);
    saveItems(items);
  }

  function removeItem(productId, size) {
    const items = getItems().filter((i) => !(i.productId === productId && i.size === size));
    saveItems(items);
  }

  function clearCart() { saveItems([]); }

  function getTotals() {
    const items = getItems();
    const totalCount = items.reduce((sum, i) => sum + i.qty, 0);
    const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.qty, 0);
    const isFreeDelivery = subtotal > window.IH_CONFIG.freeDeliveryThreshold;
    return { items, totalCount, subtotal, isFreeDelivery };
  }

  function renderAll() {
    const { items, totalCount, subtotal, isFreeDelivery } = getTotals();
    document.querySelectorAll(".ih-cart-count").forEach((el) => { el.textContent = totalCount; });

    const noticeHtml = localStorage.getItem(NOTICE_DISMISSED_KEY) === "1" ? "" :
      `<div class="alert alert-light border d-flex justify-content-between align-items-center py-2 px-3 small mb-3">
         <span>Your cart items are saved locally in this browser.</span>
         <button type="button" class="btn-close btn-sm" aria-label="Dismiss" onclick="localStorage.setItem('${NOTICE_DISMISSED_KEY}','1');this.parentElement.remove();"></button>
       </div>`;

    const drawerBody = document.getElementById("ihCartDrawerBody");
    const drawerFooter = document.getElementById("ihCartDrawerFooter");
    if (drawerBody && drawerFooter) {
      if (items.length === 0) {
        drawerBody.innerHTML = `${noticeHtml}<div class="text-center py-5"><p class="text-muted mb-3">Your shopping bag is currently empty.</p><a href="${rootLink("index.html#all-products")}" class="ih-btn-gold" data-bs-dismiss="offcanvas">Explore Perfumes</a></div>`;
        drawerFooter.innerHTML = "";
      } else {
        drawerBody.innerHTML = noticeHtml + items.map((item) => `
          <div class="d-flex gap-3 py-3 border-bottom align-items-center">
            <img src="${resolveImage(item.image)}" alt="${item.name}" width="64" height="72" class="rounded object-fit-cover border">
            <div class="flex-grow-1">
              <a href="${detailLink(item.slug)}" class="fw-semibold text-dark text-decoration-none d-block">${item.name}</a>
              <span class="badge bg-light text-dark border mb-1">${item.size}</span>
              <div class="small fw-bold">${formatPKR(item.unitPrice)} × ${item.qty} = ${formatPKR(item.unitPrice * item.qty)}</div>
              <div class="d-flex align-items-center gap-2 mt-2">
                <button class="btn btn-sm btn-outline-secondary px-2 py-0" onclick="IH_CART.updateQty('${item.productId}','${item.size}',-1)">−</button>
                <span class="small fw-semibold">${item.qty}</span>
                <button class="btn btn-sm btn-outline-secondary px-2 py-0" onclick="IH_CART.updateQty('${item.productId}','${item.size}',1)">+</button>
                <button class="btn btn-sm btn-link text-danger ms-auto p-0 small" onclick="IH_CART.removeItem('${item.productId}','${item.size}')">Remove</button>
              </div>
            </div>
          </div>`).join("");

        drawerFooter.innerHTML = `
          <div class="d-flex justify-content-between mb-1"><span class="text-muted">Subtotal</span><span class="fw-bold">${formatPKR(subtotal)}</span></div>
          <div class="d-flex justify-content-between mb-3 small"><span class="text-muted">Delivery</span><span class="fw-semibold ${isFreeDelivery ? "text-success" : "text-dark"}">${isFreeDelivery ? "FREE DELIVERY" : "Delivery charges to be confirmed on WhatsApp"}</span></div>
          <div class="d-grid gap-2">
            <a href="${rootLink("cart.html#checkoutSection")}" class="ih-btn-gold text-center">Proceed to Checkout</a>
            <a href="${rootLink("cart.html")}" class="ih-btn-outline-dark text-center">View Full Cart</a>
          </div>`;
      }
    }

    const cartPageContainer = document.getElementById("ihCartPageContainer");
    if (cartPageContainer) {
      if (items.length === 0) {
        cartPageContainer.innerHTML = `<div class="text-center py-5 bg-light rounded border"><h3 class="mb-2">Your Cart Is Empty</h3><p class="text-muted mb-4">Browse our luxury fragrances to add items to your order.</p><a href="${rootLink("index.html#all-products")}" class="ih-btn-gold">Browse Perfumes</a></div>`;
      } else {
        cartPageContainer.innerHTML = `${noticeHtml}
          <div class="table-responsive border rounded">
            <table class="table align-middle mb-0">
              <thead class="table-light"><tr><th>Perfume</th><th>Size</th><th>Price</th><th>Quantity</th><th class="text-end">Total</th></tr></thead>
              <tbody>
                ${items.map((item) => `
                  <tr>
                    <td>
                      <div class="d-flex align-items-center gap-3">
                        <img src="${resolveImage(item.image)}" alt="${item.name}" width="68" height="76" class="rounded object-fit-cover border">
                        <div>
                          <a href="${detailLink(item.slug)}" class="fw-bold text-dark text-decoration-none">${item.name}</a>
                          <div><button class="btn btn-link text-danger p-0 small" onclick="IH_CART.removeItem('${item.productId}','${item.size}')">Remove</button></div>
                        </div>
                      </div>
                    </td>
                    <td><span class="badge bg-dark text-warning">${item.size}</span></td>
                    <td>${formatPKR(item.unitPrice)}</td>
                    <td>
                      <div class="btn-group btn-group-sm">
                        <button class="btn btn-outline-dark" onclick="IH_CART.updateQty('${item.productId}','${item.size}',-1)">−</button>
                        <span class="btn btn-light disabled text-dark fw-bold">${item.qty}</span>
                        <button class="btn btn-outline-dark" onclick="IH_CART.updateQty('${item.productId}','${item.size}',1)">+</button>
                      </div>
                    </td>
                    <td class="text-end fw-bold">${formatPKR(item.unitPrice * item.qty)}</td>
                  </tr>`).join("")}
              </tbody>
            </table>
          </div>
          <div class="row justify-content-end mt-4">
            <div class="col-md-5">
              <div class="p-4 border rounded bg-light">
                <div class="d-flex justify-content-between mb-2"><span>Subtotal</span><strong>${formatPKR(subtotal)}</strong></div>
                <div class="d-flex justify-content-between mb-2 small"><span>Delivery</span><strong class="${isFreeDelivery ? "text-success" : ""}">${isFreeDelivery ? "FREE DELIVERY" : "Delivery charges to be confirmed on WhatsApp"}</strong></div>
                <hr>
                <div class="d-flex justify-content-between fs-5 mb-3"><span>Estimated Total</span><strong>${formatPKR(subtotal)}</strong></div>
                <a href="#checkoutSection" class="ih-btn-gold w-100 text-center">Proceed to Checkout</a>
              </div>
            </div>
          </div>`;
      }
    }
  }

  return { getItems, addItem, updateQty, removeItem, clearCart, getTotals, formatPKR, renderAll };
})();