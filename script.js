const TABUNGAN_AWAL = 300000;

// DATA TRANSAKSI AWAL
const dataAwal = [
    {
        id: 1,
        nama: "Pemasukan Harian",
        kategori: "Uang Harian",
        jenis: "masuk",
        tanggal: "2026-12-01",
        jumlah: 420000,
        status: "Lunas"
    },
    {
        id: 2,
        nama: "Make Up",
        kategori: "Make Up",
        jenis: "keluar",
        tanggal: "2026-12-02",
        jumlah: 100000,
        status: "Lunas"
    },
    {
        id: 3,
        nama: "Transportasi Pulang",
        kategori: "Transportasi",
        jenis: "keluar",
        tanggal: "2026-12-03",
        jumlah: 60000,
        status: "Lunas"
    },
    {
        id: 4,
        nama: "Jajan",
        kategori: "Jajan",
        jenis: "keluar",
        tanggal: "2026-12-04",
        jumlah: 100000,
        status: "Lunas"
    },
    {
        id: 5,
        nama: "Baju",
        kategori: "Baju",
        jenis: "keluar",
        tanggal: "2026-12-05",
        jumlah: 150000,
        status: "Lunas"
    },
    {
        id: 6,
        nama: "Skincare",
        kategori: "Skincare",
        jenis: "keluar",
        tanggal: "2026-12-06",
        jumlah: 200000,
        status: "Lunas"
    }
];

// PENYIMPANAN DATA
let transaksi;

try {
    const tersimpan = localStorage.getItem("keuanganku_data");
    transaksi = tersimpan ? JSON.parse(tersimpan) : null;

    if (!Array.isArray(transaksi)) {
        transaksi = null;
    }
} catch (error) {
    transaksi = null;
}

if (!transaksi) {
    transaksi = dataAwal;
    simpanData();
}

// FORMAT RUPIAH
function rupiah(angka) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(angka);
}

// FORMAT TANGGAL
function formatTanggal(tanggal) {
    return new Date(tanggal + "T00:00:00").toLocaleDateString(
        "id-ID",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );
}

// SIMPAN DATA
function simpanData() {
    localStorage.setItem(
        "keuanganku_data",
        JSON.stringify(transaksi)
    );
}

// HITUNG KEUANGAN
function hitungKeuangan() {
    const lunas = transaksi.filter(
        item => item.status === "Lunas"
    );

    const pemasukan = lunas
        .filter(item => item.jenis === "masuk")
        .reduce((total, item) => total + Number(item.jumlah), 0);

    const pengeluaran = lunas
        .filter(item => item.jenis === "keluar")
        .reduce((total, item) => total + Number(item.jumlah), 0);

    const tabunganTerpakai = Math.min(
        TABUNGAN_AWAL,
        Math.max(0, pengeluaran - pemasukan)
    );

    const sisaTabungan = TABUNGAN_AWAL - tabunganTerpakai;

    const sisaUang = Math.max(
        0,
        TABUNGAN_AWAL + pemasukan - pengeluaran
    );

    return {
        pemasukan,
        pengeluaran,
        tabunganTerpakai,
        sisaTabungan,
        sisaUang
    };
}

// TAMPILKAN DASHBOARD
function tampilkanDashboard() {
    const data = hitungKeuangan();

    document.getElementById("totalPemasukan").textContent =
        rupiah(data.pemasukan);

    document.getElementById("totalPengeluaran").textContent =
        rupiah(data.pengeluaran);

    document.getElementById("sisaUang").textContent =
        rupiah(data.sisaUang);

    document.getElementById("totalTabungan").textContent =
        rupiah(data.sisaTabungan);

    document.getElementById("tabunganAwal").textContent =
        rupiah(TABUNGAN_AWAL);

    document.getElementById("tabunganTerpakai").textContent =
        rupiah(data.tabunganTerpakai);

    document.getElementById("sisaTabungan").textContent =
        rupiah(data.sisaTabungan);

    const persentase = TABUNGAN_AWAL > 0
        ? Math.round(data.sisaTabungan / TABUNGAN_AWAL * 100)
        : 0;

    document.getElementById("persentaseTabungan").textContent =
        persentase + "%";

    document.querySelector(".saving-circle").style.background =
        `conic-gradient(#3983e9 0% ${persentase}%, #eaf0f8 ${persentase}% 100%)`;

    buatGrafik(data);
}

// TAMPILKAN TABEL TRANSAKSI
function tampilkanTransaksi() {
    const tbody = document.getElementById("daftarTransaksi");

    tbody.innerHTML = "";

    const urut = [...transaksi].sort((a, b) =>
        b.tanggal.localeCompare(a.tanggal) || b.id - a.id
    );

    if (urut.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center">
                    Belum ada transaksi.
                </td>
            </tr>
        `;
        return;
    }

    urut.forEach(item => {
        const tr = document.createElement("tr");

        const warnaJumlah = item.jenis === "masuk"
            ? "amount-in"
            : "amount-out";

        const tanda = item.jenis === "masuk" ? "+" : "-";

        const statusClass = item.status === "Lunas"
            ? "green-tag"
            : "red-tag";

        tr.innerHTML = `
            <td>${escapeHTML(item.nama)}</td>
            <td>${escapeHTML(item.kategori)}</td>
            <td>${formatTanggal(item.tanggal)}</td>
            <td class="${warnaJumlah}">
                ${tanda}${rupiah(item.jumlah)}
            </td>
            <td>
                <span class="tag ${statusClass}">
                    ${escapeHTML(item.status)}
                </span>
            </td>
            <td>
                <button class="delete-btn"
                    onclick="hapusTransaksi(${item.id})">
                    Hapus
                </button>
            </td>
        `;

        tbody.appendChild(tr);
    });
}

// AMANKAN TEKS INPUT
function escapeHTML(teks) {
    return String(teks).replace(/[&<>"']/g, karakter => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[karakter]);
}

// GRAFIK KEUANGAN
let grafik;

function buatGrafik(data) {
    const canvas = document.getElementById("financeChart");

    if (grafik) {
        grafik.destroy();
    }

    grafik = new Chart(canvas, {
        type: "bar",

        data: {
            labels: ["Pemasukan", "Pengeluaran"],

            datasets: [{
                label: "Jumlah Uang",
                data: [
                    data.pemasukan,
                    data.pengeluaran
                ],
                backgroundColor: [
                    "#16a365",
                    "#ed6262"
                ],
                borderRadius: 9,
                barThickness: 65
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return rupiah(context.raw);
                        }
                    }
                }
            },

            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return "Rp" + value.toLocaleString("id-ID");
                        },
                        font: {
                            size: 10
                        }
                    },
                    grid: {
                        color: "#edf0f5"
                    }
                },

                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        font: {
                            size: 11
                        }
                    }
                }
            }
        }
    });
}

// BUKA FORM
function bukaForm() {
    document.getElementById("modalTransaksi")
        .classList.add("show");

    document.getElementById("tanggal").value =
        new Date().toLocaleDateString("en-CA");
}

// TUTUP FORM
function tutupForm() {
    document.getElementById("modalTransaksi")
        .classList.remove("show");
}

// TAMBAH TRANSAKSI
document.getElementById("formTransaksi")
.addEventListener("submit", function(event) {
    event.preventDefault();

    const nama = document.getElementById("nama").value.trim();
    const kategori = document.getElementById("kategori").value;
    const jenis = document.getElementById("jenis").value;
    const tanggal = document.getElementById("tanggal").value;
    const jumlah = Number(document.getElementById("jumlah").value);
    const status = document.getElementById("status").value;

    if (!nama || !kategori || !tanggal ||
        !Number.isFinite(jumlah) || jumlah <= 0) {
        alert("Mohon isi semua data dengan benar!");
        return;
    }

    transaksi.push({
        id: Date.now(),
        nama,
        kategori,
        jenis,
        tanggal,
        jumlah,
        status
    });

    simpanData();
    perbaruiTampilan();

    this.reset();
    tutupForm();

    alert("Transaksi berhasil ditambahkan!");
});

// HAPUS TRANSAKSI
function hapusTransaksi(id) {
    const yakin = confirm(
        "Apakah kamu yakin ingin menghapus transaksi ini?"
    );

    if (!yakin) return;

    transaksi = transaksi.filter(item => item.id !== id);

    simpanData();
    perbaruiTampilan();
}

// PERBARUI SEMUA BAGIAN
function perbaruiTampilan() {
    tampilkanDashboard();
    tampilkanTransaksi();
}

// TANGGAL HARI INI
document.getElementById("tanggalHariIni").textContent =
    new Date().toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// JALANKAN WEBSITE
perbaruiTampilan();
