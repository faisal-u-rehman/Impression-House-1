window.IH_CHECKOUT = (function () {
  function generateOrderRef() {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `IH-${yyyy}${mm}${dd}-${rand}`;
  }

  function buildWhatsAppMessage(order) {
    const itemLines = order.items
      .map((i) => `- ${i.name} – ${i.size} × ${i.qty} = ${IH_CART.formatPKR(i.unitPrice * i.qty)}`)
      .join("\n");
    const deliveryLine = order.isFreeDelivery ? "FREE" : "Delivery charges to be confirmed on WhatsApp";
    let paymentLine = order.paymentMethod;
    if (order.paymentMethod !== "Cash on Delivery") {
      paymentLine += " (Online Payment — Customer to attach payment screenshot manually in WhatsApp chat)";
    }
    return [
      "IMPRESSION HOUSE – NEW ORDER",
      `Order Reference: ${order.reference}`,
      `Customer: ${order.fullName}`,
      `Phone: ${order.whatsappPhone}`,
      `Alternative Phone: ${order.altPhone || "Not Provided"}`,
      `City: ${order.city}`,
      `Address: ${order.address}`,
      "ORDER DETAILS",
      itemLines,
      `Subtotal: ${IH_CART.formatPKR(order.subtotal)}`,
      `Delivery: ${deliveryLine}`,
      `Total: ${IH_CART.formatPKR(order.subtotal)}`,
      `Payment: ${paymentLine}`,
      `Order Notes: ${order.notes || "Not Provided"}`,
      "Thank you for choosing Impression House!"
    ].join("\n");
  }

  function getWhatsAppUrl(message) {
    const cleanPhone = window.IH_CONFIG.whatsappNumber.replace(/[^0-9]/g, "");
    return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
  }

  function init() {
    const form = document.getElementById("ihCheckoutForm");
    if (!form) return;

    const citySelect = document.getElementById("checkoutCitySelect");
    const customCityWrap = document.getElementById("customCityWrap");
    if (citySelect) {
      window.IH_CONFIG.cities.forEach((city) => {
        const opt = document.createElement("option");
        opt.value = city;
        opt.textContent = city;
        citySelect.appendChild(opt);
      });
      const otherOpt = document.createElement("option");
      otherOpt.value = "__OTHER__";
      otherOpt.textContent = "Other City (Enter Manually)";
      citySelect.appendChild(otherOpt);
      citySelect.addEventListener("change", () => {
        customCityWrap.classList.toggle("d-none", citySelect.value !== "__OTHER__");
      });
    }

    document.querySelectorAll('input[name="paymentMethod"]').forEach((radio) => {
      radio.addEventListener("change", renderPaymentInstructions);
    });
    renderPaymentInstructions();

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const { items, subtotal, isFreeDelivery } = IH_CART.getTotals();
      if (!items.length) {
        alert("Your cart is empty. Please add a perfume before checking out.");
        return;
      }
      const fullName = document.getElementById("checkoutName").value.trim();
      const whatsappPhone = document.getElementById("checkoutPhone").value.trim();
      const altPhone = document.getElementById("checkoutAltPhone").value.trim();
      const selectedCity = citySelect.value;
      const customCity = document.getElementById("checkoutCustomCity").value.trim();
      const city = selectedCity === "__OTHER__" ? customCity : selectedCity;
      const address = document.getElementById("checkoutAddress").value.trim();
      const notes = document.getElementById("checkoutNotes").value.trim();
      const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked').value;

      if (!fullName || !whatsappPhone || !city || !address) {
        form.classList.add("was-validated");
        return;
      }

      const order = { reference: generateOrderRef(), fullName, whatsappPhone, altPhone, city, address, notes, paymentMethod, items, subtotal, isFreeDelivery };
      const waMessage = buildWhatsAppMessage(order);
      const waUrl = getWhatsAppUrl(waMessage);

      const checkoutWrap = document.getElementById("checkoutSection");
      const cartWrap = document.getElementById("ihCartPageContainer");
      const successWrap = document.getElementById("orderConfirmationSection");

      if (cartWrap) cartWrap.classList.add("d-none");
      if (checkoutWrap) checkoutWrap.classList.add("d-none");
      if (successWrap) {
        successWrap.classList.remove("d-none");
        successWrap.innerHTML = `
          <div class="p-4 p-md-5 border rounded bg-light">
            <span class="badge bg-dark text-warning mb-2">ORDER PREPARED</span>
            <h2 class="mb-2">Thank You, ${order.fullName}!</h2>
            <p class="text-muted">Your order summary has been prepared in your browser. Click the WhatsApp button below to send your order and confirm with our team.</p>
            <div class="p-3 bg-white border rounded mb-4">
              <div class="small text-muted">Order Reference Number</div>
              <div class="fs-4 fw-bold text-dark">${order.reference}</div>
            </div>
            <h5 class="mb-3">Order Summary</h5>
            <ul class="list-group mb-3">
              ${order.items.map((i) => `<li class="list-group-item d-flex justify-content-between"><span>${i.name} (${i.size}) × ${i.qty}</span><strong>${IH_CART.formatPKR(i.unitPrice * i.qty)}</strong></li>`).join("")}
              <li class="list-group-item d-flex justify-content-between"><span>Subtotal</span><strong>${IH_CART.formatPKR(order.subtotal)}</strong></li>
              <li class="list-group-item d-flex justify-content-between"><span>Delivery</span><strong>${order.isFreeDelivery ? "FREE DELIVERY" : "Delivery charges to be confirmed on WhatsApp"}</strong></li>
              <li class="list-group-item d-flex justify-content-between"><span>Payment Method</span><strong>${order.paymentMethod}</strong></li>
              <li class="list-group-item d-flex justify-content-between fs-5"><span>Total</span><strong>${IH_CART.formatPKR(order.subtotal)}</strong></li>
            </ul>
            ${order.paymentMethod !== "Cash on Delivery" ? `<div class="alert alert-warning small"><strong>Online Payment Reminder:</strong> WhatsApp links cannot attach images automatically. Once WhatsApp opens with your prefilled order message, please manually attach your payment screenshot in the chat.</div>` : ""}
            <a href="${waUrl}" target="_blank" rel="noopener" class="btn btn-success btn-lg w-100 fw-semibold">Confirm & Send Order on WhatsApp</a>
          </div>`;
      }
      IH_CART.clearCart();
    });
  }

  function renderPaymentInstructions() {
    const box = document.getElementById("paymentInstructionsBox");
    const checked = document.querySelector('input[name="paymentMethod"]:checked');
    if (!box || !checked) return;
    const val = checked.value;
    const acc = window.IH_CONFIG.paymentAccounts;
    if (val === "Cash on Delivery") {
      box.innerHTML = `<p class="small text-muted mb-0">Pay in cash upon delivery at your doorstep.</p>`;
      return;
    }
    let details = "";
    if (val === "Bank Transfer") {
      details = `<strong>${acc.bank.bankName}</strong><br>Title: ${acc.bank.accountTitle}<br>Account: ${acc.bank.accountNumber}<br>IBAN: ${acc.bank.iban}`;
    } else if (val === "Easypaisa") {
      details = `<strong>${acc.easypaisa.label}</strong><br>Title: ${acc.easypaisa.accountTitle}<br>Number: ${acc.easypaisa.accountNumber}`;
    } else if (val === "JazzCash") {
      details = `<strong>${acc.jazzcash.label}</strong><br>Title: ${acc.jazzcash.accountTitle}<br>Number: ${acc.jazzcash.accountNumber}`;
    }
    box.innerHTML = `
      <div class="p-3 bg-white border rounded small">
        <div class="text-uppercase fw-bold text-warning-emphasis mb-1">Sample Placeholder Account Details</div>
        <div class="mb-2">${details}</div>
        <div class="text-muted">Complete your transfer, then click <strong>Confirm Order</strong>. After WhatsApp opens with your order message, please manually attach your payment screenshot in the chat.</div>
      </div>`;
  }

  return { init };
})();
