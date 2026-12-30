# Deploy rapih.in ke Cloudflare

Panduan ini khusus demo frontend. Untuk aplikasi terhubung gunakan [strategi deployment per lingkungan](strategi-deployment.md).

Gunakan **Cloudflare Workers Static Assets** untuk menerbitkan build Vue/Vite dari folder `dist`. Konfigurasi SPA melayani URL seperti `/hr/login` dan `/admin` langsung. Vue Router mengatur pengalihan login setelah halaman dimuat. [Panduan SPA di Workers](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/)

## 1. Siapkan build

Gunakan akun Cloudflare dan Node.js 24 LTS. Dari folder proyek yang berisi `package.json`, jalankan:

```bash
npm ci
npm run build
```

Di PowerShell, gunakan `npm.cmd` dan `npx.cmd` jika eksekusi skrip PowerShell dibatasi. Setelah build berhasil, hasilnya ada di `dist/index.html` dan `dist/assets/`.

## 2. Buat konfigurasi Wrangler

Contoh ini hanya melayani frontend. Saat menambahkan API, ikuti [rencana integrasi Neon](rencana-neon.md) dan [panduan instalasi lengkap](instalasi-cloudflare-neon.md). Pertahankan konfigurasi binding serta entry point Worker yang aktif. Setelah API terpasang, gunakan prosedur rilis per lingkungan di panduan lengkap.

Buat file `wrangler.jsonc` di folder yang sama dengan `package.json`.

```json
{
  "name": "rapih-in",
  "compatibility_date": "2026-12-08",
  "assets": {
    "directory": "./dist",
    "not_found_handling": "single-page-application"
  }
}
```

Pilih nama Worker yang belum digunakan di akun Anda. Untuk memperbarui Worker yang sudah dibuat untuk proyek ini, gunakan nama persis dari dashboard. [Konfigurasi Wrangler](https://developers.cloudflare.com/workers/wrangler/configuration/)

## 3. Deploy

```bash
npx wrangler login
npx wrangler deploy
```

Selesaikan login di browser. Jika Wrangler meminta aktivasi subdomain `workers.dev` untuk akun baru, ikuti petunjuknya. Setelah deploy berhasil, buka URL yang dicetak Wrangler. Bentuknya seperti `https://rapih-in.<subdomain-akun>.workers.dev`. Untuk deploy perubahan berikutnya, jalankan kembali `npm run build` dan `npx wrangler deploy`. [Deploy Workers Static Assets](https://developers.cloudflare.com/workers/static-assets/get-started/)

Jika menjalankan perintah dari server Linux via SSH, gunakan `npx wrangler login --device` untuk mengotorisasi lewat browser di perangkat lain. [Login Wrangler](https://developers.cloudflare.com/workers/wrangler/commands/general/#login)

## 4. Cek hasil deploy

1. Buka `/customer/login`, `/mitra/login`, `/hr/login`, dan `/admin/login` langsung dari URL hasil deploy.
2. Klik **Gunakan akun demo** lalu **Masuk**. Pastikan masing-masing masuk ke `/customer`, `/mitra`, `/hr`, atau `/admin`. [Panduan login](login.md)
3. Muat ulang salah satu beranda dan pastikan halaman tetap terbuka tanpa respons 404.
4. Untuk demo lintas role, pakai tab terpisah pada browser dan hostname yang sama. Data dari localhost atau hostname lain memiliki penyimpanan browser sendiri.

Jika URL login langsung memberi 404, periksa nilai `assets.not_found_handling`. Jika halaman kosong, periksa apakah `dist/index.html` dan file JavaScript/CSS di `dist/assets/` ikut diunggah.

Gunakan data fiktif. Pada build ini, login, akses role, dan pembayaran berjalan sebagai simulasi di browser.

## Opsional

- **Deploy otomatis dari Git.** Setelah `wrangler.jsonc` masuk ke repository, sambungkan repository dari **Worker → Settings → Build**. Pilih branch produksi yang digunakan proyek, direktori root repository, **Build command** `npm run build`, dan **Deploy command** `npx wrangler deploy`. Nama Worker di Cloudflare harus sesuai dengan field `name`. [Konfigurasi Workers Builds](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/)
- **Domain sendiri.** Jika domain sudah dikelola di akun Cloudflare Anda, buka **Worker → Settings → Domains & Routes → Add → Custom Domain**, lalu masukkan hostname yang akan dipakai. [Custom Domains untuk Workers](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/)
- **Jika sudah punya proyek Cloudflare Pages.** Gunakan **Build command** `npm run build` dan **Build output directory** `dist`. Gunakan Node.js 24 melalui variabel build `NODE_VERSION` bila perlu. Biarkan hasil build tanpa `404.html` di root agar Pages memakai fallback SPA. [Build configuration untuk Pages](https://developers.cloudflare.com/pages/configuration/build-configuration/) · [Versi Node.js untuk Pages](https://developers.cloudflare.com/pages/configuration/build-image/) · [Routing Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/)
