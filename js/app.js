/*
 * Project UAS Pemrograman Web 1
 * Studi Kasus: Chel's Roastery & Coffee Lab (Ladies-Only Coffee Lounge)
 * File: js/app.js (Core Logic, Auth Session, CRUD Menu, Cart & LocalStorage)
 */

// FIX: parsing aman agar halaman tidak error jika data localStorage rusak
function safeParseStorage(key, fallback) {
  try {
    const parsed = JSON.parse(localStorage.getItem(key));
    return Array.isArray(parsed) ? parsed : fallback;
  } catch (err) {
    return fallback;
  }
}

let cart = safeParseStorage("chels_cart", []);
let ordersHistory = safeParseStorage("chels_orders", []);
let activePromo = null;
let selectedDrinkForModal = null;
let selectedReceiptIndex = 0; // Struk yang sedang ditampilkan (0 = transaksi terbaru)

// FIX: mencegah teks input (nama pemesan / nama menu) merusak HTML
function escapeHtml(text) {
  return String(text === undefined || text === null ? "" : text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Format angka ke mata uang Rupiah
function formatRupiah(angka) {
  return "Rp" + Number(angka).toLocaleString("id-ID");
}

// Simpan keranjang ke localStorage dan perbarui badge navbar
function saveCart() {
  localStorage.setItem("chels_cart", JSON.stringify(cart));
  updateNavbarCartCount();
}

function updateNavbarCartCount() {
  let totalQty = 0;
  cart.forEach(function (item) {
    totalQty += item.qty;
  });
  document.querySelectorAll("#nav-cart-count").forEach(function (el) {
    el.textContent = totalQty;
  });
}

// ================= AUTHENTICATION (STAFF LOGIN) =================
function isStaffLoggedIn() {
  return sessionStorage.getItem("chels_staff_auth") === "true";
}

function handleStaffLogin(event) {
  event.preventDefault();
  const userVal = document.getElementById("login-username").value.trim().toLowerCase();
  const pinVal = document.getElementById("login-pin").value.trim();
  const errEl = document.getElementById("login-error");

  if (userVal === staffAccount.username && pinVal === staffAccount.pin) {
    sessionStorage.setItem("chels_staff_auth", "true");
    if (errEl) errEl.style.display = "none";
    checkBaristaAccess();
  } else {
    if (errEl) errEl.style.display = "block";
  }
}

function handleStaffLogout() {
  sessionStorage.removeItem("chels_staff_auth");
  window.location.href = "index.html";
}

function checkBaristaAccess() {
  const loginGate = document.getElementById("barista-login-gate");
  const dashboardContent = document.getElementById("barista-dashboard-content");
  if (!loginGate || !dashboardContent) return;

  if (isStaffLoggedIn()) {
    loginGate.style.display = "none";
    dashboardContent.style.display = "block";
    renderBaristaDashboard();
    renderCrudMenuTable();
  } else {
    loginGate.style.display = "block";
    dashboardContent.style.display = "none";
  }
}

// ================= KATALOG & CUSTOM DRINK LAB =================
function renderMenuCards(items, containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  if (items.length === 0) {
    container.innerHTML = `<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted); padding: 32px;">Menu yang dicari tidak ditemukan.</p>`;
    return;
  }

  let html = "";
  items.forEach(function (item) {
    const isDrink = item.category === "coffee" || item.category === "non-coffee";
    const btnLabel = isDrink ? "Racik & Pesan" : "+ Tambah";

    html += `
      <article class="menu-card" data-category="${item.category}">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" loading="lazy">
        <div class="menu-card-body">
          <span class="menu-badge">${escapeHtml(item.category)}</span>
          <h3>${escapeHtml(item.name)}</h3>
          <p>${escapeHtml(item.description)}</p>
          <div class="menu-card-footer">
            <span class="price-tag">${formatRupiah(item.price)}</span>
            <button type="button" class="btn-primary btn-sm btn-order-item" data-id="${item.id}">
              ${btnLabel}
            </button>
          </div>
        </div>
      </article>
    `;
  });

  container.innerHTML = html;
}

function handleSelectMenu(itemId) {
  const item = menuItems.find(function (m) {
    return m.id === itemId;
  });
  if (!item) return;

  if (!document.getElementById("catalog-menu-grid")) {
    localStorage.setItem("chels_quick_pick", itemId);
    window.location.href = "menu.html";
    return;
  }

  if (item.category === "coffee" || item.category === "non-coffee") {
    openCustomModal(item);
  } else {
    addItemToCart({
      cartKey: item.id,
      id: item.id,
      name: item.name,
      unitPrice: item.price,
      details: "Freshly Baked",
      qty: 1
    });
  }
}

function openCustomModal(item) {
  selectedDrinkForModal = item;
  const modal = document.getElementById("custom-modal");
  const titleEl = document.getElementById("modal-drink-title");
  const form = document.getElementById("custom-drink-form");

  if (!modal || !form) return;

  form.reset();
  titleEl.textContent = item.name;
  updateModalLivePrice();
  modal.style.display = "flex";
}

function updateModalLivePrice() {
  if (!selectedDrinkForModal) return 0;

  const tempInput = document.querySelector('input[name="temp"]:checked');
  const sizeInput = document.querySelector('input[name="size"]:checked');
  const milkInput = document.querySelector('input[name="milk"]:checked');
  const sugarSelect = document.getElementById("sugar-level");

  const tempVal = tempInput ? tempInput.value : "Iced";
  const sizeVal = sizeInput ? sizeInput.value : "Regular";
  const milkVal = milkInput ? milkInput.value : "Fresh Milk";
  const sugarVal = sugarSelect ? sugarSelect.value : "Normal Sugar";

  const extraSize = sizeInput ? parseInt(sizeInput.dataset.extra, 10) : 0;
  const extraMilk = milkInput ? parseInt(milkInput.dataset.extra, 10) : 0;
  const finalPrice = selectedDrinkForModal.price + extraSize + extraMilk;

  const livePriceEl = document.getElementById("modal-live-price");
  if (livePriceEl) livePriceEl.textContent = formatRupiah(finalPrice);

  const visualCup = document.getElementById("visual-cup");
  const previewLabel = document.getElementById("cup-preview-label");
  const previewSugar = document.getElementById("cup-preview-sugar");

  if (visualCup && previewLabel && previewSugar) {
    visualCup.className = "cup-graphic";
    if (sizeVal === "Large") visualCup.classList.add("cup-large");
    if (tempVal === "Hot") visualCup.classList.add("cup-hot");
    if (milkVal === "Oat Milk") visualCup.classList.add("cup-oat");

    visualCup.innerHTML = `${tempVal.toUpperCase()}<br>${sizeVal === "Large" ? "LRG" : "REG"}`;
    previewLabel.textContent = `${tempVal} • ${sizeVal} • ${milkVal}`;
    previewSugar.textContent = sugarVal;
  }

  return finalPrice;
}

// ================= KERANJANG & CHECKOUT =================
function addItemToCart(newItem) {
  const existingIndex = cart.findIndex(function (c) {
    return c.cartKey === newItem.cartKey;
  });

  if (existingIndex > -1) {
    cart[existingIndex].qty += 1;
  } else {
    cart.push(newItem);
  }

  saveCart();
  renderCartAndSummary();
}

function updateCartQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) {
    cart.splice(index, 1);
  }
  saveCart();
  renderCartAndSummary();
}

function calculateTotals() {
  let subtotal = 0;
  cart.forEach(function (item) {
    subtotal += item.unitPrice * item.qty;
  });

  let discount = 0;
  if (activePromo && subtotal > 0) {
    if (activePromo.type === "percent") {
      discount = Math.round(subtotal * activePromo.value);
    } else if (activePromo.type === "nominal") {
      discount = Math.min(subtotal, activePromo.value);
    }
  }

  const afterDiscount = Math.max(0, subtotal - discount);
  const tax = Math.round(afterDiscount * 0.1);
  const grandTotal = afterDiscount + tax;

  return { subtotal, discount, tax, grandTotal };
}

function renderCartAndSummary() {
  const container = document.getElementById("cart-items-container");
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `<p style="padding: 18px 0; color: var(--text-muted); text-align: center;">Keranjang masih kosong. Silakan pilih menu.</p>`;
  } else {
    let html = "";
    cart.forEach(function (item, idx) {
      html += `
        <div class="cart-item">
          <div class="cart-item-info">
            <h4>${escapeHtml(item.name)}</h4>
            <div class="cart-item-meta">${escapeHtml(item.details)} &bull; ${formatRupiah(item.unitPrice)}</div>
          </div>
          <div class="qty-controls">
            <button type="button" class="qty-btn" onclick="updateCartQty(${idx}, -1)">-</button>
            <span>${item.qty}</span>
            <button type="button" class="qty-btn" onclick="updateCartQty(${idx}, 1)">+</button>
          </div>
        </div>
      `;
    });
    container.innerHTML = html;
  }

  const totals = calculateTotals();
  document.getElementById("summary-subtotal").textContent = formatRupiah(totals.subtotal);
  document.getElementById("summary-discount").textContent = "-" + formatRupiah(totals.discount);
  document.getElementById("summary-tax").textContent = formatRupiah(totals.tax);
  document.getElementById("summary-total").textContent = formatRupiah(totals.grandTotal);

  if (typeof updateRewardProgressBar === "function") {
    updateRewardProgressBar(totals.subtotal);
  }
}

function renderSeatMap() {
  const seatGrid = document.getElementById("seat-map-grid");
  if (!seatGrid) return;

  const spots = [
    "Meja 01 - Rose Window",
    "Meja 02 - Vanity Sofa",
    "Meja 03 - Pink Booth",
    "Meja 04 - Study Corner",
    "Meja 05 - Sakura Terrace",
    "Meja 06 - Velvet Lounge"
  ];

  const occupiedSpots = ordersHistory
    .filter(function (o) {
      return o.status !== "Siap Diambil" && o.orderType === "Dine-In";
    })
    .map(function (o) {
      return o.tableNumber;
    });

  const hiddenInput = document.getElementById("table-number");
  let html = "";

  spots.forEach(function (spot) {
    const isOccupied = occupiedSpots.includes(spot);
    const isSelected = hiddenInput && hiddenInput.value === spot;
    html += `
      <button type="button" class="seat-btn ${isSelected ? "selected" : ""}"
        ${isOccupied ? "disabled" : ""} onclick="selectLoungeSeat('${spot}')">
        ${isOccupied ? spot + " (Terisi)" : spot}
      </button>
    `;
  });

  seatGrid.innerHTML = html;
}

function selectLoungeSeat(spotName) {
  const hiddenInput = document.getElementById("table-number");
  if (hiddenInput) hiddenInput.value = spotName;
  renderSeatMap();
}

function handleCheckoutSubmit(event) {
  event.preventDefault();

  const nameInput = document.getElementById("customer-name");
  const typeInput = document.getElementById("order-type");
  const tableInput = document.getElementById("table-number");
  const paymentInput = document.getElementById("payment-method");

  const errName = document.getElementById("err-name");
  const errType = document.getElementById("err-type");
  const errTable = document.getElementById("err-table");
  const errPayment = document.getElementById("err-payment");

  [errName, errType, errTable, errPayment].forEach(function (el) {
    el.style.display = "none";
  });

  if (cart.length === 0) {
    alert("Keranjang pesanan masih kosong. Silakan pilih minimal 1 menu.");
    return;
  }

  let isValid = true;

  if (nameInput.value.trim().length < 3) {
    errName.style.display = "block";
    isValid = false;
  }

  if (typeInput.value === "") {
    errType.style.display = "block";
    isValid = false;
  }

  if (typeInput.value === "Dine-In" && tableInput.value.trim() === "") {
    errTable.style.display = "block";
    isValid = false;
  }

  if (paymentInput.value === "") {
    errPayment.style.display = "block";
    isValid = false;
  }

  if (!isValid) return;

  const totals = calculateTotals();
  const hasFreeCroissant = totals.subtotal >= 80000;

  const newOrder = {
    orderId: "CHEL-" + Date.now().toString().slice(-6),
    timestamp: new Date().toLocaleString("id-ID"),
    customerName: nameInput.value.trim(),
    orderType: typeInput.value,
    tableNumber: typeInput.value === "Dine-In" ? tableInput.value : "-",
    paymentMethod: paymentInput.value,
    items: [...cart],
    freeReward: hasFreeCroissant ? "Free Mini Croissant (Loyalty Bonus)" : null,
    totals: totals,
    status: "Sedang Diseduh",
    rating: 0
  };

  ordersHistory.unshift(newOrder);
  localStorage.setItem("chels_orders", JSON.stringify(ordersHistory));

  cart = [];
  activePromo = null;
  saveCart();

  selectedReceiptIndex = 0;
  alert("Pesanan berhasil dibuat! Kode Antrean: " + newOrder.orderId);
  window.location.href = "orders.html";
}

// ================= STRUK DIGITAL & RIWAYAT =================
// Struk ditampilkan SATU PER SATU (tidak digabung). Struk lain dipilih lewat pemilih riwayat.
function selectReceipt(index) {
  const idx = parseInt(index, 10);
  if (isNaN(idx) || idx < 0 || idx >= ordersHistory.length) return;
  selectedReceiptIndex = idx;
  renderOrdersHistory();
}

function renderOrdersHistory() {
  const container = document.getElementById("orders-history-list");
  if (!container) return;

  if (ordersHistory.length === 0) {
    container.innerHTML = `
      <div class="receipt-card receipt-single" style="text-align: center; padding: 40px;">
        <p style="color: var(--text-muted); margin-bottom: 16px;">Belum ada riwayat transaksi tersimpan.</p>
        <a href="menu.html" class="btn-primary btn-sm">Mulai Pesan Kopi</a>
      </div>
    `;
    return;
  }

  // Jaga agar index struk yang dipilih selalu valid
  if (selectedReceiptIndex < 0 || selectedReceiptIndex >= ordersHistory.length) {
    selectedReceiptIndex = 0;
  }

  const orderIndex = selectedReceiptIndex;
  const order = ordersHistory[orderIndex];
  const totals = order.totals || { subtotal: 0, discount: 0, tax: 0, grandTotal: 0 };
  const items = Array.isArray(order.items) ? order.items : [];
  const statusClass = order.status === "Siap Diambil" ? "status-ready" : "status-brewing";

  // Pemilih riwayat (hanya tampil jika ada lebih dari 1 struk)
  let switcherHtml = "";
  if (ordersHistory.length > 1) {
    let optionsHtml = "";
    ordersHistory.forEach(function (o, i) {
      optionsHtml += `<option value="${i}" ${i === orderIndex ? "selected" : ""}>${escapeHtml(o.orderId)} &bull; ${escapeHtml(o.customerName)} &bull; ${escapeHtml(o.timestamp)}</option>`;
    });

    switcherHtml = `
      <div class="receipt-switcher no-print">
        <button type="button" class="qty-btn" onclick="selectReceipt(${orderIndex - 1})" ${orderIndex === 0 ? "disabled" : ""} aria-label="Struk lebih baru">&lsaquo;</button>
        <select aria-label="Pilih struk dari riwayat" onchange="selectReceipt(this.value)">${optionsHtml}</select>
        <button type="button" class="qty-btn" onclick="selectReceipt(${orderIndex + 1})" ${orderIndex === ordersHistory.length - 1 ? "disabled" : ""} aria-label="Struk lebih lama">&rsaquo;</button>
      </div>
      <p class="receipt-counter no-print">Struk ${orderIndex + 1} dari ${ordersHistory.length} &bull; ${orderIndex === 0 ? "Transaksi terbaru" : "Riwayat transaksi"}</p>
    `;
  }

  let itemsHtml = "";
  items.forEach(function (it) {
    itemsHtml += `
      <div class="summary-row" style="color: var(--text-main);">
        <span>${it.qty}x ${escapeHtml(it.name)} <small style="color: var(--text-muted);">(${escapeHtml(it.details)})</small></span>
        <span>${formatRupiah(it.unitPrice * it.qty)}</span>
      </div>
    `;
  });

  if (order.freeReward) {
    itemsHtml += `
      <div class="summary-row" style="color: var(--pink-ink); font-weight: 600;">
        <span>1x ${escapeHtml(order.freeReward)}</span>
        <span>GRATIS</span>
      </div>
    `;
  }

  let starsHtml = "";
  for (let s = 1; s <= 5; s++) {
    const activeClass = s <= (order.rating || 0) ? "active" : "";
    starsHtml += `<button type="button" class="${activeClass}" onclick="rateOrder(${orderIndex}, ${s})" aria-label="Beri ${s} bintang">&#9733;</button>`;
  }

  container.innerHTML = `
    ${switcherHtml}
    <article class="receipt-card receipt-single">
      <div class="receipt-brand">
        <h3>&#10084; Chel's Roastery &amp; Coffee Lab</h3>
        <small>Struk Digital &bull; Ladies-Only Coffee Lounge</small>
      </div>

      <div style="display: flex; justify-content: space-between; align-items: start; flex-wrap: wrap; gap: 10px; margin-bottom: 14px; padding-bottom: 12px; border-bottom: 1px dashed var(--border-soft);">
        <div>
          <span class="menu-badge">KODE ANTREAN: ${escapeHtml(order.orderId)}</span>
          <h3>${escapeHtml(order.customerName)} (${escapeHtml(order.orderType)}${order.tableNumber !== "-" ? " - " + escapeHtml(order.tableNumber) : ""})</h3>
          <small style="color: var(--text-muted);">${escapeHtml(order.timestamp)} &bull; Pembayaran: ${escapeHtml(order.paymentMethod)}</small>
        </div>
        <span class="status-pill ${statusClass}">${escapeHtml(order.status)}</span>
      </div>

      <div style="margin-bottom: 14px;">
        ${itemsHtml}
      </div>

      <div style="border-top: 1px solid var(--border-soft); padding-top: 10px;">
        <div class="summary-row"><span>Subtotal</span><span>${formatRupiah(totals.subtotal)}</span></div>
        <div class="summary-row"><span>Diskon</span><span>-${formatRupiah(totals.discount)}</span></div>
        <div class="summary-row"><span>PPN (10%)</span><span>${formatRupiah(totals.tax)}</span></div>
        <div class="summary-total"><span>Total Lunas</span><span>${formatRupiah(totals.grandTotal)}</span></div>
      </div>

      <div class="no-print" style="margin-top: 16px; padding-top: 12px; border-top: 1px dashed var(--border-soft); display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px;">
        <div style="display: flex; align-items: center; gap: 8px;">
          <small style="color: var(--text-muted); font-weight: 600;">Rating Racikan:</small>
          <div class="star-rating">${starsHtml}</div>
        </div>
        <div style="display: flex; gap: 8px;">
          <button type="button" class="btn-outline btn-sm" onclick="window.print()">Cetak Struk</button>
          <button type="button" class="btn-primary btn-sm" onclick="reorderTransaction(${orderIndex})">Pesan Ulang</button>
        </div>
      </div>
    </article>
  `;
}

function reorderTransaction(orderIndex) {
  const oldOrder = ordersHistory[orderIndex];
  if (!oldOrder) return;

  // FIX: jumlah (qty) item lama ikut tersalin dengan benar
  oldOrder.items.forEach(function (item) {
    const existing = cart.find(function (c) {
      return c.cartKey === item.cartKey;
    });
    if (existing) {
      existing.qty += item.qty;
    } else {
      cart.push({ ...item });
    }
  });
  saveCart();

  alert("Pesanan dari struk " + oldOrder.orderId + " berhasil dimasukkan kembali ke keranjang.");
  window.location.href = "menu.html";
}

function rateOrder(orderIndex, stars) {
  if (!ordersHistory[orderIndex]) return;
  ordersHistory[orderIndex].rating = stars;
  selectedReceiptIndex = orderIndex;
  localStorage.setItem("chels_orders", JSON.stringify(ordersHistory));
  renderOrdersHistory();
}

// ================= BARISTA DASHBOARD & CRUD MENU =================
function renderBaristaDashboard() {
  const queueContainer = document.getElementById("barista-queue-list");
  if (!queueContainer) return;

  let totalRevenue = 0;
  let activeCount = 0;

  ordersHistory.forEach(function (order) {
    totalRevenue += order.totals.grandTotal;
    if (order.status !== "Siap Diambil") {
      activeCount++;
    }
  });

  document.getElementById("stat-total-orders").textContent = ordersHistory.length;
  document.getElementById("stat-active-orders").textContent = activeCount;
  document.getElementById("stat-total-revenue").textContent = formatRupiah(totalRevenue);

  if (ordersHistory.length === 0) {
    queueContainer.innerHTML = `<div class="receipt-card"><p style="color: var(--text-muted);">Belum ada antrean pesanan masuk saat ini.</p></div>`;
    return;
  }

  let html = "";
  ordersHistory.forEach(function (order, index) {
    const isReady = order.status === "Siap Diambil";
    const statusClass = isReady ? "status-ready" : "status-brewing";

    const drinkList = order.items
      .map(function (i) {
        return `${i.qty}x ${i.name} [${i.details}]`;
      })
      .join(", ");

    html += `
      <div class="receipt-card" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 16px;">
        <div>
          <span class="menu-badge">${order.orderId} &bull; ${order.orderType} ${order.tableNumber !== "-" ? "(" + order.tableNumber + ")" : ""}</span>
          <h4 style="margin: 4px 0;">Pemesan: ${escapeHtml(order.customerName)}</h4>
          <p style="font-size: 0.88rem; color: var(--text-muted);">${escapeHtml(drinkList)}</p>
        </div>
        <div style="display: flex; align-items: center; gap: 12px;">
          <span class="status-pill ${statusClass}">${order.status}</span>
          ${!isReady ? `<button type="button" class="btn-primary btn-sm" onclick="markOrderReady(${index})">Tandai Siap Diambil</button>` : ""}
        </div>
      </div>
    `;
  });

  queueContainer.innerHTML = html;
}

function markOrderReady(index) {
  if (!ordersHistory[index]) return;
  ordersHistory[index].status = "Siap Diambil";
  localStorage.setItem("chels_orders", JSON.stringify(ordersHistory));
  renderBaristaDashboard();
}

// CRUD: Render Daftar Menu untuk Dikelola Barista/Owner
function renderCrudMenuTable() {
  const listContainer = document.getElementById("crud-menu-list");
  if (!listContainer) return;

  let html = "";
  menuItems.forEach(function (item, index) {
    html += `
      <div class="receipt-card" style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 14px; padding: 16px 20px; margin-bottom: 12px;">
        <div style="display: flex; align-items: center; gap: 14px;">
          <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" style="width: 56px; height: 56px; border-radius: 12px; object-fit: cover;">
          <div>
            <span class="menu-badge">${escapeHtml(item.id)} &bull; ${escapeHtml(item.category)}</span>
            <h4 style="margin: 2px 0;">${escapeHtml(item.name)}</h4>
            <strong style="color: var(--pink-ink); font-size: 0.92rem;">${formatRupiah(item.price)}</strong>
          </div>
        </div>
        <div style="display: flex; gap: 8px;">
          <button type="button" class="btn-outline btn-sm" onclick="editCrudMenu(${index})">Edit</button>
          <button type="button" class="btn-primary btn-sm" style="background: #E11D48;" onclick="deleteCrudMenu(${index})">Hapus</button>
        </div>
      </div>
    `;
  });

  listContainer.innerHTML = html;
}

// FIX: ID menu baru dijamin tidak bentrok dengan ID yang sudah ada
function generateUniqueMenuId() {
  let newId = "";
  do {
    newId = "NEW" + Date.now().toString().slice(-5) + Math.floor(Math.random() * 10);
  } while (menuItems.some(function (m) { return m.id === newId; }));
  return newId;
}

// CRUD: Create & Update Menu
function handleCrudMenuSubmit(event) {
  event.preventDefault();

  const editIndex = document.getElementById("crud-edit-index").value;
  const name = document.getElementById("crud-name").value.trim();
  const category = document.getElementById("crud-category").value;
  const price = parseInt(document.getElementById("crud-price").value, 10);
  const caffeine = document.getElementById("crud-caffeine").value;
  const taste = document.getElementById("crud-taste").value;
  const image = document.getElementById("crud-image").value.trim() || "https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=600&q=80";
  const description = document.getElementById("crud-desc").value.trim();

  if (name.length < 3 || isNaN(price) || price < 1000 || description.length < 5) {
    alert("Mohon lengkapi nama menu, harga yang valid, dan deskripsi singkat.");
    return;
  }

  if (editIndex === "") {
    // CREATE MENU BARU
    const newMenu = {
      id: generateUniqueMenuId(),
      name: name,
      category: category,
      price: price,
      caffeine: caffeine,
      taste: taste,
      description: description,
      image: image,
      popular: false
    };
    menuItems.unshift(newMenu);
    alert("Menu baru berhasil ditambahkan ke katalog!");
  } else {
    // UPDATE MENU YANG ADA
    const idx = parseInt(editIndex, 10);
    if (!menuItems[idx]) {
      alert("Menu yang diedit tidak ditemukan. Silakan pilih ulang.");
      resetCrudForm();
      renderCrudMenuTable();
      return;
    }
    menuItems[idx] = {
      ...menuItems[idx],
      name: name,
      category: category,
      price: price,
      caffeine: caffeine,
      taste: taste,
      image: image,
      description: description
    };
    alert("Perubahan menu berhasil disimpan!");
  }

  saveMenuItems();
  resetCrudForm();
  const crudSearch = document.getElementById("crud-search-input");
  if (crudSearch) crudSearch.value = "";
  renderCrudMenuTable();
}

function editCrudMenu(index) {
  const item = menuItems[index];
  if (!item) return;

  document.getElementById("crud-edit-index").value = index;
  document.getElementById("crud-name").value = item.name;
  document.getElementById("crud-category").value = item.category;
  document.getElementById("crud-price").value = item.price;
  document.getElementById("crud-caffeine").value = item.caffeine;
  document.getElementById("crud-taste").value = item.taste;
  document.getElementById("crud-image").value = item.image;
  document.getElementById("crud-desc").value = item.description;

  document.getElementById("crud-form-title").textContent = "Edit Menu: " + item.name;
  document.getElementById("btn-crud-submit").textContent = "Simpan Perubahan";
  document.getElementById("btn-crud-cancel").style.display = "inline-block";

  document.getElementById("crud-form-card").scrollIntoView({ behavior: "smooth" });
}

function deleteCrudMenu(index) {
  const item = menuItems[index];
  if (!item) return;
  if (confirm("Yakin ingin menghapus menu '" + item.name + "' dari katalog?")) {
    menuItems.splice(index, 1);
    saveMenuItems();
    // FIX: index form edit jadi tidak valid setelah hapus, jadi form direset
    resetCrudForm();
    renderCrudMenuTable();
  }
}

function resetCrudForm() {
  const form = document.getElementById("crud-menu-form");
  if (!form) return;
  form.reset();
  document.getElementById("crud-edit-index").value = "";
  document.getElementById("crud-form-title").textContent = "Tambah Menu Baru";
  document.getElementById("btn-crud-submit").textContent = "+ Tambah ke Katalog";
  document.getElementById("btn-crud-cancel").style.display = "none";
}

function resetDefaultCatalog() {
  if (confirm("Kembalikan daftar menu ke 15 menu awal?")) {
    menuItems = defaultMenuItems.map(function (m) { return { ...m }; });
    saveMenuItems();
    resetCrudForm();
    renderCrudMenuTable();
  }
}

// ================= INISIALISASI DOM =================
document.addEventListener("DOMContentLoaded", function () {
  updateNavbarCartCount();

  if (document.getElementById("popular-menu-grid")) {
    const popularItems = menuItems.filter(function (item) {
      return item.popular === true;
    });
    renderMenuCards(popularItems, "popular-menu-grid");
  }

  if (document.getElementById("catalog-menu-grid")) {
    renderMenuCards(menuItems, "catalog-menu-grid");
    renderCartAndSummary();
    renderSeatMap();

    const quickPickId = localStorage.getItem("chels_quick_pick");
    if (quickPickId) {
      localStorage.removeItem("chels_quick_pick");
      handleSelectMenu(quickPickId);
    }
  }

  document.body.addEventListener("click", function (e) {
    // FIX: pakai closest agar klik tetap terbaca walau mengenai elemen di dalam tombol
    const orderBtn = e.target.closest(".btn-order-item");
    if (orderBtn) {
      handleSelectMenu(orderBtn.dataset.id);
    }
  });

  const customForm = document.getElementById("custom-drink-form");
  if (customForm) {
    customForm.addEventListener("change", updateModalLivePrice);

    customForm.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!selectedDrinkForModal) return;

      const temp = document.querySelector('input[name="temp"]:checked').value;
      const size = document.querySelector('input[name="size"]:checked').value;
      const milk = document.querySelector('input[name="milk"]:checked').value;
      const sugar = document.getElementById("sugar-level").value;
      const finalPrice = updateModalLivePrice();

      const detailsText = `${temp}, ${size}, ${milk}, ${sugar}`;
      const uniqueKey = `${selectedDrinkForModal.id}-${temp}-${size}-${milk}-${sugar}`;

      addItemToCart({
        cartKey: uniqueKey,
        id: selectedDrinkForModal.id,
        name: selectedDrinkForModal.name,
        unitPrice: finalPrice,
        details: detailsText,
        qty: 1
      });

      document.getElementById("custom-modal").style.display = "none";
    });

    document.getElementById("btn-close-modal").addEventListener("click", function () {
      document.getElementById("custom-modal").style.display = "none";
    });

    // Tutup modal saat klik area gelap di luar kotak atau tekan Escape
    const customModal = document.getElementById("custom-modal");
    customModal.addEventListener("click", function (e) {
      if (e.target === customModal) customModal.style.display = "none";
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") customModal.style.display = "none";
    });
  }

  const btnApplyPromo = document.getElementById("btn-apply-promo");
  if (btnApplyPromo) {
    btnApplyPromo.addEventListener("click", function () {
      const code = document.getElementById("promo-code-input").value.trim().toUpperCase();
      const feedback = document.getElementById("promo-feedback");

      if (promoCodes[code]) {
        activePromo = promoCodes[code];
        feedback.style.color = "var(--success)";
        feedback.textContent = "Promo aktif: " + activePromo.label;
      } else {
        activePromo = null;
        feedback.style.color = "#E11D48";
        feedback.textContent = "Kode promo tidak valid. Gunakan: LADIESDAY atau UNPAMGIRLS";
      }
      renderCartAndSummary();
    });
  }

  const orderTypeSelect = document.getElementById("order-type");
  if (orderTypeSelect) {
    orderTypeSelect.addEventListener("change", function () {
      const tableGroup = document.getElementById("table-number-group");
      tableGroup.style.display = this.value === "Takeaway" ? "none" : "block";
    });
  }

  const checkoutForm = document.getElementById("checkout-form");
  if (checkoutForm) {
    checkoutForm.addEventListener("submit", handleCheckoutSubmit);
  }

  renderOrdersHistory();
  const btnClearHistory = document.getElementById("btn-clear-history");
  if (btnClearHistory) {
    btnClearHistory.addEventListener("click", function () {
      if (confirm("Yakin ingin menghapus seluruh riwayat transaksi?")) {
        ordersHistory = [];
        selectedReceiptIndex = 0;
        localStorage.removeItem("chels_orders");
        renderOrdersHistory();
      }
    });
  }

  // Cek akses halaman Barista & pasang event listener login + CRUD
  checkBaristaAccess();

  const staffLoginForm = document.getElementById("staff-login-form");
  if (staffLoginForm) {
    staffLoginForm.addEventListener("submit", handleStaffLogin);
  }

  const btnLogout = document.getElementById("btn-staff-logout");
  if (btnLogout) {
    btnLogout.addEventListener("click", handleStaffLogout);
  }

  const crudMenuForm = document.getElementById("crud-menu-form");
  if (crudMenuForm) {
    crudMenuForm.addEventListener("submit", handleCrudMenuSubmit);
  }

  const btnCrudCancel = document.getElementById("btn-crud-cancel");
  if (btnCrudCancel) {
    btnCrudCancel.addEventListener("click", resetCrudForm);
  }

  const btnResetDefault = document.getElementById("btn-reset-default-menu");
  if (btnResetDefault) {
    btnResetDefault.addEventListener("click", resetDefaultCatalog);
  }
});