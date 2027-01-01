# Anime Universe — Braja Design

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript">
  <img src="https://img.shields.io/badge/GSAP-88CE02?style=for-the-badge&logo=greensock&logoColor=black" alt="GSAP">
</p>

<p align="center">
  Portal fan-made berisi <b>dua dunia anime</b>: <b>Demon Slayer</b> (Akaza, Tanjiro, Shinobu, Giyu) dan <b>Naruto</b> (Naruto dan Sasuke), masing-masing dengan identitas visualnya sendiri dalam pengalaman yang sinematik, interaktif, dan responsif.
</p>

<p align="center">
  <i>Dibuat dengan kreativitas, animasi, dan kecintaan terhadap dunia anime.</i>
</p>

> ⚠️ Proyek ini merupakan proyek penggemar dan portofolio pribadi. Tidak berafiliasi dengan atau didukung secara resmi oleh pemegang hak _Demon Slayer: Kimetsu no Yaiba_ maupun _Naruto_.

---

## ✨ Fitur

### Portal

- **Anime universe selector** — Carousel sinematik untuk Akaza dan Naruto, dengan pilihan aktif, tombol arah, swipe di perangkat sentuh, dan tautan ke masing-masing universe.
- **Navigasi lintas dunia** — Setiap halaman universe punya tautan "Ganti dunia" kembali ke portal.

### Demon Slayer Universe (`demonslayer.html`)

- **Hero Karakter** — Akaza, Tanjiro, Shinobu, dan Giyu dengan video latar dan judul animasi.
- **Galeri Visual & Duel** — Galeri bergerak dan bagian duel dengan scroll horizontal.
- **Dossier karakter** — Panel statistik, ability index, dan skill arsenal.
- **Scene 3D** — Modal model GLB lokal (Akaza, Tanjiro, Shinobu, Giyu).
- **Animasi Sinematik** — Scroll, parallax, penghitung statistik, dan animasi GSAP.

### Naruto Universe (`naruto/index.html`)

- **Hero Naruto & Sasuke** — Dua karakter di kiri dan kanan, aura chakra dan Chidori.
- **Tiga moving gallery** — Gallery Naruto, Sasuke, dan hubungan keduanya dengan loop halus, kontrol sentuh, pause hover, dan lightbox bernavigasi.
- **Timeline cerita** — Tujuh fase dari Akademi sampai perdamaian, dengan scroll reveal dan lightbox gambar.
- **Character gallery** — Delapan karakter, kartu dengan 3D tilt, modal detail, statistik, dan spoiler toggle Itachi.
- **Filter karakter** — Konoha, Akatsuki, dan Sunagakure.
- **Scene Konoha** — Siluet pegunungan, hutan, kabut, dan daun berterbangan yang seluruhnya dibuat dari CSS dan SVG lokal.

### Bersama

- **Desain Responsif** — Tata letak laptop 1366×768, tablet 768×1024, dan mobile 390×844; tidak ada horizontal overflow.
- **Aksesibilitas** — Semantic HTML, skip link, focus ring, navigasi keyboard, modal dengan Escape, dan `aria` label.
- **Reduced Motion** — Mendukung `prefers-reduced-motion`: animasi masuk dan partikel dinonaktifkan.
- **Performa** — Lazy loading gambar, animasi hanya pada `transform` dan `opacity`, animasi dijeda saat tab tidak aktif.

## 🧰 Teknologi

| Teknologi                                                        | Kegunaan                                   |
| ---------------------------------------------------------------- | ------------------------------------------ |
| HTML5                                                            | Struktur dan konten halaman                |
| CSS3                                                             | Tampilan visual, layout, dan responsivitas |
| JavaScript                                                       | Interaksi dan animasi website              |
| [GSAP 3](https://gsap.com/) + ScrollTrigger                      | Animasi Demon Slayer berdasarkan scroll    |
| IntersectionObserver API                                         | Scroll reveal, progress, dan lazy video    |
| [Google Fonts](https://fonts.google.com/)                        | Tipografi (Inter, Shippori Mincho B1, Lora, Oswald, IBM Plex Mono) |
| [model-viewer](https://modelviewer.dev/)                         | Viewer model 3D `.glb` Demon Slayer        |

## 🚀 Cara Menjalankannya

Proyek ini menggunakan HTML, CSS, dan JavaScript biasa sehingga tidak memerlukan proses build atau instalasi paket khusus.

### 1. Clone Repository

```bash
git clone https://github.com/simpatikabraja-oss/anime.dev1.git
```

### 2. Masuk ke Folder Proyek

```bash
cd anime.dev1
```

### 3. Jalankan Website

Buka `index.html` — portal utama yang menampilkan pilihan dua dunia:
**Demon Slayer** (`demonslayer.html`) dan **Naruto** (`naruto/index.html`).
Halaman `pilih.html` tetap tersedia sebagai daftar pilihan alternatif.

Setiap halaman universe punya tautan **Ganti dunia** untuk kembali ke portal.

Untuk pengalaman pengembangan yang lebih konsisten, gunakan ekstensi **Live Server** di Visual Studio Code.

Alternatifnya, jika Node.js sudah terpasang, jalankan server lokal menggunakan:

```bash
npx serve .
```

Kemudian buka alamat lokal yang ditampilkan di terminal.

> 💡 **Catatan:** Koneksi internet diperlukan untuk memuat GSAP dari CDN dan Google Fonts jika digunakan oleh website.
>
> Aset gambar dan video di `img/` serta `models/` tidak disertakan di repository (lihat `.gitignore`), sehingga video latar Demon Slayer hanya tampil jika aset lokal tersedia. Poster gambar tetap menjadi fallback di semua kondisi.

## 📁 Struktur Proyek

```text
anime.dev1/
├── index.html               # Portal — pemilih dua dunia anime
├── portal.css               # Gaya portal
├── demonslayer.html         # Halaman Demon Slayer (Akaza, Tanjiro, Shinobu, Giyu)
├── style.css                # Gaya Demon Slayer
├── script.js                # Interaksi Demon Slayer (GSAP)
├── pilih.html / pilih.css   # Halaman pilihan alternatif
├── img/                     # Aset gambar dan video Demon Slayer (lokal)
├── models/                  # Model 3D .glb Demon Slayer (lokal)
├── favicon.svg
├── naruto/
│   ├── index.html           # Naruto Universe
│   ├── style.css            # Gaya khusus Naruto
│   ├── script.js            # Interaksi Naruto (vanilla JS)
│   └── assets/
│       ├── konoha.css       # Token & scene Konoha (dipakai portal juga)
│       ├── shinobi-*.svg    # Siluet Naruto & Sasuke
│       ├── crest-*.svg      # Lambang karakter
│       └── ridge-*.svg, forest.svg, motif-*.svg
└── README.md
```

## 🌐 Temukan Saya

<p align="center">
  <a href="https://www.tiktok.com/@brajasimpatika?_r=1&_t=ZS-9BEsYVXe1yP">
    <img src="https://img.shields.io/badge/TikTok-000000?style=for-the-badge&logo=tiktok&logoColor=white" alt="TikTok">
  </a>
  <a href="https://www.instagram.com/brajasimpatika?cplk=ZDI1bWtpemYwNHhp">
    <img src="https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white" alt="Instagram">
  </a>
</p>

<p align="center">
  <i>Ikuti media sosial saya untuk melihat karya, eksperimen desain, dan proyek lainnya.</i>
</p>

## ⚠️ Hak Cipta dan Penggunaan Aset

- **Kode sumber asli** yang dibuat untuk proyek ini dilisensikan berdasarkan MIT, sesuai ketentuan dalam file `LICENSE`.
- Karakter, nama, logo, gambar, ilustrasi, musik, dan video _Demon Slayer_ maupun _Naruto_ tetap menjadi hak pemilik atau pemegang hak masing-masing dan tidak tercakup dalam lisensi MIT.
- Proyek ini merupakan karya penggemar tidak resmi. Pencantuman kredit tidak otomatis memberikan izin penggunaan aset pihak ketiga.
- Pastikan kamu memiliki izin atau dasar penggunaan yang sesuai sebelum menggunakan kembali atau mendistribusikan aset pihak ketiga.

## 📜 Lisensi

Kode sumber asli proyek ini menggunakan **MIT License**. Lisensi ini hanya berlaku untuk kode yang dibuat untuk proyek ini dan tidak mencakup aset pihak ketiga.

Lihat file [LICENSE](./LICENSE) untuk ketentuan selengkapnya.

---

<p align="center">
  <b>⚔️ BRAJA DESIGN ⚔️</b>
  <br>
  Dibuat dengan kreativitas. Terinspirasi oleh anime. Dikembangkan dengan kode.
  <br><br>
  © 2026 Braja Design
</p>
