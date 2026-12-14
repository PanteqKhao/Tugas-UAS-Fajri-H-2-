function ambilData(key, fallback) {
  var data = localStorage.getItem(key);
  if (!data) {
    return fallback;
  }
  try {
    return JSON.parse(data);
  } catch (e) {
    return fallback;
  }
}

function simpanData(key, data) {
  localStorage.setItem(key, JSON.stringify(data));
}

function formatRupiah(angka) {
  return "Rp " + Number(angka).toLocaleString("id-ID");
}

function tanggalHariIni() {
  var d = new Date();
  var tahun = d.getFullYear();
  var bulan = String(d.getMonth() + 1).padStart(2, "0");
  var hari = String(d.getDate()).padStart(2, "0");
  return tahun + "-" + bulan + "-" + hari;
}

function formatTanggal(tgl) {
  if (!tgl) { return "-"; }
  var bagian = tgl.split("-");
  if (bagian.length !== 3) { return tgl; }
  return bagian[2] + "/" + bagian[1] + "/" + bagian[0];
}

function buatId(prefix) {
  return prefix + "-" + Date.now();
}

function dataBarangAwal() {
  return [
    { id: "BRG-001", nama: "Buku Tulis Sidu 38", kategori: "Buku", harga: 5000, stok: 48 },
    { id: "BRG-002", nama: "Pulpen Gel Hitam", kategori: "Pulpen", harga: 4000, stok: 60 },
    { id: "BRG-003", nama: "Pensil 2B Faber", kategori: "Pensil", harga: 3500, stok: 36 },
    { id: "BRG-004", nama: "Penghapus Putih", kategori: "Penghapus", harga: 2500, stok: 8 },
    { id: "BRG-005", nama: "Spidol Boardmarker", kategori: "Spidol", harga: 8500, stok: 20 },
    { id: "BRG-006", nama: "Map Plastik Kancing", kategori: "Map", harga: 6000, stok: 15 }
  ];
}

function getBarang() {
  var barang = ambilData("atk_barang", null);
  if (!barang) {
    barang = dataBarangAwal();
    simpanData("atk_barang", barang);
  }
  return barang;
}

function simpanBarang(barang) {
  simpanData("atk_barang", barang);
}

function getTransaksi() {
  return ambilData("atk_transaksi", []);
}

function simpanTransaksi(transaksi) {
  simpanData("atk_transaksi", transaksi);
}

function cariBarangById(id) {
  var barang = getBarang();
  var hasil = null;
  for (var i = 0; i < barang.length; i++) {
    if (barang[i].id === id) {
      hasil = barang[i];
      break;
    }
  }
  return hasil;
}

function updateStokBarang(id, stokBaru) {
  var barang = getBarang();
  for (var i = 0; i < barang.length; i++) {
    if (barang[i].id === id) {
      barang[i].stok = stokBaru;
      break;
    }
  }
  simpanBarang(barang);
}

function setNavAktif() {
  var halaman = document.body.getAttribute("data-page");
  var links = document.querySelectorAll("nav a[data-page]");
  for (var i = 0; i < links.length; i++) {
    if (links[i].getAttribute("data-page") === halaman) {
      links[i].classList.add("aktif");
    }
  }
}

function tampilPesan(idElemen, teks, tipe) {
  var el = document.getElementById(idElemen);
  if (!el) { return; }
  el.className = "pesan " + tipe;
  el.textContent = teks;
}

function sembunyiPesan(idElemen) {
  var el = document.getElementById(idElemen);
  if (!el) { return; }
  el.className = "pesan";
  el.textContent = "";
}

function setFieldError(idElemen, pesan) {
  var el = document.getElementById(idElemen);
  if (el) { el.textContent = pesan || ""; }
}

function tandaiInput(input, invalid) {
  if (!input) { return; }
  if (invalid) {
    input.classList.add("input-invalid");
  } else {
    input.classList.remove("input-invalid");
  }
}

function hitungTotalStok(barang) {
  var total = 0;
  for (var i = 0; i < barang.length; i++) {
    total += Number(barang[i].stok);
  }
  return total;
}

function hitungStokMenipis(barang, batas) {
  var jumlah = 0;
  for (var i = 0; i < barang.length; i++) {
    if (Number(barang[i].stok) <= batas) {
      jumlah++;
    }
  }
  return jumlah;
}

function totalPenjualan(transaksi) {
  var total = 0;
  for (var i = 0; i < transaksi.length; i++) {
    total += Number(transaksi[i].total);
  }
  return total;
}

document.addEventListener("DOMContentLoaded", function () {
  setNavAktif();
});
