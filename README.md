<div align="left">

# Sin-Confession

**Arsip Pengakuan Dosa IPPL sebagai situs statis — satu naskah per tahun, tanpa backend.**

</div>

![HTML](https://img.shields.io/badge/HTML5-fed001?style=for-the-badge&logo=html5&logoColor=1a1a00)
![CSS](https://img.shields.io/badge/CSS3-2d2d2d?style=for-the-badge&logo=css3&logoColor=fed001)
![JavaScript](https://img.shields.io/badge/JavaScript-fed001?style=for-the-badge&logo=javascript&logoColor=1a1a00)
![JSON](https://img.shields.io/badge/JSON-2d2d2d?style=for-the-badge&logo=json&logoColor=fed001)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-fed001?style=for-the-badge&logo=githubpages&logoColor=1a1a00)
![License](https://img.shields.io/badge/License_MIT-2d2d2d?style=for-the-badge&logo=opensourceinitiative&logoColor=fed001)

## Preview

![Beranda Sin-Confession](assets/img/preview-beranda.png)

![Halaman naskah 2026 dengan tab Pengakuan dan Pedoman](assets/img/preview-naskah.png)

## Features

**Satu file per edisi:** setiap tahun punya `data/tahun/<tahun>.json` sendiri — tambah tahun tanpa menyentuh halaman.
**Multi-dokumen dalam satu edisi:** edisi 2026 memuat `naskah` dan `pedoman`, tampil sebagai tab di halaman tahun dan tautan di kartu arsip.
**Arsip otomatis:** beranda, daftar arsip, dan statistik dibaca langsung dari `data/years.json`.
**Tanpa build step:** HTML, CSS, dan JS biasa — cukup satu static server.
**Siap GitHub Pages:** deploy langsung dari branch `main`, folder root.

## Struktur

```
.
├─ index.html            # Beranda
├─ arsip.html            # Daftar semua tahun
├─ tahun.html            # Isi satu tahun (?tahun=2026), dua tab dokumen
├─ tentang.html          # Penjelasan dan panduan
├─ 404.html              # Halaman tidak ditemukan
├─ assets/
│  ├─ css/style.css      # Gaya situs
│  ├─ js/site.js         # Pemuatan data dan tab
│  └─ img/               # Screenshot untuk README
└─ data/
   ├─ years.json         # Indeks tahun + tahun terbaru
   └─ tahun/
      └─ 2026.json       # Isi edisi 2026 (naskah + pedoman)
```

## Menambah tahun baru

1. Salin `data/tahun/2026.json` menjadi `data/tahun/2027.json`.
2. Ubah `tahun`, `judul`, `catatan`, dan `items` di file baru.
3. Buka `data/years.json`, tambah satu baris di `daftar`, dan ubah `tahunTerbaru`.
4. Commit dan push. Beranda, arsip, dan statistik ikut berubah otomatis.

Contoh isi `data/tahun/2027.json`:

```json
{
  "tahun": 2027,
  "judul": "Pengakuan Dosa IPPL tahun eksekusi 2027",
  "catatan": "Naskah tahun 2027.",
  "items": [
    { "saran": "Isi saran di sini.", "nama": "Nama pemberi saran" }
  ]
}
```

Contoh baris baru di `data/years.json`:

```json
{
  "tahun": 2027,
  "judul": "Tahun Eksekusi 2027",
  "catatan": "Satu kalimat ringkasan edisi.",
  "file": "data/tahun/2027.json"
}
```

## Jalankan secara lokal

Data dimuat dengan `fetch`, jadi perlu server:

```bash
python3 -m http.server 8080   # 1. Jalankan static server di root repo
```

Lalu buka <http://localhost:8080>.

## Publish ke GitHub Pages

1. Push semua file ke branch `main`.
2. Buka **Settings → Pages**.
3. Pilih **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. Situs jalan di `https://<user>.github.io/<repo>/`.

> Data dimuat via `fetch`, jadi membuka `index.html` langsung dari filesystem tidak akan bekerja.

## License

MIT — lihat [LICENSE](LICENSE).

## Connect

[![GitHub](https://img.shields.io/badge/GitHub-2d2d2d?style=for-the-badge&logo=github&logoColor=fed001)](https://github.com/muhammadzaini213)
