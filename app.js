/* ==========================================================================
   RP MILK UNION LTD — Storefront, Subscription & COD Order Logic
   Supports: Product filtering, search, quick-view details, daily milk
   subscription builder, Cash on Delivery (COD) checkout, printable receipt,
   and local device order tracking.
   ========================================================================== */

const PRODUCTS = [
  {
    id: "farm-fresh-full-cream",
    name: "Farm Fresh Full Cream Milk",
    category: "milk",
    unit: "1 Litre Pouch / Bottle",
    price: 68,
    fat: "6.0% Fat",
    snf: "9.0% SNF",
    badge: "Best Seller",
    shortDesc: "Rich, creamy morning milk chilled at 4°C within 3 hours of milking.",
    details: "Sourced every dawn from partner dairy farms and cold-chain chilled to 4°C so natural creaminess and sweetness reach your doorstep by morning.",
    nutrition: { energy: "98 kcal / 100ml", protein: "3.4g", fat: "6.0g", calcium: "125mg", shelfLife: "48 hrs chilled (4°C)" },
    image: "https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "toned-morning-milk",
    name: "Light & Healthy Toned Milk",
    category: "milk",
    unit: "1 Litre Pack",
    price: 56,
    fat: "3.0% Fat",
    snf: "8.5% SNF",
    badge: "Daily Favorite",
    shortDesc: "Balanced everyday milk ideal for tea, coffee, cereal, and family cooking.",
    details: "Standardized to 3.0% fat and 8.5% SNF for light everyday nutrition without compromising rich dairy taste in morning chai and coffee.",
    nutrition: { energy: "58 kcal / 100ml", protein: "3.1g", fat: "3.0g", calcium: "120mg", shelfLife: "48 hrs chilled (4°C)" },
    image: "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "double-toned-fit-milk",
    name: "Double Toned Wellness Milk",
    category: "milk",
    unit: "500 ml / 1 Litre",
    price: 52,
    fat: "1.5% Fat",
    snf: "9.0% SNF",
    badge: "Low Fat",
    shortDesc: "Low-fat high-calcium milk crafted for fitness routines and light meals.",
    details: "Offers natural dairy protein and calcium with just 1.5% fat—great for smoothies, oats, and calorie-conscious daily diets.",
    nutrition: { energy: "46 kcal / 100ml", protein: "3.2g", fat: "1.5g", calcium: "122mg", shelfLife: "48 hrs chilled (4°C)" },
    image: "https://images.unsplash.com/photo-1528498033373-3c6c08e93d79?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "a2-deshi-cow-milk",
    name: "A2 Heritage Cow Milk",
    category: "milk",
    unit: "1 Litre Glass / Pouch",
    price: 86,
    fat: "4.5% Fat",
    snf: "8.8% SNF",
    badge: "Heritage A2",
    shortDesc: "Naturally A2 beta-casein milk collected from indigenous breeds.",
    details: "Carefully segregated morning collection from indigenous cows, lab-screened for purity, adulteration-free assurance, and clean taste.",
    nutrition: { energy: "74 kcal / 100ml", protein: "3.5g", fat: "4.5g", calcium: "128mg", shelfLife: "48 hrs chilled (4°C)" },
    image: "https://images.unsplash.com/photo-1517448931760-9bf4414148c5?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "set-farm-curd",
    name: "Thick Clay-Style Farm Curd (Dahi)",
    category: "curd-paneer",
    unit: "400 g Cup",
    price: 48,
    fat: "3.5% Fat",
    snf: "9.2% SNF",
    badge: "Fresh Batch",
    shortDesc: "Naturally set, creamy, non-sour curd made from pure milk.",
    details: "Cultured gently with live probiotic starter cultures for a thick, spoonable texture that pairs well with meals, raita, and lassi.",
    nutrition: { energy: "82 kcal / 100g", protein: "3.6g", fat: "3.5g", calcium: "130mg", shelfLife: "5 days chilled (4°C)" },
    image: "https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "malai-fresh-paneer",
    name: "Soft Malai Fresh Paneer",
    category: "curd-paneer",
    unit: "200 g Block",
    price: 95,
    fat: "20.0% Fat",
    snf: "Protein Rich",
    badge: "High Protein",
    shortDesc: "Tender, juicy cottage cheese pressed fresh every morning.",
    details: "Made daily without preservatives or stabilizers so cubes stay soft and moist in curries, tikkas, parathas, and grilled bowls.",
    nutrition: { energy: "265 kcal / 100g", protein: "18.3g", fat: "20.0g", calcium: "208mg", shelfLife: "4 days chilled (4°C)" },
    image: "https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "danedar-cow-ghee",
    name: "Traditional Danedar Cow Ghee",
    category: "ghee-butter",
    unit: "500 ml Jar",
    price: 390,
    fat: "99.7% Milk Fat",
    snf: "Aroma Rich",
    badge: "Slow Simmered",
    shortDesc: "Granular golden ghee slow-simmered for rich aroma and cooking.",
    details: "Prepared in small batches with a granular danedar texture and warm nutty aroma—ideal for dal tadka, rotis, sweets, and festive cooking.",
    nutrition: { energy: "898 kcal / 100ml", protein: "0.0g", fat: "99.7g", calcium: "0mg", shelfLife: "9 months cool & dry" },
    image: "https://images.unsplash.com/photo-1600788886242-5c96aabe3757?auto=format&fit=crop&w=900&q=80"
  },
  {
    id: "farm-table-butter",
    name: "Churned Farm Table Butter",
    category: "ghee-butter",
    unit: "200 g Pack",
    price: 115,
    fat: "80.0% Milk Fat",
    snf: "Smooth Spread",
    badge: "Cream Churned",
    shortDesc: "Smooth, lightly salted table butter churned from fresh cream.",
    details: "Spreads effortlessly on warm toast, sandwiches, and baked snacks with balanced dairy richness.",
    nutrition: { energy: "717 kcal / 100g", protein: "0.8g", fat: "80.0g", calcium: "24mg", shelfLife: "30 days chilled (4°C)" },
    image: "https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=900&q=80"
  }
];

const DELIVERY_FEE = 0; // Complimentary doorstep delivery by RP MILK UNION LTD
const STORAGE_CART_KEY = "rpmu_cart_v1";
const STORAGE_ORDERS_KEY = "rpmu_cod_orders_v1";

let state = {
  category: "all",
  search: "",
  cart: loadCart(),
  orders: loadOrders(),
  activeProductId: null
};

function loadCart() {
  try {
    const raw = localStorage.getItem(STORAGE_CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(state.cart));
  } catch {
    // Ignore storage quota issues in restricted browser modes
  }
}

function loadOrders() {
  try {
    const raw = localStorage.getItem(STORAGE_ORDERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveOrders() {
  try {
    localStorage.setItem(STORAGE_ORDERS_KEY, JSON.stringify(state.orders));
  } catch {
    // Ignore storage quota issues in restricted browser modes
  }
}

function formatINR(amount) {
  return "₹" + Number(amount || 0).toLocaleString("en-IN");
}

function escapeHtml(str) {
  return String(str || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Navigation & Dropdown helpers
function toggleMoreDropdown(forceState) {
  const menu = document.getElementById("more-dropdown-menu");
  const btn = document.getElementById("more-dropdown-btn");
  if (!menu || !btn) return;
  const shouldOpen = typeof forceState === "boolean" ? forceState : menu.classList.contains("hidden");
  menu.classList.toggle("hidden", !shouldOpen);
  btn.setAttribute("aria-expanded", String(shouldOpen));
}

function closeMoreDropdown() {
  toggleMoreDropdown(false);
}

function toggleMobileMenu(forceState) {
  const drawer = document.getElementById("mobile-menu-drawer");
  const openIcon = document.getElementById("mobile-menu-open-icon");
  const closeIcon = document.getElementById("mobile-menu-close-icon");
  if (!drawer) return;
  const shouldOpen = typeof forceState === "boolean" ? forceState : drawer.classList.contains("hidden");
  drawer.classList.toggle("hidden", !shouldOpen);
  if (openIcon && closeIcon) {
    openIcon.classList.toggle("hidden", shouldOpen);
    closeIcon.classList.toggle("hidden", !shouldOpen);
  }
}

// Product rendering & filtering
function setCategory(cat) {
  state.category = cat;
  document.querySelectorAll(".category-pill").forEach((btn) => {
    const active = btn.dataset.category === cat;
    btn.classList.toggle("bg-[#1E1E1E]", active);
    btn.classList.toggle("text-white", active);
    btn.classList.toggle("bg-[#FAF8F3]", !active);
    btn.classList.toggle("text-[#1E1E1E]", !active);
  });
  renderProducts();
}

function handleSearchInput(value) {
  state.search = (value || "").trim().toLowerCase();
  const desktopInput = document.getElementById("desktop-search-input");
  const mobileInput = document.getElementById("mobile-search-input");
  if (desktopInput && desktopInput.value !== value) desktopInput.value = value;
  if (mobileInput && mobileInput.value !== value) mobileInput.value = value;
  renderProducts();
}

function renderProducts() {
  const grid = document.getElementById("products-grid");
  const emptyState = document.getElementById("products-empty-state");
  if (!grid) return;

  const filtered = PRODUCTS.filter((item) => {
    const matchesCategory = state.category === "all" || item.category === state.category;
    const matchesSearch =
      !state.search ||
      item.name.toLowerCase().includes(state.search) ||
      item.shortDesc.toLowerCase().includes(state.search) ||
      item.fat.toLowerCase().includes(state.search);
    return matchesCategory && matchesSearch;
  });

  if (emptyState) {
    emptyState.classList.toggle("hidden", filtered.length > 0);
  }

  grid.innerHTML = filtered
    .map(
      (item) => `
      <article class="paper-card rounded-2xl overflow-hidden flex flex-col justify-between">
        <div>
          <div class="relative h-48 bg-[#EAE5D9] overflow-hidden">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" class="w-full h-full object-cover" loading="lazy" />
            <span class="absolute top-3 left-3 bg-[#F2B705] text-[#1E1E1E] text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
              ${escapeHtml(item.badge)}
            </span>
            <span class="absolute bottom-3 right-3 bg-[#1E1E1E]/85 text-white text-[11px] font-medium px-2.5 py-0.5 rounded-full">
              ${escapeHtml(item.fat)}
            </span>
          </div>
          <div class="p-4">
            <div class="flex items-start justify-between gap-2">
              <h3 class="font-display font-bold text-base leading-snug text-[#1E1E1E]">${escapeHtml(item.name)}</h3>
              <span class="font-display font-extrabold text-base text-[#D94126] whitespace-nowrap">${formatINR(item.price)}</span>
            </div>
            <p class="text-xs text-[#55514B] mt-1">${escapeHtml(item.unit)}</p>
            <p class="text-sm text-[#3F3C37] mt-2.5 leading-relaxed">${escapeHtml(item.shortDesc)}</p>
          </div>
        </div>
        <div class="px-4 pb-4 pt-2 flex items-center gap-2 border-t border-[#ECE7DC]">
          <button type="button" onclick="openProductModal('${item.id}')" class="flex-1 py-2 px-3 rounded-xl border border-[#1E1E1E]/20 text-xs font-semibold text-[#1E1E1E] hover:bg-[#EFECE4] transition cursor-pointer">
            Details & Nutrition
          </button>
          <button type="button" onclick="addToCart('${item.id}', 1)" class="py-2 px-3.5 rounded-xl bg-[#D94126] hover:bg-[#BE351D] text-white text-xs font-bold transition cursor-pointer">
            + Add COD
          </button>
        </div>
      </article>
    `
    )
    .join("");
}

// Product Detail Modal
function openProductModal(productId) {
  const item = PRODUCTS.find((p) => p.id === productId);
  const modal = document.getElementById("product-detail-modal");
  if (!item || !modal) return;

  state.activeProductId = item.id;
  document.getElementById("pdm-img").src = item.image;
  document.getElementById("pdm-img").alt = item.name;
  document.getElementById("pdm-badge").textContent = item.badge;
  document.getElementById("pdm-title").textContent = item.name;
  document.getElementById("pdm-unit").textContent = `${item.unit} • ${item.fat} • ${item.snf}`;
  document.getElementById("pdm-price").textContent = formatINR(item.price);
  document.getElementById("pdm-desc").textContent = item.details;
  document.getElementById("pdm-energy").textContent = item.nutrition.energy;
  document.getElementById("pdm-protein").textContent = item.nutrition.protein;
  document.getElementById("pdm-fat").textContent = item.nutrition.fat;
  document.getElementById("pdm-calcium").textContent = item.nutrition.calcium;
  document.getElementById("pdm-shelf").textContent = item.nutrition.shelfLife;

  modal.classList.remove("hidden");
  document.body.classList.add("overflow-hidden");
}

function closeProductModal() {
  const modal = document.getElementById("product-detail-modal");
  if (modal) modal.classList.add("hidden");
  document.body.classList.remove("overflow-hidden");
  state.activeProductId = null;
}

function addActiveProductToCart() {
  if (state.activeProductId) {
    addToCart(state.activeProductId, 1);
    closeProductModal();
    openCartDrawer();
  }
}

// Subscription builder
function updateSubscriptionPreview() {
  const milkSelect = document.getElementById("sub-milk-type");
  const qtyInput = document.getElementById("sub-daily-qty");
  const daysSelect = document.getElementById("sub-days-count");
  if (!milkSelect || !qtyInput || !daysSelect) return;

  const milk = PRODUCTS.find((p) => p.id === milkSelect.value) || PRODUCTS[0];
  const qty = Math.max(0.5, Math.min(10, parseFloat(qtyInput.value) || 1));
  const days = parseInt(daysSelect.value, 10) || 30;
  const total = Math.round(milk.price * qty * days);

  document.getElementById("sub-preview-title").textContent = `${qty} L/day × ${days} Days (${milk.name})`;
  document.getElementById("sub-preview-rate").textContent = `${formatINR(milk.price)} per Litre • Doorstep Cash on Delivery`;
  document.getElementById("sub-preview-total").textContent = formatINR(total);
}

function addSubscriptionToCart() {
  const milkSelect = document.getElementById("sub-milk-type");
  const qtyInput = document.getElementById("sub-daily-qty");
  const daysSelect = document.getElementById("sub-days-count");
  const slotSelect = document.getElementById("sub-slot");

  const milk = PRODUCTS.find((p) => p.id === milkSelect.value) || PRODUCTS[0];
  const qty = Math.max(0.5, Math.min(10, parseFloat(qtyInput.value) || 1));
  const days = parseInt(daysSelect.value, 10) || 30;
  const slot = slotSelect ? slotSelect.value : "Morning (5:30 AM – 7:30 AM)";
  const planTotal = Math.round(milk.price * qty * days);

  const subId = `sub-${milk.id}-${qty}L-${days}d-${slot}`;
  const existing = state.cart.find((c) => c.id === subId);

  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({
      id: subId,
      name: `${milk.name} (${qty}L/day, ${days}d Plan)`,
      meta: `Slot: ${slot} • Pay Cash on Delivery`,
      unitPrice: planTotal,
      qty: 1,
      image: milk.image
    });
  }

  saveCart();
  renderCart();
  openCartDrawer();
}

// Cart operations
function addToCart(productId, qty = 1) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;

  const existing = state.cart.find((c) => c.id === product.id);
  if (existing) {
    existing.qty += qty;
  } else {
    state.cart.push({
      id: product.id,
      name: product.name,
      meta: `${product.unit} • Cash on Delivery`,
      unitPrice: product.price,
      qty,
      image: product.image
    });
  }

  saveCart();
  renderCart();
  showToast(`Added "${product.name}" to your COD basket`);
}

function updateCartQty(itemId, delta) {
  const idx = state.cart.findIndex((c) => c.id === itemId);
  if (idx === -1) return;
  state.cart[idx].qty += delta;
  if (state.cart[idx].qty <= 0) {
    state.cart.splice(idx, 1);
  }
  saveCart();
  renderCart();
}

function removeCartItem(itemId) {
  state.cart = state.cart.filter((c) => c.id !== itemId);
  saveCart();
  renderCart();
}

function getCartSubtotal() {
  return state.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
}

function getCartCount() {
  return state.cart.reduce((sum, item) => sum + item.qty, 0);
}

function renderCart() {
  const count = getCartCount();
  const subtotal = getCartSubtotal();

  const headerBadge = document.getElementById("header-cart-count");
  const mobileBadge = document.getElementById("mobile-cart-count");
  if (headerBadge) headerBadge.textContent = String(count);
  if (mobileBadge) mobileBadge.textContent = String(count);

  const listEl = document.getElementById("cart-items-list");
  const emptyEl = document.getElementById("cart-empty-state");
  const summaryEl = document.getElementById("cart-summary-box");

  if (!listEl) return;

  if (state.cart.length === 0) {
    listEl.innerHTML = "";
    if (emptyEl) emptyEl.classList.remove("hidden");
    if (summaryEl) summaryEl.classList.add("hidden");
    return;
  }

  if (emptyEl) emptyEl.classList.add("hidden");
  if (summaryEl) summaryEl.classList.remove("hidden");

  listEl.innerHTML = state.cart
    .map(
      (item) => `
      <div class="flex gap-3 bg-[#FAF8F3] border border-[#E5DFD2] rounded-xl p-3 items-center">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" class="w-14 h-14 rounded-lg object-cover shrink-0 bg-[#EAE5D9]" />
        <div class="flex-1 min-w-0">
          <p class="font-semibold text-sm text-[#1E1E1E] truncate">${escapeHtml(item.name)}</p>
          <p class="text-[11px] text-[#55514B] truncate">${escapeHtml(item.meta)}</p>
          <p class="text-xs font-bold text-[#D94126] mt-0.5">${formatINR(item.unitPrice * item.qty)}</p>
        </div>
        <div class="flex items-center gap-1.5">
          <button type="button" onclick="updateCartQty('${escapeHtml(item.id)}', -1)" class="w-7 h-7 rounded-lg border border-[#1E1E1E]/20 font-bold text-sm hover:bg-[#EFECE4] cursor-pointer">−</button>
          <span class="w-6 text-center text-xs font-bold">${item.qty}</span>
          <button type="button" onclick="updateCartQty('${escapeHtml(item.id)}', 1)" class="w-7 h-7 rounded-lg border border-[#1E1E1E]/20 font-bold text-sm hover:bg-[#EFECE4] cursor-pointer">+</button>
          <button type="button" onclick="removeCartItem('${escapeHtml(item.id)}')" aria-label="Remove item" class="ml-1 text-xs text-[#6E6960] hover:text-[#D94126] font-semibold cursor-pointer">✕</button>
        </div>
      </div>
    `
    )
    .join("");

  document.getElementById("cart-subtotal").textContent = formatINR(subtotal);
  document.getElementById("cart-delivery").textContent = "FREE";
  document.getElementById("cart-total").textContent = formatINR(subtotal + DELIVERY_FEE);
}

function openCartDrawer() {
  const drawer = document.getElementById("cart-drawer");
  if (drawer) drawer.classList.remove("hidden");
  document.body.classList.add("overflow-hidden");
}

function closeCartDrawer() {
  const drawer = document.getElementById("cart-drawer");
  if (drawer) drawer.classList.add("hidden");
  document.body.classList.remove("overflow-hidden");
}

// COD Checkout
function openCheckoutModal() {
  if (state.cart.length === 0) {
    showToast("Your basket is empty—add milk or dairy items first");
    return;
  }
  closeCartDrawer();
  const subtotal = getCartSubtotal();
  document.getElementById("cod-summary-items").innerHTML = state.cart
    .map(
      (item) =>
        `<div class="flex justify-between text-xs py-1 border-b border-[#EAE5D9] last:border-b-0">
          <span class="text-[#1E1E1E] font-medium">${escapeHtml(item.name)} × ${item.qty}</span>
          <span class="font-bold text-[#1E1E1E]">${formatINR(item.unitPrice * item.qty)}</span>
        </div>`
    )
    .join("");
  document.getElementById("cod-grand-total").textContent = formatINR(subtotal + DELIVERY_FEE);
  document.getElementById("cod-checkout-modal").classList.remove("hidden");
  document.body.classList.add("overflow-hidden");
}

function closeCheckoutModal() {
  const modal = document.getElementById("cod-checkout-modal");
  if (modal) modal.classList.add("hidden");
  document.body.classList.remove("overflow-hidden");
}

function submitCodOrder(event) {
  event.preventDefault();
  if (state.cart.length === 0) return;

  const customerName = document.getElementById("cod-name").value.trim();
  const phone = document.getElementById("cod-phone").value.trim();
  const address = document.getElementById("cod-address").value.trim();
  const slot = document.getElementById("cod-slot").value;
  const notes = document.getElementById("cod-notes").value.trim();

  const orderId = "RPMU-" + Math.floor(100000 + Math.random() * 900000);
  const subtotal = getCartSubtotal();

  const orderRecord = {
    id: orderId,
    createdAt: new Date().toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" }),
    status: "Confirmed • Cash on Delivery",
    customerName,
    phone,
    address,
    slot,
    notes,
    items: state.cart.map((c) => ({ ...c })),
    total: subtotal + DELIVERY_FEE
  };

  state.orders.unshift(orderRecord);
  saveOrders();

  state.cart = [];
  saveCart();
  renderCart();
  renderOrdersList();

  closeCheckoutModal();
  showOrderReceipt(orderRecord);
}

function showOrderReceipt(order) {
  const receiptModal = document.getElementById("receipt-modal");
  if (!receiptModal || !order) return;

  document.getElementById("rcpt-id").textContent = order.id;
  document.getElementById("rcpt-date").textContent = order.createdAt;
  document.getElementById("rcpt-status").textContent = order.status;
  document.getElementById("rcpt-name").textContent = order.customerName;
  document.getElementById("rcpt-phone").textContent = order.phone;
  document.getElementById("rcpt-address").textContent = order.address;
  document.getElementById("rcpt-slot").textContent = order.slot;
  document.getElementById("rcpt-notes").textContent = order.notes || "None";
  document.getElementById("rcpt-total").textContent = formatINR(order.total);

  document.getElementById("rcpt-items").innerHTML = order.items
    .map(
      (item) => `
      <div class="flex justify-between text-sm py-1.5 border-b border-dashed border-[#DCD5C7]">
        <div>
          <p class="font-semibold text-[#1E1E1E]">${escapeHtml(item.name)}</p>
          <p class="text-xs text-[#55514B]">Qty: ${item.qty} × ${formatINR(item.unitPrice)}</p>
        </div>
        <span class="font-bold text-[#1E1E1E]">${formatINR(item.unitPrice * item.qty)}</span>
      </div>`
    )
    .join("");

  receiptModal.classList.remove("hidden");
  document.body.classList.add("overflow-hidden");
}

function closeReceiptModal() {
  const modal = document.getElementById("receipt-modal");
  if (modal) modal.classList.add("hidden");
  document.body.classList.remove("overflow-hidden");
}

// Track COD Orders modal
function openOrdersModal() {
  renderOrdersList();
  const modal = document.getElementById("orders-modal");
  if (modal) modal.classList.remove("hidden");
  document.body.classList.add("overflow-hidden");
}

function closeOrdersModal() {
  const modal = document.getElementById("orders-modal");
  if (modal) modal.classList.add("hidden");
  document.body.classList.remove("overflow-hidden");
}

function renderOrdersList() {
  const container = document.getElementById("orders-history-list");
  if (!container) return;

  if (!state.orders || state.orders.length === 0) {
    container.innerHTML = `
      <div class="text-center py-8 bg-[#FAF8F3] rounded-xl border border-[#E5DFD2]">
        <p class="font-display font-bold text-base text-[#1E1E1E]">No COD orders placed on this device yet</p>
        <p class="text-xs text-[#55514B] mt-1">Once you place a Cash on Delivery order, your receipt and order ID appear here.</p>
      </div>`;
    return;
  }

  container.innerHTML = state.orders
    .map(
      (ord) => `
      <div class="bg-[#FAF8F3] border border-[#E5DFD2] rounded-xl p-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span class="font-display font-extrabold text-sm text-[#1E1E1E]">${escapeHtml(ord.id)}</span>
            <span class="ml-2 text-[11px] bg-[#F2B705]/30 text-[#1E1E1E] font-semibold px-2 py-0.5 rounded-full">${escapeHtml(ord.status)}</span>
          </div>
          <span class="font-display font-extrabold text-sm text-[#D94126]">Cash Payable: ${formatINR(ord.total)}</span>
        </div>
        <p class="text-xs text-[#55514B] mt-1">${escapeHtml(ord.createdAt)} • ${escapeHtml(ord.slot)}</p>
        <p class="text-xs text-[#1E1E1E] mt-1.5"><span class="font-semibold">Deliver To:</span> ${escapeHtml(ord.customerName)} (${escapeHtml(ord.phone)}) — ${escapeHtml(ord.address)}</p>
        <div class="mt-3 flex justify-end">
          <button type="button" onclick='showOrderReceipt(${JSON.stringify(ord).replaceAll("'", "&#39;")})' class="text-xs font-bold text-[#D94126] hover:underline cursor-pointer">
            View / Print COD Slip →
          </button>
        </div>
      </div>`
    )
    .join("");
}

// Inquiry form helper
function submitInquiryForm(event) {
  event.preventDefault();
  const name = document.getElementById("inq-name").value.trim();
  const phone = document.getElementById("inq-phone").value.trim();
  const locality = document.getElementById("inq-locality").value.trim();
  const message = document.getElementById("inq-message").value.trim();

  const subject = encodeURIComponent(`Doorstep Milk Inquiry — ${name} (${locality})`);
  const body = encodeURIComponent(
    `Hello RP MILK UNION LTD,

Name: ${name}
Phone: ${phone}
Locality / Area: ${locality}

Details:
${message}`
  );

  const statusBox = document.getElementById("inquiry-feedback");
  if (statusBox) {
    statusBox.textContent = `Inquiry prepared for rpmilkunion@gmail.com. Your email app is opening with your details for ${locality}.`;
    statusBox.classList.remove("hidden");
  }

  window.location.href = `mailto:rpmilkunion@gmail.com?subject=${subject}&body=${body}`;
}

// Toast feedback
let toastTimer = null;
function showToast(msg) {
  const toast = document.getElementById("toast-banner");
  const toastText = document.getElementById("toast-message");
  if (!toast || !toastText) return;
  toastText.textContent = msg;
  toast.classList.remove("hidden");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 2600);
}

// Global event listeners
document.addEventListener("click", (e) => {
  const dropdownWrapper = document.getElementById("more-dropdown-wrapper");
  if (dropdownWrapper && !dropdownWrapper.contains(e.target)) {
    closeMoreDropdown();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    closeMoreDropdown();
    toggleMobileMenu(false);
    closeProductModal();
    closeCartDrawer();
    closeCheckoutModal();
    closeReceiptModal();
    closeOrdersModal();
  }
});

document.addEventListener("DOMContentLoaded", () => {
  renderProducts();
  updateSubscriptionPreview();
  renderCart();
  renderOrdersList();
});
