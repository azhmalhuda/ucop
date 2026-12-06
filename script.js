// ================================
// KONFIGURASI API & SESSION
// ================================

const API_URL = "https://script.google.com/macros/s/AKfycbziQHQ4Gd-j8vrWA7ufqEaRgokDTcBhgmGbidNE_MS3Ll_RMXA4CbscUO8opDJ2nEiClA/exec";
const TOKEN_KEY = "bakolipon_admin_token";

let daftarHP = [];

const SVG_ICONS = {
  eyeOpen: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"></path><circle cx="12" cy="12" r="3"></circle></svg>`,
  eyeClosed: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"></path><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"></path><line x1="1" y1="1" x2="23" y2="23"></line></svg>`,
  imagePlaceholder: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2.5"></rect><circle cx="8.5" cy="8.5" r="1.5"></circle><polyline points="21 15 16 10 5 21"></polyline></svg>`,
  boxEmpty: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>`,
  receiptEmpty: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>`,
  editPencil: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>`,
  checkCircle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`,
  checkSmall: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
  calendar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`,
  zoomIn: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line></svg>`,
  alertTriangle: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`
};

function ambilToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
}

function simpanToken(token) {
  localStorage.setItem(TOKEN_KEY, token);
}

function hapusToken() {
  localStorage.removeItem(TOKEN_KEY);
}

function escapeHTML(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}


// ================================
// UTILITAS: TOAST & KONFIRMASI HALUS
// ================================

function tampilkanToast(pesan, tipe = "sukses") {
  const container = document.getElementById("toastContainer");
  const item = document.createElement("div");
  item.className = `toast-item ${tipe}`;

  const iconSvg =
    tipe === "error"
      ? SVG_ICONS.alertTriangle
      : SVG_ICONS.checkCircle;

  item.innerHTML = `
    <span class="toast-icon">${iconSvg}</span>
    <span>${escapeHTML(pesan)}</span>
  `;

  container.appendChild(item);

  setTimeout(() => {
    item.style.opacity = "0";
    item.style.transform = "translateY(-8px)";
    item.style.transition = "all 0.25s ease";
    setTimeout(() => item.remove(), 260);
  }, 3400);
}

function tampilkanKonfirmasi(judul, pesan, teksTombolYa = "Ya, Lanjutkan") {
  return new Promise((resolve) => {
    const modal = document.getElementById("modalKonfirmasi");
    const judulEl = document.getElementById("konfirmasiJudul");
    const pesanEl = document.getElementById("konfirmasiPesan");
    const btnYa = document.getElementById("btnYaKonfirmasi");
    const btnBatal = document.getElementById("btnBatalKonfirmasi");

    judulEl.textContent = judul;
    pesanEl.textContent = pesan;
    btnYa.textContent = teksTombolYa;
    modal.classList.remove("hidden");

    function tutup(hasil) {
      modal.classList.add("hidden");
      btnYa.removeEventListener("click", onYa);
      btnBatal.removeEventListener("click", onBatal);
      resolve(hasil);
    }

    function onYa() { tutup(true); }
    function onBatal() { tutup(false); }

    btnYa.addEventListener("click", onYa);
    btnBatal.addEventListener("click", onBatal);
  });
}


// ================================
// UTILITAS: AUTO-FORMAT RUPIAH & CHIPS
// ================================

function formatRibuan(angka) {
  const num = Number(angka) || 0;
  if (num <= 0) return "";
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0
  }).format(num);
}

function parseAngkaRupiah(str) {
  const bersih = String(str || "").replace(/\D/g, "");
  return bersih ? Number(bersih) : 0;
}

function formatRupiah(angka) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(Number(angka) || 0);
}

document.querySelectorAll(".rupiah-input").forEach((input) => {
  input.addEventListener("input", () => {
    const nilai = parseAngkaRupiah(input.value);
    input.value = nilai > 0 ? formatRibuan(nilai) : "";
  });
});

document.addEventListener("click", (event) => {
  const tombolChip = event.target.closest(".quick-chips button");
  if (!tombolChip) return;

  const group = tombolChip.closest(".quick-chips");
  const targetId = group.dataset.target;
  const targetInput = document.getElementById(targetId);
  if (!targetInput) return;

  if (tombolChip.dataset.reset === "true") {
    targetInput.value = "";
  } else {
    const tambahan = Number(tombolChip.dataset.add) || 0;
    const nilaiSaatIni = parseAngkaRupiah(targetInput.value);
    targetInput.value = formatRibuan(nilaiSaatIni + tambahan);
  }

  targetInput.dispatchEvent(new Event("input", { bubbles: true }));
});


// ================================
// UTILITAS: KOMPRESI FOTO OTOMATIS
// ================================

function kompresGambar(file, maxDimensi = 1280, kualitas = 0.82) {
  return new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("File harus berupa gambar."));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file foto."));

    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Format gambar tidak didukung browser."));

      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > maxDimensi || height > maxDimensi) {
          if (width > height) {
            height = Math.round((height * maxDimensi) / width);
            width = maxDimensi;
          } else {
            width = Math.round((width * maxDimensi) / height);
            height = maxDimensi;
          }
        }

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const dataUrl = canvas.toDataURL("image/jpeg", kualitas);
        const base64 = dataUrl.split(",")[1];
        const ukuranKB = Math.round((base64.length * 3) / 4 / 1024);
        const namaDasar = (file.name || "foto-unit").replace(/\.[^/.]+$/, "");

        resolve({
          dataUrl,
          base64,
          mimeType: "image/jpeg",
          fileName: `${namaDasar}.jpg`,
          ukuranKB
        });
      };

      img.src = event.target.result;
    };

    reader.readAsDataURL(file);
  });
}


// ================================
// UTILITAS: UMUR STOK (AGING BADGE)
// ================================

function hitungInfoUmurStok(tanggalMasuk) {
  if (!tanggalMasuk) {
    return { label: "Stok aktif", kelas: "normal" };
  }

  const tglMasuk = new Date(tanggalMasuk);
  if (isNaN(tglMasuk.getTime())) {
    return { label: "Stok aktif", kelas: "normal" };
  }

  const selisihMs = Date.now() - tglMasuk.getTime();
  const hari = Math.max(0, Math.floor(selisihMs / (1000 * 60 * 60 * 24)));

  if (hari === 0) return { label: "Masuk hari ini", kelas: "fresh" };
  if (hari <= 14) return { label: `${hari} hari di stok`, kelas: "normal" };
  if (hari <= 30) return { label: `${hari} hari di stok`, kelas: "warm" };
  return { label: `${hari} hari di stok`, kelas: "old" };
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
  loginPasswordInput.type = "password";
  togglePasswordBtn.innerHTML = SVG_ICONS.eyeOpen;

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

togglePasswordBtn.addEventListener("click", () => {
  const isPassword = loginPasswordInput.type === "password";
  loginPasswordInput.type = isPassword ? "text" : "password";
  togglePasswordBtn.innerHTML = isPassword ? SVG_ICONS.eyeClosed : SVG_ICONS.eyeOpen;
});

formLogin.addEventListener("submit", async (event) => {
  event.preventDefault();
  const password = loginPasswordInput.value;
  if (!password) return;

  loginError.classList.add("hidden");
  btnLogin.disabled = true;
  const labelAsli = btnLogin.innerHTML;
  btnLogin.innerHTML = `<span>Memeriksa kata sandi...</span>`;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({
        aksi: "login",
        password: password
      })
    });

    const teksRespon = await response.text();
    let hasil;
    try {
      hasil = JSON.parse(teksRespon);
    } catch (_) {
      throw new Error("Server Apps Script mengembalikan HTML. Periksa API_URL dan izin akses 'Siapa saja' pada deployment.");
    }

    if (hasil.sukses && hasil.token) {
      simpanToken(hasil.token);
      tampilkanAplikasiUtama();
      tampilkanToast("Selamat datang kembali, Daniyal!");
      await muatSemuaDataAwal();
    } else {
      loginError.textContent = hasil.pesan || "Kata sandi salah.";
      loginError.classList.remove("hidden");
      loginPasswordInput.focus();
    }
  } catch (error) {
    console.error("Error login:", error);
    loginError.textContent = error.message.includes("Failed to fetch")
      ? "Gagal terhubung ke server. Periksa koneksi internet."
      : error.message;
    loginError.classList.remove("hidden");
  } finally {
    btnLogin.disabled = false;
    btnLogin.innerHTML = labelAsli;
  }
});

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
// NAVIGASI HALAMAN + ANIMASI TRANSISI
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
    description: "Kelola unit HP yang masih tersedia"
  },
  tambah: {
    title: "Tambah HP",
    description: "Tambahkan data unit HP baru"
  },
  history: {
    title: "History Penjualan",
    description: "Daftar unit HP yang sudah terjual"
  },
  rekap: {
    title: "Rekap Bulanan",
    description: "Ringkasan keuntungan setiap bulan"
  }
};

function aktifkanHalamanDenganAnimasi(targetId) {
  pages.forEach((page) => page.classList.remove("active-page"));
  const targetEl = document.getElementById(targetId);
  if (!targetEl) return;

  void targetEl.offsetWidth;
  targetEl.classList.add("active-page");
}

menuItems.forEach((menu) => {
  menu.addEventListener("click", (e) => {
    e.preventDefault();
    const targetPage = menu.dataset.page;

    menuItems.forEach((item) => item.classList.remove("active"));
    menu.classList.add("active");

    aktifkanHalamanDenganAnimasi(targetPage);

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

document.getElementById("btnRefreshData").addEventListener("click", async function () {
  const btn = this;
  const labelText = btn.querySelector("span");
  btn.disabled = true;
  btn.classList.add("spinning");
  labelText.textContent = "Memuat...";

  try {
    await ambilDataDariServer();
    renderDashboard();
    renderStokHP();
    renderHistoryHP();
    renderRekap();
    tampilkanToast("Data berhasil disinkronkan.", "info");
  } catch (error) {
    tampilkanToast("Gagal menyinkronkan data: " + error.message, "error");
  } finally {
    btn.disabled = false;
    btn.classList.remove("spinning");
    labelText.textContent = "Refresh";
  }
});


// ================================
// PREVIEW & KOMPRESI FOTO TAMBAH HP
// ================================

const inputKamera = document.getElementById("kameraHP");
const inputFile = document.getElementById("fotoHP");
const fotoPreview = document.getElementById("fotoPreview");

let fotoKompresSiap = null;

async function prosesPreviewFotoTambah(file) {
  if (!file) return;

  fotoPreview.innerHTML = `<p>Mengompresi foto...</p>`;

  try {
    const hasilKompres = await kompresGambar(file);
    fotoKompresSiap = hasilKompres;

    fotoPreview.innerHTML = `
      <img src="${hasilKompres.dataUrl}" alt="Preview HP">
      <span class="compress-badge">Siap unggah • ${hasilKompres.ukuranKB} KB</span>
    `;
  } catch (err) {
    fotoKompresSiap = null;
    fotoPreview.innerHTML = `
      ${SVG_ICONS.imagePlaceholder}
      <p>Preview foto unit akan tampil di sini</p>
    `;
    tampilkanToast(err.message, "error");
  }
}

inputKamera.addEventListener("change", () => prosesPreviewFotoTambah(inputKamera.files[0]));
inputFile.addEventListener("change", () => prosesPreviewFotoTambah(inputFile.files[0]));


// ================================
// HITUNG TOTAL HPP TAMBAH HP
// ================================

const hargaBeliInput = document.getElementById("hargaBeli");
const biayaReparasiInput = document.getElementById("biayaReparasi");
const biayaLainInput = document.getElementById("biayaLain");
const totalHPPEl = document.getElementById("totalHPP");

function hitungHPP() {
  const beli = parseAngkaRupiah(hargaBeliInput.value);
  const reparasi = parseAngkaRupiah(biayaReparasiInput.value);
  const lain = parseAngkaRupiah(biayaLainInput.value);
  totalHPPEl.textContent = formatRupiah(beli + reparasi + lain);
}

hargaBeliInput.addEventListener("input", hitungHPP);
biayaReparasiInput.addEventListener("input", hitungHPP);
biayaLainInput.addEventListener("input", hitungHPP);


// ================================
// SIMPAN DATA HP BARU
// ================================

const formTambahHP = document.getElementById("formTambahHP");

formTambahHP.addEventListener("submit", async (event) => {
  event.preventDefault();

  const nama = document.getElementById("namaHP").value.trim();
  const harga = parseAngkaRupiah(hargaBeliInput.value);
  const reparasi = parseAngkaRupiah(biayaReparasiInput.value);
  const lain = parseAngkaRupiah(biayaLainInput.value);

  if (!nama) {
    tampilkanToast("Nama atau seri HP wajib diisi.", "error");
    return;
  }

  if (!fotoKompresSiap) {
    tampilkanToast("Foto HP wajib dipilih terlebih dahulu!", "error");
    return;
  }

  if (harga <= 0) {
    tampilkanToast("Harga beli harus lebih dari Rp0.", "error");
    return;
  }

  const tombolSimpan = formTambahHP.querySelector('button[type="submit"]');
  tombolSimpan.disabled = true;
  tombolSimpan.textContent = "Mengunggah & Menyimpan...";

  try {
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
        fotoBase64: fotoKompresSiap.base64,
        tipeFoto: fotoKompresSiap.mimeType,
        namaFoto: fotoKompresSiap.fileName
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

    tampilkanToast(`${nama} berhasil ditambahkan ke stok!`);

    formTambahHP.reset();
    fotoKompresSiap = null;
    inputKamera.value = "";
    inputFile.value = "";
    fotoPreview.innerHTML = `
      ${SVG_ICONS.imagePlaceholder}
      <p>Preview foto unit akan tampil di sini</p>
    `;
    totalHPPEl.textContent = "Rp0";

    await ambilDataDariServer();
    renderDashboard();
    document.querySelector('[data-page="stok"]').click();

  } catch (error) {
    console.error("Gagal tambah HP:", error);
    tampilkanToast("Gagal menyimpan HP: " + error.message, "error");
  } finally {
    tombolSimpan.disabled = false;
    tombolSimpan.textContent = "Simpan HP";
  }
});


// ================================
// TAMPILKAN STOK HP + SEARCH, SORT & AGING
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

  stokTersedia.sort((a, b) => {
    if (modeUrut === "terbaru") return new Date(b.tanggalMasuk) - new Date(a.tanggalMasuk);
    if (modeUrut === "terlama") return new Date(a.tanggalMasuk) - new Date(b.tanggalMasuk);
    if (modeUrut === "hpp_tinggi") return Number(b.totalHPP) - Number(a.totalHPP);
    if (modeUrut === "hpp_rendah") return Number(a.totalHPP) - Number(b.totalHPP);
    return 0;
  });

  if (stokTersedia.length === 0) {
    stokContainer.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">${SVG_ICONS.boxEmpty}</div>
        <h3>${kataKunci ? "HP tidak ditemukan" : "Stok sedang kosong"}</h3>
        <p>${kataKunci ? "Coba kata kunci pencarian lain." : "Tambahkan HP baru melalui menu Tambah HP."}</p>
      </div>
    `;
    return;
  }

  stokContainer.innerHTML = stokTersedia
    .map((hp) => {
      const fotoURL = `https://drive.google.com/thumbnail?id=${encodeURIComponent(hp.fotoID)}&sz=w1000`;
      const fotoFullURL = `https://drive.google.com/thumbnail?id=${encodeURIComponent(hp.fotoID)}&sz=w1600`;
      const namaAman = escapeHTML(hp.namaHP);
      const idAman = escapeHTML(hp.id);
      const umur = hitungInfoUmurStok(hp.tanggalMasuk);

      return `
        <article class="product-card">
          <div class="product-image" data-zoom-src="${fotoFullURL}" data-zoom-title="${namaAman}">
            <img src="${fotoURL}" alt="${namaAman}" loading="lazy">
            <span class="zoom-hint" title="Perbesar foto">${SVG_ICONS.zoomIn}</span>
          </div>

          <div class="product-content">
            <div class="product-title-row">
              <h3>${namaAman}</h3>
              <div class="badge-row">
                <span class="status-badge">
                  <span class="status-dot"></span>
                  Tersedia
                </span>
                <span class="age-badge ${umur.kelas}">${umur.label}</span>
              </div>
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
                ${SVG_ICONS.editPencil}
                <span>Edit Biaya / Foto</span>
              </button>
              <button type="button" class="btn-jual" data-action="jual" data-id="${idAman}">
                ${SVG_ICONS.checkCircle}
                <span>Tandai Terjual</span>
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

document.getElementById("stokContainer").addEventListener("click", (event) => {
  const tombol = event.target.closest("button[data-action]");
  if (tombol) {
    const aksi = tombol.dataset.action;
    const idHP = tombol.dataset.id;
    const hpTarget = daftarHP.find((item) => String(item.id) === String(idHP));

    if (!hpTarget) {
      tampilkanToast("Data HP tidak ditemukan.", "error");
      return;
    }

    if (aksi === "edit") bukaEditHP(hpTarget);
    if (aksi === "jual") bukaModalJual(hpTarget);
    return;
  }

  const imageBox = event.target.closest(".product-image[data-zoom-src]");
  if (imageBox) {
    bukaLightbox(imageBox.dataset.zoomSrc, imageBox.dataset.zoomTitle);
  }
});


// ================================
// MODAL TANDAI TERJUAL (REAL-TIME)
// ================================

const modalJual = document.getElementById("modalJual");
const formModalJual = document.getElementById("formModalJual");
const jualHargaInput = document.getElementById("jualHargaInput");
const jualPreviewBox = document.getElementById("jualPreviewBox");
const jualEstimasiLabel = document.getElementById("jualEstimasiLabel");
const jualEstimasiNominal = document.getElementById("jualEstimasiNominal");
const jualMarginBadge = document.getElementById("jualMarginBadge");

let hpSedangDijual = null;

function bukaModalJual(hp) {
  hpSedangDijual = hp;
  document.getElementById("jualNamaHP").textContent = hp.namaHP;
  document.getElementById("jualTotalHPP").textContent = formatRupiah(hp.totalHPP);
  jualHargaInput.value = "";
  updatePreviewLabaJual();
  modalJual.classList.remove("hidden");
  setTimeout(() => jualHargaInput.focus(), 60);
}

function tutupModalJual() {
  modalJual.classList.add("hidden");
  hpSedangDijual = null;
}

function updatePreviewLabaJual() {
  if (!hpSedangDijual) return;

  const hargaJual = parseAngkaRupiah(jualHargaInput.value);
  const totalHPP = Number(hpSedangDijual.totalHPP) || 0;

  if (hargaJual <= 0) {
    jualPreviewBox.className = "jual-profit-preview neutral";
    jualEstimasiLabel.textContent = "Estimasi Laba / Rugi";
    jualEstimasiNominal.textContent = "Rp0";
    jualMarginBadge.textContent = "0%";
    return;
  }

  const selisih = hargaJual - totalHPP;
  const persen = totalHPP > 0 ? ((selisih / totalHPP) * 100).toFixed(1) : "100.0";

  if (selisih >= 0) {
    jualPreviewBox.className = "jual-profit-preview profit";
    jualEstimasiLabel.textContent = "Estimasi Keuntungan";
    jualEstimasiNominal.textContent = formatRupiah(selisih);
    jualMarginBadge.textContent = `+${persen}%`;
  } else {
    jualPreviewBox.className = "jual-profit-preview loss";
    jualEstimasiLabel.textContent = "Estimasi Kerugian";
    jualEstimasiNominal.textContent = formatRupiah(Math.abs(selisih));
    jualMarginBadge.textContent = `${persen}%`;
  }
}

jualHargaInput.addEventListener("input", updatePreviewLabaJual);
document.getElementById("btnCloseModalJual").addEventListener("click", tutupModalJual);
document.getElementById("btnBatalJual").addEventListener("click", tutupModalJual);

modalJual.addEventListener("click", (e) => {
  if (e.target === modalJual) tutupModalJual();
});

formModalJual.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!hpSedangDijual) return;

  const hargaJual = parseAngkaRupiah(jualHargaInput.value);
  if (hargaJual <= 0) {
    tampilkanToast("Masukkan harga jual yang valid.", "error");
    return;
  }

  const btnSubmit = document.getElementById("btnKonfirmasiJual");
  btnSubmit.disabled = true;
  btnSubmit.textContent = "Memproses...";

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({
        aksi: "jualHP",
        token: ambilToken(),
        id: hpSedangDijual.id,
        hargaJual: hargaJual
      })
    });

    const hasil = await response.json();

    if (hasil.unauthorized) {
      tutupModalJual();
      tampilkanLayarLogin(hasil.pesan);
      return;
    }

    if (hasil.sukses) {
      const namaTerjual = hpSedangDijual.namaHP;
      tutupModalJual();
      tampilkanToast(
        `${namaTerjual} terjual! Laba: ${formatRupiah(hasil.keuntungan)}`
      );
      await ambilDataDariServer();
      renderDashboard();
      renderStokHP();
    } else {
      tampilkanToast("Gagal: " + hasil.pesan, "error");
    }
  } catch (error) {
    console.error(error);
    tampilkanToast("Gagal menghubungkan ke server.", "error");
  } finally {
    btnSubmit.disabled = false;
    btnSubmit.textContent = "Konfirmasi Terjual";
  }
});


// ================================
// LIGHTBOX FOTO UNIT
// ================================

const modalLightbox = document.getElementById("modalLightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");

function bukaLightbox(src, judul) {
  lightboxImg.src = src;
  lightboxCaption.textContent = judul || "";
  modalLightbox.classList.remove("hidden");
}

function tutupLightbox() {
  modalLightbox.classList.add("hidden");
  lightboxImg.src = "";
}

document.getElementById("btnCloseLightbox").addEventListener("click", tutupLightbox);
modalLightbox.addEventListener("click", (e) => {
  if (e.target === modalLightbox) tutupLightbox();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!modalLightbox.classList.contains("hidden")) tutupLightbox();
    if (!modalJual.classList.contains("hidden")) tutupModalJual();
  }
});


// ================================
// HISTORY PENJUALAN + SEARCH, SORT & LIGHTBOX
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
    if (modeUrut === "terbaru") return new Date(b.tanggalTerjual) - new Date(a.tanggalTerjual);
    if (modeUrut === "terlama") return new Date(a.tanggalTerjual) - new Date(b.tanggalTerjual);
    if (modeUrut === "untung_tinggi") return Number(b.keuntungan) - Number(a.keuntungan);
    if (modeUrut === "untung_rendah") return Number(a.keuntungan) - Number(b.keuntungan);
    return 0;
  });

  if (daftarTerjual.length === 0) {
    historyContainer.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">${SVG_ICONS.receiptEmpty}</div>
        <h3>${kataKunci ? "Riwayat tidak ditemukan" : "Belum ada riwayat"}</h3>
        <p>${kataKunci ? "Coba kata kunci pencarian lain." : "Belum ada HP yang terjual."}</p>
      </div>
    `;
    return;
  }

  historyContainer.innerHTML = daftarTerjual
    .map((hp) => {
      const fotoURL = `https://drive.google.com/thumbnail?id=${encodeURIComponent(hp.fotoID)}&sz=w1000`;
      const fotoFullURL = `https://drive.google.com/thumbnail?id=${encodeURIComponent(hp.fotoID)}&sz=w1600`;
      const namaAman = escapeHTML(hp.namaHP);
      const tanggal = formatTanggal(hp.tanggalTerjual);
      const untung = Number(hp.keuntungan) || 0;
      const kelasKeuntungan = untung >= 0 ? "untung" : "rugi";
      const teksKeuntungan = untung >= 0 ? "Keuntungan" : "Kerugian";

      return `
        <article class="product-card">
          <div class="product-image" data-zoom-src="${fotoFullURL}" data-zoom-title="${namaAman}">
            <img src="${fotoURL}" alt="${namaAman}" loading="lazy">
            <span class="zoom-hint" title="Perbesar foto">${SVG_ICONS.zoomIn}</span>
          </div>

          <div class="product-content">
            <div class="product-title-row">
              <h3>${namaAman}</h3>
              <span class="status-terjual">
                ${SVG_ICONS.checkSmall}
                <span>Terjual</span>
              </span>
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
              ${SVG_ICONS.calendar}
              <span>Terjual: ${tanggal}</span>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

searchHistoryInput.addEventListener("input", renderHistoryHP);
sortHistorySelect.addEventListener("change", renderHistoryHP);

document.getElementById("historyContainer").addEventListener("click", (event) => {
  const imageBox = event.target.closest(".product-image[data-zoom-src]");
  if (imageBox) {
    bukaLightbox(imageBox.dataset.zoomSrc, imageBox.dataset.zoomTitle);
  }
});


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
// REKAP KEUNTUNGAN BULANAN + SALIN WA
// ================================

let dataRekapTerakhir = {
  namaBulan: "",
  unit: 0,
  omzet: 0,
  hpp: 0,
  keuntungan: 0,
  items: []
};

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

  dataBulan.sort((a, b) => new Date(b.tanggalTerjual) - new Date(a.tanggalTerjual));

  dataRekapTerakhir = {
    namaBulan,
    unit: dataBulan.length,
    omzet: totalOmzet,
    hpp: totalHPP,
    keuntungan: totalKeuntungan,
    items: dataBulan
  };

  const tableBody = document.getElementById("rekapTableBody");

  if (dataBulan.length === 0) {
    tableBody.innerHTML = `
      <tr>
        <td colspan="5" class="table-empty">Belum ada penjualan pada bulan ini.</td>
      </tr>
    `;
    return;
  }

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

document.getElementById("btnSalinRekap").addEventListener("click", async () => {
  const r = dataRekapTerakhir;
  let teks = `*REKAP PENJUALAN BAKUL APPLE*\n`;
  teks += `Periode: ${r.namaBulan}\n\n`;
  teks += `• Unit Terjual: ${r.unit} Unit\n`;
  teks += `• Total Omzet: ${formatRupiah(r.omzet)}\n`;
  teks += `• Total Modal (HPP): ${formatRupiah(r.hpp)}\n`;
  teks += `• Keuntungan Bersih: ${formatRupiah(r.keuntungan)}\n`;

  if (r.items.length > 0) {
    teks += `\n*Rincian Unit Terjual:*\n`;
    r.items.forEach((hp, idx) => {
      const ket = Number(hp.keuntungan) >= 0 ? "Untung" : "Rugi";
      teks += `${idx + 1}. ${hp.namaHP} — Jual ${formatRupiah(hp.hargaJual)} (${ket} ${formatRupiah(Math.abs(hp.keuntungan))})\n`;
    });
  }

  try {
    await navigator.clipboard.writeText(teks);
    tampilkanToast("Ringkasan rekap disalin! Siap ditempel ke WhatsApp.");
  } catch (_) {
    const area = document.createElement("textarea");
    area.value = teks;
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
    tampilkanToast("Ringkasan rekap disalin ke clipboard!");
  }
});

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
// DASHBOARD & GRAFIK TREN KEUNTUNGAN
// ================================

const NAMA_BULAN_PENDEK = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des"
];

const NAMA_BULAN_PANJANG = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

function susunDataKeuntunganBulanan() {
  const daftarTerjual = daftarHP.filter((hp) => {
    if (String(hp.status).trim().toLowerCase() !== "terjual") return false;
    if (!hp.tanggalTerjual) return false;
    const tgl = new Date(hp.tanggalTerjual);
    return !isNaN(tgl.getTime());
  });

  if (daftarTerjual.length === 0) return [];

  const mapBulan = {};
  let minTahun = Infinity;
  let minBulan = Infinity;

  const sekarang = new Date();
  let maxTahun = sekarang.getFullYear();
  let maxBulan = sekarang.getMonth();

  daftarTerjual.forEach((hp) => {
    const tgl = new Date(hp.tanggalTerjual);
    const y = tgl.getFullYear();
    const m = tgl.getMonth();
    const key = `${y}-${String(m + 1).padStart(2, "0")}`;

    if (y < minTahun || (y === minTahun && m < minBulan)) {
      minTahun = y;
      minBulan = m;
    }

    if (y > maxTahun || (y === maxTahun && m > maxBulan)) {
      maxTahun = y;
      maxBulan = m;
    }

    if (!mapBulan[key]) {
      mapBulan[key] = { keuntungan: 0, unit: 0, omzet: 0 };
    }

    mapBulan[key].keuntungan += Number(hp.keuntungan) || 0;
    mapBulan[key].omzet += Number(hp.hargaJual) || 0;
    mapBulan[key].unit += 1;
  });

  const hasil = [];
  let yCur = minTahun;
  let mCur = minBulan;

  while (yCur < maxTahun || (yCur === maxTahun && mCur <= maxBulan)) {
    const key = `${yCur}-${String(mCur + 1).padStart(2, "0")}`;
    const isi = mapBulan[key] || { keuntungan: 0, unit: 0, omzet: 0 };

    hasil.push({
      key,
      tahun: yCur,
      bulanIdx: mCur,
      labelPendek: `${NAMA_BULAN_PENDEK[mCur]} ${String(yCur).slice(-2)}`,
      labelPanjang: `${NAMA_BULAN_PANJANG[mCur]} ${yCur}`,
      keuntungan: isi.keuntungan,
      unit: isi.unit,
      omzet: isi.omzet
    });

    mCur++;
    if (mCur > 11) {
      mCur = 0;
      yCur++;
    }
  }

  return hasil;
}

function buatPathKurvaHalus(points, minYBound, maxYBound) {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  if (points.length === 2) {
    return `M ${points[0].x} ${points[0].y} L ${points[1].x} ${points[1].y}`;
  }

  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  const tension = 0.22;

  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];

    const cp1x = p1.x + (p2.x - p0.x) * tension;
    let cp1y = p1.y + (p2.y - p0.y) * tension;
    const cp2x = p2.x - (p3.x - p1.x) * tension;
    let cp2y = p2.y - (p3.y - p1.y) * tension;

    cp1y = Math.max(minYBound, Math.min(maxYBound, cp1y));
    cp2y = Math.max(minYBound, Math.min(maxYBound, cp2y));

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }

  return d;
}

function renderGrafikKeuntunganBulanan() {
  const dataBulanan = susunDataKeuntunganBulanan();
  const emptyEl = document.getElementById("chartEmptyState");
  const outerWrap = document.getElementById("chartOuterWrap");
  const canvasEl = document.getElementById("profitChartCanvas");
  const scrollWrap = document.getElementById("chartScrollWrapper");
  const subtitleEl = document.getElementById("chartRangeSubtitle");
  const totalSemuaEl = document.getElementById("chartTotalSemuaLaba");

  const akumulasiSemua = dataBulanan.reduce((sum, item) => sum + item.keuntungan, 0);
  totalSemuaEl.textContent = formatRupiah(akumulasiSemua);

  if (dataBulanan.length === 0) {
    emptyEl.classList.remove("hidden");
    outerWrap.classList.add("hidden");
    subtitleEl.textContent = "Performa laba bersih dari awal penjualan hingga sekarang";
    return;
  }

  emptyEl.classList.add("hidden");
  outerWrap.classList.remove("hidden");

  const awal = dataBulanan[0].labelPanjang;
  const akhir = dataBulanan[dataBulanan.length - 1].labelPanjang;
  subtitleEl.textContent = `Periode ${awal} — ${akhir} (${dataBulanan.length} Bulan)`;

  const stepX = 136;
  const padLeft = 72;
  const padRight = 72;
  const padTop = 58;
  const padBottom = 42;
  const chartHeight = 290;
  const plotHeight = chartHeight - padTop - padBottom;

  const containerWidth = scrollWrap.clientWidth || 720;
  const computedWidth =
    dataBulanan.length > 1
      ? padLeft + (dataBulanan.length - 1) * stepX + padRight
      : containerWidth;
  const svgWidth = Math.max(containerWidth, computedWidth);

  const values = dataBulanan.map((d) => d.keuntungan);
  const rawMax = Math.max(...values, 0);
  const rawMin = Math.min(...values, 0);
  const span = rawMax - rawMin || 1;

  const getY = (val) => {
    if (rawMax === 0 && rawMin === 0) return padTop + plotHeight;
    return padTop + ((rawMax - val) / span) * plotHeight;
  };

  const zeroY = getY(0);

  const points = dataBulanan.map((item, idx) => {
    const x =
      dataBulanan.length === 1
        ? svgWidth / 2
        : padLeft +
          (idx / (dataBulanan.length - 1)) * (svgWidth - padLeft - padRight);
    const y = getY(item.keuntungan);
    return { ...item, x, y, index: idx };
  });

  const linePath = buatPathKurvaHalus(points, padTop, padTop + plotHeight);
  const firstPt = points[0];
  const lastPt = points[points.length - 1];
  const areaPath =
    points.length > 1
      ? `${linePath} L ${lastPt.x.toFixed(1)} ${zeroY.toFixed(1)} L ${firstPt.x.toFixed(1)} ${zeroY.toFixed(1)} Z`
      : "";

  const gridLinesCount = 4;
  let gridSVG = "";
  for (let i = 0; i <= gridLinesCount; i++) {
    const gy = padTop + (i / gridLinesCount) * plotHeight;
    gridSVG += `<line x1="20" y1="${gy.toFixed(1)}" x2="${svgWidth - 20}" y2="${gy.toFixed(1)}" class="chart-grid-line" />`;
  }

  if (rawMin < 0) {
    gridSVG += `<line x1="20" y1="${zeroY.toFixed(1)}" x2="${svgWidth - 20}" y2="${zeroY.toFixed(1)}" class="chart-zero-line" />`;
  }

  const approxPathLength = Math.max(1200, svgWidth * 1.4);

  const pointsSVG = points
    .map((pt, idx) => {
      const isProfit = pt.keuntungan >= 0;
      const isLatest = idx === points.length - 1;
      const teksRupiah = formatRupiah(pt.keuntungan);
      const pillWidth = Math.max(78, teksRupiah.length * 7.1 + 18);
      const pillHeight = 23;
      const pillX = pt.x - pillWidth / 2;
      const pillY = pt.y - 35;
      const delaySec = Math.min(0.95, 0.18 + idx * 0.06).toFixed(2);

      const dotFill = isProfit ? "#1d63dc" : "#dc2626";
      const pillFill = isLatest
        ? "#0b1d3a"
        : isProfit
        ? "#eff6ff"
        : "#fef2f2";
      const pillStroke = isLatest
        ? "#0b1d3a"
        : isProfit
        ? "#bfdbfe"
        : "#fecaca";
      const textFill = isLatest
        ? "#38bdf8"
        : isProfit
        ? "#1e40af"
        : "#b91c1c";

      return `
        <g class="chart-point-group" data-idx="${idx}" style="animation-delay: ${delaySec}s">
          <line
            x1="${pt.x.toFixed(1)}"
            y1="${pt.y.toFixed(1)}"
            x2="${pt.x.toFixed(1)}"
            y2="${(padTop + plotHeight).toFixed(1)}"
            stroke="#dbeafe"
            stroke-width="1"
            stroke-dasharray="2 3"
          />

          ${
            isLatest
              ? `<circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="8" fill="#38bdf8" class="chart-pulse-ring" />`
              : ""
          }

          <circle
            cx="${pt.x.toFixed(1)}"
            cy="${pt.y.toFixed(1)}"
            r="5.5"
            fill="${dotFill}"
            stroke="#ffffff"
            stroke-width="2.5"
            class="chart-point-dot"
          />

          <rect
            x="${pillX.toFixed(1)}"
            y="${pillY.toFixed(1)}"
            width="${pillWidth.toFixed(1)}"
            height="${pillHeight}"
            rx="7"
            fill="${pillFill}"
            stroke="${pillStroke}"
            stroke-width="1"
            class="chart-value-pill-bg"
          />

          <text
            x="${pt.x.toFixed(1)}"
            y="${(pillY + 15.2).toFixed(1)}"
            text-anchor="middle"
            fill="${textFill}"
            class="chart-value-text"
          >${escapeHTML(teksRupiah)}</text>

          <text
            x="${pt.x.toFixed(1)}"
            y="${(chartHeight - 13).toFixed(1)}"
            text-anchor="middle"
            class="chart-month-label ${isLatest ? "is-latest" : ""}"
          >${escapeHTML(pt.labelPendek)}</text>
        </g>
      `;
    })
    .join("");

  canvasEl.style.width = `${svgWidth}px`;
  canvasEl.innerHTML = `
    <svg
      class="profit-chart-svg"
      width="${svgWidth}"
      height="${chartHeight}"
      viewBox="0 0 ${svgWidth} ${chartHeight}"
      role="img"
      aria-label="Grafik Garis Keuntungan Bulanan"
    >
      <defs>
        <linearGradient id="lineProfitGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#0284c7" />
          <stop offset="55%" stop-color="#1d63dc" />
          <stop offset="100%" stop-color="#059669" />
        </linearGradient>

        <linearGradient id="areaProfitGradient" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#1d63dc" stop-opacity="0.24" />
          <stop offset="80%" stop-color="#38bdf8" stop-opacity="0.04" />
          <stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
        </linearGradient>
      </defs>

      ${gridSVG}

      ${
        areaPath
          ? `<path d="${areaPath}" fill="url(#areaProfitGradient)" class="chart-area-path" />`
          : ""
      }

      ${
        points.length > 1
          ? `<path
              d="${linePath}"
              class="chart-line-path"
              style="stroke-dasharray: ${approxPathLength}; stroke-dashoffset: ${approxPathLength};"
            />`
          : ""
      }

      ${pointsSVG}
    </svg>
  `;

  // Otomatis scroll ke bulan paling kanan (terbaru)
  requestAnimationFrame(() => {
    scrollWrap.scrollLeft = scrollWrap.scrollWidth;
  });

  // Interaksi Tooltip saat hover / tap titik
  const tooltipEl = document.getElementById("chartTooltip");
  const svgEl = canvasEl.querySelector("svg");

  svgEl.querySelectorAll(".chart-point-group").forEach((groupEl) => {
    const idx = Number(groupEl.dataset.idx);
    const item = points[idx];

    function tampilkanTooltipTitik() {
      tooltipEl.innerHTML = `
        <strong>${escapeHTML(item.labelPanjang)}</strong>
        <div class="tt-row"><span>Laba Bersih</span><span>${formatRupiah(item.keuntungan)}</span></div>
        <div class="tt-row"><span>Unit Terjual</span><span>${item.unit} Unit</span></div>
        <div class="tt-row"><span>Total Omzet</span><span>${formatRupiah(item.omzet)}</span></div>
      `;
      tooltipEl.classList.remove("hidden");

      const visualX = item.x - scrollWrap.scrollLeft;
      const ttWidth = tooltipEl.offsetWidth || 180;
      const maxLeft = Math.max(8, outerWrap.clientWidth - ttWidth - 8);
      const posLeft = Math.max(8, Math.min(maxLeft, visualX - ttWidth / 2));
      const posTop = Math.max(6, item.y - 108);

      tooltipEl.style.left = `${posLeft}px`;
      tooltipEl.style.top = `${posTop}px`;
    }

    groupEl.addEventListener("mouseenter", tampilkanTooltipTitik);
    groupEl.addEventListener("click", tampilkanTooltipTitik);
    groupEl.addEventListener("mouseleave", () => {
      tooltipEl.classList.add("hidden");
    });
  });

  scrollWrap.onscroll = () => {
    tooltipEl.classList.add("hidden");
  };
}

function renderDashboard() {
  const stokTersedia = daftarHP.filter(
    (hp) => String(hp.status).trim().toLowerCase() === "tersedia"
  );

  const totalModalStok = stokTersedia.reduce(
    (total, hp) => total + (Number(hp.totalHPP) || 0),
    0
  );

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

  document.getElementById("totalStok").textContent = `${stokTersedia.length} Unit`;
  document.getElementById("modalStok").textContent = formatRupiah(totalModalStok);
  document.getElementById("terjualBulanIni").textContent = `${penjualanBulanIni.length} Unit`;
  document.getElementById("keuntunganBulanIni").textContent = formatRupiah(keuntunganBulanIni);

  renderGrafikKeuntunganBulanan();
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
// EDIT DATA HP & HAPUS UNIT
// ================================

const editKameraInput = document.getElementById("editKameraHP");
const editFotoInput = document.getElementById("editFotoHP");
const editFotoImg = document.getElementById("editFotoImg");
const editFotoStatus = document.getElementById("editFotoStatus");

let editFotoKompresBaru = null;

async function prosesFotoEditBaru(file) {
  if (!file) return;
  editFotoStatus.textContent = "Mengompresi foto baru...";

  try {
    const hasil = await kompresGambar(file);
    editFotoKompresBaru = hasil;
    editFotoImg.src = hasil.dataUrl;
    editFotoStatus.textContent = `Foto baru siap (${hasil.ukuranKB} KB) — klik Simpan Perubahan`;
  } catch (err) {
    editFotoKompresBaru = null;
    editFotoStatus.textContent = "Gagal memproses foto baru";
    tampilkanToast(err.message, "error");
  }
}

editKameraInput.addEventListener("change", () => prosesFotoEditBaru(editKameraInput.files[0]));
editFotoInput.addEventListener("change", () => prosesFotoEditBaru(editFotoInput.files[0]));

function bukaHalaman(namaHalaman) {
  aktifkanHalamanDenganAnimasi(namaHalaman);

  if (namaHalaman === "edit") {
    pageTitle.textContent = "Edit Data HP";
    pageDescription.textContent = "Perbarui rincian biaya dan total HPP unit";
  }
}

function bukaEditHP(hp) {
  editFotoKompresBaru = null;
  editKameraInput.value = "";
  editFotoInput.value = "";

  document.getElementById("editIdHP").value = hp.id;
  document.getElementById("editNamaHP").value = hp.namaHP;

  editFotoImg.src = `https://drive.google.com/thumbnail?id=${encodeURIComponent(hp.fotoID)}&sz=w400`;
  editFotoStatus.textContent = "Menggunakan foto tersimpan saat ini";

  document.getElementById("editHargaBeli").value = formatRibuan(hp.hargaBeli);
  document.getElementById("editBiayaReparasi").value = formatRibuan(hp.biayaReparasi);
  document.getElementById("editBiayaLain").value = formatRibuan(hp.biayaLain);

  hitungHPPEdit();
  bukaHalaman("edit");
}

function hitungHPPEdit() {
  const beli = parseAngkaRupiah(document.getElementById("editHargaBeli").value);
  const reparasi = parseAngkaRupiah(document.getElementById("editBiayaReparasi").value);
  const lain = parseAngkaRupiah(document.getElementById("editBiayaLain").value);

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
  const hargaBeli = parseAngkaRupiah(document.getElementById("editHargaBeli").value);
  const biayaReparasi = parseAngkaRupiah(document.getElementById("editBiayaReparasi").value);
  const biayaLain = parseAngkaRupiah(document.getElementById("editBiayaLain").value);

  if (!namaHP) {
    tampilkanToast("Nama HP tidak boleh kosong.", "error");
    return;
  }

  if (hargaBeli <= 0) {
    tampilkanToast("Harga beli harus lebih dari Rp0.", "error");
    return;
  }

  const totalHPP = hargaBeli + biayaReparasi + biayaLain;
  const yakin = await tampilkanKonfirmasi(
    "Simpan Perubahan Unit?",
    `Nama HP: ${namaHP}\nTotal HPP Baru: ${formatRupiah(totalHPP)}`,
    "Simpan Perubahan"
  );

  if (!yakin) return;

  const tombolSimpan = formEditHP.querySelector('button[type="submit"]');
  tombolSimpan.disabled = true;
  tombolSimpan.textContent = "Menyimpan...";

  const payload = {
    aksi: "editHP",
    token: ambilToken(),
    id: idHP,
    namaHP: namaHP,
    hargaBeli: hargaBeli,
    biayaReparasi: biayaReparasi,
    biayaLain: biayaLain
  };

  if (editFotoKompresBaru) {
    payload.fotoBase64 = editFotoKompresBaru.base64;
    payload.tipeFoto = editFotoKompresBaru.mimeType;
    payload.namaFoto = editFotoKompresBaru.fileName;
  }

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify(payload)
    });

    const hasil = await response.json();

    if (hasil.unauthorized) {
      tampilkanLayarLogin(hasil.pesan);
      return;
    }

    if (hasil.sukses) {
      tampilkanToast("Data HP berhasil diperbarui.");
      await ambilDataDariServer();
      renderDashboard();
      document.querySelector('[data-page="stok"]').click();
    } else {
      tampilkanToast("Gagal: " + hasil.pesan, "error");
    }
  } catch (error) {
    console.error(error);
    tampilkanToast("Gagal menghubungkan ke server.", "error");
  } finally {
    tombolSimpan.disabled = false;
    tombolSimpan.textContent = "Simpan Perubahan";
  }
});

document.getElementById("btnHapusHP").addEventListener("click", async function () {
  const idHP = document.getElementById("editIdHP").value;
  const namaHP = document.getElementById("editNamaHP").value.trim();

  const yakin = await tampilkanKonfirmasi(
    "Hapus Unit dari Stok?",
    `Unit "${namaHP}" akan dihapus permanen dari Spreadsheet.\nTindakan ini tidak dapat dibatalkan.`,
    "Ya, Hapus Unit"
  );

  if (!yakin) return;

  const btn = this;
  btn.disabled = true;

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({
        aksi: "hapusHP",
        token: ambilToken(),
        id: idHP
      })
    });

    const hasil = await response.json();

    if (hasil.unauthorized) {
      tampilkanLayarLogin(hasil.pesan);
      return;
    }

    if (hasil.sukses) {
      tampilkanToast(`Unit "${namaHP}" berhasil dihapus.`);
      await ambilDataDariServer();
      renderDashboard();
      document.querySelector('[data-page="stok"]').click();
    } else {
      tampilkanToast("Gagal: " + hasil.pesan, "error");
    }
  } catch (error) {
    console.error(error);
    tampilkanToast("Gagal menghubungi server.", "error");
  } finally {
    btn.disabled = false;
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