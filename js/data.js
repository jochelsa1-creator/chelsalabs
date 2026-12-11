/*
 * Project UAS Pemrograman Web 1
 * Studi Kasus: Chel's Roastery & Coffee Lab (Ladies-Only Coffee Lounge)
 * File: js/data.js (Default Data + Integrasi LocalStorage untuk CRUD Menu)
 */

const defaultMenuItems = [
  // ================= KATEGORI: COFFEE (6 MENU) =================
  {
    id: "KOP01",
    name: "Chel's Signature Rose Latte",
    category: "coffee",
    price: 32000,
    caffeine: "medium",
    taste: "sweet",
    description: "House-blend espresso ringan dengan sirup mawar alami, susu creamy, dan taburan kelopak mawar kering.",
    image: "https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=600&q=80",
    popular: true
  },
  {
    id: "KOP02",
    name: "Pink Velvet Caramel Macchiato",
    category: "coffee",
    price: 35000,
    caffeine: "high",
    taste: "sweet",
    description: "Double shot espresso dengan foam stroberi-vanila lembut dan saus karamel panggang.",
    image: "https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=600&q=80",
    popular: true
  },
  {
    id: "KOP03",
    name: "Floral Gayo V60 Pour Over",
    category: "coffee",
    price: 28000,
    caffeine: "high",
    taste: "bitter",
    description: "Seduhan manual biji Arabika Gayo pilihan dengan karakter bold, aroma melati, dan aftertaste bersih.",
    image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=600&q=80",
    popular: false
  },
  {
    id: "KOP04",
    name: "Sakura Berry Cold Brew",
    category: "coffee",
    price: 33000,
    caffeine: "high",
    taste: "fresh",
    description: "Kopi cold brew seduh dingin 16 jam dicampur sari buah beri merah dan perasan lemon segar.",
    image: "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=600&q=80",
    popular: false
  },
  {
    id: "KOP05",
    name: "Roasted Hazelnut Flat White",
    category: "coffee",
    price: 31000,
    caffeine: "medium",
    taste: "bitter",
    description: "Espresso medium roast dengan microfoam susu tipis dan aroma kacang hazelnut panggang yang hangat.",
    image: "https://images.unsplash.com/photo-1534778101976-62847782c213?auto=format&fit=crop&w=600&q=80",
    popular: false
  },
  {
    id: "KOP06",
    name: "Yuzu Honey Espresso Tonic",
    category: "coffee",
    price: 34000,
    caffeine: "medium",
    taste: "fresh",
    description: "Satu shot espresso di atas air tonik dingin dengan madu murni dan irisan jeruk yuzu.",
    image: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80",
    popular: false
  },

  // ================= KATEGORI: NON-COFFEE (5 MENU) =================
  {
    id: "NON01",
    name: "Strawberry Uji Matcha Latte",
    category: "non-coffee",
    price: 34000,
    caffeine: "low",
    taste: "sweet",
    description: "Lapisan selai stroberi homemade di dasar gelas berpadu dengan ceremonial matcha Kyoto dan susu segar.",
    image: "https://images.unsplash.com/photo-1515823064-d6e0c04616a7?auto=format&fit=crop&w=600&q=80",
    popular: true
  },
  {
    id: "NON02",
    name: "Berry Hibiscus Rose Tea",
    category: "non-coffee",
    price: 26000,
    caffeine: "low",
    taste: "fresh",
    description: "Teh bunga rosella merah alami dengan potongan stroberi segar dan daun mint dingin.",
    image: "https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=600&q=80",
    popular: false
  },
  {
    id: "NON03",
    name: "Dark Hojicha Roasted Latte",
    category: "non-coffee",
    price: 32000,
    caffeine: "low",
    taste: "bitter",
    description: "Teh hijau Jepang panggang dengan rasa smoky earthy yang menenangkan dan rendah kafein.",
    image: "https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=600&q=80",
    popular: false
  },
  {
    id: "NON04",
    name: "Peach Blossom Sparkling",
    category: "non-coffee",
    price: 28000,
    caffeine: "low",
    taste: "fresh",
    description: "Minuman soda lembut dengan potongan buah persik manis, sirup bunga sakura, dan biji selasih.",
    image: "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=80",
    popular: false
  },
  {
    id: "NON05",
    name: "Belgian Pink Ruby Chocolate",
    category: "non-coffee",
    price: 36000,
    caffeine: "low",
    taste: "sweet",
    description: "Cokelat ruby Belgia asli berwarna merah muda alami dengan rasa creamy dan sentuhan buah beri.",
    image: "https://images.unsplash.com/photo-1542990253-0d0f5be5f0ed?auto=format&fit=crop&w=600&q=80",
    popular: false
  },

  // ================= KATEGORI: PASTRY & DESSERT (4 MENU) =================
  {
    id: "PST01",
    name: "Pink Berry Almond Croissant",
    category: "pastry",
    price: 29000,
    caffeine: "none",
    taste: "sweet",
    description: "Croissant hangat berlapis mentega Prancis dengan glasir stroberi pastel dan taburan almond panggang.",
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=600&q=80",
    popular: true
  },
  {
    id: "PST02",
    name: "Rosewater Basque Cheesecake",
    category: "pastry",
    price: 36000,
    caffeine: "none",
    taste: "sweet",
    description: "Kue keju panggang lumer dengan aroma lembut air mawar dan topping buah rasberi segar.",
    image: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=600&q=80",
    popular: false
  },
  {
    id: "PST03",
    name: "Raspberry Lychee Macaron Trio",
    category: "pastry",
    price: 27000,
    caffeine: "none",
    taste: "fresh",
    description: "Tiga buah macaron renyah dengan isian krim leci lembut dan selai rasberi segar.",
    image: "https://images.unsplash.com/photo-1569864358642-9d1684040f43?auto=format&fit=crop&w=600&q=80",
    popular: false
  },
  {
    id: "PST04",
    name: "Dark Choco Sea Salt Cookie",
    category: "pastry",
    price: 24000,
    caffeine: "none",
    taste: "bitter",
    description: "Soft-baked cookie dengan lelehan dark chocolate 70% dan taburan sea salt penyeimbang rasa.",
    image: "https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=600&q=80",
    popular: false
  }
];

// Ambil menu dari localStorage jika sudah dimodifikasi lewat CRUD, jika belum pakai default
// FIX: jika data localStorage rusak/kosong, otomatis kembali ke menu default (tidak error)
let menuItems = (function () {
  try {
    const saved = JSON.parse(localStorage.getItem("chels_menu_items"));
    if (Array.isArray(saved) && saved.length > 0) return saved;
  } catch (err) {
    localStorage.removeItem("chels_menu_items");
  }
  return defaultMenuItems.map(function (m) { return { ...m }; });
})();

function saveMenuItems() {
  localStorage.setItem("chels_menu_items", JSON.stringify(menuItems));
}

// Akun Staf / Barista untuk Login
const staffAccount = {
  username: "chelsa",
  pin: "1234",
  role: "Head Barista & Owner"
};

// Database Kode Promo
const promoCodes = {
  "LADIESDAY": { type: "percent", value: 0.15, label: "Diskon 15% Ladies Day" },
  "UNPAMGIRLS": { type: "nominal", value: 10000, label: "Potongan Rp10.000 Mahasiswi" },
  "NGOPISANTAI": { type: "percent", value: 0.10, label: "Diskon 10% Santai" }
};