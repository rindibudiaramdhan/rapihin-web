# Pengujian koneksi Neon

**Status keseluruhan — Lulus** · 3/3 lulus, 0 gagal, 0 terhambat, 0 belum diuji.

## Rencana

Windows, PowerShell, revisi dasar `d8c84dc`. Hubungkan proyek yang sudah ada dengan Codex tanpa menulis data bisnis atau menampilkan kredensial. Gunakan hanya pemeriksaan metadata dan build lokal.

| ID | Langkah | Ekspektasi | Hasil | Status |
|---|---|---|---|---|
| N1 | Jalankan git check-ignore dan periksa berkas terlacak | Konfigurasi privat diabaikan Git | Lima jalur diabaikan, tidak terlacak | Lulus |
| N2 | Cek CLI, akun, lalu neon init dan metadata lokal | Proyek dan organisasi sesuai, variabel terisi, skills dan MCP tersedia | Kedua ID cocok, 5 variabel terisi, 7 skills dan konfigurasi MCP terpasang | Lulus |
| N3 | Jalankan npm run build setelah init | Build Vue berhasil tanpa kredensial database dalam dist | 62 file diperiksa, 0 kecocokan | Lulus |

## Riwayat dan bukti

28 Desember 2026, 06.29–06.33 WIB, Codex, Windows PowerShell, Node.js 22.17.0, base `d8c84dc` dengan perubahan lokal. Keluaran disaring tanpa identitas akun atau nilai rahasia.

```text
N1 git check-ignore .env .env.local .neon .dev.vars .wrangler/state
.env
.env.local
.neon
.dev.vars
.wrangler/state
git ls-files -- .env .env.local .neon .dev.vars
(kosong)

N2 neon --version -> perintah belum ditemukan
npm.cmd install -g neon@latest --no-audit --no-fund -> added 160 packages
neon.cmd --version -> 9.25.0
neon.cmd me -o json -> me=1 match=False
neon.cmd login --keyring -> Auth complete (profile DEFAULT)
PowerShell melaporkan exit 1 pada pipeline login. Pemeriksaan ulang akun berhasil.
neon.cmd me -o json -> Account match=True
neon.cmd init -y --agent codex --org-id <organisasi> --project-id <proyek>
init exit=0
Pulled 5 Neon variables into .env.local from branch production
Agents   Neon plugin: codex
Project  linked
Config   neon.ts created from the linked branch
Metadata .neon -> project=True org=True
Plugin neon-postgres 3.1.7 -> skills=7 mcp=True

N3 npm.cmd run build -> build exit=0
Node.js parseEnv + pemeriksaan rekursif dist -> { vars: 5, files: 62, leaks: 0 }
```

Pemeriksaan mencocokkan isi setiap berkas dengan kedua URL PostgreSQL, hostname dan kata sandi dalam bentuk asli serta hasil dekode. Cakupan terbatas pada tautan lokal dan build frontend. Belum ada uji kueri SQL, sesi MCP setelah restart, atau deployment Cloudflare.

## Verifikasi ulang N2 pada 28 Desember 2026

Pukul 06.34 WIB, Codex, Windows PowerShell, revisi dasar `d8c84dc`. Pemeriksaan hanya membaca profil CLI dan konfigurasi lokal sesuai bagian “Install Neon skills and configure MCP” dalam [panduan Neon](https://neon.com/prompts/agent-setup.md). Ringkasan keluaran tanpa data akun atau kredensial:

```text
neon.cmd me -o json --profile DEFAULT
exit=0, account match=True
Get-ChildItem <plugin>/skills -Recurse -Filter SKILL.md
7 berkas tidak kosong (plugin neon-postgres 3.1.7)
Select-String <Codex>/config.toml -Pattern neon-postgres
registered=True enabled=True
Get-Content <plugin>/.mcp.json -Raw | ConvertFrom-Json
server=neon official=True headers=False
```

N2 tetap lulus untuk instalasi lokal. Tidak ada instalasi ulang, login baru, pembuatan API key atau perubahan pengaturan global pada pemeriksaan ini. Sesi Codex saat pemeriksaan belum menampilkan alat MCP Neon. Verifikasi koneksi dan hak akses melalui MCP memerlukan sesi baru.

## Uji ulang akses MCP untuk N2

28 Desember 2026, 06.45 WIB, Codex, Windows PowerShell, revisi dasar `d8c84dc`. Percobaan awal berhenti saat inisialisasi MCP dengan pesan `Auth required`. CLI tetap dapat membaca proyek. Setelah alat MCP tersedia, ulangi pembacaan metadata proyek dan cocokkan organisasi, nama cabang di `.neon` serta ID cabang di `.env.local` dengan hasil MCP.

```text
neon.cmd me -o json --profile DEFAULT -> account match=True
MCP describe_project -> project=True, org=True, aws-ap-southeast-1, PostgreSQL 18
MCP list_branches (production) -> default=true
Node.js parseEnv -> production=true, branchMatch=true, urls=true
git check-ignore .neon .env.local -> .neon, .env.local
```

**Lulus untuk akses baca metadata.** Pemeriksaan awal mencari ID cabang di `.neon`, yang menyimpan nama cabang. Perbandingan ID menggunakan `.env.local` berhasil. Tidak ada kueri SQL, perubahan data, atau pengujian akses tulis.
