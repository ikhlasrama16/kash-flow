<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# KashFlow Web — Agent Rules & UI Context Documentation

> **ATURAN MUTLAK AGEN / AI INSTRUCTION**:
> Setiap kali diminta melakukan perubahan, refactoring, atau penambahan fitur di web (`web/`), AI agent **WAJIB membaca file ini (`AGENTS.md`) dan `CLAUDE.md` terlebih dahulu** agar memahami konteks desain, arsitektur, dan konvensi antarmuka. JANGAN menyimpang dari aturan visual dan pola yang telah disepakati di sini.

---

## 1. Arsitektur Repository

Repository `finance-monitor` memiliki struktur multi-project:
- `backend/`: Go REST API service (SQLite/PostgreSQL, JWT auth, AI reports, ingest parsing).
- `mobile/`: Aplikasi mobile berbasis Flutter.
- `Google Apps Script root`: Script legacy/integrasi Google Sheets (`Code.js`, `Parser.js`, dll).
- `web/` (Workspace saat ini): Frontend web modern menggunakan **Next.js 16 (App Router)**, **React 19**, **Tailwind CSS v4**, dan **TanStack React Query v5**.

---

## 2. Filosofi Desain & UI Context (KashFlow)

Desain antarmuka KashFlow mengacu pada **Light Apple iOS & macOS Concept** (terinspirasi dari Apple Wallet dan Apple Health) dengan prinsip **Anti-Slop** ([anti-slop guidelines](https://github.com/miqdadbadjuber/anti-slop)).

### Prinsip Utama:
1. **Clean & Purposeful (Anti-Slop)**:
   - Dilarang menambahkan efek glow, border gradien neon ungu/pink dekoratif, atau efek kartu melayang norak.
   - Menggunakan permukaan putih/netral bersih (`surface`) di atas kanvas warm gray (`#f5f5f7`).
   - Hirarki visual jelas: Nilai saldo (`balance`) adalah elemen terkuat di halaman ringkasan.
2. **Apple Native Aesthetic**:
   - Sudut membulat lembut (`rounded-2xl` s.d. `rounded-[23px]`).
   - Ikon lingkaran minimalis menggunakan library `lucide-react`.
   - Segmented controls native-feeling untuk filter dan tab.
3. **Bahasa & Lokalisasi**:
   - Seluruh label UI menggunakan **Bahasa Indonesia** ("Ringkasan", "Aktivitas", "Rekening", "Kategori", "Analisis", "Notifikasi", "Pengaturan", "Catat transaksi", "Saldo tersedia").
   - Format mata uang **IDR (Rupiah)** wajib menggunakan helper `formatIDR()` dari `@/lib/utils` (contoh: `Rp 5.000.000`, `+Rp 250.000`, `-Rp 85.000`).
   - Angka moneter wajib memakai class `.tabular-nums` atau `font-variant-numeric: tabular-nums` agar sejajar vertikal saat dibandingkan.
   - Format tanggal dalam bahasa Indonesia (`id-ID`) via `formatDate()` / `formatDateTime()`.
4. **Motion & Feedback**:
   - Animasi terbatas pada feedback fungsional: skeleton shimmer, transisi halaman halus (`page-transition`), dan animasi drawer/modal native.
   - Tidak ada animasi masuk yang berlebihan.
   - Wajib menghormati `@media (prefers-reduced-motion: reduce)`.

---

## 3. Sistem Warna & Design Tokens

Token CSS didefinisikan di `app/globals.css`:

| Token | Light Mode | Dark Mode | Fungsi / Semantik |
|---|---|---|---|
| `--background` | `#f5f5f7` (warm gray) | `#171719` | Latar belakang kanvas aplikasi |
| `--foreground` | `#1d1d1f` (deep charcoal) | `#f5f5f7` | Teks utama |
| `--app-surface` | `#ffffff` | `#242426` | Permukaan kartu/panel dikelompokkan |
| `--app-sidebar` | `#eeeef2` | `#1d1d20` | Latar belakang sidebar desktop |
| `--app-line` | `#e8e8ed` | `#363639` | Garis pemisah / border halus |
| `--app-blue` | `#0066d6` (Apple blue) | `#71adff` | Aksi utama, tombol aktif, pemasukan |
| `--app-selected`| `#e1eafb` | `#243751` | Latar belakang menu / item terpilih |
| `--app-icon` | `#f0f0f4` | `#333337` | Latar lingkaran ikon & input field |
| `--app-orange` | `#f99542` (Apple orange)| `#ffab67` | Warning, status gagal, bar perbandingan keluar |
| `--app-expense`| `#d92d3a` | `#ff6572` | Indikator nominal pengeluaran |
| `--app-muted` | `#686870` | `#aaaab2` | Teks sekunder, label, timestamp |

---

## 4. Anatomi Layout & Navigasi Responsif

Aplikasi menggunakan layout shell terpadu (`components/layout/dashboard-shell.tsx`):

### Desktop (>= 1024px)
- **Sidebar Kiri**: Sticky lebar tetap `234px` (`.app-sidebar`).
- **Brand**: Logo KashFlow + subteks "KEUANGAN PRIBADI".
- **Navigasi (7 Menu)**:
  1. `/dashboard` — Ringkasan (`House`)
  2. `/transactions` — Aktivitas (`List`)
  3. `/accounts` — Rekening (`Wallet`)
  4. `/categories` — Kategori (`Tag`)
  5. `/analytics` — Analisis (`ChartNoAxesColumn`)
  6. `/notifications` — Notifikasi (`Bell`)
  7. `/settings` — Pengaturan (`Settings`)
- **Topbar Kanan**: Tombol toggle tema (Sun/Moon) dan shortcut notifikasi.
- **Main Area**: Maksimum `1510px` (atau `1800px` pada layar ultra-wide >= 1440px), terpusat (`margin: auto`).

### Mobile & Tablet (< 1024px)
- Sidebar desktop **disembunyikan** (`display: none`).
- **Topbar**: Tombol hamburger (`Menu`) di kiri untuk membuka drawer menu lengkap, logo KashFlow di tengah, dan tombol aksi di kanan.
- **Drawer Menu**: Native dialog drawer (`<dialog className="navigation-dialog">`) yang berisi ke-7 destinasi + opsi keluar akun.
- **Bottom Dock (`.mobile-dock`)**: Fixed floating bar di bawah layar dengan padding `safe-area-inset-bottom`, berisi 4 destinasi utama:
  - Ringkasan (`/dashboard`)
  - Aktivitas (`/transactions`)
  - Rekening (`/accounts`)
  - Analisis (`/analytics`)
- **Grid Stacking**: Di `/dashboard`, layout berpindah dari 2-kolom ke 1-kolom stacked vertikal: Saldo -> Ringkasan Bulanan -> Catat Transaksi -> Aktivitas -> Rekening.

---

## 5. Standar Komponen & Primitif UI

Saat membuat atau mengedit halaman, **gunakan komponen primitif yang sudah ada**:

### A. Primitif Finance (`@/components/ui/finance.tsx`)
Gunakan selalu komponen ini untuk konsistensi seluruh sub-halaman:
- `PageHeader`: Header standar halaman dengan title, description, dan action slot.
  ```tsx
  <PageHeader
    title="Rekening"
    description="Semua tempat kamu menyimpan uang."
    actions={<AddAction onClick={...}>Tambah rekening</AddAction>}
  />
  ```
- `AddAction`: Tombol aksi tambah bergaya Apple (lingkaran plus biru).
- `SegmentedControl`: Pengendali pilihan tab/filter bergaya iOS.
- `LoadError`: Komponen penanganan error fetch data dengan tombol "Coba lagi" (`onRetry`).
- `EmptyState`: Tampilan kosong yang informatif dengan judul dan teks bantuan.
- `ListSkeleton`: Animasi pemuatan baris data skeleton shimmer.

### B. Dialog / Modal (`@/components/ui/dialog.tsx`)
- Menggunakan elemen native HTML `<dialog className="app-dialog">`.
- Sudah menangani focus trap, tombol `Esc` (dismiss), klik backdrop luar untuk menutup, dan penguncian scroll body (`overflow: hidden`).
- Jangan gunakan library modal pihak ketiga yang berat jika dialog ini sudah mencukupi.

### C. Button & Form Inputs (`@/components/ui/button.tsx`, `input.tsx`)
- `Button` memiliki varian: `default`, `secondary`, `outline`, `ghost`, `danger`, `emerald`.
- Mendukung prop `isLoading` (otomatis menampilkan spinner Lucide).
- Search dan Filter input wajib mengikuti styling `.filter-search-input` atau `.filter-select`.

---

## 6. Pola State Management & Data Fetching

1. **TanStack React Query v5**:
   - Seluruh pengambilan data dari server menggunakan `useQuery`.
   - Query keys konsisten: `["accounts"]`, `["transactions"]`, `["categories"]`, `["notifications"]`, `["reports", ...]`.
   - Setelah aksi mutasi (tambah transaksi, edit, reconcile), panggil `queryClient.invalidateQueries(...)` atau fungsi `refetch()`.
2. **Backend API Client (`@/lib/api/client.ts`)**:
   - Client-side memanggil proxy Next.js internal `/api/backend/*` untuk menghindari masalah CORS dan melindungi credentials/cookie.
   - Server-side / SSR menggunakan `INTERNAL_API_URL` atau fallback ke production API.
3. **Data Integrity & Fallback**:
   - **TIDAK BOLEH** menyisipkan data dummy/fixture di kode produksi.
   - Selalu handle 3 kondisi:
     1. `isPending` -> tampilkan skeleton (`ListSkeleton` atau `.skeleton-block`).
     2. `isError` -> tampilkan `LoadError` dengan opsi retry.
     3. `data.length === 0` -> tampilkan `EmptyState`.

---

## 7. Checklist Verifikasi Sebelum Menyelesaikan Tugas

Sebelum melaporkan pekerjaan selesai kepada user, AI agent wajib memastikan:
1. `npm run test` berhasil (semua unit test Vitest lulus).
2. `npm run typecheck` tidak menghasilkan TypeScript error baru.
3. Desain responsif aman: tidak ada horizontal overflow pada viewport 320px, 390px, 1024px, dan 1440px.
4. Konsistensi visual terjaga sesuai standar Apple Wallet/Health yang diuraikan di dokumen ini.

