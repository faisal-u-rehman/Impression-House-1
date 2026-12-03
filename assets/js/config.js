/**
 * IMPRESSION HOUSE — Central Store Configuration
 * Edit this file to update WhatsApp number, delivery thresholds, payment accounts, and SEO settings.
 */
window.IH_CONFIG = {
  brandName: "IMPRESSION HOUSE",
  tagline: "Crafted Luxury Fragrances",
  currencySymbol: "Rs.",
  currencyCode: "PKR",

  // Replace with your live WhatsApp business number (international format without spaces)
  whatsappNumber: "+923001234567",
  whatsappDisplay: "+92 300 1234567",

  // Free delivery applies strictly to subtotals ABOVE this amount (Rs. 5,000)
  freeDeliveryThreshold: 5000,
  announcementText: "FREE DELIVERY ON ORDERS ABOVE RS. 5,000",

  // Editable Placeholder Payment Account Details (Replace with real details before launch)
  paymentAccounts: {
    bank: {
      label: "Bank Transfer (Placeholder)",
      bankName: "HBL / Meezan Bank (Sample Placeholder)",
      accountTitle: "IMPRESSION HOUSE (Placeholder Title)",
      accountNumber: "0123-4567890123 (Placeholder)",
      iban: "PK00MEZN0000001234567890 (Placeholder)"
    },
    easypaisa: {
      label: "Easypaisa (Placeholder)",
      accountTitle: "IMPRESSION HOUSE (Placeholder Title)",
      accountNumber: "0300-1234567 (Placeholder)"
    },
    jazzcash: {
      label: "JazzCash (Placeholder)",
      accountTitle: "IMPRESSION HOUSE (Placeholder Title)",
      accountNumber: "0300-1234567 (Placeholder)"
    }
  },

  // Pakistan Major Cities for Searchable Checkout Dropdown
  cities: [
    "Karachi", "Lahore", "Islamabad", "Rawalpindi", "Faisalabad",
    "Multan", "Peshawar", "Quetta", "Sialkot", "Gujranwala",
    "Hyderabad", "Bahawalpur", "Sargodha", "Sukkur", "Larkana",
    "Abbottabad", "Mardan", "Sahiwal", "Mirpur", "Muzaffarabad"
  ],

  // Editable Default SEO Metadata
  seo: {
    title: "IMPRESSION HOUSE | Luxury Perfumes & Extrait de Parfum in Pakistan",
    description: "Discover Impression House — crafted luxury perfumes for men, women, and unisex connoisseurs. Free delivery across Pakistan on orders above Rs. 5,000.",
    keywords: "Impression House, luxury perfumes Pakistan, extrait de parfum, oud perfume, men perfume, women perfume, unisex fragrance",
    ogImage: "/assets/images/logo/og-banner.jpg"
  },

  // Future Backend / Admin API Hook (Ready for future database integration)
  api: {
    enabled: false,
    baseUrl: ""
  }
};
