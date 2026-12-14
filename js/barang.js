var barangSedangDiedit = null;

function bersihkanErrorBarang() {
  setFieldError("errNama", "");
  setFieldError("errKategori", "");
  setFieldError("errHarga", "");
  setFieldError("errStok", "");
  tandaiInput(document.getElementById("namaBarang"), false);
  tandaiInput(document.getElementById("kategoriBarang"), false);
  tandaiInput(document.getElementById("hargaBarang"), false);
  tandaiInput(document.getElementById("stokBarang"), false);
}

function ambilNilaiBarang() {
  return {
    nama: document.getElementById("namaBarang").value.trim(),
    kategori: document.getElementById("kategoriBarang").value,
    harga: document.getElementById("hargaBarang").value,
    stok: document.getElementById("stokBarang").value
  };
}

function validasiBarang(data) {
  var valid = true;
  bersihkanErrorBarang();

  if (data.nama === "") {
    setFieldError("errNama", "Nama barang wajib diisi.");
    tandaiInput(document.getElementById("namaBarang"), true);
    valid = false;
  } else if (data.nama.length < 3) {
    setFieldError("errNama", "Nama barang minimal 3 karakter.");
    tandaiInput(document.getElementById("namaBarang"), true);
    valid = false;
  }

  if (data.kategori === "") {
    setFieldError("errKategori", "Pilih kategori barang.");
    tandaiInput(document.getElementById("kategoriBarang"), true);
    valid = false;
  }

  if (data.harga === "") {
    setFieldError("errHarga", "Harga wajib diisi.");
    tandaiInput(document.getElementById("hargaBarang"), true);
    valid = false;
  } else if (Number(data.harga) < 100) {
    setFieldError("errHarga", "Harga minimal Rp 100.");
    tandaiInput(document.getElementById("hargaBarang"), true);
    valid = false;
  }

  if (data.stok === "") {
    setFieldError("errStok", "Stok wajib diisi.");
    tandaiInput(document.getElementById("stokBarang"), true);
    valid = false;
  } else if (Number(data.stok) < 0 || !Number.isInteger(Number(data.stok))) {
    setFieldError("errStok", "Stok harus angka bulat 0 atau lebih.");
    tandaiInput(document.getElementById("stokBarang"), true);
    valid = false;
  }

  return valid;
}

function resetFormBarang() {
  document.getElementById("formBarang").reset();
  document.getElementById("barangId").value = "";
  barangSedangDiedit = null;
  bersihkanErrorBarang();
  document.getElementById("btnSimpanBarang").textContent = "Simpan barang";
  document.getElementById("btnBatalEdit").style.display = "none";
  document.getElementById("judul-form-barang").textContent = "Form Barang";
}

function simpanBarangDariForm(event) {
  event.preventDefault();
  sembunyiPesan("pesanBarang");

  var data = ambilNilaiBarang();
  if (!validasiBarang(data)) {
    return;
  }

  var barang = getBarang();
  var objekBarang = {
    id: barangSedangDiedit ? barangSedangDiedit : buatId("BRG"),
    nama: data.nama,
    kategori: data.kategori,
    harga: Number(data.harga),
    stok: Number(data.stok)
  };

  if (barangSedangDiedit) {
    for (var i = 0; i < barang.length; i++) {
      if (barang[i].id === barangSedangDiedit) {
        barang[i] = objekBarang;
        break;
      }
    }
    simpanBarang(barang);
    tampilPesan("pesanBarang", "Data barang berhasil diperbarui.", "sukses");
  } else {
    barang.push(objekBarang);
    simpanBarang(barang);
    tampilPesan("pesanBarang", "Barang baru berhasil disimpan.", "sukses");
  }

  resetFormBarang();
  tampilkanBarang();
}

function tampilkanBarang() {
  var barang = getBarang();
  var kataKunci = document.getElementById("cariBarang").value.toLowerCase().trim();
  var kategori = document.getElementById("filterKategori").value;
  var tbody = document.getElementById("tabelBarang");
  tbody.innerHTML = "";

  var jumlahTampil = 0;
  for (var i = 0; i < barang.length; i++) {
    var item = barang[i];
    var cocokNama = item.nama.toLowerCase().indexOf(kataKunci) !== -1;
    var cocokKategori = kategori === "semua" || item.kategori === kategori;

    if (cocokNama && cocokKategori) {
      jumlahTampil++;
      var stokLabel = Number(item.stok) <= 10
        ? "<span class=\"badge habis\">" + item.stok + "</span>"
        : String(item.stok);

      var tr = document.createElement("tr");
      tr.innerHTML =
        "<td>" + item.nama + "</td>" +
        "<td>" + item.kategori + "</td>" +
        "<td>" + formatRupiah(item.harga) + "</td>" +
        "<td>" + stokLabel + "</td>" +
        "<td class=\"aksi\">" +
          "<button type=\"button\" class=\"btn btn-ghost btn-small\" data-aksi=\"edit\" data-id=\"" + item.id + "\">Edit</button>" +
          "<button type=\"button\" class=\"btn btn-danger btn-small\" data-aksi=\"hapus\" data-id=\"" + item.id + "\">Hapus</button>" +
        "</td>";
      tbody.appendChild(tr);
    }
  }

  if (jumlahTampil === 0) {
    tbody.innerHTML = "<tr><td colspan=\"5\" class=\"kosong\">Tidak ada barang yang cocok.</td></tr>";
  }

  document.getElementById("jumlahData").textContent = jumlahTampil + " barang";
}

function isiFormEdit(id) {
  var barang = cariBarangById(id);
  if (!barang) { return; }

  barangSedangDiedit = id;
  document.getElementById("barangId").value = barang.id;
  document.getElementById("namaBarang").value = barang.nama;
  document.getElementById("kategoriBarang").value = barang.kategori;
  document.getElementById("hargaBarang").value = barang.harga;
  document.getElementById("stokBarang").value = barang.stok;
  document.getElementById("btnSimpanBarang").textContent = "Perbarui barang";
  document.getElementById("btnBatalEdit").style.display = "inline-block";
  document.getElementById("judul-form-barang").textContent = "Edit Barang";
  sembunyiPesan("pesanBarang");
  document.getElementById("namaBarang").focus();
}

function hapusBarang(id) {
  var barangTarget = cariBarangById(id);
  if (!barangTarget) { return; }

  var yakin = confirm("Hapus \"" + barangTarget.nama + "\" dari daftar barang?");
  if (!yakin) { return; }

  var barang = getBarang();
  var daftarBaru = [];
  for (var i = 0; i < barang.length; i++) {
    if (barang[i].id !== id) {
      daftarBaru.push(barang[i]);
    }
  }
  simpanBarang(daftarBaru);

  if (barangSedangDiedit === id) {
    resetFormBarang();
  }

  tampilkanBarang();
  tampilPesan("pesanBarang", "Barang berhasil dihapus.", "sukses");
}

function handleAksiTabel(event) {
  var tombol = event.target.closest("button[data-aksi]");
  if (!tombol) { return; }

  var id = tombol.getAttribute("data-id");
  var aksi = tombol.getAttribute("data-aksi");

  if (aksi === "edit") {
    isiFormEdit(id);
  } else if (aksi === "hapus") {
    hapusBarang(id);
  }
}

document.addEventListener("DOMContentLoaded", function () {
  tampilkanBarang();

  document.getElementById("formBarang").addEventListener("submit", simpanBarangDariForm);
  document.getElementById("btnBatalEdit").addEventListener("click", function () {
    resetFormBarang();
    sembunyiPesan("pesanBarang");
  });
  document.getElementById("tabelBarang").addEventListener("click", handleAksiTabel);
  document.getElementById("cariBarang").addEventListener("input", tampilkanBarang);
  document.getElementById("filterKategori").addEventListener("change", tampilkanBarang);
});
