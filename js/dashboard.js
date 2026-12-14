function tampilkanTanggal() {
  var el = document.getElementById("tanggalHari");
  if (!el) { return; }
  var hariNama = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
  var bulanNama = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
  var d = new Date();
  el.textContent = hariNama[d.getDay()] + ", " + d.getDate() + " " + bulanNama[d.getMonth()] + " " + d.getFullYear();
}

function hitungPenjualanHariIni(transaksi) {
  var hariIni = tanggalHariIni();
  var total = 0;
  var jumlah = 0;
  for (var i = 0; i < transaksi.length; i++) {
    if (transaksi[i].tanggal === hariIni) {
      total += Number(transaksi[i].total);
      jumlah++;
    }
  }
  return { total: total, jumlah: jumlah };
}

function tampilkanRingkasan() {
  var barang = getBarang();
  var transaksi = getTransaksi();
  var penjualanHariIni = hitungPenjualanHariIni(transaksi);

  document.getElementById("statJenis").textContent = barang.length;
  document.getElementById("statStok").textContent = hitungTotalStok(barang);
  document.getElementById("statMenipis").textContent = hitungStokMenipis(barang, 10);
  document.getElementById("statPenjualan").textContent = formatRupiah(penjualanHariIni.total);
  document.getElementById("statTransaksi").textContent = penjualanHariIni.jumlah + " transaksi";
}

function tampilkanStokMenipis() {
  var barang = getBarang();
  var tbody = document.getElementById("tabelMenipis");
  tbody.innerHTML = "";

  var ada = false;
  for (var i = 0; i < barang.length; i++) {
    if (Number(barang[i].stok) <= 10) {
      ada = true;
      var status = Number(barang[i].stok) === 0 ? "Habis" : "Menipis";
      var kelas = Number(barang[i].stok) === 0 ? "badge habis" : "badge";
      var tr = document.createElement("tr");
      tr.innerHTML =
        "<td>" + barang[i].nama + "</td>" +
        "<td>" + barang[i].kategori + "</td>" +
        "<td>" + barang[i].stok + "</td>" +
        "<td><span class=\"" + kelas + "\">" + status + "</span></td>";
      tbody.appendChild(tr);
    }
  }

  if (!ada) {
    tbody.innerHTML = "<tr><td colspan=\"4\" class=\"kosong\">Semua stok aman.</td></tr>";
  }
}

function setupToggleMenipis() {
  $("#btnToggleMenipis").on("click", function () {
    $("#wrapMenipis").slideToggle(180);
    var teks = $(this).text() === "Sembunyikan" ? "Tampilkan" : "Sembunyikan";
    $(this).text(teks);
  });
}

document.addEventListener("DOMContentLoaded", function () {
  tampilkanTanggal();
  tampilkanRingkasan();
  tampilkanStokMenipis();
  setupToggleMenipis();
});
