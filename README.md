<p align="center">
  <img src="public/logo.png" alt="Logo AR Geometri" width="140" />
</p>

<h1 align="center">AR Geometri</h1>

<p align="center">
  Web AR berbasis marker untuk belajar bangun ruang. Scan marker, lalu bangun ruang 3D muncul langsung di kamera, lengkap dengan rumus volume dan luas permukaan.
</p>

<p align="center">
  <a href="https://ar-geometri-theta.vercel.app"><b>Coba demo</b></a>
</p>

---

## Fitur

- **7 bangun ruang 3D:** kubus, balok, tabung, kerucut, bola, limas segiempat, dan prisma segitiga.
- **Ukuran bisa diubah:** lewat kolom input (sisi, jari-jari, tinggi) dan slider ukuran. Angka di kolom ikut berubah saat slider digeser.
- **Rumus real-time:** volume dan luas permukaan dihitung ulang setiap ukuran berubah.
- **Panel info mengambang:** menampilkan nama, jumlah sisi/rusuk/titik sudut, dan rumus, serta menghindari menutupi objek.
- **Tanpa instalasi:** cukup buka lewat browser HP (Chrome Android atau Safari iOS).
- **Katalog bangun ruang:** splash screen, menu katalog, dan unduh marker langsung dari aplikasi.

## Cara memakai

1. Buka **https://ar-geometri-theta.vercel.app** di HP.
2. Siapkan marker: buka menu **Marker AR**, lalu **Unduh** (untuk dicetak) atau **Perbesar** (untuk ditampilkan di layar lain).
3. Pilih bangun ruang di katalog dan izinkan akses kamera.
4. Arahkan kamera ke marker. Bangun ruang akan muncul di atasnya.
5. Ganti bentuk lewat tombol di bawah, ubah ukuran lewat input atau slider.

> **Tips:** hasil cetak (kertas doff) lebih stabil daripada marker di layar. Letakkan marker datar dan hindari pantulan cahaya.

## Rumus yang digunakan

| Bangun ruang | Volume | Luas permukaan |
|---|---|---|
| Kubus | s³ | 6 × s² |
| Balok | p × l × t | 2(pl + pt + lt) |
| Tabung | π × r² × t | 2πr(r + t) |
| Kerucut | ⅓ × π × r² × t | πr(r + s), s = √(r² + t²) |
| Bola | 4/3 × π × r³ | 4 × π × r² |
| Limas segiempat | ⅓ × s² × t | s² + 2 × s × ts, ts = √((s/2)² + t²) |
| Prisma segitiga | (√3/4) × a² × t | (√3/2) × a² + 3 × a × t |

## Teknologi

- [Three.js](https://threejs.org/) untuk rendering 3D
- [MindAR](https://hiukim.github.io/mind-ar-js-doc/) untuk image tracking di browser
- [Vite](https://vitejs.dev/) untuk build tool
- JavaScript, HTML, dan CSS (tanpa framework)
- Deploy di [Vercel](https://vercel.com/)

## Menjalankan secara lokal

```bash
git clone https://github.com/danuarthaflo-the-great/ar-geometri.git
cd ar-geometri
npm install
npm run dev
```

Kamera di browser hanya bisa diakses lewat HTTPS, jadi dev server memakai sertifikat lokal. Untuk mencoba di HP:

1. Hubungkan laptop dan HP ke jaringan WiFi yang sama.
2. Buka alamat `Network` yang muncul di terminal (misalnya `https://192.168.x.x:5173`) di HP.
3. Saat ada peringatan sertifikat, pilih **Advanced → Proceed**.

Build untuk produksi:

```bash
npm run build
npm run preview
```

> File `.npmrc` berisi `ignore-scripts=true` agar instalasi tidak gagal pada paket `canvas` yang dibawa `mind-ar` (paket itu tidak dipakai di browser).

## Struktur proyek

```
├── index.html          # splash, menu katalog, dan layar AR
├── public/
│   ├── logo.png        # logo aplikasi
│   ├── marker.png      # gambar marker (untuk di-scan dan diunduh)
│   └── targets.mind    # data tracking hasil kompilasi marker.png
└── src/
    ├── main.js         # alur aplikasi, sesi AR, dan UI
    ├── shapes.js       # definisi bangun ruang, rumus, dan pembuat model 3D
    └── style.css
```

## Mengganti marker

1. Siapkan gambar marker yang kaya detail dan kontras.
2. Kompilasi di [MindAR Image Targets Compiler](https://hiukim.github.io/mind-ar-js-doc/tools/compile) menjadi file `.mind`.
3. Simpan gambar sebagai `public/marker.png` dan hasil kompilasi sebagai `public/targets.mind`.

`marker.png` dan `targets.mind` harus berasal dari gambar yang **sama persis**. Jika tidak, marker tidak akan terdeteksi.

## Menambah bangun ruang

1. Tambahkan entri baru di objek `SHAPES` pada `src/shapes.js` (nama, warna, parameter, rumus, dan fungsi `geometry`).
2. Tambahkan deskripsi singkatnya di objek `DESC` pada `src/main.js`.

Kartu katalog, input ukuran, dan panel rumus akan terbentuk otomatis dari data tersebut.

## Pembuat

Dibuat oleh **Tegar Wisnu Danuartha** sebagai proyek portfolio.
