# Sin-Confession

Arsip **Pengakuan Dosa IPPL** dalam bentuk situs statis. Setiap tahun punya satu naskah sendiri.

## Struktur

```
.
├─ index.html            Beranda
├─ arsip.html            Daftar semua tahun
├─ tahun.html            Isi satu tahun (?tahun=2026), dua tab dokumen
├─ tentang.html          Penjelasan dan panduan
├─ 404.html
├─ assets/
│  ├─ css/style.css
│  └─ js/site.js
└─ data/
   ├─ years.json         Indeks tahun + tahun terbaru
   └─ tahun/
      └─ 2026.json       Isi edisi 2026 (naskah + pedoman)
```

Satu file edisi bisa berisi lebih dari satu dokumen. Edisi 2026 punya dokumen `naskah` dan `pedoman`. Keduanya tampil sebagai tab di halaman tahun dan tautan di kartu arsip.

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
python3 -m http.server 8080
```

Lalu buka <http://localhost:8080>.

## Publish ke GitHub Pages

1. Push semua file ke branch `main`.
2. Buka **Settings → Pages**.
3. Pilih **Deploy from a branch**, branch `main`, folder `/ (root)`.
4. Situs jalan di `https://<user>.github.io/<repo>/`.
