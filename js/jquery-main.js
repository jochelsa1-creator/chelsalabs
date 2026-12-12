/*
 * Project UAS Pemrograman Web 1
 * Studi Kasus: Chel's Roastery & Coffee Lab (Ladies-Only Coffee Lounge)
 * File: js/jquery-main.js
 */

$(document).ready(function () {
  // 1. Smooth Scroll ke bagian Coffee Mood Matcher (index.html)
  $("#btn-scroll-matcher").on("click", function () {
    $("html, body").animate(
      {
        scrollTop: $("#taste-matcher").offset().top - 90
      },
      600
    );
  });

  // 2. Ladies Coffee Mood Matcher: Menampilkan Pasangan Minuman + Pastry (index.html)
  $("#btn-find-match").on("click", function () {
    const selectedCaffeine = $("#pref-caffeine").val();
    const selectedTaste = $("#pref-taste").val();

    let drinkMatches = menuItems.filter(function (item) {
      const isDrink = item.category === "coffee" || item.category === "non-coffee";
      return isDrink && item.caffeine === selectedCaffeine && item.taste === selectedTaste;
    });

    if (drinkMatches.length === 0) {
      drinkMatches = menuItems.filter(function (item) {
        return (item.category === "coffee" || item.category === "non-coffee") && item.taste === selectedTaste;
      });
    }

    const pastryMatch =
      menuItems.find(function (item) {
        return item.category === "pastry" && item.taste === selectedTaste;
      }) ||
      menuItems.find(function (item) {
        return item.category === "pastry";
      });

    const bestDrink = drinkMatches[0];

    // FIX: cegah error jika katalog (hasil CRUD) tidak punya minuman / pastry yang cocok
    if (!bestDrink || !pastryMatch) {
      $("#matcher-result")
        .hide()
        .html('<p style="text-align: center; color: var(--text-muted);">Belum ada pasangan menu yang cocok di katalog saat ini. Coba pilihan lain, ya!</p>')
        .slideDown(350);
      return;
    }

    const resultHtml = `
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 18px;">
        <div style="display: flex; align-items: center; justify-content: space-between; gap: 14px; background: var(--pink-soft); padding: 16px; border-radius: 18px;">
          <div style="display: flex; align-items: center; gap: 14px;">
            <img src="${escapeHtml(bestDrink.image)}" alt="${escapeHtml(bestDrink.name)}" style="width: 74px; height: 74px; border-radius: 14px; object-fit: cover;">
            <div>
              <span class="menu-badge">MINUMAN REKOMENDASI</span>
              <h4 style="margin: 2px 0; font-size: 1.02rem;">${escapeHtml(bestDrink.name)}</h4>
              <div style="font-weight: 700; color: var(--pink-ink); font-size: 0.92rem;">${formatRupiah(bestDrink.price)}</div>
            </div>
          </div>
          <button type="button" class="btn-primary btn-sm btn-order-item" data-id="${bestDrink.id}">Racik</button>
        </div>

        <div style="display: flex; align-items: center; justify-content: space-between; gap: 14px; background: #FFF8FA; border: 1px solid var(--pink-pastel); padding: 16px; border-radius: 18px;">
          <div style="display: flex; align-items: center; gap: 14px;">
            <img src="${escapeHtml(pastryMatch.image)}" alt="${escapeHtml(pastryMatch.name)}" style="width: 74px; height: 74px; border-radius: 14px; object-fit: cover;">
            <div>
              <span class="menu-badge">PAIRING PASTRY</span>
              <h4 style="margin: 2px 0; font-size: 1.02rem;">${escapeHtml(pastryMatch.name)}</h4>
              <div style="font-weight: 700; color: var(--pink-ink); font-size: 0.92rem;">${formatRupiah(pastryMatch.price)}</div>
            </div>
          </div>
          <button type="button" class="btn-outline btn-sm btn-order-item" data-id="${pastryMatch.id}">+ Tambah</button>
        </div>
      </div>
    `;

    $("#matcher-result").hide().html(resultHtml).slideDown(350);
  });

  // 3. Filter Kategori & Live Search Menu Pelanggan (menu.html)
  let currentCategory = "all";

  function applyMenuFilter() {
    const keyword = ($("#search-menu").val() || "").toLowerCase().trim();

    const filtered = menuItems.filter(function (item) {
      const matchCat = currentCategory === "all" || item.category === currentCategory;
      const matchSearch =
        item.name.toLowerCase().includes(keyword) ||
        item.description.toLowerCase().includes(keyword);
      return matchCat && matchSearch;
    });

    $("#catalog-menu-grid").fadeOut(150, function () {
      renderMenuCards(filtered, "catalog-menu-grid");
      $(this).fadeIn(200);
    });
  }

  $(".filter-btn").on("click", function () {
    $(".filter-btn").removeClass("active");
    $(this).addClass("active");
    currentCategory = $(this).data("category");
    applyMenuFilter();
  });

  $("#search-menu").on("keyup", function () {
    applyMenuFilter();
  });

  // 4. Fitur jQuery di Halaman Barista: Toggle Panel CRUD Menu & Live Filter Daftar Menu (barista.html)
  $("#btn-toggle-crud").on("click", function () {
    $("#crud-management-wrapper").slideToggle(300);
  });

  $("#crud-search-input").on("keyup", function () {
    const query = $(this).val().toLowerCase().trim();
    $("#crud-menu-list .receipt-card").each(function () {
      const cardText = $(this).text().toLowerCase();
      $(this).toggle(cardText.indexOf(query) > -1);
    });
  });
});

// 5. Animasi Progress Bar Loyalty Reward (Dipanggil oleh app.js)
function updateRewardProgressBar(subtotal) {
  const target = 80000;
  const percentage = Math.min(100, Math.round((subtotal / target) * 100));

  $("#reward-progress-bar").stop().animate({ width: percentage + "%" }, 300);

  if (subtotal >= target) {
    $("#reward-text").html(
      "Selamat! Kamu mendapatkan bonus <strong>1x Free Mini Croissant</strong>."
    );
  } else {
    const kurang = target - subtotal;
    $("#reward-text").html(
      `Belanja <strong>${formatRupiah(kurang)}</strong> lagi untuk bonus <strong>Free Mini Croissant</strong>.`
    );
  }
}