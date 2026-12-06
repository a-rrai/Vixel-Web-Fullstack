# Vixel — Game Discovery & Personal Collection (Fullstack)

**Vixel** adalah aplikasi web untuk menemukan rekomendasi video game berdasarkan atmosfer/mood (menggunakan RAWG API) sekaligus mengelola daftar koleksi game pribadi melalui layanan REST API backend yang dibangun dengan **NestJS**, **Prisma ORM**, dan **PostgreSQL**.

---

## Struktur Proyek

```text
vixel-fullstack/
├── vixel-backend/       # REST API Backend (NestJS + TypeScript + Prisma + PostgreSQL)
├── vixel-react/         # Frontend Web Application (React + Vite + Vitest)
├── docs/
│   └── screenshots/     # Dokumentasi hasil pengujian API, unit test, performa & UI
└── README.md
```

---

## Fitur Utama Backend (NestJS)

- **Arsitektur Modular & Dependency Injection:** Memisahkan pengelolaan routing (`GamesController`), logika bisnis (`GamesService`), dan akses database (`PrismaService`).
- **CRUD & RAWG API Proxy:** Mendukung `POST /games`, `GET /games`, `GET /games/:id`, `PATCH /games/:id`, `DELETE /games/:id`, serta `GET /games/discover` sebagai perantara aman ke RAWG API tanpa mengekspos API key di frontend.
- **Validasi Input (DTO & Global ValidationPipe):** Menggunakan `class-validator` (`@IsString`, `@MinLength`, `@IsIn`, `@IsNumber`, `@Min`, `@Max`, `@IsBoolean`, `@IsDateString`, `@IsOptional`) untuk memvalidasi payload sebelum diproses.
- **Exception Handling:**
  - `409 Conflict` (`ConflictException`): Mencegah duplikasi judul game yang sudah terdaftar di koleksi.
  - `404 Not Found` (`NotFoundException`): Menangani permintaan data berdasarkan ID yang tidak ditemukan.
  - `400 Bad Request`: Menolak input yang tidak memenuhi aturan validasi DTO.

---

## Cara Menjalankan Aplikasi

### 1. Menjalankan Backend (`vixel-backend`)
```bash
cd vixel-backend
npm install
# Pastikan file .env sudah berisi DATABASE_URL dan RAWG_API_KEY
npx prisma generate
npm run start:dev
```
Server backend akan berjalan di `http://localhost:3001`.

### 2. Menjalankan Frontend (`vixel-react`)
Buka terminal baru, lalu jalankan:
```bash
cd vixel-react
npm install
npm run dev
```
Aplikasi frontend akan berjalan di `http://localhost:5173`.

---

## Bab 12 — Unit Testing & Optimisasi Performa Frontend

### 1. Unit Testing dengan Vitest
Pengujian unit dilakukan menggunakan **Vitest** (`npx vitest run`) dengan pola **Arrange-Act-Assert** pada 3 fungsi JavaScript murni di `vixel-react/src/utils/gameUtils.js`:

#### Kontrak Fungsi
1. **`filterGames(games, searchQuery, selectedMood)`**
   - **Seharusnya:** Mengembalikan array baru berisi daftar game yang judulnya mengandung kata kunci pencarian (*case-insensitive*) dan sesuai dengan kategori *mood* yang dipilih.
   - **Tidak seharusnya:** Memutasi array asli atau melempar error ketika parameter `games` bernilai `null`, `undefined`, atau bukan array.
2. **`validateGameInput(data)`**
   - **Seharusnya:** Memvalidasi kelengkapan input form tambah game (judul minimal 2 karakter, genre, mood, developer, tanggal rilis terisi, serta rating berada pada rentang 0–10) dan mengembalikan `{ isValid: true, errors: [] }`.
   - **Tidak seharusnya:** Meloloskan input string kosong/spasi saja, field wajib yang kosong, atau nilai rating di luar rentang 0–10.
3. **`getRatingLabel(rating)`**
   - **Seharusnya:** Mengklasifikasikan skor rating menjadi label `Masterpiece` (≥ 8.5), `Recommended` (≥ 7.0), atau `Mixed` (< 7.0).
   - **Tidak seharusnya:** Mengembalikan label kategori valid untuk nilai negatif, angka di atas 10, atau input bukan angka (`NaN`).

#### Hasil Dokumentasi
!(docs/screenshots/Minggu 12)

---

### 2. Audit & Optimisasi Performa (Chrome Lighthouse)

#### Rekomendasi Teratas Sebelum Optimisasi
- [ISI_REKOMENDASI_1_LIGHTHOUSE] (contoh: *Properly size images / Defer offscreen images*)
- [ISI_REKOMENDASI_2_LIGHTHOUSE] (contoh: *Reduce unused JavaScript / Minimize main-thread work*)

#### Optimisasi yang Diterapkan
1. **Optimisasi Gambar (`GameCard.jsx`):** Menambahkan atribut `loading="lazy"`, `decoding="async"`, serta dimensi eksplisit (`width` dan `height`) pada elemen `<img>` agar gambar di luar layar tidak langsung diunduh saat muat awal dan mencegah pergeseran tata letak (*Cumulative Layout Shift*).
2. **Debouncing Input Pencarian (`useDebounce.js`):** Menunda pemrosesan filter pencarian selama 300ms setelah pengguna berhenti mengetik untuk mengurangi eksekusi filter berulang pada setiap ketikan.
3. **Memoization & Pagination (`App.jsx`):** Menggunakan `useMemo` untuk menyimpan hasil komputasi filter dan membatasi tampilan awal katalog RAWG sebanyak 8 kartu dengan tombol *"Tampilkan Lebih Banyak"* (*Load More*) agar jumlah elemen DOM awal lebih ringan.

#### Perbandingan Skor Performa (Sebelum vs. Sesudah)

| Metrik Audit | Sebelum Optimisasi | Sesudah Optimisasi | Keterangan |
| :--- | :---: | :---: | :--- |
| **Performance Score** | [ISI_SKOR_AWAL] | [ISI_SKOR_AKHIR] | [ISI_SELISIH] |
| **First Contentful Paint (FCP)** | [ISI_FCP_AWAL] | [ISI_FCP_AKHIR] | Lebih cepat |
| **Largest Contentful Paint (LCP)** | [ISI_LCP_AWAL] | [ISI_LCP_AKHIR] | Lebih cepat |
| **Total Blocking Time (TBT)** | [ISI_TBT_AWAL] | [ISI_TBT_AKHIR] | Lebih ringan |

**Penjelasan Dampak:** Pembatasan jumlah kartu awal (*Load More*) dan `loading="lazy"` menurunkan jumlah request gambar awal sehingga mempercepat waktu *Largest Contentful Paint* (LCP), sedangkan *debouncing* dan `useMemo` mengurangi beban komputasi *main thread* saat pengguna mencari atau menyaring game.

## Dokumentasi Pengujian Backend & Integrasi (Pekan Sebelumnya)

### 1. Pengujian Endpoint Backend (REST Client)
- **POST `/games` (Tambah Data Sukses):**
  ![POST Games]

- **GET `/games` (Ambil Semua Data):**
  ![GET All Games]

- **GET `/games/:id` (Ambil Detail Satu Data):**
  ![GET One Game]

- **PATCH `/games/:id` (Ubah Data):**
  ![PATCH Game]

- **DELETE `/games/:id` (Hapus Data):**
  ![DELETE Game]

- **Penanganan Error (`400 Bad Request` / `404 Not Found` / `409 Conflict`):**
  ![Error Handling]

### 2. Integrasi Frontend React & Backend NestJS
- **Alur Tambah, Ubah Status, dan Hapus Game pada Frontend:**
  ![Integrasi Frontend]