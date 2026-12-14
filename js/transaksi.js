function isiPilihanBarang() {
  var select = document.getElementById("pilihBarang");
  var barang = getBarang();
  select.innerHTML = "<option value=\"\">Pilih barang</option>";

  for (var i = 0; i < barang.length; i++) {
    var item = barang[i];
    var option = document.createElement("option");
    option.value = item.id;
    option.textContent = item.nama + " (stok: " + item.stok + ")";
    option.disabled = Number(item.stok) === 0;
    select.appendChild(option);
  }
}

function updateInfoBarang() {
  var id = document.getElementById("pilihBarang").value;
  var hargaInput = document.getElementById("hargaSatuan");
  var stokInput = document.getElementById("stokTersedia");

  if (!id) {
    hargaInput.value = "";
    stokInput.value = "";
    hitungTotal();
    return;
  }

  var barang = cariBarangById(id);
  if (barang) {
    hargaInput.value = formatRupiah(barang.harga);
    stokInput.value = barang.stok;
  }
  hitungTotal();
}

function hitungTotal() {
  var id = document.getElementById("pilihBarang").value;
  var jumlah = Number(document.getElementById("jumlahBeli").value);
  var totalEl = document.getElementById("totalBayar");

  if (!id || !jumlah || jumlah < 1) {
    totalEl.textContent = "Rp 0";
    return;
  }

  var barang = cariBarangById(id);
  if (!barang) {
    totalEl.textContent = "Rp 0";
    return;
  }

  totalEl.textContent = formatRupiah(barang.harga * jumlah);
}

function bersihkanErrorTransaksi() {
  setFieldError("errTanggal", "");
  setFieldError("errBarang", "");
  setFieldError("errJumlah", "");
  tandaiInput(document.getElementById("tanggalTransaksi"), false);
  tandaiInput(document.getElementById("pilihBarang"), false);
  tandaiInput(document.getElementById("jumlahBeli"), false);
}

function validasiTransaksi(data, barang) {
  var valid = true;
  bersihkanErrorTransaksi();

  if (data.tanggal === "") {
    setFieldError("errTanggal", "Tanggal transaksi wajib diisi.");
    tandaiInput(document.getElementById("tanggalTransaksi"), true);
    valid = false;
  }

  if (data.barangId === "") {
    setFieldError("errBarang", "Pilih barang yang dijual.");
    tandaiInput(document.getElementById("pilihBarang"), true);
    valid = false;
  }

  if (data.jumlah === "") {
    setFieldError("errJumlah", "Jumlah wajib diisi.");
    tandaiInput(document.getElementById("jumlahBeli"), true);
    valid = false;
  } else if (Number(data.jumlah) < 1 || !Number.isInteger(Number(data.jumlah))) {
    setFieldError("errJumlah", "Jumlah harus angka bulat minimal 1.");
    tandaiInput(document.getElementById("jumlahBeli"), true);
    valid = false;
  } else if (barang && Number(data.jumlah) > Number(barang.stok)) {
    setFieldError("errJumlah", "Jumlah melebihi stok tersedia (" + barang.stok + ").");
    tandaiInput(document.getElementById("jumlahBeli"), true);
    valid = false;
  }

  if (data.barangId !== "" && !barang) {
    setFieldError("errBarang", "Barang tidak ditemukan. Muat ulang halaman.");
    tandaiInput(document.getElementById("pilihBarang"), true);
    valid = false;
  }

  return valid;
}

function resetFormTransaksi() {
  document.getElementById("formTransaksi").reset();
  document.getElementById("tanggalTransaksi").value = tanggalHariIni();
  document.getElementById("hargaSatuan").value = "";
  document.getElementById("stokTersedia").value = "";
  document.getElementById("totalBayar").textContent = "Rp 0";
  bersihkanErrorTransaksi();
}

function simpanTransaksiBaru(event) {
  event.preventDefault();
  sembunyiPesan("pesanTransaksi");

  var data = {
    tanggal: document.getElementById("tanggalTransaksi").value,
    barangId: document.getElementById("pilihBarang").value,
    jumlah: document.getElementById("jumlahBeli").value
  };
  var barang = cariBarangById(data.barangId);

  if (!validasiTransaksi(data, barang)) {
    return;
  }

  var jumlah = Number(data.jumlah);
  var transaksi = getTransaksi();
  var transaksiBaru = {
    id: buatId("TRX"),
    tanggal: data.tanggal,
    barangId: barang.id,
    namaBarang: barang.nama,
    harga: Number(barang.harga),
    jumlah: jumlah,
    total: Number(barang.harga) * jumlah
  };

  transaksi.unshift(transaksiBaru);
  simpanTransaksi(transaksi);
  updateStokBarang(barang.id, Number(barang.stok) - jumlah);

  tampilPesan("pesanTransaksi", "Transaksi berhasil disimpan. Stok barang diperbarui.", "sukses");
  resetFormTransaksi();
  isiPilihanBarang();
  tampilkanRiwayat();
}

function tampilkanRiwayat() {
  var transaksi = getTransaksi();
  var filterTanggal = document.getElementById("filterTanggal").value;
  var tbody = document.getElementById("tabelTransaksi");
  tbody.innerHTML = "";

  var totalPemasukan = 0;
  var totalItem = 0;
  var jumlahTransaksi = 0;

  for (var i = 0; i < transaksi.length; i++) {
    var t = transaksi[i];
    var cocokTanggal = filterTanggal === "" || t.tanggal === filterTanggal;

    if (cocokTanggal) {
      jumlahTransaksi++;
      totalPemasukan += Number(t.total);
      totalItem += Number(t.jumlah);

      var tr = document.createElement("tr");
      tr.innerHTML =
        "<td>" + formatTanggal(t.tanggal) + "</td>" +
        "<td>" + t.namaBarang + "</td>" +
        "<td>" + t.jumlah + "</td>" +
        "<td>" + formatRupiah(t.total) + "</td>" +
        "<td class=\"aksi\">" +
          "<button type=\"button\" class=\"btn btn-danger btn-small\" data-hapus-transaksi=\"" + t.id + "\">Hapus</button>" +
        "</td>";
      tbody.appendChild(tr);
    }
  }

  if (jumlahTransaksi === 0) {
    tbody.innerHTML = "<tr><td colspan=\"5\" class=\"kosong\">Belum ada transaksi pada filter ini.</td></tr>";
  }

  document.getElementById("lapTransaksi").textContent = jumlahTransaksi;
  document.getElementById("lapItem").textContent = totalItem;
  document.getElementById("lapPemasukan").textContent = formatRupiah(totalPemasukan);
}

function hapusTransaksi(id) {
  var transaksi = getTransaksi();
  var target = null;

  for (var i = 0; i < transaksi.length; i++) {
    if (transaksi[i].id === id) {
      target = transaksi[i];
      break;
    }
  }

  if (!target) { return; }

  var yakin = confirm("Hapus transaksi \"" + target.namaBarang + "\"? Stok akan dikembalikan.");
  if (!yakin) { return; }

  var daftarBaru = [];
  for (var j = 0; j < transaksi.length; j++) {
    if (transaksi[j].id !== id) {
      daftarBaru.push(transaksi[j]);
    }
  }
  simpanTransaksi(daftarBaru);

  var barang = cariBarangById(target.barangId);
  if (barang) {
    updateStokBarang(target.barangId, Number(barang.stok) + Number(target.jumlah));
  }

  isiPilihanBarang();
  tampilkanRiwayat();
  tampilPesan("pesanTransaksi", "Transaksi dihapus dan stok dikembalikan.", "sukses");
}

function handleAksiTransaksi(event) {
  var tombol = event.target.closest("button[data-hapus-transaksi]");
  if (!tombol) { return; }
  hapusTransaksi(tombol.getAttribute("data-hapus-transaksi"));
}

function setupToggleLaporan() {
  $("#btnToggleLaporan").on("click", function () {
    $("#detailLaporan").slideToggle(180);
    var teks = $(this).text() === "Lihat ringkasan" ? "Sembunyikan ringkasan" : "Lihat ringkasan";
    $(this).text(teks);
  });
}

document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("tanggalTransaksi").value = tanggalHariIni();
  document.getElementById("filterTanggal").value = tanggalHariIni();

  isiPilihanBarang();
  tampilkanRiwayat();
  setupToggleLaporan();

  document.getElementById("formTransaksi").addEventListener("submit", simpanTransaksiBaru);
  document.getElementById("pilihBarang").addEventListener("change", updateInfoBarang);
  document.getElementById("jumlahBeli").addEventListener("input", hitungTotal);
  document.getElementById("filterTanggal").addEventListener("change", tampilkanRiwayat);
  document.getElementById("btnSemuaTanggal").addEventListener("click", function () {
    document.getElementById("filterTanggal").value = "";
    tampilkanRiwayat();
  });
  document.getElementById("btnResetTransaksi").addEventListener("click", function () {
    window.setTimeout(resetFormTransaksi, 0);
  });
  document.getElementById("tabelTransaksi").addEventListener("click", handleAksiTransaksi);
});
