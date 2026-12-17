# e-Kuesioner — Pembinaan Penyuluh Pertanian Bangkalan

Kuesioner online untuk penelitian tesis Amirotul Husna (Magister PSDA UTM):
I. Katimker · II. Koordinator BPP · III. PPL, ditambah Daftar Periksa Dokumentasi (diisi peneliti dari halaman admin).

- Hosting: **Vercel** (statis + 2 fungsi `/api`)
- Data: **data.json** di repo GitHub (sebaiknya repo **privat** terpisah)

## Halaman
| URL | Isi |
|---|---|
| `/` | Beranda, responden memilih kuesioner |
| `/isi?k=katimker` · `/isi?k=koordinator` · `/isi?k=ppl` | Tautan langsung per kuesioner |
| `/admin` | Dashboard (PIN): ringkasan, data, lihat jawaban, sampah, unduh Excel/JSON, dokumentasi BPP, tautan & QR |

## Pasang (± 10 menit)
1. Buat repo **data** privat, mis. `japarremote-design/ekuesioner-data` (boleh kosong; data.json dibuat otomatis saat ada kiriman pertama).
2. Buat token GitHub **fine-grained**: Repository access → hanya repo data itu; Permissions → **Contents: Read and write**.
3. Upload folder ini ke repo kode, lalu import ke Vercel (Framework: *Other*, tanpa build command).
4. Vercel → Settings → Environment Variables:
   | Nama | Isi |
   |---|---|
   | `GITHUB_TOKEN` | token dari langkah 2 |
   | `GITHUB_REPO` | `owner/nama-repo-data` |
   | `ADMIN_PIN` | PIN admin (min. 6 digit) |
   | `GITHUB_BRANCH` | *(opsional)* default `main` |
   | `DATA_PATH` | *(opsional)* default `data.json` |
5. Redeploy. Buka `/admin`, masuk dengan PIN, cek tab **Tautan & QR**.

## Catatan
- Isian responden tersimpan otomatis di perangkat (bisa dilanjutkan bila terputus). Tombol kirim dobel tidak membuat data ganda.
- Hapus di admin = pindah ke **Sampah** (bisa dipulihkan); data di sampah tidak ikut diunduh.
- Excel: satu sheet per kuesioner, satu baris per responden, kolom berkode; sheet **Kodebook** menjelaskan setiap kolom & kode (siap SPSS).
- Mengubah teks/pilihan pertanyaan cukup di `assets/schema.js`.

Powered by qfazdigital.my.id
