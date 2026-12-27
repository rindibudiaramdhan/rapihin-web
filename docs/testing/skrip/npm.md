# Laporan pengujian skrip npm

**Status keseluruhan — Lulus**

| Total | Lulus | Gagal | Terhambat | Belum diuji |
| --- | --- | --- | --- | --- |
| 7 | 7 | 0 | 0 | 0 |

## Rencana

Uji pemisahan peran, cakupan agregat dan propagasi kegagalan pada 603c430 dengan perubahan lokal. Windows, Node 22.17, npm, Vite lokal, Edge headless dan data demo fiktif. Perubahan CLI tanpa perubahan UI. Jalankan dari akar proyek sesudah npm ci.

## Kasus dan hasil terbaru

| ID | Langkah | Ekspektasi | Aktual | Status | Bukti |
| --- | --- | --- | --- | --- | --- |
| U1 | npm run test:unit | Semua berkas unit lulus tanpa browser | 6 lulus, 0 gagal | Lulus | [Log](#bukti) |
| U2 | npm run test:mitra | Kasus Mitra tanpa sesi peran lain lulus | 93 lulus | Lulus | [Log](#bukti) |
| U3 | npm run test:customer | Akses, kebijakan, registrasi, dashboard dan profil lulus | 6 pemanggilan selesai dengan kode 0 | Lulus | [Log](#bukti) |
| U4 | npm run test:integration | HR dan pesanan lintas peran lulus | 16 lulus | Lulus | [Log](#bukti) |
| U5 | npm run test:all | Keempat kelompok berjalan sekali dan kode keluar 0 jika semua lulus | 4 kelompok selesai, kode 0 | Lulus | [Log](#bukti) |
| U6 | npm run test:mitra -- ^AL- | Kasus integrasi tersaring dan kode keluar 1 | Ulang dengan AL-01, kode 1 | Lulus | [Log](#bukti) |
| U7 | Atur CHROMIUM_PATH ke test-results/tidak-ada.exe hanya dalam proses uji lalu jalankan npm run test:all | Unit lulus, ketiga kelompok browser tetap dicoba dan kode akhir 1 | Empat kelompok dicoba, kode akhir 1 | Lulus | [Log](#bukti) |

## Riwayat pelaksanaan

Codex pada 27 Desember 2026 WIB, revisi 603c430 dengan perubahan lokal di [package.json](../../../package.json), [runner](../../../tests/run.mjs) dan [tes E2E](../../../tests/e2e/README.md). Windows 10.0.26300, Node 22.17.0, npm 10.9.2, Edge 159.0.4402.78 headless, viewport simulasi 320–1440 px. Node portabel dari test-results masuk PATH sesi.

| Kasus | Mulai WIB | Pengamatan |
| --- | --- | --- |
| U1–U5 | 23.00 | test:all memanggil setiap perintah npm, bukti terpisah per kelompok |
| U3 mandiri | 23.00 | Keenam pemanggilan skrip Customer selesai, kode 0 |
| U6 awal | 23.01 | Gagal menguji filter karena npm.cmd meneruskan AL- tanpa jangkar dan memilih SAL |
| U6 ulang | 23.01 | ID lengkap AL-01 tidak menemukan kasus Mitra, kode 1 sesuai harapan |
| U7 | 23.03 | Enam tes unit lulus, semua proses browser mencoba executable fiktif, kode agregat 1 |

## Bukti

Cuplikan keluaran PowerShell yang disaring. Setiap perintah dimulai di akar proyek.

```text
npm.cmd run test:all
> rapih.in@0.1.0 test:all
> rapih.in@0.1.0 test:unit
# pass 6
# fail 0
> rapih.in@0.1.0 test:mitra
TC-19 Lulus Kembali browser memulihkan fokus dan centang. Pengiriman dengan keyboard berhasil.
SIM-21 Lulus Nama panjang membungkus dan berkas dapat dihapus di Chromium.
> rapih.in@0.1.0 test:customer
T3-5 Lulus
B8 return OK
> rapih.in@0.1.0 test:integration
E2E-01 Lulus Satu profil aktif, RPH-1049. 10 status sama, +4 kg saat setrika selesai dan +Rp24.640 setelah serah terima. Satu transfer Rp85.360, saldo akhir Rp0.
AL-01 Lulus 9 status sama, +4 kg saat setrika selesai dan +Rp24.640 setelah serah terima.
TC-15 Lulus Menunggu → training → Aktif di HR. Dashboard menyapa Sari Contoh.
TC-18 Lulus Penulisan ditolak lalu dipulihkan. 5 nilai tetap dan HR +1.
$LASTEXITCODE
0

# Bandingkan ID dengan regresi withdraw-a (fe35a0a)
function Read-CaseIds($folder) {
  (Get-Content "test-results/$folder/results.json" -Raw | ConvertFrom-Json).results.psobject.Properties.Name
}
$old = Read-CaseIds withdraw-a
$m = Read-CaseIds all-1798387225898/mitra
$i = Read-CaseIds all-1798387225898/integration
$diff = @(Compare-Object $old ($m + $i))
"lama=$($old.Count) mitra=$($m.Count) integrasi=$($i.Count) irisan=$(@($m | Where-Object { $_ -in $i }).Count) selisih=$($diff.Count)"
lama=109 mitra=93 integrasi=16 irisan=0 selisih=0

npm.cmd run test:customer
node tests/e2e/customer-access.mjs 3
T3-5 Lulus
node tests/e2e/customer-access.mjs 4
T4-3 Lulus
node tests/e2e/customer-policy.mjs
B8 return OK
node tests/e2e/customer-register.mjs 5
T5-04 Lokasi, CS dan pengiriman gagal lalu pulih, nol HTTP eksternal
node tests/e2e/customer-dashboard.mjs 2
[ 'T2-06', [ true, 12 ] ]
node tests/e2e/customer-profile.mjs demo
8.2 390 × 844 · Dita, 2 → 3 → 2 alamat, A3 utama di Jl. Contoh 9, catatan pesanan kosong, 3 pesanan aktif tetap, reset R1/K1 dan logout · 0 permintaan eksternal
$LASTEXITCODE
0

npm.cmd run test:mitra -- ^AL-
> node tests/run.mjs mitra AL-
SAL-UI-320 Lulus 3 pesanan, Rp8.280 komisi, Rp60.720 tetap, 2 berhasil dan 1 gagal, tidak meluap.
$LASTEXITCODE
0

npm.cmd run test:mitra -- AL-01
AssertionError [ERR_ASSERTION]: Filter tidak memilih kasus apa pun
$LASTEXITCODE
1

# Dalam sesi PowerShell terpisah
$env:CHROMIUM_PATH='test-results/tidak-ada.exe'
npm.cmd run test:all
> rapih.in@0.1.0 test:unit
# pass 6
> rapih.in@0.1.0 test:mitra
browserType.launch: Failed to launch chromium because executable doesn't exist at test-results/tidak-ada.exe
> rapih.in@0.1.0 test:customer
browserType.launch: Failed to launch chromium because executable doesn't exist at test-results/tidak-ada.exe
> rapih.in@0.1.0 test:integration
browserType.launch: Failed to launch chromium because executable doesn't exist at test-results/tidak-ada.exe
$LASTEXITCODE
1
```

## Temuan dan uji ulang

F1 (U6) — Shell Windows menghilangkan karakter awal pola. Gunakan ID lengkap seperti AL-01 untuk menghindari kecocokan sebagian. Bukti kedua percobaan tersimpan di atas.

## Kesimpulan

Pada 23.09 WIB, ketujuh kasus skrip lulus. Semua 109 ID lama tercakup tepat sekali. Hasil Customer mencakup enam pemanggilan regresi yang dipilih. Pembuatan laporan per tahap dan tes perangkat fisik tetap terpisah.
