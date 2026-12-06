// ================================
// KONFIGURASI API & SESSION
// ================================

const API_URL = "https://script.google.com/macros/s/AKfycbziQHQ4Gd-j8vrWA7ufqEaRgokDTcBhgmGbidNE_MS3Ll_RMXA4CbscUO8opDJ2nEiClA/exec";
const TOKEN_KEY = "bakolipon_admin_token";

let daftarHP = [];

function ambilToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
}

function simpanToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

function hapusToken() {
  localStorage.removeItem(TOKEN_KEY);
}

// Helper untuk mencegah error/XSS jika nama HP mengandung karakter khusus
function escapeHTML(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}


// ================================
// KONTROL LAYAR LOGIN & KUNCI
// ================================

const loginScreen = document.getElementById("loginScreen");
const appWrapper = document.getElementById("appWrapper");
const formLogin = document.getElementById("formLogin");
const loginPasswordInput = document.getElementById("loginPassword");
const togglePasswordBtn = document.getElementById("togglePasswordBtn");
const loginError = document.getElementById("loginError");
const btnLogin = document.getElementById("btnLogin");

function tampilkanLayarLogin(pesanError = "") {
  hapusToken();
  appWrapper.classList.add("hidden");
  loginScreen.classList.remove("hidden");
  loginPasswordInput.value = "";

  if (pesanError) {
    loginError.textContent = pesanError;
    loginError.classList.remove("hidden");
  } else {
    loginError.classList.add("hidden");
  }
}

function tampilkanAplikasiUtama() {
  loginScreen.classList.add("hidden");
  appWrapper.classList.remove("hidden");
}

// Toggle intip password
togglePasswordBtn.addEventListener("click", () => {
  const isPassword = loginPasswordInput.type === "password";
  loginPasswordInput.type = isPassword ? "text" : "password";
  togglePasswordBtn.textContent = isPassword ? "🙈" : "👁️";
});

// Submit Login
formLogin.addEventListener("submit", async (event) => {
  event.preventDefault();
  const password = loginPasswordInput.value;

  if (!password) return;

  loginError.classList.add("hidden");
  btnLogin.disabled = true;
  btnLogin.textContent = "Memeriksa...";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({
        aksi: "login",
        password: password
      })
    });

    const hasil = await response.json();

    if (hasil.sukses && hasil.token) {
      simpanToken(hasil.token);
      tampilkanAplikasiUtama();
      await muatSemuaDataAwal();
    } else {
      loginError.textContent = hasil.pesan || "Password salah.";
      loginError.classList.remove("hidden");
      loginPasswordInput.focus();
    }
  } catch (error) {
    console.error("Error login:", error);
    loginError.textContent = "Gagal terhubung ke server. Periksa koneksi internet.";
    loginError.classList.remove("hidden");
  } finally {
    btnLogin.disabled = false;
    btnLogin.textContent = "Masuk ke Dashboard";
  }
});

// Fungsi Logout
async function keluarAplikasi() {
  const token = ambilToken();
  tampilkanLayarLogin();

  if (token) {
    try {
      await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({
          aksi: "logout",
          token: token
        })
      });
    } catch (e) {
      console.warn("Logout background selesai:", e);
    }
  }
}

document.getElementById("btnLogoutSidebar").addEventListener("click", keluarAplikasi);
document.getElementById("btnLogoutMobile").addEventListener("click", keluarAplikasi);


// ================================
// HELPER FETCH DATA TERAUTENTIKASI
// ================================

async function ambilDataDariServer() {
  const token = ambilToken();
  if (!token) {
    tampilkanLayarLogin();
    throw new Error("Belum login.");
  }

  const response = await fetch(
    `${API_URL}?aksi=ambilHP&token=${encodeURIComponent(token)}`
  );
  const hasil = await response.json();

  if (hasil.unauthorized) {
    tampilkanLayarLogin(hasil.pesan || "Sesi berakhir, silakan login ulang.");
    throw new Error("Unauthorized");
  }

  if (!hasil.sukses) {
    throw new Error(hasil.pesan || "Gagal mengambil data dari server.");
  }

  daftarHP = hasil.data || [];
  return daftarHP;
}

async function muatSemuaDataAwal() {
  aturBulanSekarang();
  try {
    await ambilDataDariServer();
    renderDashboard();
    renderStokHP();
  } catch (error) {
    console.error("Inisialisasi gagal:", error);
  }
}


// ================================
// NAVIGASI HALAMAN
// ================================

const menuItems = document.querySelectorAll(".menu-item");
const pages = document.querySelectorAll(".page");
const pageTitle = document.getElementById("pageTitle");
const pageDescription = document.getElementById("pageDescription");

const pageInfo = {
  dashboard: {
    title: "Dashboard",
    description: "Ringkasan bisnis jual beli HP"
  },
  stok: {
    title: "Stok HP",
    description: "Kelola HP yang masih tersedia"
  },
  tambah: {
    title: "Tambah HP",
    description: "Tambahkan data HP baru"
  },
  history: {
    title: "History Penjualan",
    description: "Daftar HP yang sudah terjual"
  },
  rekap: {
    title: "Rekap Bulanan",
    description: "Ringkasan keuntungan setiap bulan"
  }
};

menuItems.forEach((menu) => {
  menu.addEventListener("click", (e) => {
    e.preventDefault();
    const targetPage = menu.dataset.page;

    menuItems.forEach((item) => item.classList.remove("active"));
    pages.forEach((page) => page.classList.remove("active-page"));

    menu.classList.add("active");
    document.getElementById(targetPage).classList.add("active-page");

    pageTitle.textContent = pageInfo[targetPage].title;
    pageDescription.textContent = pageInfo[targetPage].description;

    if (targetPage === "dashboard") renderDashboard();
    if (targetPage === "stok") renderStokHP();
    if (targetPage === "history") renderHistoryHP();
    if (targetPage === "rekap") renderRekap();

    if (window.innerWidth <= 768) {
      tutupMenuMobile();
    }
  });
});

document.getElementById("goTambah").addEventListener("click", () => {
  document.querySelector('[data-page="tambah"]').click();
});

// Tombol Refresh Sinkronisasi Manual
document.getElementById("btnRefreshData").addEventListener("click", async function () {
  const btn = this;
  btn.disabled = true;
  btn.textContent = "⏳ Memuat...";

  try {
    await ambilDataDariServer();
    renderDashboard();
    renderStokHP();
    renderHistoryHP();
    renderRekap();
  } catch (error) {
    alert("Gagal menyinkronkan data: " + error.message);
  } finally {
    btn.disabled = false;
    btn.textContent = "🔄 Refresh";
  }
});


// ================================
// PREVIEW FOTO TAMBAH HP
// ================================

const inputKamera = document.getElementById("kameraHP");
const inputFile = document.getElementById("fotoHP");
const fotoPreview = document.getElementById("fotoPreview");

let fotoTerpilih = null;

function tampilkanPreviewFoto(file) {
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("File yang dipilih harus berupa gambar.");
    return;
  }

  fotoTerpilih = file;
  const reader = new FileReader();

  reader.onload = function (event) {
    fotoPreview.innerHTML = `<img src="${event.target.result}" alt="Preview HP">`;
  };

  reader.readAsDataURL(file);
}

inputKamera.addEventListener("change", function () {
  tampilkanPreviewFoto(inputKamera.files[0]);
});

inputFile.addEventListener("change", function () {
  tampilkanPreviewFoto(inputFile.files[0]);
});


// ================================
// HITUNG TOTAL HPP & FORMAT RUPIAH
// ================================

const hargaBeliInput = document.getElementById("hargaBeli");
const biayaReparasiInput = document.getElementById("biayaReparasi");
const biayaLainInput = document.getElementById("biayaLain");
const totalHPPEl = document.getElementById("totalHPP");

function formatRupiah(angka) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(Number(angka) || 0);
}

function hitungHPP() {
  const beli = Number(hargaBeliInput.value) || 0;
  const reparasi = Number(biayaReparasiInput.value) || 0;
  const lain = Number(biayaLainInput.value) || 0;
  totalHPPEl.textContent = formatRupiah(beli + reparasi + lain);
}

hargaBeliInput.addEventListener("input", hitungHPP);
biayaReparasiInput.addEventListener("input", hitungHPP);
biayaLainInput.addEventListener("input", hitungHPP);


// ================================
// SIMPAN DATA HP BARU (TANPA NO-CORS)
// ================================

const formTambahHP = document.getElementById("formTambahHP");

formTambahHP.addEventListener("submit", async (event) => {
  event.preventDefault();

  const nama = document.getElementById("namaHP").value.trim();
  const file = fotoTerpilih;
  const harga = Number(hargaBeliInput.value);
  const reparasi = Number(biayaReparasiInput.value) || 0;
  const lain = Number(biayaLainInput.value) || 0;

  if (!nama) {
    alert("Nama atau seri HP wajib diisi.");
    return;
  }

  if (!file) {
    alert("Foto HP wajib dipilih!");
    return;
  }

  if (harga <= 0) {
    alert("Harga beli harus lebih dari Rp0.");
    return;
  }

  if (file.size > 5 * 1024 * 1024) {
    alert("Ukuran foto terlalu besar. Maksimal 5 MB.");
    return;
  }

  const tombolSimpan = formTambahHP.querySelector('button[type="submit"]');
  tombolSimpan.disabled = true;
  tombolSimpan.textContent = "Mengunggah & Menyimpan...";

  const reader = new FileReader();

  reader.onload = async function () {
    try {
      const fotoBase64 = reader.result.split(",")[1];

      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({
          aksi: "tambahHP",
          token: ambilToken(),
          namaHP: nama,
          hargaBeli: harga,
          biayaReparasi: reparasi,
          biayaLain: lain,
          fotoBase64: fotoBase64,
          tipeFoto: file.type,
          namaFoto: file.name
        })
      });

      const hasil = await response.json();

      if (hasil.unauthorized) {
        tampilkanLayarLogin(hasil.pesan);
        return;
      }

      if (!hasil.sukses) {
        throw new Error(hasil.pesan || "Gagal menyimpan data HP.");
      }

      alert("Data HP berhasil ditambahkan!");

      // Reset form
      formTambahHP.reset();
      fotoTerpilih = null;
      inputKamera.value = "";
      inputFile.value = "";
      fotoPreview.innerHTML = `
        <span>📷</span>
        <p>Preview foto akan muncul di sini</p>
      `;
      totalHPPEl.textContent = "Rp0";

      // Muat ulang data & arahkan ke halaman Stok HP
      await ambilDataDariServer();
      renderDashboard();
      document.querySelector('[data-page="stok"]').click();

    } catch (error) {
      console.error("Gagal tambah HP:", error);
      alert("Gagal menyimpan HP: " + error.message);
    } finally {
      tombolSimpan.disabled = false;
      tombolSimpan.textContent = "Simpan HP";
    }
  };

  reader.readAsDataURL(file);
});


// ================================
// TAMPILKAN STOK HP + SEARCH & SORT
// ================================

const searchStokInput = document.getElementById("searchStok");
const sortStokSelect = document.getElementById("sortStok");

function renderStokHP() {
  const stokContainer = document.getElementById("stokContainer");
  const kataKunci = searchStokInput.value.trim().toLowerCase();
  const modeUrut = sortStokSelect.value;

  let stokTersedia = daftarHP.filter((hp) => {
    const isTersedia = String(hp.status).trim().toLowerCase() === "tersedia";
    const cocokCari = String(hp.namaHP).toLowerCase().includes(kataKunci);
    return isTersedia && cocokCari;
  });

  // Pengurutan
  stokTersedia.sort((a, b) => {
    if (modeUrut === "terbaru") {
      return new Date(b.tanggalMasuk) - new Date(a.tanggalMasuk);
    }
    if (modeUrut === "terlama") {
      return new Date(a.tanggalMasuk) - new Date(b.tanggalMasuk);
    }
    if (modeUrut === "hpp_tinggi") {
      return Number(b.totalHPP) - Number(a.totalHPP);
    }
    if (modeUrut === "hpp_rendah") {
      return Number(a.totalHPP) - Number(b.totalHPP);
    }
    return 0;
  });

  if (stokTersedia.length === 0) {
    stokContainer.innerHTML = `
      <div class="empty-state">
        <span>📦</span>
        <h3>${kataKunci ? "HP tidak ditemukan" : "Stok sedang kosong"}</h3>
        <p>${kataKunci ? "Coba kata kunci pencarian lain." : "Tambahkan HP baru melalui menu Tambah HP."}</p>
      </div>
    `;
    return;
  }

  stokContainer.innerHTML = stokTersedia
    .map((hp) => {
      const fotoURL = `https://drive.google.com/thumbnail?id=${encodeURIComponent(hp.fotoID)}&sz=w1000`;
      const namaAman = escapeHTML(hp.namaHP);
      const idAman = escapeHTML(hp.id);

      return `
        <article class="product-card">
          <div class="product-image">
            <img src="${fotoURL}" alt="${namaAman}" loading="lazy">
          </div>

          <div class="product-content">
            <div class="product-title-row">
              <h3>${namaAman}</h3>
              <span class="status-badge">● Tersedia</span>
            </div>

            <div class="price-list">
              <div>
                <span>Harga Beli</span>
                <strong>${formatRupiah(hp.hargaBeli)}</strong>
              </div>
              <div>
                <span>Biaya Reparasi</span>
                <strong>${formatRupiah(hp.biayaReparasi)}</strong>
              </div>
              <div>
                <span>Biaya Lain</span>
                <strong>${formatRupiah(hp.biayaLain)}</strong>
              </div>
            </div>

            <div class="hpp-product">
              <span>Total HPP</span>
              <strong>${formatRupiah(hp.totalHPP)}</strong>
            </div>

            <div class="card-actions">
              <button type="button" class="btn-edit" data-action="edit" data-id="${idAman}">
                ✏️ Edit Biaya
              </button>
              <button type="button" class="btn-jual" data-action="jual" data-id="${idAman}">
                Tandai Terjual
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

searchStokInput.addEventListener("input", renderStokHP);
sortStokSelect.addEventListener("change", renderStokHP);

// Event Delegation untuk tombol Edit & Tandai Terjual (aman dari karakter kutip)
document.getElementById("stokContainer").addEventListener("click", (event) => {
  const tombol = event.target.closest("button[data-action]");
  if (!tombol) return;

  const aksi = tombol.dataset.action;
  const idHP = tombol.dataset.id;
  const hpTarget = daftarHP.find((item) => String(item.id) === String(idHP));

  if (!hpTarget) {
    alert("Data HP tidak ditemukan.");
    return;
  }

  if (aksi === "edit") {
    bukaEditHP(hpTarget);
  } else if (aksi === "jual") {
    tandaiTerjual(hpTarget);
  }
});


// ================================
// TANDAI TERJUAL
// ================================

async function tandaiTerjual(hp) {
  const inputHarga = prompt(`Masukkan harga jual untuk ${hp.namaHP}:`);
  if (inputHarga === null) return;

  const hargaJual = Number(inputHarga.replace(/\D/g, ""));
  if (!hargaJual || hargaJual <= 0) {
    alert("Harga jual harus berupa angka yang lebih dari 0.");
    return;
  }

  const totalHPP = Number(hp.totalHPP) || 0;
  const keuntungan = hargaJual - totalHPP;

  const konfirmasi = confirm(
    `HP: ${hp.namaHP}\n\n` +
    `Harga Jual: ${formatRupiah(hargaJual)}\n` +
    `Total HPP: ${formatRupiah(totalHPP)}\n` +
    `Keuntungan: ${formatRupiah(keuntungan)}\n\n` +
    `Yakin ingin menandai HP ini sebagai terjual?`
  );

  if (!konfirmasi) return;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({
        aksi: "jualHP",
        token: ambilToken(),
        id: hp.id,
        hargaJual: hargaJual
      })
    });

    const hasil = await response.json();

    if (hasil.unauthorized) {
      tampilkanLayarLogin(hasil.pesan);
      return;
    }

    if (hasil.sukses) {
      alert(
        "HP berhasil ditandai sebagai terjual!\n\n" +
        "Keuntungan: " + formatRupiah(hasil.keuntungan)
      );
      await ambilDataDariServer();
      renderDashboard();
      renderStokHP();
    } else {
      alert("Gagal: " + hasil.pesan);
    }
  } catch (error) {
    console.error(error);
    alert("Terjadi kesalahan saat menghubungkan ke server.");
  }
}


// ================================
// HISTORY PENJUALAN + SEARCH & SORT
// ================================

const searchHistoryInput = document.getElementById("searchHistory");
const sortHistorySelect = document.getElementById("sortHistory");

function renderHistoryHP() {
  const historyContainer = document.getElementById("historyContainer");
  const kataKunci = searchHistoryInput.value.trim().toLowerCase();
  const modeUrut = sortHistorySelect.value;

  let daftarTerjual = daftarHP.filter((hp) => {
    const isTerjual = String(hp.status).trim().toLowerCase() === "terjual";
    const cocokCari = String(hp.namaHP).toLowerCase().includes(kataKunci);
    return isTerjual && cocokCari;
  });

  daftarTerjual.sort((a, b) => {
    if (modeUrut === "terbaru") {
      return new Date(b.tanggalTerjual) - new Date(a.tanggalTerjual);
    }
    if (modeUrut === "terlama") {
      return new Date(a.tanggalTerjual) - new Date(b.tanggalTerjual);
    }
    if (modeUrut === "untung_tinggi") {
      return Number(b.keuntungan) - Number(a.keuntungan);
    }
    if (modeUrut === "untung_rendah") {
      return Number(a.keuntungan) - Number(b.keuntungan);
    }
    return 0;
  });

  if (daftarTerjual.length === 0) {
    historyContainer.innerHTML = `
      <div class="empty-state">
        <span>🧾</span>
        <h3>${kataKunci ? "Riwayat tidak ditemukan" : "Belum ada riwayat"}</h3>
        <p>${kataKunci ? "Coba kata kunci pencarian lain." : "Belum ada HP yang terjual."}</p>
      </div>
    `;
    return;
  }

  historyContainer.innerHTML = daftarTerjual
    .map((hp) => {
      const fotoURL = `https://drive.google.com/thumbnail?id=${encodeURIComponent(hp.fotoID)}&sz=w1000`;
      const namaAman = escapeHTML(hp.namaHP);
      const tanggal = formatTanggal(hp.tanggalTerjual);
      const untung = Number(hp.keuntungan) || 0;
      const kelasKeuntungan = untung >= 0 ? "untung" : "rugi";
      const teksKeuntungan = untung >= 0 ? "Keuntungan" : "Kerugian";

      return `
        <article class="product-card">
          <div class="product-image">
            <img src="${fotoURL}" alt="${namaAman}" loading="lazy">
          </div>

          <div class="product-content">
            <div class="product-title-row">
              <h3>${namaAman}</h3>
              <span class="status-terjual">✓ Terjual</span>
            </div>

            <div class="price-list">
              <div>
                <span>Total HPP</span>
                <strong>${formatRupiah(hp.totalHPP)}</strong>
              </div>
              <div>
                <span>Harga Jual</span>
                <strong>${formatRupiah(hp.hargaJual)}</strong>
              </div>
            </div>

            <div class="keuntungan-box ${kelasKeuntungan}">
              <span>${teksKeuntungan}</span>
              <strong>${formatRupiah(Math.abs(untung))}</strong>
            </div>

            <div class="tanggal-terjual">
              📅 Terjual: ${tanggal}
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

searchHistoryInput.addEventListener("input", renderHistoryHP);
sortHistorySelect.addEventListener("change", renderHistoryHP);


// ================================
// FORMAT TANGGAL INDONESIA
// ================================

function formatTanggal(tanggal) {
  if (!tanggal) return "-";
  const hasilTanggal = new Date(tanggal);
  if (isNaN(hasilTanggal.getTime())) return "-";

  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(hasilTanggal);
}


// ================================
// REKAP KEUNTUNGAN BULANAN
// ================================

function renderRekap() {
  const bulanDipilih = document.getElementById("pilihBulan").value;
  if (!bulanDipilih) return;

  const [tahunDipilih, nomorBulan] = bulanDipilih.split("-");

  const dataBulan = daftarHP.filter((hp) => {
    if (String(hp.status).trim().toLowerCase() !== "terjual") return false;
    if (!hp.tanggalTerjual) return false;

    const tanggal = new Date(hp.tanggalTerjual);
    if (isNaN(tanggal.getTime())) return false;

    const tahun = String(tanggal.getFullYear());
    const bulan = String(tanggal.getMonth() + 1).padStart(2, "0");

    return tahun === tahunDipilih && bulan === nomorBulan;
  });

  const totalKeuntungan = dataBulan.reduce((t, hp) => t + (Number(hp.keuntungan) || 0), 0);
  const totalOmzet = dataBulan.reduce((t, hp) => t + (Number(hp.hargaJual) || 0), 0);
  const totalHPP = dataBulan.reduce((t, hp) => t + (Number(hp.totalHPP) || 0), 0);

  document.getElementById("rekapKeuntungan").textContent = formatRupiah(totalKeuntungan);
  document.getElementById("rekapJumlahHP").textContent = `${dataBulan.length} Unit`;
  document.getElementById("rekapOmzet").textContent = formatRupiah(totalOmzet);
  document.getElementById("rekapHPP").textContent = formatRupiah(totalHPP);

  const namaBulan = new Intl.DateTimeFormat("id-ID", {
    month: "long",
    year: "numeric"
  }).format(new Date(`${bulanDipilih}-01`));

  document.getElementById("judulBulanRekap").textContent = `Penjualan ${namaBulan}`;

  const tableBody = document.getElementById("rekapTableBody");

  if (dataBulan.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="5" class="table-empty">Belum ada penjualan pada bulan ini.</td>
      </tr>
    `;
    return;
  }

  dataBulan.sort((a, b) => new Date(b.tanggalTerjual) - new Date(a.tanggalTerjual));

  tableBody.innerHTML = dataBulan
    .map((hp) => {
      const untung = Number(hp.keuntungan) || 0;
      const kelas = untung >= 0 ? "profit" : "loss";

      return `
        <tr>
          <td>${formatTanggal(hp.tanggalTerjual)}</td>
          <td><strong>${escapeHTML(hp.namaHP)}</strong></td>
          <td>${formatRupiah(hp.totalHPP)}</td>
          <td>${formatRupiah(hp.hargaJual)}</td>
          <td>
            <span class="keuntungan-label ${kelas}">
              ${formatRupiah(untung)}
            </span>
          </td>
        </tr>
      `;
    })
    .join("");
}

function aturBulanSekarang() {
  const inputBulan = document.getElementById("pilihBulan");
  if (inputBulan.value) return;

  const sekarang = new Date();
  const tahun = sekarang.getFullYear();
  const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
  inputBulan.value = `${tahun}-${bulan}`;
}

document.getElementById("pilihBulan").addEventListener("change", renderRekap);


// ================================
// DASHBOARD
// ================================

function renderDashboard() {
  const totalStok = daftarHP.filter(
    (hp) => String(hp.status).trim().toLowerCase() === "tersedia"
  ).length;

  const sekarang = new Date();
  const bulanSekarang = sekarang.getMonth();
  const tahunSekarang = sekarang.getFullYear();

  const penjualanBulanIni = daftarHP.filter((hp) => {
    if (String(hp.status).trim().toLowerCase() !== "terjual") return false;
    if (!hp.tanggalTerjual) return false;

    const tgl = new Date(hp.tanggalTerjual);
    if (isNaN(tgl.getTime())) return false;

    return tgl.getMonth() === bulanSekarang && tgl.getFullYear() === tahunSekarang;
  });

  const keuntunganBulanIni = penjualanBulanIni.reduce(
    (total, hp) => total + (Number(hp.keuntungan) || 0),
    0
  );

  document.getElementById("totalStok").textContent = totalStok;
  document.getElementById("terjualBulanIni").textContent = penjualanBulanIni.length;
  document.getElementById("keuntunganBulanIni").textContent = formatRupiah(keuntunganBulanIni);
}


// ================================
// MENU MOBILE
// ================================

const menuToggle = document.getElementById("menuToggle");
const sidebar = document.querySelector(".sidebar");
const sidebarOverlay = document.getElementById("sidebarOverlay");

function bukaMenuMobile() {
  sidebar.classList.add("active");
  sidebarOverlay.classList.add("active");
}

function tutupMenuMobile() {
  sidebar.classList.remove("active");
  sidebarOverlay.classList.remove("active");
}

menuToggle.addEventListener("click", bukaMenuMobile);
sidebarOverlay.addEventListener("click", tutupMenuMobile);


// ================================
// EDIT DATA HP
// ================================

function bukaHalaman(namaHalaman) {
  pages.forEach((page) => page.classList.remove("active-page"));
  document.getElementById(namaHalaman).classList.add("active-page");

  if (namaHalaman === "edit") {
    pageTitle.textContent = "Edit Data HP";
    pageDescription.textContent = "Perbarui biaya dan total HPP HP";
  }
}

function bukaEditHP(hp) {
  document.getElementById("editIdHP").value = hp.id;
  document.getElementById("editNamaHP").value = hp.namaHP;
  document.getElementById("editHargaBeli").value = Number(hp.hargaBeli) || 0;
  document.getElementById("editBiayaReparasi").value = Number(hp.biayaReparasi) || 0;
  document.getElementById("editBiayaLain").value = Number(hp.biayaLain) || 0;

  hitungHPPEdit();
  bukaHalaman("edit");
}

function hitungHPPEdit() {
  const beli = Number(document.getElementById("editHargaBeli").value) || 0;
  const reparasi = Number(document.getElementById("editBiayaReparasi").value) || 0;
  const lain = Number(document.getElementById("editBiayaLain").value) || 0;

  document.getElementById("editTotalHPP").textContent = formatRupiah(beli + reparasi + lain);
}

["editHargaBeli", "editBiayaReparasi", "editBiayaLain"].forEach((id) => {
  document.getElementById(id).addEventListener("input", hitungHPPEdit);
});

const formEditHP = document.getElementById("formEditHP");

formEditHP.addEventListener("submit", async function (event) {
  event.preventDefault();

  const idHP = document.getElementById("editIdHP").value;
  const namaHP = document.getElementById("editNamaHP").value.trim();
  const hargaBeli = Number(document.getElementById("editHargaBeli").value);
  const biayaReparasi = Number(document.getElementById("editBiayaReparasi").value) || 0;
  const biayaLain = Number(document.getElementById("editBiayaLain").value) || 0;

  if (!namaHP) {
    alert("Nama HP tidak boleh kosong.");
    return;
  }

  if (hargaBeli <= 0) {
    alert("Harga beli harus lebih dari Rp0.");
    return;
  }

  const totalHPP = hargaBeli + biayaReparasi + biayaLain;
  const yakin = confirm(
    `Simpan perubahan data HP?\n\nNama HP: ${namaHP}\nTotal HPP Baru: ${formatRupiah(totalHPP)}`
  );

  if (!yakin) return;

  const tombolSimpan = formEditHP.querySelector('button[type="submit"]');
  tombolSimpan.disabled = true;
  tombolSimpan.textContent = "Menyimpan...";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({
        aksi: "editHP",
        token: ambilToken(),
        id: idHP,
        namaHP: namaHP,
        hargaBeli: hargaBeli,
        biayaReparasi: biayaReparasi,
        biayaLain: biayaLain
      })
    });

    const hasil = await response.json();

    if (hasil.unauthorized) {
      tampilkanLayarLogin(hasil.pesan);
      return;
    }

    if (hasil.sukses) {
      alert("Data HP berhasil diperbarui.");
      await ambilDataDariServer();
      renderDashboard();
      document.querySelector('[data-page="stok"]').click();
    } else {
      alert("Gagal: " + hasil.pesan);
    }
  } catch (error) {
    console.error(error);
    alert("Gagal menghubungkan ke server.");
  } finally {
    tombolSimpan.disabled = false;
    tombolSimpan.textContent = "💾 Simpan Perubahan";
  }
});

document.getElementById("batalEdit").addEventListener("click", function () {
  document.querySelector('[data-page="stok"]').click();
});


// ================================
// INISIALISASI SAAT HALAMAN DIBUKA
// ================================

(function initApp() {
  const tokenTersimpan = ambilToken();
  if (!tokenTersimpan) {
    tampilkanLayarLogin();
  } else {
    tampilkanAplikasiUtama();
    muatSemuaDataAwal();
  }
})();