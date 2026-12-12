# nesztyopage — Website UMKM Digital Art Commission

Website statis untuk layanan jasa ilustrasi digital (**Digital Art Commission**) **nesztyopage**, dibangun secara bertahap dengan fokus pada semantik HTML5, sistem desain CSS responsif (*mobile-first*), aksesibilitas (WCAG AA & navigasi keyboard), interaktivitas JavaScript murni, pemuatan katalog dari JSON lokal, integrasi Bootstrap 5, serta optimasi aset WebP.

> **Status Proyek (P15 — Final Freeze & QA):** Fitur besar telah di-*freeze*, bug prioritas telah diselesaikan pada commit `bbf3746`, seluruh halaman telah melalui validasi W3C HTML/CSS, pengujian keyboard, pengujian responsif, audit DevTools, dan audit Lighthouse dasar.

---

## Ringkasan Halaman

Proyek ini terdiri dari **4 halaman utama** yang saling terhubung tanpa tautan mati:

| Halaman | Judul / Menu | Fungsi Utama |
| --- | --- | --- |
| `index.html` | **Home** | Hero pengenalan *artist* & sampel unggulan, **Commission Guidelines** (Do, Don't, dan 5 langkah *How to Order*), rincian **Deliverables** (2K PNG dengan & tanpa background), **Terms of Service** (`#tos`, 8 pasal lengkap), serta accordion *How Commissioning Works*. |
| `produk.html` | **Pricelist** | Kartu paket unggulan (*Featured Commissions*), **Full Commission Catalog** dinamis dari `data/products.json` lengkap dengan filter kategori (`All`, `Normal Full Render`, `Chibi Full Render`, `Simple Chibi`, `Animation` untuk uji *empty state*) dan badge sisa slot, tabel harga aksesibel (`table-scroll`), serta **Commission FAQ** accordion. |
| `galeri.html` | **Gallery** | Portofolio **30 sampel karya** dalam format WebP (22 *Normal Full Render*, 3 *Chibi Full Render*, 5 *Simple Chibi*), filter kategori interaktif dengan `aria-live`, serta modal **Lightbox** (`<dialog>`) dengan navigasi tombol & keyboard (`ArrowLeft`, `ArrowRight`, `Escape`) dan tautan langsung ke halaman Order. |
| `kontak.html` | **Order** | Formulir pemesanan komisi tervalidasi (nama, email, nomor WhatsApp Indonesia, tipe komisi, framing dinamis dengan estimasi harga dasar, usage type, metode pembayaran, detail pesan + penghitung karakter, persetujuan TOS), generator **Order ID** (`NSZ-YYYYMMDD-XXXX`) + pratinjau siap salin (*Copy Summary*) & tautan *Open WhatsApp*, panel **Saved Preferences** (`localStorage`), dan formulir **Slot Updates** (*newsletter*). |

### Catatan Konsolidasi `tentang.html`

Pada tahap pengembangan sebelumnya (commit `4dcfe56`), konten profil layanan dan **Terms of Service** yang sebelumnya berada di `tentang.html` telah dikonsolidasikan langsung ke halaman beranda `index.html` (bagian `#dodont` dan `#tos`). Keputusan ini menyederhanakan navigasi agar calon klien dapat langsung membaca panduan komisi dan syarat layanan sebelum melihat harga atau memesan. Audit tautan memastikan tidak ada satu pun tautan mati yang masih mengarah ke `tentang.html`.

---

## Fitur Utama & Arsitektur Teknis

- **Semantic HTML5 & Aksesibilitas:**
  - *Skip link* (`Skip to main content`) menuju `#konten` di seluruh halaman.
  - Hierarki heading konsisten (tepat satu `<h1>` per halaman, tanpa lompatan level heading).
  - Atribut ARIA lengkap: `aria-current="page"`, `aria-expanded`, `aria-controls`, `aria-pressed`, `aria-live="polite"`, `aria-invalid`, `aria-describedby`, `role="status"`, dan `role="link"` untuk status tautan nonaktif.
  - Indikator fokus terlihat jelas (`:focus-visible` dengan outline `#1d4ed8`).
- **Desain Responsif Mobile-First & Design Tokens (`css/style.css`):**
  - Palet warna kustom bertema Dino (`#10644C`, `#93AF3E`, `#F4E3AC`, `#B23B35`) dengan kontras memenuhi standar WCAG AA.
  - Breakpoint progresif: `42rem` (~672px), `48rem` (~768px), dan `60rem` (~960px).
  - Navigasi hamburger responsif (`js/script.js`) yang mendukung penutupan via klik luar area, tombol `Escape` (mengembalikan fokus ke tombol toggle), dan transisi otomatis saat viewport melebar.
  - Integrasi Bootstrap 5.3.8 (CSS & JS bundle pada `index.html` dan `produk.html`) serta Bootstrap Icons 1.11.3 yang diselaraskan dengan token warna proyek.
- **Katalog Dinamis Berbasis JSON (`js/catalog-api.js` + `data/products.json`):**
  - Memuat 11 item paket komisi secara asinkron menggunakan `fetch("data/products.json")` (ES Module).
  - Menangani 4 state UI: `loading`, `success`, `empty` (dapat diuji melalui tombol filter `Animation`), dan `error`.
  - Tautan **Order** meneruskan parameter query `?paket=...&framing=...` ke `kontak.html` untuk mengisi pilihan paket secara otomatis.
- **Validasi Form & Penyimpanan `localStorage` Aman (`js/form.js`, `js/newsletter.js`):**
  - Validasi *client-side* aksesibel (termasuk penolakan input kosong / spasi saja dan validasi format nomor HP Indonesia `^(\+62|62|0)8[0-9]{8,11}$`) dengan pemindahan fokus otomatis ke field pertama yang tidak valid.
  - **`nesztyopage-contact-preferences`**: Hanya menyimpan preferensi non-PII (`paket`, `framing`, `usage`, `payment`, `updatedAt`). Data pribadi seperti nama, email, nomor telepon, dan pesan **tidak pernah** disimpan ke `localStorage`. Tersedia tombol **Clear Preferences** untuk menghapus data perangkat.
  - **`nesztyopage-newsletter-preference`**: Hanya menyimpan status berlangganan `{ subscribed: true, updatedAt }` tanpa menyimpan alamat email mentah, serta membersihkan kunci lama (`nesztyopage-newsletter-email`) jika ditemukan.
- **Optimasi Media:**
  - Seluruh 30 gambar ilustrasi memakai format `.webp` terkompresi dengan atribut `width` dan `height` sesuai dimensi asli (mencegah *Cumulative Layout Shift*).
  - Menggunakan `fetchpriority="high"` untuk gambar utama di atas lipatan dan `loading="lazy"` untuk gambar galeri lainnya, dilengkapi `favicon.svg`.

---

## Struktur Direktori

```text
website-umkm/
├── index.html                 # Beranda, Guidelines (Do & Don't, How to Order), Deliverables, TOS, Accordion
├── produk.html                # Pricelist, Featured Commissions, Katalog JSON dinamis, Tabel Harga, FAQ
├── galeri.html                # Galeri 30 karya WebP, filter kategori, dan Lightbox <dialog>
├── kontak.html                # Formulir Order, Preview + WhatsApp CTA, Saved Preferences, Newsletter
├── README.md                  # Dokumentasi final proyek & laporan QA P15
├── assets/
│   └── images/
│       ├── favicon.svg        # Ikon tab browser
│       ├── normal-render-1.webp .. normal-render-22.webp
│       ├── chibi-render-1.webp .. chibi-render-3.webp
│       └── simple-chibi-1.webp .. simple-chibi-5.webp
├── css/
│   └── style.css              # Design tokens, layout responsif, komponen, dan penyesuaian Bootstrap 5
├── data/
│   └── products.json          # Data 11 paket komisi (id, name, category, price, stock, featured, description)
└── js/
    ├── script.js              # Navigasi hamburger responsif & manajemen fokus keyboard
    ├── catalog-api.js         # Fetch data/products.json, render kartu DOM, dan filter kategori
    ├── gallery.js             # Filter galeri dan lightbox aksesibel berbasis <dialog>
    ├── form.js                # Validasi form order, prefill URL, kalkulasi harga, preview, WhatsApp, localStorage
    └── newsletter.js          # Validasi form Slot Updates & penyimpanan status non-PII
```

---

## Cara Menjalankan Secara Lokal

Karena `produk.html` memuat `js/catalog-api.js` sebagai ES Module (`type="module"`) dan mengambil `data/products.json` menggunakan `fetch()`, jalankan proyek melalui **server HTTP lokal** (bukan membuka file langsung lewat protokol `file://`).

### Opsi 1 — VS Code Live Server
1. Buka folder `website-umkm` di Visual Studio Code.
2. Klik kanan `index.html` lalu pilih **Open with Live Server**.

### Opsi 2 — Node.js (`npx serve`)
```bash
npx serve . -l 4173
```
Buka `http://localhost:4173` di browser.

### Opsi 3 — Python HTTP Server
```bash
python -m http.server 4173
```
Buka `http://localhost:4173` di browser.

---

## Hasil Audit QA Final (P15)

### 1. Perbaikan Bug Prioritas (Commit `bbf3746`)
Sebelum finalisasi, dilakukan audit menyeluruh dan perbaikan 3 bug prioritas tanpa menambah fitur besar:
1. **`galeri.html` (W3C HTML Error):** Mengganti `<img id="lightbox-img" src="" alt="" />` menjadi data URI transparan 1×1 agar lolos validasi W3C HTML (`src` tidak boleh kosong) tanpa memicu request jaringan tambahan.
2. **`kontak.html` & `js/form.js` (W3C ARIA Warning):** Menghapus `href`, `target`, dan `rel` serta menetapkan `role="link"` saat `#btn-open-whatsapp` berstatus `aria-disabled="true"`; atribut `href`, `target="_blank"`, dan `rel="noopener noreferrer"` hanya ditambahkan ketika pratinjau valid sudah dibuat.
3. **`js/form.js` (Validasi Edge Case):** Menambahkan pengecekan `.trim().length` untuk input teks (`#nama`) dan textarea (`#pesan`) agar input berisi spasi saja tidak lolos validasi `required` / `minlength`.

### 2. HTML Validator & CSS Check (W3C)

| Berkas | Alat Validasi | Hasil |
| --- | --- | --- |
| `index.html` | W3C Nu HTML Validator | **PASS** — 0 errors, 0 warnings |
| `produk.html` | W3C Nu HTML Validator | **PASS** — 0 errors, 0 warnings |
| `galeri.html` | W3C Nu HTML Validator | **PASS** — 0 errors, 0 warnings |
| `kontak.html` | W3C Nu HTML Validator | **PASS** — 0 errors, 0 warnings |
| `css/style.css` | W3C CSS Validator (CSS3 + SVG) | **PASS** — Valid, 0 errors |

### 3. Keyboard Test & Responsive Check
- **Responsive Viewports (375×812 Mobile, 768×1024 Tablet, 1280×800 Desktop):** **PASS** pada seluruh 4 halaman dengan **0 horizontal overflow**, tabel harga dapat di-scroll dengan aman di mobile, dan hamburger menu berfungsi normal pada mobile (`< 42rem`).
- **Keyboard Navigation:** **PASS** — `Tab` menampilkan *skip link* di atas halaman; tombol menu mobile menutup dengan `Escape` dan mengembalikan fokus ke `.nav-toggle`; accordion, tombol filter katalog/galeri (`aria-pressed`), dan lightbox (`ArrowLeft`, `ArrowRight`, `Escape`) seluruhnya dapat dioperasikan dengan keyboard; submit form tidak valid memindahkan fokus ke input error pertama.

### 4. Audit DevTools (Console, Network, Application/localStorage)
- **Console:** **0 errors**, **0 warnings**, **0 uncaught exceptions** di keempat halaman dan seluruh alur interaksi.
- **Network:** **0 failed requests** (tidak ada status 4xx/5xx); `data/products.json` termuat `200 OK`; seluruh 30 aset `.webp` dan `favicon.svg` termuat `200 OK`; tidak ada request ganda pada `galeri.html`.
- **Application / `localStorage`:**
  - `nesztyopage-contact-preferences` teruji tersimpan setelah submit valid, pulih otomatis saat halaman dimuat ulang, dan bersih kembali saat klik **Clear Preferences** (bebas PII).
  - `nesztyopage-newsletter-preference` teruji menyimpan status langganan non-PII dan bertahan saat halaman dimuat ulang.

### 5. Hasil Lighthouse Dasar (Lighthouse 13.8.0, Mobile)

| Halaman | Performance | Accessibility | Best Practices | SEO |
| --- | :---: | :---: | :---: | :---: |
| `index.html` | **98** | **100** | **100** | **100** |
| `produk.html` | **99** | **100** | **100** | **100** |
| `galeri.html` | **99** | **100** | **100** | **100** |
| `kontak.html` | **99** | **100** | **100** | **100** |

---

## Ruang Lingkup & Batasan P15

Sesuai ketentuan tahap P15 (*code freeze* & penjaminan kualitas), proyek ini secara sengaja mempertahankan arsitektur frontend statis dan **tidak menyertakan**:
- Backend server / REST API kustom;
- Database eksternal;
- Sistem autentikasi pengguna;
- Rewrite proyek menggunakan framework SPA baru.

---

## Informasi Repositori & Rilis

- **Branch Aktif:** `web-commision`
- **Commit Freeze & Perbaikan Bug Prioritas P15:** `bbf3746` (`fix(p15): resolve HTML validator error, ARIA link warning, and whitespace validation`)
- **Verifikasi Commit Hash Final P15:** Jalankan `git log -1 --oneline` pada branch `web-commision` setelah commit dokumentasi ini.
- **Pengembang:** DamarGreyrat
