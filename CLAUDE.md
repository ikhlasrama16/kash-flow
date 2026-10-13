@AGENTS.md

# KashFlow Web — Claude & AI Agent Context Guide

> **PENTING / MANDATORY INSTRUCTION**:
> Setiap kali kamu diminta melakukan coding, penambahan fitur, fixing bug, atau refactoring di repo ini (`web/`), **BACA TERLEBIH DAHULU `AGENTS.md` dan `CLAUDE.md`** agar selalu memahami konteks UI, arsitektur, dan konvensi proyek. Jangan membuat komponen atau styling baru tanpa memeriksa standar yang sudah ada.

---

## 1. Overview Project

- **Nama Aplikasi**: KashFlow (Personal Finance Monitor).
- **Tech Stack**:
  - **Framework**: Next.js 16 (App Router), React 19, TypeScript 5.
  - **Styling**: Tailwind CSS v4 (`@tailwindcss/postcss`), custom design tokens di `app/globals.css`.
  - **Data Fetching & State**: `@tanstack/react-query` v5.
  - **Icons**: `lucide-react`.
  - **Charts**: Recharts & custom SVG bar/trend charts.
  - **Testing**: Vitest (`npm run test`).
- **Backend Relation**:
  - Backend terpisah ditulis dalam Go (`../backend`).
  - Web berkomunikasi melalui reverse proxy internal Next.js: `/api/backend/*` (`lib/api/client.ts`).
  - Auth berbasis JWT cookie session via `/api/auth/*`.

---

## 2. Command Penting

- Jalankan development server: `npm run dev`
- Jalankan typecheck: `npm run typecheck`
- Jalankan unit tests: `npm run test`
- Jalankan lint: `npm run lint`
- Build produksi: `npm run build`

---

## 3. UI Context & Design System Guidelines

Aplikasi menggunakan tema **Light Apple iOS / macOS Concept** (terinspirasi dari Apple Wallet dan Apple Health) dengan prinsip **Anti-Slop** ([anti-slop guidelines](https://github.com/miqdadbadjuber/anti-slop)).

### Visual Rules & Anti-Slop:
1. **Dilarang**:
   - Menambahkan border glow, gradien neon (ungu/magenta/cyan), atau efek 3D melayang berlebihan.
   - Menggunakan animasi masuk yang heboh atau mengganggu.
   - Menaruh data dummy/mockup di kode produksi.
2. **Permukaan & Kanvas**:
   - Kanvas: Warm gray (`--background: #f5f5f7` light / `#171719` dark).
   - Permukaan kartu: Opaque white clean surface (`--app-surface: #ffffff` light / `#242426` dark).
   - Sudut panel: `rounded-2xl` hingga `rounded-[23px]`.
3. **Warna & Semantik**:
   - **Apple Blue** (`--app-blue: #0066d6` light / `#71adff` dark): Aksi utama, tombol aktif, pemasukan.
   - **Apple Orange** (`--app-orange: #f99542` light / `#ffab67` dark): Bar perbandingan keluar, warning, status perhatian/gagal.
   - **Expense Red** (`--app-expense: #d92d3a` light / `#ff6572` dark): Nilai uang keluar.
   - **Muted Gray** (`--app-muted: #686870` light / `#aaaab2` dark): Caption, tanggal, teks sekunder.
   - **Line / Border** (`--app-line: #e8e8ed` light / `#363639` dark): Garis pembatas halus.
   - **Icon Background** (`--app-icon: #f0f0f4` light / `#333337` dark): Latar lingkaran ikon Lucide.
4. **Tipografi & Angka Finansial**:
   - Font stack Apple: `-apple-system, BlinkMacSystemFont, "Segoe UI", var(--font-geist-sans), sans-serif`.
   - **Mata Uang Wajib IDR**: Format menggunakan `formatIDR(val)` dari `@/lib/utils`.
   - **Tabular Numerals**: Seluruh angka dan mata uang wajib menggunakan class `.tabular-nums`.
   - **Bahasa**: Seluruh teks UI menggunakan Bahasa Indonesia yang ramah dan konsisten.

---

## 4. Layout & Navigasi Responsif

- **Desktop (>= 1024px)**:
  - Sidebar kiri sticky lebar `234px` (`.app-sidebar`) dengan 7 menu:
    - `/dashboard` (Ringkasan)
    - `/transactions` (Aktivitas)
    - `/accounts` (Rekening)
    - `/categories` (Kategori)
    - `/analytics` (Analisis)
    - `/notifications` (Notifikasi)
    - `/settings` (Pengaturan)
  - Topbar kanan: Toggle tema (Sun/Moon) & tombol notifikasi.
  - Dua kolom grid di halaman ringkasan (`balance` + `monthly`, lalu `activity` + `accounts`).
- **Mobile (< 1024px)**:
  - Sidebar desktop tersembunyi.
  - Hamburger menu di topbar membuka native drawer dialog (`<dialog className="navigation-dialog">`) berisi 7 menu lengkap.
  - Floating bottom dock (`.mobile-dock`) dengan 4 menu utama: Ringkasan, Aktivitas, Rekening, Analisis.
  - Tampilan stacked 1-kolom di ringkasan: Saldo -> Ringkasan Bulanan -> Catat Transaksi -> Aktivitas -> Rekening.

---

## 5. Komponen Primitif yang Wajib Dipakai Ulang

Jangan membuat komponen baru dari nol jika primitif berikut sudah ada:
1. **`@/components/ui/finance.tsx`**:
   - `<PageHeader title="..." description="..." actions={...} />`: Header terstandarisasi untuk semua halaman.
   - `<AddAction onClick={...}>Tambah ...</AddAction>`: Tombol aksi utama dengan lingkaran plus biru.
   - `<SegmentedControl ... />`: Tab/pilihan bergaya native iOS.
   - `<LoadError onRetry={...} />`: Banner error dengan tombol coba lagi.
   - `<EmptyState title="..." />`: Tampilan data kosong.
   - `<ListSkeleton />`: Skeleton loading shimmer.
2. **`@/components/ui/dialog.tsx`**:
   - Modal berbasis `<dialog className="app-dialog">` native dengan focus trap dan backdrop click handling.
3. **`@/components/ui/button.tsx`**:
   - Tombol utama dengan varian: `default`, `secondary`, `outline`, `ghost`, `danger`, `emerald`.

---

## 6. Checklist Sebelum Menyelesaikan Coding

Setiap kali menyelesaikan perubahan kode:
1. [ ] Jalankan `npm run test` — pastikan 23+ unit test Vitest lulus tanpa error.
2. [ ] Jalankan `npm run typecheck` — pastikan tidak ada error TypeScript baru.
3. [ ] Pastikan tidak ada horizontal scrolling / overflow pada viewport 320px, 390px, 1024px, dan 1440px.
4. [ ] Pastikan status loading (skeleton), error (retry), dan empty state di-handle dengan baik.
